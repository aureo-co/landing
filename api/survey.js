import { put } from '@vercel/blob';
import { checkJsonType, checkOrigin, json, misconfigured, readJson } from '../server/guards.js';
import { MAX_SURVEY_BYTES, looksLikeSpam, validateSurvey } from '../server/validateSurvey.js';

// Public route: it only writes. It never reads or lists, and never says whether an id already exists.

// Best-effort throttle: in-memory and PER FUNCTION INSTANCE (see api/login.js). It only slows down
// naive floods; it is not a hard limit.
const MAX_REQUESTS = 30;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map();

const clientIp = (request) => (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  || request.headers.get('x-real-ip') || 'unknown';

const tooMany = (ip, now) => {
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.size > 1000) hits.clear();
  if (list.length >= MAX_REQUESTS) { hits.set(ip, list); return true; }
  hits.set(ip, [...list, now]);
  return false;
};

export async function POST(request) {
  // Fail closed when the storage token is missing.
  if (!process.env.BLOB_READ_WRITE_TOKEN) return misconfigured();

  // Browsers always send Origin on a POST, so a missing one is rejected here (stricter than the admin routes).
  if (request.headers.get('origin') === null) return json({ error: 'forbidden_origin' }, 403);
  const bad = checkOrigin(request) || checkJsonType(request);
  if (bad) return bad;

  if (tooMany(clientIp(request), Date.now())) {
    return json({ error: 'too_many_requests' }, 429, { 'Retry-After': String(WINDOW_MS / 1000) });
  }

  const { body, res } = await readJson(request, MAX_SURVEY_BYTES);
  if (res) return res;
  const fields = validateSurvey(body);
  if (fields.length) return json({ error: 'validation_failed', fields }, 400);

  // Bots: answer as if it worked so they learn nothing, but store nothing.
  if (looksLikeSpam(body)) return json({ ok: true });

  const record = {
    id: body.id,
    perfil: body.perfil,
    nombre: body.nombre.trim(),
    correo: body.correo.trim(),
    celular: body.celular.trim(),
    autoriza: true,
    respuestas: body.respuestas,
    receivedAt: new Date().toISOString()
  };

  try {
    // Upsert by id: a retry after a timeout overwrites the same file instead of creating a duplicate.
    await put(`survey/${record.id}.json`, JSON.stringify(record), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json'
    });
  } catch (err) {
    console.error('[survey] POST storage error:', err && err.name, err && err.message);
    return json({ error: 'storage_error' }, 502);
  }
  return json({ ok: true });
}
