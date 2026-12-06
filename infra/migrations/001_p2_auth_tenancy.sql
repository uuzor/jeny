-- P2: Auth + tenancy (RESEARCH.md §9 P2)
-- Apply: psql "$DATABASE_URL" -f infra/migrations/001_p2_auth_tenancy.sql
-- Every user-owned table has user_id + RLS. App code must run queries
-- through withUser() (lib/db.ts) which sets app.user_id per transaction.
-- RLS is FORCE-enabled so even the table owner is subject to policies.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  image TEXT,
  email_verified TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Provider (Nango) connections, mirrored from Nango by sync/webhook.
-- Tokens themselves NEVER live here — only in Nango's encrypted store.
CREATE TABLE IF NOT EXISTS provider_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  integration TEXT NOT NULL,
  connection_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'disconnected', 'error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, integration)
);

-- Per-chat tool toggles. One conversation for now: chat_id = user_id text.
-- Later bots reuse this with chat_id = bot instance id.
CREATE TABLE IF NOT EXISTS chat_tool_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chat_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, chat_id, tool_id)
);

CREATE INDEX IF NOT EXISTS idx_provider_connections_user ON provider_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_tool_config_user_chat ON chat_tool_config(user_id, chat_id);

-- ── Row-Level Security ────────────────────────────────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE provider_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_connections FORCE ROW LEVEL SECURITY;
ALTER TABLE chat_tool_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_tool_config FORCE ROW LEVEL SECURITY;

-- app.user_id is a UUID set per-transaction by withUser(). Missing → no rows.
DROP POLICY IF EXISTS users_own ON users;
CREATE POLICY users_own ON users
  USING (id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (id = NULLIF(current_setting('app.user_id', true), '')::uuid);

DROP POLICY IF EXISTS provider_connections_own ON provider_connections;
CREATE POLICY provider_connections_own ON provider_connections
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

DROP POLICY IF EXISTS chat_tool_config_own ON chat_tool_config;
CREATE POLICY chat_tool_config_own ON chat_tool_config
  USING (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (user_id = NULLIF(current_setting('app.user_id', true), '')::uuid);

-- Auth upsert exception: creating/finding a user at sign-in happens BEFORE
-- a session exists, so lib/db.ts upsertUserByEmail() uses a dedicated
-- function owned by the DB owner. It only inserts/returns id+email.
CREATE OR REPLACE FUNCTION upsert_user_by_email(p_email TEXT, p_name TEXT, p_image TEXT)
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
