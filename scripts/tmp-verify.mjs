import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import assert from 'node:assert';

const vite = await createServer({ plugins: [react()], server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const V = await vite.ssrLoadModule('/src/admin/validate.js');
const S = await vite.ssrLoadModule('/src/admin/schema.js');
const E = await vite.ssrLoadModule('/src/admin/editors.jsx');
const SV = await vite.ssrLoadModule('/server/validate.js');
const React = (await import('react')).default;
const { renderToStaticMarkup } = await import('react-dom/server');

// 1. Schema covers every default key exactly once (and nothing else).
const keys = V.topFields.map((f) => f.key).sort();
assert.deepStrictEqual(keys, Object.keys(SV.defaultContent).sort(), 'schema keys == defaults keys');

// 2. Hydrated defaults normalize to something the server accepts, and the optional column is trimmed.
const h = V.hydrate(null);
const n = V.normalize(h);
assert.deepStrictEqual(SV.validateContent(n), [], 'normalized defaults valid on server');
assert.deepStrictEqual(n, JSON.parse(JSON.stringify(SV.defaultContent)), 'normalized defaults deep-equal data.js');
assert.strictEqual(V.validate(n).count, 0);
// partial / wrong-typed saved content merges per key
const h2 = V.hydrate({ waPhone: '573000000000', hero: 'wrong', bogus: 1, WA: 'x' });
assert.strictEqual(h2.waPhone, '573000000000'); assert.strictEqual(typeof h2.hero, 'object'); assert.ok(!('bogus' in h2) && !('WA' in h2));

// 3. Invalid cases: client rejects the same things the server rejects.
const bad = {
  'mix weight 0': (c) => { c.mix[0][1] = 0; },
  'mix weight text': (c) => { c.mix[0][1] = 'abc'; },
  'mix weight empty': (c) => { c.mix[0][1] = ''; },
  'bad color': (c) => { c.mix[1][0] = 'red'; },
  'http url': (c) => { c.about.linkedinUrl = 'http://x.co'; },
  'bad site url': (c) => { c.footer.siteUrl = 'nope'; },
  'bad email': (c) => { c.footer.contacts[0][2] = 'a@b'; },
  'bad phone': (c) => { c.waPhone = '+57 312'; },
  'oversized': (c) => { c.hero.title = 'x'.repeat(2001); },
  'empty string': (c) => { c.hero.lead = '   '; },
  'empty list': (c) => { c.chips = []; },
  'empty tuple cell': (c) => { c.faqs[0][0] = ''; },
  'session item empty': (c) => { c.sessions[0].items[0][0] = ''; },
  'list too long': (c) => { c.chips = Array(101).fill('x'); }
};
for (const [name, mut] of Object.entries(bad)) {
  const c = V.hydrate(null); mut(c);
  const body = V.normalize(c);
  const v = V.validate(body);
  assert.ok(v.count > 0, `client rejects: ${name}`);
  const sv = SV.validateContent(JSON.parse(JSON.stringify(body)));
  assert.deepStrictEqual(Object.keys(v.fields), sv, `same paths as server: ${name}`);
  console.log('ok', name, '->', Object.entries(v.fields).slice(0, 1).map(([p, m]) => `${p}: ${m}`)[0]);
}
// optional trailing session column left empty is dropped and valid; filled stays
const c3 = V.hydrate(null); c3.sessions[0].items[0][1] = '';
const b3 = V.normalize(c3); assert.strictEqual(b3.sessions[0].items[0].length, 1); assert.strictEqual(V.validate(b3).count, 0);
// heuristics
assert.ok(V.scanWarnings({ faqs: [['q', 'Rentabilidad garantizada del 12%']] }, ['faqs']).length === 1);
assert.strictEqual(V.scanWarnings(V.normalize(V.hydrate(null)), ['faqs', 'pricing', 'closing', 'priceList', 'footer']).length, 0, 'no false positives on defaults');
assert.strictEqual(V.waLink('573127433687', 'Hola, ¿qué tal?'), 'https://wa.me/573127433687?text=' + encodeURIComponent('Hola, ¿qué tal?'));
console.log('validator checks passed');

// 4. SSR render every schema section with defaults, and with an invalid body (errors shown).
const errsOf = (c) => V.validate(V.normalize(c)).fields;
const render = (c, errors) => S.SECTIONS.map((sec) => renderToStaticMarkup(
  React.createElement('div', null, sec.fields.map((f) => React.createElement(E.FieldView, { key: f.key, spec: f, value: c[f.key], path: f.key, errors, onChange() {} })))
));
const htmls = render(h, {});
assert.strictEqual(htmls.length, S.SECTIONS.length); htmls.forEach((x, i) => assert.ok(x.length > 100, S.SECTIONS[i].id));
const all = htmls.join('');
for (const needle of ['Enlaces del menú', 'Mezcla del portafolio', 'Vista previa de la barra', 'Sesión 8', 'Tema 1', 'Pasos del taller', 'Teléfono de WhatsApp', 'Contacto 2']) assert.ok(all.includes(needle), needle);
// every label has an input with matching id
const ids = new Set([...all.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
for (const m of all.matchAll(/for="([^"]+)"/g)) assert.ok(ids.has(m[1]), 'label target exists: ' + m[1]);
const dup = [...all.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.strictEqual(dup.length, ids.size, 'no duplicate ids');
const ch = V.hydrate(null); ch.mix[0][1] = 0; ch.mix[1][0] = 'red'; ch.footer.contacts[0][2] = 'bad'; ch.hero.title = '';
const eh = render(ch, errsOf(ch)).join('');
assert.ok(eh.includes('Escribe un número mayor que 0.') && eh.includes('Usa un color con formato') && eh.includes('Escribe un correo válido') && eh.includes('Este campo es obligatorio.') && eh.includes('aria-invalid="true"'));
console.log('SSR render passed: sections=%d, ids=%d, html=%d bytes', htmls.length, ids.size, all.length);
await vite.close();
