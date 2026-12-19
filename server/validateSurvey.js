// Server-side validation of a survey response (the server is the source of truth).
// Question ids and options come from src/survey/questions.js so the lists are not duplicated.
import { P } from '../src/survey/questions.js';

export const MAX_SURVEY_BYTES = 16 * 1024;
export const MIN_SURVEY_MS = 3000;
export const ID_PATTERN = /^[a-z0-9]{8,40}$/;

const MAX_NAME = 120;
const MAX_EMAIL = 160;
const MAX_PHONE = 25;
const MAX_OTRO = 200;
const MAX_OPEN = 2000;
const MAX_HONEYPOT = 200;
const MAX_MS = 7 * 24 * 60 * 60 * 1000;
const SEP = ' | ';
const OTRO = 'Otro';
const OTRO_PREFIX = 'Otro: ';

const KEYS = ['id', 'perfil', 'nombre', 'correo', 'celular', 'autoriza', 'respuestas', 'website', 'ms'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const profileOf = (k) => (typeof k === 'string' ? Object.values(P).find((p) => p.k === k) : undefined);
// Single-line fields: no control characters.
const clean = (s) => !/[\u0000-\u001f\u007f]/.test(s);

// One serialized answer, exactly as Survey.jsx texto() builds it.
function answerOk(q, value) {
  if (typeof value !== 'string') return false;
  if (q.t === 'abierta') return value.length <= MAX_OPEN;

  const parts = value.split(SEP);
  const max = q.t === 'una' ? 1 : (q.max || q.o.length);
  if (parts.length < 1 || parts.length > max) return false;

  const picked = [];
  for (const part of parts) {
    let option = part;
    if (part.startsWith(OTRO_PREFIX)) {
      const text = part.slice(OTRO_PREFIX.length);
      if (!text.trim() || text.length > MAX_OTRO || !clean(text)) return false;
      option = OTRO;
    }
    if (!q.o.includes(option) || picked.includes(option)) return false;
    // A bare "Otro" is never sent: the client requires the text and sends "Otro: <text>".
    if (option === OTRO && part === OTRO) return false;
    picked.push(option);
  }
  // Options that cannot be combined must be alone.
  if (picked.length > 1 && (q.solas || []).some((s) => picked.includes(s))) return false;
  return true;
}

// Returns a list of failing field names (empty when valid). Never includes submitted values.
export function validateSurvey(body) {
  if (!isObj(body)) return ['(root)'];
  const errors = [];
  const bad = (name) => { if (!errors.includes(name)) errors.push(name); };

  for (const k of Object.keys(body)) if (!KEYS.includes(k)) bad('(extra)');
  for (const k of KEYS) if (!own(body, k)) bad(k);

  const text = (k, max) => typeof body[k] === 'string' && body[k].trim() !== '' && body[k].length <= max && clean(body[k]);

  if (own(body, 'id') && !(typeof body.id === 'string' && ID_PATTERN.test(body.id))) bad('id');

  if (own(body, 'nombre') && !(text('nombre', MAX_NAME) && body.nombre.trim().split(/\s+/).length > 1)) bad('nombre');
  if (own(body, 'correo') && !(text('correo', MAX_EMAIL) && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.correo.trim()))) bad('correo');
  if (own(body, 'celular')) {
    const digits = typeof body.celular === 'string' ? body.celular.replace(/\D/g, '').length : 0;
    if (!(text('celular', MAX_PHONE) && /^[+\d\s().-]+$/.test(body.celular.trim()) && digits >= 10 && digits <= 15)) bad('celular');
  }
  if (own(body, 'autoriza') && body.autoriza !== true) bad('autoriza');

  if (own(body, 'website') && !(typeof body.website === 'string' && body.website.length <= MAX_HONEYPOT)) bad('website');
  if (own(body, 'ms') && !(Number.isInteger(body.ms) && body.ms >= 0 && body.ms <= MAX_MS)) bad('ms');

  const profile = own(body, 'perfil') ? profileOf(body.perfil) : undefined;
  if (own(body, 'perfil') && !profile) bad('perfil');

  if (own(body, 'respuestas')) {
    if (!isObj(body.respuestas)) bad('respuestas');
    else if (profile) {
      const ids = profile.q.map((q) => q.id);
      if (Object.keys(body.respuestas).some((k) => !ids.includes(k))) bad('respuestas');
      for (const q of profile.q) {
        if (!own(body.respuestas, q.id) || !answerOk(q, body.respuestas[q.id])) bad(`respuestas.${q.id}`);
      }
    }
  }
  return errors;
}

// Call only on a payload that already passed validateSurvey.
// Bots tend to fill every field and to submit instantly: both are dropped silently by the route.
export const looksLikeSpam = (body) => body.website !== '' || body.ms < MIN_SURVEY_MS;
