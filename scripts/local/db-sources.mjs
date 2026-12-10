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
await db.query(`SELECT set_config('app.user_id', $1, true)`, [uj.rows[0].user_id]);
const r = await db.query(`SELECT status, error, sources FROM jobs ORDER BY created_at DESC LIMIT 3`);
for (const row of r.rows) {
  console.log('status:', row?.status, '| error:', row?.error);
  console.log('sources:', JSON.stringify(row?.sources)?.slice(0, 900));
  console.log('---');
}
await db.query('COMMIT');
await db.end();
