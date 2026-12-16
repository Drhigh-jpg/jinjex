// Shared by the API functions. Files starting with "_" are not public endpoints.
import { neon } from '@neondatabase/serverless';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const sql = neon(process.env.DATABASE_URL);

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

/** An error whose message is safe to show to the person using the page. */
export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const handle = fn => async request => {
  try { return await fn(request); } catch (err) {
    if (err instanceof Problem) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
};

/** Only our own pages may call the endpoints that change things. */
export function sameSite(request) {
  let host = '';
  try { host = new URL(request.headers.get('origin')).host; } catch { /* missing or malformed */ }
  if (!host || host !== request.headers.get('host')) throw new Problem(403, 'Not allowed');
}
export async function readJson(request, max = 20000) {
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) throw new Problem(415, 'Expected JSON');
  const text = await request.text();
  if (text.length > max) throw new Problem(413, 'Too much data');
  try { const b = JSON.parse(text); if (b && typeof b === 'object') return b; } catch { /* fall through */ }
  throw new Problem(400, 'Invalid data');
}

export const sha = s => createHash('sha256').update(s).digest('hex');

/* ---------- Rate limits (visitor addresses are stored only as a hash) ---------- */
const bucket = (request, name) => sha(`${name}:${request.headers.get('x-real-ip') || 'local'}:${process.env.SETUP_CODE || ''}`);
export async function tooMany(request, name, max, minutes) {
  const [r] = await sql`select count(*)::int n from attempts where bucket = ${bucket(request, name)} and at > now() - make_interval(mins => ${minutes})`;
  return r.n >= max;
}
export async function note(request, name) {
  await sql`with old as (delete from attempts where at < now() - interval '1 day') insert into attempts (bucket) values (${bucket(request, name)})`;
}

/* ---------- Passwords and sessions ---------- */
export function hashPassword(pw) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(pw, salt, 64).toString('hex')}`;
}
export function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(scryptSync(pw, Buffer.from(salt, 'hex'), 64), Buffer.from(hash, 'hex'));
}
export const sameText = (a, b) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

const COOKIE = '__Host-jinjex', DAYS = 14;
const token = request => (request.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';
export async function startSession() {
  const t = randomBytes(32).toString('base64url');
  await sql`with old as (delete from sessions where expires < now()) insert into sessions (token, expires) values (${sha(t)}, now() + make_interval(days => ${DAYS}))`;
  return { 'Set-Cookie': `${COOKIE}=${t}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}` };
}
export async function endSession(request) {
  await sql`delete from sessions where token = ${sha(token(request))}`;
  return { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` };
}
export async function isOwner(request) {
  const t = token(request);
  return !!t && (await sql`select 1 from sessions where token = ${sha(t)} and expires > now()`).length > 0;
}
