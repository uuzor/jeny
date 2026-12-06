-- P3: per-user model usage + budgets (RESEARCH.md §5.4)
-- Apply after 001: psql "$DATABASE_URL" -f infra/migrations/002_p3_model_usage.sql

CREATE TABLE IF NOT EXISTS user_model_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  role TEXT NOT NULL,
  model TEXT NOT NULL,
  calls INT NOT NULL DEFAULT 0,
  tokens_in BIGINT NOT NULL DEFAULT 0,
  tokens_out BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, day, role, model)
);

CREATE TABLE IF NOT EXISTS user_budgets (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  daily_token_limit BIGINT NOT NULL DEFAULT 200000,
  monthly_token_limit BIGINT NOT NULL DEFAULT 3000000,
  byo_model TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_model_usage_user_day ON user_model_usage(user_id, day);

ALTER TABLE user_model_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_model_usage FORCE ROW LEVEL SECURITY;
ALTER TABLE user_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_budgets FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_model_usage_own ON user_model_usage;
CREATE POLICY user_model_usage_own ON user_model_usage
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

DROP POLICY IF EXISTS user_budgets_own ON user_budgets;
CREATE POLICY user_budgets_own ON user_budgets
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);
