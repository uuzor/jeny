-- P6: cross-tenant helpers on managed Postgres (ExtraOrbital → Neon).
-- Neon hands the app a scoped, non-superuser role (xo_owner) that owns the
-- tables, has no BYPASSRLS, and cannot create roles. With FORCE RLS, the two
-- SECURITY DEFINER helpers therefore no longer bypass policies inside them.
--
-- The helpers keep their exact signatures and behavior, but now open a
-- TRANSACTION-SCOPED hole for the one operation they perform:
--   app.auth_context = 'signin'  → may read/insert/update ANY users row
--   app.worker = 'on'            → may read/update ANY jobs row
-- The GUC is set inside the helper only (set_config(..., true) = current txn),
-- so ordinary requests — which only set app.user_id — stay strictly per-user.
-- On a superuser-owned database (Docker Compose) the owner bypasses RLS and
-- these policies are simply unused.

-- ── users: sign-in upsert ────────────────────────────────────────────────
DROP POLICY IF EXISTS users_signin_read ON users;
CREATE POLICY users_signin_read ON users
  FOR SELECT
  USING (current_setting('app.auth_context', true) = 'signin');

DROP POLICY IF EXISTS users_signin_insert ON users;
CREATE POLICY users_signin_insert ON users
  FOR INSERT
  WITH CHECK (current_setting('app.auth_context', true) = 'signin');

DROP POLICY IF EXISTS users_signin_update ON users;
CREATE POLICY users_signin_update ON users
  FOR UPDATE
  USING (current_setting('app.auth_context', true) = 'signin')
  WITH CHECK (current_setting('app.auth_context', true) = 'signin');

CREATE OR REPLACE FUNCTION upsert_user_by_email(p_email TEXT, p_name TEXT, p_image TEXT)
RETURNS TABLE (out_id UUID, out_email TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('app.auth_context', 'signin', true);
  RETURN QUERY
  INSERT INTO users (email, name, image, email_verified)
  VALUES (lower(p_email), p_name, p_image, now())
  ON CONFLICT (email) DO UPDATE
    SET name = COALESCE(EXCLUDED.name, users.name),
        image = COALESCE(EXCLUDED.image, users.image),
        updated_at = now()
  RETURNING users.id, users.email;
END;
$$;

-- ── jobs: worker claim ───────────────────────────────────────────────────
DROP POLICY IF EXISTS jobs_worker_read ON jobs;
CREATE POLICY jobs_worker_read ON jobs
  FOR SELECT
  USING (current_setting('app.worker', true) = 'on');

DROP POLICY IF EXISTS jobs_worker_update ON jobs;
CREATE POLICY jobs_worker_update ON jobs
  FOR UPDATE
  USING (current_setting('app.worker', true) = 'on')
  WITH CHECK (current_setting('app.worker', true) = 'on');

CREATE OR REPLACE FUNCTION claim_next_job()
RETURNS jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claimed jobs;
BEGIN
  PERFORM set_config('app.worker', 'on', true);

  UPDATE jobs SET status = 'queued', updated_at = now(), started_at = NULL
   WHERE status = 'running'
     AND started_at < now() - interval '10 minutes'
     AND attempts < max_attempts;

  UPDATE jobs SET status = 'failed', error = 'worker_timeout', finished_at = now(), updated_at = now()
   WHERE status = 'running'
     AND started_at < now() - interval '10 minutes'
     AND attempts >= max_attempts;

  UPDATE jobs SET status = 'running', attempts = attempts + 1,
                  started_at = now(), updated_at = now()
   WHERE id = (SELECT id FROM jobs WHERE status = 'queued'
               ORDER BY created_at ASC LIMIT 1 FOR UPDATE SKIP LOCKED)
  RETURNING * INTO claimed;
  RETURN claimed;
END;
$$;
