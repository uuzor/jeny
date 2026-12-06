// Local job-pipeline test: real SIE planner, real Postgres, real worker route.
//   1. memory save       → facts stored, job done
//   2. memory recall     → answer cites stored facts
//   3. email send        → approval row (pending), job needs_approval
//   4. calendar booking  → approval row with an exact payload
// Usage: node scripts/local/e2e-jobs.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import pg from 'pg';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const env = {};
for (const file of [join(root, '.env'), join(root, '.env.local')]) {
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
// backend/.env is authoritative for the worker key (must match the server).
for (const line of readFileSync(join(root, 'backend', '.env'), 'utf8').split('\n')) {
  const m = line.match(/^\s*([^#=\s]+)\s*=\s*(.*?)\s*$/);
  if (!m) continue;
  let v = m[2];
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  env[m[1]] = v;
}

const API = env.MASTRA_API_URL || 'http://localhost:4111';
const KEY = env.INTERNAL_API_KEY;
if (!KEY) throw new Error('INTERNAL_API_KEY missing');

const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, detail); }
};

async function asUser(userId, fn) {
  await db.query('BEGIN');
  try {
    await db.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const out = await fn();
    await db.query('COMMIT');
    return out;
  } catch (e) {
    await db.query('ROLLBACK').catch(() => {});
    throw e;
  }
}

const stamp = Date.now();
const email = `jobs-${stamp}@test.local`;
const { rows: [user] } = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1,$2,$3)', [email, 'Jobs Tester', null]);
const userId = user.id;
console.log('user', userId);

async function seed(msg) {
  return asUser(userId, async () => {
    const r = await db.query(`INSERT INTO jobs (user_id, input_message) VALUES ($1,$2) RETURNING id`, [userId, msg]);
    return r.rows[0].id;
  });
}

async function runUntil(jobIds, maxCalls = 10) {
  const seen = new Set();
  for (let i = 0; i < maxCalls; i++) {
    const res = await fetch(`${API}/internal/jobs/run`, {
      method: 'POST',
      headers: { 'x-internal-key': KEY },
    });
    const out = await res.json().catch(() => ({}));
    console.log('run:', JSON.stringify(out));
    if (out.jobId) seen.add(out.jobId);
    const done = await asUser(userId, async () => {
      const r = await db.query(`SELECT id, status FROM jobs WHERE id = ANY($1::uuid[])`, [jobIds]);
      return r.rows.every((x) => ['done', 'needs_approval', 'failed', 'rejected', 'cancelled'].includes(x.status));
    });
    if (done) break;
    if (out.idle) break;
  }
}

const saveId = await seed('Please save this to my private memory: my dentist is Dr. Rahman and I prefer morning appointments.');
await runUntil([saveId]);
const save = await asUser(userId, async () => db.query(`SELECT status, result, error FROM jobs WHERE id=$1`, [saveId]).then((r) => r.rows[0]));
const facts = await asUser(userId, async () => db.query('SELECT fact FROM memory_facts ORDER BY created_at').then((r) => r.rows));
check('memory-save job done', save.status === 'done', JSON.stringify(save).slice(0, 300));
check('memory facts stored', facts.length >= 1, `facts=${facts.length}`);
check('dentist fact present', facts.some((f) => /rahman/i.test(f.fact)), JSON.stringify(facts).slice(0, 300));

const recallId = await seed('When is my dentist appointment and what time do I prefer?');
await runUntil([recallId]);
const recall = await asUser(userId, async () => db.query(`SELECT status, result, error FROM jobs WHERE id=$1`, [recallId]).then((r) => r.rows[0]));
check('recall job done', recall.status === 'done', JSON.stringify(recall).slice(0, 300));
check('recall cites Dr. Rahman', /rahman/i.test(recall.result || ''), (recall.result || '').slice(0, 200));

const emailId = await seed('Send an email to sara@example.com with subject "Hello" and body "Hello from JenyAI".');
const calId = await seed('Book a dentist appointment with Dr. Rahman on 2026-12-10 from 09:00 to 09:30, title "Dentist - Dr. Rahman".');
await runUntil([emailId, calId], 12);

const jobs = await asUser(userId, async () => db.query(`SELECT id, status, left(coalesce(result,draft,''),200) t, left(coalesce(error,''),200) e FROM jobs WHERE id = ANY($1::uuid[]) ORDER BY created_at`, [[emailId, calId]]).then((r) => r.rows));
const appr = await asUser(userId, async () => db.query(`SELECT action, status, left(payload_hash,12) h, left(user_summary,80) s, payload FROM approvals ORDER BY created_at`).then((r) => r.rows));
console.log('jobs:', JSON.stringify(jobs));
console.log('approvals:', JSON.stringify(appr.map((a) => ({ ...a, payload: undefined }))));

const emailJob = jobs.find((j) => j.id === emailId);
const calJob = jobs.find((j) => j.id === calId);
check('email request waits for approval', emailJob?.status === 'needs_approval', JSON.stringify(emailJob));
check('calendar request waits for approval', calJob?.status === 'needs_approval', JSON.stringify(calJob));
check('two approval rows with payload hashes', appr.length >= 2 && appr.every((a) => a.h && a.status === 'pending'), JSON.stringify(appr.map((a) => a.action)));
const cal = appr.find((a) => a.action === 'calendar_create');
check('calendar approval carries an exact payload', Boolean(cal?.payload?.summary && /rahman/i.test(cal.payload.summary) && cal.payload.start?.includes('2026-12-10')), JSON.stringify(cal?.payload));

// leave the approvals + memory for the Board UI check
console.log(`\n${pass} passed, ${fail} failed`);
await db.end();
process.exit(fail === 0 ? 0 : 1);
