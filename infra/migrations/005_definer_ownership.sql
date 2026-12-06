-- P5 fix: SECURITY DEFINER helpers must be owned by a BYPASSRLS role.
-- Found by E2B backend test: upsert_user_by_email + claim_next_job were
-- created by the app role, so RLS (FORCE) still applied inside them and
-- upsert had a PL/pgSQL variable/column name collision (OUT param "email").
-- This file MUST run as a superuser (compose init runs as POSTGRES_USER;
-- in E2B/dev run it via: sudo -u postgres psql -d <db> -f 005_*.sql).
-- The app role itself must NEVER get BYPASSRLS.

-- Fixed upsert: OUT params renamed so no PL/pgSQL variable collides with
-- a column name. Callers select out_id AS id, out_email AS email.
-- NOTE: cannot use CREATE OR REPLACE here — renaming OUT params changes the
-- row type, so DROP first (no dependents exist).
DROP FUNCTION IF EXISTS upsert_user_by_email(TEXT, TEXT, TEXT);

CREATE FUNCTION upsert_user_by_email(p_email TEXT, p_name TEXT, p_image TEXT)
RETURNS TABLE (out_id UUID, out_email TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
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

-- Docker Compose creates a `postgres` superuser. Managed Postgres (Neon via
-- ExtraOrbital) does not: skip the ownership move there and let migration 006
-- supply the transaction-scoped policies the helpers need instead.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'postgres') THEN
    EXECUTE 'ALTER FUNCTION upsert_user_by_email(TEXT, TEXT, TEXT) OWNER TO postgres';
    EXECUTE 'ALTER FUNCTION claim_next_job() OWNER TO postgres';
  ELSE
    RAISE NOTICE 'no postgres role: keeping definer owner as %, see 006', current_user;
  END IF;
END;
$$;
