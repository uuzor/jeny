// Settings page wiring test: minted Auth.js session -> /settings renders,
// anonymous -> 307 /login (proxy), /api/tools list + toggle, profile name
// save persists to users.name, /api/memory reads (empty ok), cleanup.
// Usage: WEB_BASE=http://localhost:3001 node scripts/local/e2e-settings.mjs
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
const email = `settings-${Date.now()}@test.local`;
const { rows: [u] } = await db.query('SELECT out_id AS id FROM upsert_user_by_email($1,$2,$3)', [email, 'Settings Tester', null]);
const cookie = mint({ id: u.id, email, name: 'Settings Tester' });
const H = { Cookie: cookie, 'Content-Type': 'application/json' };
console.log('user', u.id, '| web', WEB);

// anonymous -> proxy hard redirect
const anon = await fetch(`${WEB}/settings`, { redirect: 'manual' });
check('anonymous /settings -> 307 /login', anon.status === 307 && (anon.headers.get('location') || '').endsWith('/login'), `${anon.status} ${anon.headers.get('location')}`);

// authenticated page renders with section copy
const page = await fetch(`${WEB}/settings`, { headers: { Cookie: cookie } });
const html = await page.text();
check('settings page 200', page.status === 200, String(page.status));
check('renders Profile section', html.includes('Display name'), 'missing Display name');
check('renders Agent & data segment', html.includes('Agent &amp; data') || html.includes('Agent & data'), 'missing segment');
check('renders kb panel', html.includes('kb-tree') || html.includes('Search settings'), 'missing kb panel');

// tools list + toggle round-trip
const toolsRes = await fetch(`${WEB}/api/tools`, { headers: { Cookie: cookie } });
const toolsData = await toolsRes.json().catch(() => ({}));
check('tools list returns 3', toolsData.ok && toolsData.tools?.length === 3, JSON.stringify(toolsData.tools?.length));
const on = await fetch(`${WEB}/api/tools/toggle`, { method: 'POST', headers: H, body: JSON.stringify({ toolId: 'gmail', enabled: true }) });
check('toggle gmail on', on.status === 200, String(on.status));
const off = await fetch(`${WEB}/api/tools/toggle`, { method: 'POST', headers: H, body: JSON.stringify({ toolId: 'gmail', enabled: false }) });
check('toggle gmail off', off.status === 200, String(off.status));

// profile name save persists in DB
const save = await fetch(`${WEB}/api/onboarding/complete`, { method: 'POST', headers: H, body: JSON.stringify({ name: 'Renamed Person' }) });
check('profile save ok', save.status === 200, String(save.status));
await db.query('BEGIN');
await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
const nm = await db.query('SELECT name FROM users WHERE id = $1', [u.id]);
await db.query('COMMIT');
check('users.name updated', nm.rows[0]?.name === 'Renamed Person', nm.rows[0]?.name);

// memory read (empty for fresh user)
const mem = await fetch(`${WEB}/api/memory`, { headers: { Cookie: cookie } });
const memData = await mem.json().catch(() => ({}));
check('memory list ok', mem.status === 200 && memData.ok && Array.isArray(memData.pages), String(mem.status));

// cleanup
await db.query('BEGIN');
await db.query(`SELECT set_config('app.user_id', $1, true)`, [u.id]);
await db.query('DELETE FROM users WHERE id = $1', [u.id]);
await db.query('COMMIT');
await db.end();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
