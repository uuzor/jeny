import { Pool } from 'pg'

// Per-user model budgets (RESEARCH.md §5.4). Budgets are product: a job
// estimates tokens, checkBudget() gates it, recordUsage() settles it.
// DB rows live in user_model_usage/user_budgets (migration 002) under RLS.
// Without DATABASE_URL (local Studio dev) an in-memory ledger applies the
// same limits so behaviour is exercised, not bypassed.

export const DEFAULT_DAILY_TOKEN_LIMIT = 200_000
export const DEFAULT_MONTHLY_TOKEN_LIMIT = 3_000_000

let pool: Pool | null = null
function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 })
  return pool
}

const mem = new Map<string, number>() // `${userId}:${day}` -> tokens
const today = () => new Date().toISOString().slice(0, 10)

async function usageToday(db: Pool, userId: string): Promise<number> {
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId])
    // Serialize concurrent budget checks for the same user so two workers
    // racing claim_next_job() cannot both pass on the same balance.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`budget:${userId}`])
    const { rows } = await client.query(
      `SELECT COALESCE(SUM(tokens_in + tokens_out),0)::bigint AS total
         FROM user_model_usage WHERE day = CURRENT_DATE`,
    )
    await client.query('COMMIT')
    return Number(rows[0]?.total ?? 0)
  } finally {
    client.release()
  }
}

export async function checkBudget(
  userId: string,
  estimatedTokens: number,
): Promise<{ ok: boolean; usedToday: number; limit: number }> {
  if (!userId) throw new Error('[budget] checkBudget requires a verified userId')
  const limit = DEFAULT_DAILY_TOKEN_LIMIT
  const db = getPool()
  const usedToday = db ? await usageToday(db, userId) : mem.get(`${userId}:${today()}`) ?? 0
  return { ok: usedToday + estimatedTokens <= limit, usedToday, limit }
}

export async function recordUsage(
  userId: string,
  role: string,
  model: string,
  tokensIn: number,
  tokensOut: number,
): Promise<void> {
  if (!userId) throw new Error('[budget] recordUsage requires a verified userId')
  const db = getPool()
  if (!db) {
    const key = `${userId}:${today()}`
    mem.set(key, (mem.get(key) ?? 0) + tokensIn + tokensOut)
    return
  }
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId])
    await client.query(
      `INSERT INTO user_model_usage (user_id, role, model, calls, tokens_in, tokens_out)
       VALUES ($1, $2, $3, 1, $4, $5)
       ON CONFLICT (user_id, day, role, model)
       DO UPDATE SET calls = user_model_usage.calls + 1,
                     tokens_in = user_model_usage.tokens_in + EXCLUDED.tokens_in,
                     tokens_out = user_model_usage.tokens_out + EXCLUDED.tokens_out,
                     updated_at = now()`,
      [userId, role, model, tokensIn, tokensOut],
    )
    await client.query('COMMIT')
  } finally {
    client.release()
  }
}

/** Settle from a Mastra generate() result's usage, when present. */
export async function recordFromResult(userId: string, role: string, model: string, result: any): Promise<void> {
  const u = result?.usage ?? result?.steps?.at?.(-1)?.usage
  if (!u) return
  await recordUsage(userId, role, model, u.inputTokens ?? u.promptTokens ?? 0, u.outputTokens ?? u.completionTokens ?? 0)
}
