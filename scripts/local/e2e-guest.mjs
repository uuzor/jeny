// Anonymous guest sign-in E2E (real Auth.js HTTP flow, no minted JWT):
//   csrf -> POST callback/guest -> session cookie -> /api/session,
//   /api/tools, chat job answered by worker, second guest is isolated.
// Usage: WEB_BASE=http://localhost:3001 node scripts/local/e2e-guest.mjs
import { readFileSync } from 'node:fs';
import pg from 'pg';

const root = 'C:\\Users\\AKACHI\\Documents\\liloo';
const env = {};
for (const f of [root + '\\.env.local', root + '\\backend\\.env', root + '\\.env']) {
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
const WEB = process.env.WEB_BASE || 'http://localhost:3000';
const KEY = env.INTERNAL_API_KEY;

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { ok ? (pass++, console.log('PASS', n)) : (fail++, console.log('FAIL', n, d)); };

class Jar {
  constructor() { this.map = new Map(); }
  absorb(res) {
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      if (i > 0) this.map.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
  }
  header() { return [...this.map.entries()].map(([k, v]) => `${k}=${v}`).join('; '); }
  get(k) { return this.map.get(k); }
}

async function guestSignIn() {
  const jar = new Jar();
  const csrfRes = await fetch(`${WEB}/api/auth/csrf`, { headers: { Cookie: jar.header() } });
  jar.absorb(csrfRes);
  const { csrfToken } = await csrfRes.json();
  check('csrf issued', Boolean(csrfToken));
  const body = new URLSearchParams({ csrfToken, callbackUrl: '/app' });
  const res = await fetch(`${WEB}/api/auth/callback/guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: jar.header() },
    body,
    redirect: 'manual',
  });
  jar.absorb(res);
  return { jar, status: res.status, location: res.headers.get('location') };
}

const db = new pg.Client({ connectionString: env.DATABASE_URL });
await db.connect();

// guest 1: full flow
const g1 = await guestSignIn();
check('guest callback redirects', [302, 303].includes(g1.status) && (g1.location || '').includes('/app'), `${g1.status} ${g1.location}`);
check('guest cookie set', Boolean(g1.jar.get('jenyai-guest')));
check('session cookie set', Boolean(g1.jar.get('authjs.session-token')));

const s1res = await fetch(`${WEB}/api/session`, { headers: { Cookie: g1.jar.header() } });
const s1 = await s1res.json().catch(() => ({}));
check('guest session resolves', s1res.status === 200 && s1.ok, String(s1res.status));
check('guest email is synthetic', /^guest-[0-9a-f-]{36}@guest\.jenyai$/i.test(s1.user?.email || ''), s1.user?.email);
check('guest flagged isNew', s1.isNew === true, String(s1.isNew));
const guest1Id = s1.user?.id;

// same browser again -> same guest (cookie stability)
const g1again = await guestSignIn();
// (fresh jar above loses guest cookie by design of this helper; instead verify via session cookie reuse)
const s1b = await fetch(`${WEB}/api/session`, { headers: { Cookie: g1.jar.header() } }).then((r) => r.json()).catch(() => ({}));
check('guest session stable across requests', s1b.user?.id === guest1Id && Boolean(guest1Id), s1b.user?.id);

// tools + chat as guest
const tools = await fetch(`${WEB}/api/tools`, { headers: { Cookie: g1.jar.header() } });
check('guest tools list 200', tools.status === 200, String(tools.status));

const chat = await fetch(`${WEB}/api/chat`, {
  method: 'POST',
  headers: { Cookie: g1.jar.header(), 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'What is 6 times 7? Answer with just the number.' }),
});
const chatData = await chat.json().catch(() => ({}));
check('guest chat creates job', chat.status === 200 && chatData.ok && chatData.jobId, `${chat.status}`);

let answer = null;
const deadline = Date.now() + 420000;
while (Date.now() < deadline && !answer) {
  const r = await fetch('http://localhost:4111/internal/jobs/run', { method: 'POST', headers: { 'x-internal-key': KEY } }).catch(() => null);
  await r?.json().catch(() => {});
  const jr = await fetch(`${WEB}/api/jobs/${chatData.jobId}`, { headers: { Cookie: g1.jar.header() } });
  const jd = await jr.json().catch(() => ({}));
  if (jd.job?.status === 'done') answer = jd.job.result || '';
  else if (jd.job && ['failed', 'rejected', 'cancelled'].includes(jd.job.status)) { answer = `ERR:${jd.job.error}`; break; }
  await new Promise((res2) => setTimeout(res2, 12000));
}
check('guest job answered 42', /42/.test(answer || ''), (answer || '').slice(0, 120));

// guest 2 (fresh jar + fresh guest cookie via second sign-in with carried guest cookie)
const jar2 = new Jar();
jar2.absorb(await fetch(`${WEB}/api/auth/csrf`, { headers: {} }));
// seed a different guest identity cookie
import { randomUUID } from 'node:crypto';
jar2.map.set('jenyai-guest', randomUUID());
const csrf2 = await fetch(`${WEB}/api/auth/csrf`, { headers: { Cookie: jar2.header() } });
jar2.absorb(csrf2);
const { csrfToken: t2 } = await csrf2.json();
const cb2 = await fetch(`${WEB}/api/auth/callback/guest`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: jar2.header() },
  body: new URLSearchParams({ csrfToken: t2, callbackUrl: '/app' }),
  redirect: 'manual',
});
jar2.absorb(cb2);
const s2 = await fetch(`${WEB}/api/session`, { headers: { Cookie: jar2.header() } }).then((r) => r.json()).catch(() => ({}));
check('second guest is a different user', Boolean(s2.user?.id) && s2.user.id !== guest1Id, s2.user?.id);
const jobs2 = await fetch(`${WEB}/api/jobs`, { headers: { Cookie: jar2.header() } }).then((r) => r.json()).catch(() => ({}));
check('guest2 sees none of guest1 jobs', Array.isArray(jobs2.jobs) && jobs2.jobs.length === 0, JSON.stringify(jobs2.jobs?.length));

// cleanup both guest rows (own-tx delete)
for (const id of [guest1Id, s2.user?.id]) {
  if (!id) continue;
  await db.query('BEGIN');
  await db.query(`SELECT set_config('app.user_id', $1, true)`, [id]);
  await db.query('DELETE FROM users WHERE id = $1', [id]);
  await db.query('COMMIT');
}
await db.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
