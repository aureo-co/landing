import { clearCookie } from '../server/session.js';
import { checkOrigin, json } from '../server/guards.js';

export async function POST(request) {
  const bad = checkOrigin(request);
  if (bad) return bad;
  return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() });
}
