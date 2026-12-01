import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'aureo_admin';
export const SESSION_SECONDS = 8 * 60 * 60;

// Returns null when the server is not configured safely (callers must fail closed).
export const getConfig = () => {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!password || !secret || secret.length < 32) return null;
  return { password, secret };
};

const digest = (s) => createHash('sha256').update(String(s)).digest();

// Fixed-length digests, so neither the content nor the length of the password leaks.
export const passwordMatches = (given, expected) => timingSafeEqual(digest(given), digest(expected));

const b64 = (buf) => Buffer.from(buf).toString('base64url');
const mac = (secret, data) => createHmac('sha256', secret).update(data).digest();

export const signSession = (secret, now = Date.now()) => {
  const payload = b64(JSON.stringify({ exp: Math.floor(now / 1000) + SESSION_SECONDS }));
  return `${payload}.${b64(mac(secret, payload))}`;
};

export const verifySession = (secret, token, now = Date.now()) => {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const given = Buffer.from(sig, 'base64url');
  const expected = mac(secret, payload);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isFinite(exp) && exp * 1000 > now;
  } catch {
    return false;
  }
};

export const readCookie = (request, name) => {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
};

const FLAGS = 'Path=/; HttpOnly; Secure; SameSite=Strict';
export const sessionCookie = (token) => `${COOKIE}=${token}; Max-Age=${SESSION_SECONDS}; ${FLAGS}`;
export const clearCookie = () => `${COOKIE}=; Max-Age=0; ${FLAGS}`;
