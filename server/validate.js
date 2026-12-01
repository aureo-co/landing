// Server-side validation of the content object. The expected shape is derived from the
// defaults in src/data.js (same set of exports as src/content.js, minus the derived WA).
// src/content.js is not imported because it relies on Vite's import.meta.glob.
import * as Defaults from '../src/data.js';

const { WA: _WA, ...defaults } = Defaults;

export const defaultContent = defaults;
export const MAX_BYTES = 100 * 1024;
export const MAX_ITEMS = 100;
export const MAX_STRING = 2000;
const MAX_ERRORS = 50;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const httpsUrl = (v) => { try { return new URL(v).protocol === 'https:'; } catch { return false; } };

// Extra rules keyed by rule path: "[]" = any list index, "[n]" = tuple position n, ".k" = object key.
const STRING_RULES = {
  'mix[][0]': (v) => /^#[0-9A-Fa-f]{6}$/.test(v),
  'about.linkedinUrl': httpsUrl,
  'footer.siteUrl': httpsUrl,
  'footer.contacts[][2]': (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  waPhone: (v) => /^\d{8,15}$/.test(v)
};
const NUMBER_RULES = {
  'mix[][1]': (v) => v > 0
};

// samples: every default value found at this position (lists contribute all of their items).
function check(samples, value, path, rule, errors, inList = false) {
  if (errors.length >= MAX_ERRORS) return;
  const fail = () => errors.push(path.slice(0, 120));
  const sample = samples[0];

  if (typeof sample === 'string') {
    if (typeof value !== 'string') return fail();
    const t = value.trim();
    if (t.length > MAX_STRING || (t === '' && !samples.some((s) => s === ''))) return fail();
    if (STRING_RULES[rule] && !STRING_RULES[rule](t)) fail();
    return;
  }
  if (typeof sample === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fail();
    if (NUMBER_RULES[rule] && !NUMBER_RULES[rule](value)) fail();
    return;
  }
  if (Array.isArray(sample)) {
    if (!Array.isArray(value)) return fail();
    if (inList) {
      // Tuple: length must match one of the default tuples; each position is typed like the defaults.
      if (!samples.some((s) => s.length === value.length)) return fail();
      value.forEach((v, i) => check(
        samples.filter((s) => i < s.length).map((s) => s[i]), v, `${path}[${i}]`, `${rule}[${i}]`, errors
      ));
      return;
    }
    // List: variable length (1..MAX_ITEMS), every item shaped like the default items.
    if (value.length < 1 || value.length > MAX_ITEMS) return fail();
    const items = samples.flat();
    value.forEach((v, i) => check(items, v, `${path}[${i}]`, `${rule}[]`, errors, true));
    return;
  }
  if (isObj(sample)) {
    if (!isObj(value)) return fail();
    const keys = Object.keys(sample);
    for (const k of Object.keys(value)) if (!keys.includes(k)) errors.push(`${path}.${k}`.slice(0, 120));
    for (const k of keys) {
      if (!own(value, k)) errors.push(`${path}.${k}`);
      else check(samples.map((s) => s[k]), value[k], `${path}.${k}`, `${rule}.${k}`, errors);
    }
    return;
  }
  fail();
}

// Returns a list of failing field paths (empty when valid). Never includes submitted values.
export function validateContent(body) {
  if (!isObj(body)) return ['(root)'];
  const errors = [];
  for (const k of Object.keys(body)) {
    if (!own(defaults, k)) errors.push(k.slice(0, 120));
    else check([defaults[k]], body[k], k, k, errors);
  }
  return errors.slice(0, MAX_ERRORS);
}
