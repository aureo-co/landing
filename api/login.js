import { getConfig, passwordMatches, sessionCookie, signSession } from '../server/session.js';
import { checkJsonType, checkOrigin, json, misconfigured, readJson } from '../server/guards.js';

// Best-effort throttle: in-memory and PER FUNCTION INSTANCE. On serverless, instances are
// short-lived and parallel, so this only slows down naive brute force; it is not a hard limit.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const FAIL_DELAY_MS = 500;
const fails = new Map();

const clientIp = (request) => (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  || request.headers.get('x-real-ip') || 'unknown';

const recent = (ip, now) => {
  const list = (fails.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length) fails.set(ip, list); else fails.delete(ip);
  if (fails.size > 1000) fails.clear();
  return list;
};

export async function POST(request) {
  const config = getConfig();
  if (!config) return misconfigured();
  const bad = checkOrigin(request) || checkJsonType(request);
  if (bad) return bad;

  const ip = clientIp(request);
  if (recent(ip, Date.now()).length >= MAX_FAILS) {
    return json({ error: 'too_many_attempts' }, 429, { 'Retry-After': String(WINDOW_MS / 1000) });
  }

  const { body, res } = await readJson(request, 1024);
  if (res) return res;

  const ok = typeof body?.password === 'string' && passwordMatches(body.password, config.password);
  if (!ok) {
    fails.set(ip, [...recent(ip, Date.now()), Date.now()]);
    await new Promise((r) => setTimeout(r, FAIL_DELAY_MS));
    return json({ error: 'invalid_credentials' }, 401);
  }
  fails.delete(ip);
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(signSession(config.secret)) });
}
