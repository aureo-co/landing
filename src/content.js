import * as Defaults from './data.js';

// Saved content is generated at build time by scripts/fetch-content.mjs (empty object when none).
const mods = import.meta.glob('./content.generated.json', { eager: true });
const saved = mods['./content.generated.json']?.default ?? {};

// WA is derived from waPhone + waMessage, so it is never stored or merged.
const { WA: _WA, ...defaults } = Defaults;

const sameType = (a, b) => Array.isArray(a) === Array.isArray(b) && typeof a === typeof b;

export const merge = (base, over) => Object.fromEntries(
  Object.entries(base).map(([k, v]) => [k, k in over && sameType(v, over[k]) ? over[k] : v])
);

export const defaultContent = defaults;

const c = merge(defaults, saved);
c.WA = `https://wa.me/${c.waPhone}?text=` + encodeURIComponent(c.waMessage);

export default c;
