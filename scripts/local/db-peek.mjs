// Peek at the two write-path jobs from the last e2e-jobs run.
import { readFileSync } from 'node:fs';
import pg from 'pg';

const root = 'C:\\Users\\AKACHI\\Documents\\liloo';
const env = {};
for (const file of [root + '\\.env', root + '\\.env.local']) {
  let raw = '';
  try { raw = readFileSync(file, 'utf8'); } catch { continue; }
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
const r = await db.query(`SELECT kind, status, input_message, left(plan,1200) plan, left(coalesce(error,result,draft,''),1500) tail FROM jobs ORDER BY created_at DESC LIMIT 4`);
for (const row of r.rows) console.log('===', row.status, '|', row.input_message.slice(0, 80), '\nPLAN:', row.plan, '\nTAIL:', row.tail, '\n');
await db.end();
