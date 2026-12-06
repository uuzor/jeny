// Local end-to-end database test (ExtraOrbital Postgres / Neon + pgvector).
// Verifies, against the real managed database:
//   1. sign-in upsert works without a session (006 policies)
//   2. RLS isolates users on jobs/approvals/board/memory
//   3. claim_next_job() claims exactly one queued job cross-user
//   4. SIE embed → pgvector store → cosine search is per-user
//   5. deleting a user cascades its rows
// Usage: node scripts/local/e2e-db.mjs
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

const url = env.DATABASE_URL || env.POSTGRES_URL;
const db = new pg.Client({ connectionString: url });
await db.connect();

let pass = 0;
let fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, detail); }
}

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
const emailA = `local-a-${stamp}@test.local`;
const emailB = `local-b-${stamp}@test.local`;

// 1. sign-in upsert (no app.user_id set)
const ua = await db.query('SELECT out_id AS id, out_email AS email FROM upsert_user_by_email($1, $2, $3)', [emailA, 'Local A', null]);
const ub = await db.query('SELECT out_id AS id, out_email AS email FROM upsert_user_by_email($1, $2, $3)', [emailB, 'Local B', null]);
const A = ua.rows[0]?.id;
const B = ub.rows[0]?.id;
check('upsert user A', Boolean(A), JSON.stringify(ua.rows));
check('upsert user B', Boolean(B) && B !== A);
const again = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1, $2, $3)', [emailA, 'Local A renamed', null]);
check('upsert is idempotent by email', again.rows[0]?.id === A);

// 2. jobs RLS + claim
const jobA = await asUser(A, async () => {
  const r = await db.query(`INSERT INTO jobs (user_id, input_message) VALUES ($1, $2) RETURNING id`, [A, 'job for A']);
  const own = await db.query('SELECT id FROM jobs');
  return { id: r.rows[0].id, visible: own.rowCount };
});
const jobB = await asUser(B, async () => {
  const r = await db.query(`INSERT INTO jobs (user_id, input_message) VALUES ($1, $2) RETURNING id`, [B, 'job for B']);
  const own = await db.query('SELECT id FROM jobs');
  return { id: r.rows[0].id, visible: own.rowCount };
});
check('A sees only its job', jobA.visible === 1, `saw ${jobA.visible}`);
check('B sees only its job', jobB.visible === 1, `saw ${jobB.visible}`);

const claimed = await db.query('SELECT * FROM claim_next_job()');
const claimedRow = claimed.rows[0];
check('claim_next_job returns one job', Boolean(claimedRow?.id) && [jobA.id, jobB.id].includes(claimedRow.id));
check('claim marks it running with an attempt', claimedRow?.status === 'running' && claimedRow?.attempts === 1, JSON.stringify(claimedRow?.status));

const cross = await asUser(A, async () => db.query('SELECT * FROM jobs WHERE user_id = $1', [B]));
check('A cannot read B jobs by id', cross.rowCount === 0, `saw ${cross.rowCount}`);

// 3. approvals + board tables RLS
await asUser(A, async () => {
  await db.query(
    `INSERT INTO approvals (job_id, user_id, action, payload, payload_text, payload_hash, user_summary)
     VALUES ($1, $2, 'gmail_send', '{}', '{}', 'hash', 'summary')`,
    [jobA.id, A],
  );
  await db.query(`INSERT INTO tasks (user_id, title) VALUES ($1, 'A task')`, [A]);
  await db.query(`INSERT INTO reminders (user_id, title, remind_at) VALUES ($1, 'A reminder', now() + interval '1 day')`, [A]);
  await db.query(`INSERT INTO updates (user_id, kind, title) VALUES ($1, 'system', 'A update')`, [A]);
  await db.query(`INSERT INTO notes (user_id, title, body) VALUES ($1, 'A note', 'body')`, [A]);
});
const bCounts = await asUser(B, async () => {
  const out = {};
  for (const t of ['approvals', 'tasks', 'reminders', 'updates', 'notes']) {
    const r = await db.query(`SELECT count(*)::int n FROM ${t}`);
    out[t] = r.rows[0].n;
  }
  return out;
});
check('board rows are per-user', Object.values(bCounts).every((n) => n === 0), JSON.stringify(bCounts));

