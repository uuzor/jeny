// Approvals wiring test: minted Auth.js session -> POST /api/chat (email)
// -> worker -> needs_approval -> approve via the same endpoint the in-chat
// approval card calls -> worker executes (fails not_connected without a
// Nango connection, which still proves the execute path + hash gate).
// Usage: node scripts/local/e2e-approve-ui.mjs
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
const SECRET = env.AUTH_SECRET;
const KEY = env.INTERNAL_API_KEY;
const b64u = (b) => Buffer.from(b).toString('base64url');

function mint(user) {
  const salt = 'authjs.session-token';
  const enc = 'A256CBC-HS512';
  const cek = Buffer.from(hkdfSync('sha256', SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
  const thumb = b64u(createHash('sha512').update(JSON.stringify({ k: b64u(cek), kty: 'oct' })).digest());
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: user.id, userId: user.id, email: user.email, name: user.name, picture: null, iat: now, exp: now + 2592000, jti: randomUUID() };
  const prot = b64u(JSON.stringify({ alg: 'dir', enc, kid: thumb }));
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
const email = `approve-${stamp}@test.local`;
const { rows: [u] } = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1,$2,$3)', [email, 'Approve Tester', null]);
const cookie = mint({ id: u.id, email, name: 'Approve Tester' });
const H = { Cookie: cookie, 'Content-Type': 'application/json' };
console.log('user', u.id);

const WEB = process.env.WEB_BASE || 'http://localhost:3000';
async function chatStatus(jobId) {
  const res = await fetch(`${WEB}/api/jobs/${jobId}`, { headers: { Cookie: cookie } });
  const data = await res.json().catch(() => ({}));
  return data.job ?? null;
}
async function runWorker() {
  const r = await fetch('http://localhost:4111/internal/jobs/run', { method: 'POST', headers: { 'x-internal-key': KEY } });
  return r.json().catch(() => ({}));
}
async function waitFor(jobId, statuses, label, ms = 420000) {
  const deadline = Date.now() + ms;
  let last = null;
  while (Date.now() < deadline) {
    last = await chatStatus(jobId);
    if (last && statuses.includes(last.status)) return last;
    await runWorker();
    await new Promise((r) => setTimeout(r, 12000));
  }
  console.log('timeout waiting', label, last?.status);
  return last;
}

// 1. send email request via chat API (what the UI posts)
const c = await fetch(`${WEB}/api/chat`, {
  method: 'POST', headers: H,
  body: JSON.stringify({ message: 'Send an email to sara@example.com with subject "Hello" and body "Hello from JenyAI".' }),
});
const chat = await c.json().catch(() => ({}));
check('chat accepted', c.status === 200 && chat.ok && chat.jobId, `${c.status} ${JSON.stringify(chat).slice(0, 120)}`);
const jobId = chat.jobId;

// 2. worker plans -> needs_approval with readable payload summary
const pending = await waitFor(jobId, ['needs_approval'], 'needs_approval');
check('job reaches needs_approval', pending?.status === 'needs_approval', pending?.status);
check('approval carries summary', Boolean(pending?.user_summary), pending?.user_summary);
check('approval action is gmail_send', pending?.action === 'gmail_send', pending?.action);

// 3. jobs list (what ApprovalStrip/JobsPanel render) shows it pending
const listRes = await fetch(`${WEB}/api/jobs`, { headers: { Cookie: cookie } });
const list = await listRes.json().catch(() => ({}));
const listed = (list.jobs ?? []).find((j) => j.id === jobId);
check('jobs list shows pending approval', listed?.status === 'needs_approval' && listed?.approval_status === 'pending', JSON.stringify(listed?.approval_status));

// 4. approve via the card's endpoint
const a = await fetch(`${WEB}/api/jobs/${jobId}/approve`, { method: 'POST', headers: H });
const adata = await a.json().catch(() => ({}));
check('approve accepted', a.status === 200 && adata.ok, `${a.status} ${JSON.stringify(adata).slice(0, 120)}`);

// 5. worker executes approved payload (no Nango connection -> failed with not_connected guidance, proving hash gate + executor ran)
const done = await waitFor(jobId, ['done', 'failed'], 'terminal-after-approve');
check('executor settled the job', Boolean(done), done?.status);
console.log('final:', done?.status, '|', (done?.error || done?.result || '').slice(0, 160));
check('failure is not_connected (expected without Nango)', done?.status === 'done' || /no longer connected|not_connected/i.test(done?.error || ''), done?.error);

// cleanup
await db.query('BEGIN');
await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
await db.query('DELETE FROM users WHERE id = $1', [u.id]);
await db.query('COMMIT');
await db.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
