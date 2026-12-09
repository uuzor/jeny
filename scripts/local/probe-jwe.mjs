// Probe: verify the minted JWE with Auth.js's own decode().
import { readFileSync } from 'node:fs';
import { randomUUID, hkdfSync, createHash, createCipheriv, createHmac, randomBytes } from 'node:crypto';
import { decode } from 'file:///C:/Users/AKACHI/Documents/liloo/node_modules/.pnpm/@auth+core@0.41.3/node_modules/@auth/core/jwt.js';
import { hkdf } from 'file:///C:/Users/AKACHI/Documents/liloo/node_modules/.pnpm/@panva+hkdf@1.2.1/node_modules/@panva/hkdf/dist/node/esm/index.js';

const root = 'C:\\Users\\AKACHI\\Documents\\liloo';
let SECRET = '';
for (const line of readFileSync(root + '\\.env.local', 'utf8').split('\n')) {
  const m = line.match(/^\s*AUTH_SECRET\s*=\s*(.*?)\s*$/);
  if (m) SECRET = m[1];
}
console.log('secret len', SECRET.length, 'prefix', SECRET.slice(0, 6));
const b64u = (b) => Buffer.from(b).toString('base64url');

function mint(user) {
  const salt = 'authjs.session-token';
  const enc = 'A256CBC-HS512';
  const cek = Buffer.from(hkdfSync('sha256', SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
  const thumb = b64u(createHash('sha512').update(JSON.stringify({ k: b64u(cek), kty: 'oct' })).digest());
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: user.id, userId: user.id, iat: now, exp: now + 2592000, jti: randomUUID() };
  const prot = b64u(JSON.stringify({ alg: 'dir', enc, kid: thumb }));
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', cek.subarray(32), iv);
  const ct = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const aad = Buffer.from(prot, 'ascii');
  const al = Buffer.alloc(8);
  al.writeBigUInt64BE(BigInt(aad.length * 8));
  const tag = createHmac('sha512', cek.subarray(0, 32)).update(Buffer.concat([aad, iv, ct, al])).digest().subarray(0, 32);
  return `${prot}..${b64u(iv)}.${b64u(ct)}.${b64u(tag)}`;
}

const tok = mint({ id: 'probe-id' });
const parts = tok.split('.');
console.log('parts', parts.length, 'lengths', parts.map((p) => p.length).join(','));
console.log('prot', Buffer.from(parts[0], 'base64url').toString());
for (const [i, p] of parts.entries()) {
  if (/[^A-Za-z0-9_-]/.test(p)) console.log('part', i, 'has non-b64url chars');
}
console.log('iv bytes', Buffer.from(parts[1], 'base64url').length, 'tag bytes', Buffer.from(parts[3], 'base64url').length);
const salt = 'authjs.session-token';
const mine = Buffer.from(hkdfSync('sha256', SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
const theirs = Buffer.from(await hkdf('sha256', SECRET, salt, `Auth.js Generated Encryption Key (${salt})`, 64));
console.log('hkdf match:', mine.equals(theirs), 'len', mine.length, theirs.length);
try {
  const out = await decode({ token: tok, secret: SECRET, salt: 'authjs.session-token' });
  console.log('DECODE OK', JSON.stringify(out));
} catch (e) {
  console.log('DECODE FAIL', e.message);
}