// 4. memory: SIE embed → pgvector → cosine search
const fact = "My dentist is Dr. Rahman and I prefer morning appointments.";
const otherFact = "My sister's birthday is on 12 March and she loves orchids.";
const res = await fetch(`${env.SIE_API_URL || 'https://api.superlinked.com'}/v1/encode/${encodeURIComponent(env.SIE_EMBED_MODEL || 'Snowflake/snowflake-arctic-embed-l-v2.0')}`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${env.SIE_API_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ items: [{ text: fact }, { text: otherFact }], params: { output_types: ['dense'] } }),
});
check('SIE encode responds', res.ok, `${res.status}`);
const vecs = (await res.json()).items.map((i) => i.dense.values);
check('SIE embedding is 1024-dim', vecs[0]?.length === 1024, `dim ${vecs[0]?.length}`);
const lit = (v) => `[${v.join(',')}]`;

const qvec = await fetch(`${env.SIE_API_URL || 'https://api.superlinked.com'}/v1/encode/${encodeURIComponent(env.SIE_EMBED_MODEL || 'Snowflake/snowflake-arctic-embed-l-v2.0')}`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${env.SIE_API_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ items: [{ text: 'who is my dentist?' }], params: { output_types: ['dense'], options: { is_query: true } } }),
}).then((r) => r.json()).then((d) => d.items[0].dense.values);

await asUser(A, async () => {
  const page = await db.query(`INSERT INTO memory_pages (user_id, subject, title) VALUES ($1,'health','health') ON CONFLICT (user_id, subject) DO UPDATE SET updated_at = now() RETURNING id`, [A]);
  await db.query(`INSERT INTO memory_facts (user_id, page_id, fact, source, embedding) VALUES ($1,$2,$3,'e2e',$4::vector)`, [A, page.rows[0].id, fact, lit(vecs[0])]);
  await db.query(`INSERT INTO memory_facts (user_id, page_id, fact, source, embedding) VALUES ($1,$2,$3,'e2e',$4::vector)`, [A, page.rows[0].id, otherFact, lit(vecs[1])]);
});

const hits = await asUser(A, async () => {
  const r = await db.query(`SELECT fact, 1 - (embedding <=> $1::vector) sim FROM memory_facts ORDER BY embedding <=> $1::vector LIMIT 2`, [lit(qvec)]);
  return r.rows;
});
check('vector search finds the dentist fact first', hits[0]?.fact === fact, JSON.stringify(hits.map((h) => h.fact.slice(0, 30))));

const bHits = await asUser(B, async () => db.query('SELECT * FROM memory_facts'));
check('B sees none of A memory facts', bHits.rowCount === 0, `saw ${bHits.rowCount}`);

// 5. cascade delete
await asUser(A, async () => db.query('DELETE FROM users WHERE id = $1', [A]));
const gone = await db.query('SELECT count(*)::int n FROM memory_facts WHERE user_id = $1', [A]);
const goneJobs = await db.query('SELECT count(*)::int n FROM jobs WHERE user_id = $1', [A]);
check('deleting a user cascades jobs + memory', gone.rows[0].n === 0 && goneJobs.rows[0].n === 0, JSON.stringify([gone.rows[0], goneJobs.rows[0]]));

// cleanup
await asUser(B, async () => db.query('DELETE FROM users WHERE id = $1', [B]));
await asUser(A, async () => db.query('DELETE FROM users WHERE id = $1', [A])).catch(() => {});

console.log(`\n${pass} passed, ${fail} failed`);
await db.end();
process.exit(fail === 0 ? 0 : 1);
