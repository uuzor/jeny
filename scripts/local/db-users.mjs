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
await db.query(`SELECT set_config('app.auth_context', 'signin', true)`);
const r = await db.query(`SELECT email, name, email_verified IS NOT NULL AS verified, created_at FROM users ORDER BY created_at DESC LIMIT 8`);
for (const row of r.rows) console.log(row.created_at, '|', row.email, '|', row.name, '| verified:', row.verified);
await db.query('COMMIT');
await db.end();
