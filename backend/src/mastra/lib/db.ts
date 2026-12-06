import { Pool } from 'pg'

// Backend PG access. Two modes:
// - App user (DATABASE_URL): RLS applies; every transaction sets app.user_id
//   via withUserTx(). The worker processes one job at a time scoped to that
//   job's user, so it can never touch another user's rows.
// - claim_next_job() is a SECURITY DEFINER function (migration 003) owned by
//   the bootstrap superuser: the ONLY cross-user operation, returning one row.

let pool: Pool | null = null
export function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error('[db] DATABASE_URL is not configured')
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
  return pool
}

export type Tx = { query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }> }

export async function withUserTx<T>(userId: string, fn: (db: Tx) => Promise<T>): Promise<T> {
  if (!userId) throw new Error('[db] withUserTx requires a verified userId')
  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId])
    const result = await fn({ query: (text, params) => client.query(text, params as any) })
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

export type JobRow = {
  id: string
  user_id: string
  kind: string
  status: string
  input_message: string
  plan: string | null
  draft: string | null
  sources: any[]
  result: string | null
  error: string | null
  attempts: number
  max_attempts: number
  idempotency_key: string | null
  created_at: string
  updated_at: string
}

export async function claimNextJob(): Promise<JobRow | null> {
  const { rows } = await getPool().query('SELECT * FROM claim_next_job()')
  const row = rows[0]
  // SECURITY DEFINER with RETURNS jobs yields either a composite or null.
  if (!row || !row.id) return null
  return row as JobRow
}

export async function updateJob(
  userId: string,
  jobId: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const keys = Object.keys(patch)
  if (keys.length === 0) return
  const sets = keys.map((k, i) => `"${k}" = $${i + 3}`).join(', ')
  await withUserTx(userId, (db) =>
    db.query(`UPDATE jobs SET ${sets}, updated_at = now() WHERE id = $1 AND user_id = $2`, [
      jobId,
      userId,
      ...keys.map((k) => patch[k]),
    ]),
  )
}
