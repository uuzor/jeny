import { readFileSync } from 'node:fs';
import pg from 'pg';
const root = 'C:\\Users\\AKACHI\\Documents\\liloo';
const env = {};
for (const f of [root + '\\.env', root + '\\.env.local']) {
  let raw = '';
  try { raw = readFileSync(f, 'utf8'); } catch { continue; }
  for (const line of raw.split('\n')) {
    const m = line.match(/^\s*([^#=\s]+)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    env[m[1]] = v;
  }
}
const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();
await db.query('BEGIN');
await db.query(`SELECT set_config('app.worker', 'on', true)`);
const uj = await db.query(`SELECT user_id, max(created_at) m FROM jobs GROUP BY user_id ORDER BY m DESC LIMIT 1`);
const uid = uj.rows[0].user_id;
await db.query(`SELECT set_config('app.user_id', $1, true)`, [uid]);
const r = await db.query(`SELECT role, model, sum(calls)::int calls, sum(tokens_in+tokens_out)::int tok FROM user_model_usage GROUP BY role, model ORDER BY role`);
for (const row of r.rows) console.log(row.role, '|', row.model, '| calls', row.calls, '| tokens', row.tok);
await db.query('COMMIT');
await db.end();
