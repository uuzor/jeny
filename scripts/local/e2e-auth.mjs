// Authenticated loop test WITHOUT browser OAuth: mints a real Auth.js v5 JWT
// session cookie (same JWE construction as @auth/core jwt.encode: HKDF-SHA256
// derived key, dir/A256GCM, kid = JWK thumbprint) for a DB-backed test user,
// then drives the actual Next routes: /api/session, /api/chat, worker run.
// Usage: node scripts/local/e2e-auth.mjs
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
if (!SECRET) throw new Error('AUTH_SECRET missing');

const b64u = (b) => Buffer.from(b).toString('base64url');

// Mirrors @auth/core jwt.encode exactly: enc A256CBC-HS512, 64-byte derived key,
// kid = RFC 7638 SHA-512 thumbprint over {"k","kty"}, salt = cookie name.
function mintSessionCookie(user) {
  const salt = 'authjs.session-token';
  const enc = 'A256CBC-HS512';
  const cek = Buffer.from(hkdfSync('sha256', SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
  const thumb = b64u(createHash('sha512').update(JSON.stringify({ k: b64u(cek), kty: 'oct' })).digest());
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: user.id, userId: user.id, email: user.email, name: user.name, picture: null,
    iat: now, exp: now + 30 * 24 * 3600, jti: randomUUID(),
  };
  const prot = b64u(JSON.stringify({ alg: 'dir', enc, kid: thumb }));
  // RFC 7518 §5.2: CEK first half = MAC key, second half = ENC key.
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', cek.subarray(32), iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const aad = Buffer.from(prot, 'ascii');
  const al = Buffer.alloc(8);
  al.writeBigUInt64BE(BigInt(aad.length * 8));
  const tag = createHmac('sha512', cek.subarray(0, 32)).update(Buffer.concat([aad, iv, ct, al])).digest().subarray(0, 32);
  // Compact JWE is 5 parts; `dir` leaves the encrypted-key segment empty.
  return `${prot}..${b64u(iv)}.${b64u(ct)}.${b64u(tag)}`;
}

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? (pass++, console.log('PASS', n)) : (fail++, console.log('FAIL', n, d)); };

const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();
const stamp = Date.now();
const email = `uitest-${stamp}@test.local`;
const { rows: [u] } = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1,$2,$3)', [email, 'UI Tester', null]);
const cookie = `authjs.session-token=${mintSessionCookie({ id: u.id, email, name: 'UI Tester' })}`;
const H = { Cookie: cookie, 'Content-Type': 'application/json' };
console.log('user', u.id);

// 1. session endpoint sees the minted identity, flags first run
const s = await fetch('http://localhost:3001/api/session', { headers: { Cookie: cookie } });
const sess = await s.json().catch(() => ({}));
check('session 200 for minted cookie', s.status === 200, s.status);
check('session carries DB user id', sess.user?.id === u.id, JSON.stringify(sess.user));
check('fresh user flagged isNew', sess.isNew === true, JSON.stringify(sess.isNew));

// 2. chat creates a job as that user
const c = await fetch('http://localhost:3001/api/chat', {
  method: 'POST', headers: H, body: JSON.stringify({ message: 'What is 12 times 12? Answer with just the number.' }),
});
const chat = await c.json().catch(() => ({}));
check('chat accepted (job created)', c.status === 200 && chat.ok && chat.jobId, `${c.status} ${JSON.stringify(chat).slice(0, 120)}`);
const jobId = chat.jobId;

// 3. nudge the worker, then poll the job row until terminal. (The chat route
// already fired triggerWorker via after(), so another run may own the claim —
// the row is the source of truth, not any single run response.)
const KEY = env.INTERNAL_API_KEY;
async function jobStatus() {
  await db.query('BEGIN');
  await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
  const r = await db.query('SELECT status, result FROM jobs WHERE id = $1', [jobId]);
  await db.query('COMMIT');
  return r.rows[0];
}
let final = null;
const deadline = Date.now() + 6 * 60 * 1000;
while (Date.now() < deadline) {
  const st = await jobStatus();
  if (st && ['done', 'needs_approval', 'failed', 'rejected', 'cancelled'].includes(st.status)) { final = st; break; }
  await fetch('http://localhost:4111/internal/jobs/run', { method: 'POST', headers: { 'x-internal-key': KEY } }).catch(() => {});
  await new Promise((r2) => setTimeout(r2, 15000));
}
check('worker settled the chat job', final?.status === 'done', String(final?.status));
if (final?.status === 'done') {
  check('answer is correct (144)', /144/.test(final.result || ''), (final.result || '').slice(0, 160));
}

// 4. layout guard still bounces anonymous /app (regression check with new layout)
const anon = await fetch('http://localhost:3001/app', { redirect: 'manual' });
check('anonymous /app redirects to /login', anon.status === 307 && anon.headers.get('location') === '/login', `${anon.status}`);

// cleanup (cascades jobs + memory)
await db.query('BEGIN');
await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
await db.query('DELETE FROM users WHERE id = $1', [u.id]);
await db.query('COMMIT');
await db.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

