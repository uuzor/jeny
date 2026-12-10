// AI board-write test: minted session -> chat asks for a task + a note ->
// worker (Superlinked planner with board tools) -> done -> /api/board
// shows the task and note rows the agent created.
// Usage: WEB_BASE=http://localhost:3001 node scripts/local/e2e-board-ai.mjs
import { readFileSync } from 'node:fs';
import { randomUUID, hkdfSync, createHash, createCipheriv, createHmac, randomBytes } from 'node:crypto';
import pg from 'pg';

const root = 'C:\\Users\\AKACHI\\Documents\\liloo';
function loadEnv(...files) {
  const env = {};
  for (const f of files) {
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
  return env;
}
const env = loadEnv(root + '\\.env.local', root + '\\backend\\.env', root + '\\.env');
const WEB = process.env.WEB_BASE || 'http://localhost:3000';
const KEY = env.INTERNAL_API_KEY;
const b64u = (b) => Buffer.from(b).toString('base64url');

function mint(user) {
  const salt = 'authjs.session-token';
  const cek = Buffer.from(hkdfSync('sha256', env.AUTH_SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
  const thumb = b64u(createHash('sha512').update(JSON.stringify({ k: b64u(cek), kty: 'oct' })).digest());
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: user.id, userId: user.id, email: user.email, name: user.name, picture: null, iat: now, exp: now + 2592000, jti: randomUUID() };
  const prot = b64u(JSON.stringify({ alg: 'dir', enc: 'A256CBC-HS512', kid: thumb }));
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', cek.subarray(32), iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const aad = Buffer.from(prot, 'ascii');
  const al = Buffer.alloc(8);
  al.writeBigUInt64BE(BigInt(aad.length * 8));
  const tag = createHmac('sha512', cek.subarray(0, 32)).update(Buffer.concat([aad, iv, ct, al])).digest().subarray(0, 32);
  return `authjs.session-token=${prot}..${b64u(iv)}.${b64u(ct)}.${b64u(tag)}`;
}

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? (pass++, console.log('PASS', n)) : (fail++, console.log('FAIL', n, d)); };

const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();
const stamp = Date.now();
const email = `boardai-${stamp}@test.local`;
const { rows: [u] } = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1,$2,$3)', [email, 'Board AI Tester', null]);
const cookie = mint({ id: u.id, email, name: 'Board AI Tester' });
const H = { Cookie: cookie, 'Content-Type': 'application/json' };
console.log('user', u.id);

const taskTitle = `Call the dentist (${stamp})`;
const noteText = `Reminder idea ${stamp}: bring insurance card`;
const c = await fetch(`${WEB}/api/chat`, {
  method: 'POST', headers: H,
  body: JSON.stringify({ message: `Please add a task to my Board: "${taskTitle}" for Tuesday morning. Also jot a quick note on my Board: "${noteText}".` }),
});
const chat = await c.json().catch(() => ({}));
check('chat accepted', c.status === 200 && chat.ok && chat.jobId, `${c.status}`);

let job = null;
const deadline = Date.now() + 600000;
while (Date.now() < deadline) {
  await fetch('http://localhost:4111/internal/jobs/run', { method: 'POST', headers: { 'x-internal-key': KEY } }).catch(() => {});
  const jr = await fetch(`${WEB}/api/jobs/${chat.jobId}`, { headers: { Cookie: cookie } });
  const jd = await jr.json().catch(() => ({}));
  job = jd.job ?? null;
  if (job && ['done', 'failed', 'needs_approval'].includes(job.status)) break;
  await new Promise((r) => setTimeout(r, 12000));
}
check('job done (not approval-routed)', job?.status === 'done', `${job?.status} ${(job?.error || '').slice(0, 120)}`);
console.log('result:', (job?.result || '').slice(0, 200));
const sources = Array.isArray(job?.sources) ? job.sources : [];
console.log('sources raw:', JSON.stringify(job?.sources)?.slice(0, 1200));
const toolNames = sources.filter((s) => s?.kind === 'tool').map((s) => s.name);
console.log('tools used:', toolNames.join(', '));
check('planner used task_create', toolNames.includes('task_create'), toolNames.join(','));
check('planner used note_create', toolNames.includes('note_create'), toolNames.join(','));

const board = await fetch(`${WEB}/api/board`, { headers: { Cookie: cookie } }).then((r) => r.json()).catch(() => ({}));
const hasTask = (board.tasks ?? []).some((t) => String(t.title).includes(String(stamp)));
const hasNote = (board.notes ?? []).some((n) => String(n.body).includes(String(stamp)));
check('task row created on Board', hasTask, JSON.stringify(board.tasks?.map((t) => t.title)));
check('note row created on Board', hasNote, JSON.stringify(board.notes?.map((n) => (n.body || '').slice(0, 40))));

await db.query('BEGIN');
await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
await db.query('DELETE FROM users WHERE id = $1', [u.id]);
await db.query('COMMIT');
await db.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
