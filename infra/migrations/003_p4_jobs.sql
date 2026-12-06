-- P4: jobs + approvals (RESEARCH.md §8 job pipeline)
-- Apply after 002: psql "$DATABASE_URL" -f infra/migrations/003_p4_jobs.sql
-- Lifecycle: queued → running → done | needs_approval → queued → running → done
--            needs_approval → rejected | failed | cancelled (retry → queued)

CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'chat',
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','needs_approval','done','failed','rejected','cancelled')),
  input_message TEXT NOT NULL,
  plan TEXT,
  draft TEXT,
  sources JSONB NOT NULL DEFAULT '[]',
  result TEXT,
  error TEXT,
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3,
  idempotency_key TEXT UNIQUE,
  tokens_in BIGINT NOT NULL DEFAULT 0,
  tokens_out BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  payload JSONB NOT NULL,
  payload_text TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  user_summary TEXT NOT NULL DEFAULT '',
  cost_estimate TEXT NOT NULL DEFAULT '',
  sources JSONB NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','expired')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '24 hours',
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jobs_user_status ON jobs(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_claim ON jobs(status, created_at) WHERE status = 'queued';
CREATE INDEX IF NOT EXISTS idx_approvals_job ON approvals(job_id);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs FORCE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS jobs_own ON jobs;
CREATE POLICY jobs_own ON jobs
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

DROP POLICY IF EXISTS approvals_own ON approvals;
CREATE POLICY approvals_own ON approvals
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

-- Worker claim (SECURITY DEFINER, owner = bootstrap superuser → bypasses RLS).
-- Requeues stale `running` jobs first (worker died mid-job), then claims the
-- oldest `queued` job. Returns the full row including user_id so the worker
-- can continue scoped to that user via app.user_id.
CREATE OR REPLACE FUNCTION claim_next_job()
RETURNS jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claimed jobs;
BEGIN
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
