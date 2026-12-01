// Client-side normalization and validation for the admin.
// Validation reuses server/validate.js (pure JS, no Node APIs), so the client and the server
// apply exactly the same rules. The server stays the source of truth for the final decision.
import * as Defaults from '../data.js';
import { validateContent, MAX_ITEMS, MAX_STRING } from '../../server/validate.js';
import { SECTIONS } from './schema.js';

const { WA: _WA, ...defaults } = Defaults;
export const defaultContent = defaults;
export { MAX_ITEMS, MAX_STRING };

const clone = (v) => JSON.parse(JSON.stringify(v));
const sameType = (a, b) => Array.isArray(a) === Array.isArray(b) && typeof a === typeof b;
const lastOptional = (spec) => spec.cols[spec.cols.length - 1].optional;
export const topFields = SECTIONS.flatMap((s) => s.fields);

// Applies `leaf(spec, value)` to text/long/list/tuples/mix values, recursing through objects and sessions.
function mapField(spec, v, leaf) {
  if (spec.type === 'object') return Object.fromEntries(spec.fields.map((f) => [f.key, mapField(f, v[f.key], leaf)]));
  if (spec.type === 'sessions') return v.map((item) => mapField({ type: 'object', fields: spec.fields }, item, leaf));
  return leaf(spec, v);
}

// Saved content (possibly partial) merged over the defaults per top-level key, ready for editing.
// Optional trailing tuple columns that were omitted are padded with '' so every row has all inputs.
export function hydrate(saved) {
  const src = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  const base = Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, k in src && sameType(v, src[k]) ? src[k] : v]));
  const pad = (spec, v) => {
    if (spec.type !== 'tuples' || !lastOptional(spec)) return v;
    return v.map((row) => (row.length < spec.cols.length ? [...row, ''] : row));
  };
  return clone(Object.fromEntries(topFields.map((f) => [f.key, mapField(f, base[f.key], pad)])));
}

// Trims strings, converts mix weights to numbers and drops empty optional trailing columns.
// The result is exactly what gets validated and sent.
export function normalize(content) {
  const norm = (spec, v) => {
    if (spec.type === 'text' || spec.type === 'long') return String(v).trim();
    if (spec.type === 'list') return v.map((x) => String(x).trim());
    if (spec.type === 'mix') return v.map((row) => [String(row[0]).trim(), typeof row[1] === 'string' ? (row[1].trim() === '' ? NaN : Number(row[1])) : row[1], String(row[2]).trim(), String(row[3]).trim()]);
    return v.map((row) => {
      const r = row.map((x) => String(x).trim());
      return lastOptional(spec) && r[r.length - 1] === '' ? r.slice(0, -1) : r;
    });
  };
  return Object.fromEntries(topFields.map((f) => [f.key, mapField(f, content[f.key], norm)]));
}

// Path tokens: "mix[0][1]" -> ['mix', 0, 1]; "footer.contacts[0][2]" -> ['footer', 'contacts', 0, 2].
const tokens = (path) => [...path.matchAll(/[^.[\]]+/g)].map((m) => (/^\d+$/.test(m[0]) ? Number(m[0]) : m[0]));
const valueAt = (obj, path) => tokens(path).reduce((o, k) => (o == null ? undefined : o[k]), obj);
// "mix[2][1]" -> "mix[][1]" (the key used by the server's extra rules).
const rulePath = (path) => path.replace(/\[\d+\]\[(\d+)\]$/, '[][$1]');

const MESSAGES = {
  'mix[][0]': 'Usa un color con formato #RRGGBB (por ejemplo #C9A45C).',
  'mix[][1]': 'Escribe un número mayor que 0.',
  'about.linkedinUrl': 'Escribe una URL válida que empiece por https://',
  'footer.siteUrl': 'Escribe una URL válida que empiece por https://',
  'footer.contacts[][2]': 'Escribe un correo válido (nombre@dominio.co).',
  waPhone: 'Escribe solo dígitos, de 8 a 15, con el indicativo del país y sin "+".'
};

export function messageFor(path, body) {
  const v = valueAt(body, path);
  if (typeof v === 'string' && v.trim() === '') return 'Este campo es obligatorio.';
  if (typeof v === 'string' && v.length > MAX_STRING) return `Máximo ${MAX_STRING} caracteres.`;
  if (Array.isArray(v)) return `Agrega entre 1 y ${MAX_ITEMS} elementos.`;
  return MESSAGES[rulePath(path)] || 'Este valor no es válido.';
}

// Returns { fields: { path: message }, count } for a normalized body.
export function validate(body) {
  const paths = validateContent(body);
  return { fields: Object.fromEntries(paths.map((p) => [p, messageFor(p, body)])), count: paths.length };
}

// Soft (non-blocking) heuristics: percentages or "guaranteed return" wording in sensitive copy.
const RISKY = /\d\s?%|garantizad[oa]s?|rentabilidad(es)?\s+(asegurada|garantizada)s?|retorno(s)?\s+(asegurado|garantizado)s?|sin\s+riesgo/i;
export function scanWarnings(body, keys) {
  const found = [];
  const walk = (v, path) => {
    if (typeof v === 'string') { if (RISKY.test(v)) found.push(path); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
  };
  keys.forEach((k) => walk(body[k], k));
  return found;
}

export const waLink = (phone, message) => `https://wa.me/${phone}?text=` + encodeURIComponent(message);
