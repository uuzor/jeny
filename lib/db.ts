import { Pool } from "pg";

// Single Postgres pool (global in dev to survive HMR).
const globalForDb = globalThis as unknown as { jenyaiPool?: Pool };

export const pool =
  globalForDb.jenyaiPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.jenyaiPool = pool;

export type DbClient = {
  query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }>;
};

/**
 * Run queries as one user: sets app.user_id so Postgres RLS
 * (infra/migrations/001_p2_auth_tenancy.sql) restricts every row.
 * userId MUST come from the verified session (lib/session.ts).
 */
export async function withUser<T>(
  userId: string,
  fn: (db: DbClient) => Promise<T>,
): Promise<T> {
  if (!userId) throw new Error("[db] withUser requires a verified userId");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const result = await fn({
      query: (text, params) => client.query(text, params as any),
    });
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Sign-in only: create/find a user by email (SECURITY DEFINER fn in SQL). */
export async function upsertUserByEmail(
  email: string,
  name?: string | null,
  image?: string | null,
): Promise<{ id: string; email: string }> {
  const { rows } = await pool.query(
    "SELECT out_id AS id, out_email AS email FROM upsert_user_by_email($1, $2, $3)",
    [email.toLowerCase(), name ?? null, image ?? null],
  );
  return rows[0];
}
