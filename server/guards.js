import { COOKIE, getConfig, readCookie, verifySession } from './session.js';

export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }
});

// Generic message on purpose: never say which variable is missing.
export const misconfigured = () => json({ error: 'server_misconfigured' }, 500);

// Reject requests whose Origin (when present) does not match the host they were sent to.
export const checkOrigin = (request) => {
  const origin = request.headers.get('origin');
  if (origin === null) return null;
  const host = request.headers.get('host') || new URL(request.url).host;
  let originHost = null;
  try { originHost = new URL(origin).host; } catch { /* "null" or malformed */ }
  return originHost === host ? null : json({ error: 'forbidden_origin' }, 403);
};

export const checkJsonType = (request) => {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  return type === 'application/json' ? null : json({ error: 'unsupported_media_type' }, 415);
};

// Returns { body } or { res } (an error Response).
export const readJson = async (request, maxBytes) => {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) return { res: json({ error: 'payload_too_large' }, 413) };
  const text = await request.text();
  if (Buffer.byteLength(text) > maxBytes) return { res: json({ error: 'payload_too_large' }, 413) };
  try {
    return { body: JSON.parse(text) };
  } catch {
    return { res: json({ error: 'invalid_json' }, 400) };
  }
};

// Returns null when the request carries a valid session, otherwise the error Response.
export const requireAuth = (request) => {
  const config = getConfig();
  if (!config) return misconfigured();
  return verifySession(config.secret, readCookie(request, COOKIE))
    ? null
    : json({ error: 'unauthorized' }, 401);
};
