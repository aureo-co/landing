// Throwaway: mock server (dist + fake /api) and Chrome DevTools smoke test for the admin.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { spawn } from 'node:child_process';

const dist = path.resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const state = { authed: false, saved: null, putCount: 0, expireNextPut: true, published: true };
const send = (res, status, obj, extra = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...extra }); res.end(JSON.stringify(obj)); };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => {
      if (url.pathname === '/api/login') { const ok = JSON.parse(b || '{}').password === 'secret'; state.authed = ok; return ok ? send(res, 200, { ok: true }) : send(res, 401, { error: 'invalid_credentials' }); }
      if (url.pathname === '/api/logout') { state.authed = false; return send(res, 200, { ok: true }); }
      if (!state.authed) return send(res, 401, { error: 'unauthorized' });
      if (req.method === 'GET') return send(res, 200, { content: state.saved });
      if (state.expireNextPut) { state.expireNextPut = false; state.authed = false; return send(res, 401, { error: 'unauthorized' }); }
      state.putCount++; state.saved = JSON.parse(b);
      return send(res, 200, state.published ? { ok: true, published: true } : { ok: true, published: false, warning: 'Content saved, but the deploy hook call failed: no rebuild was triggered.' });
    });
    return;
  }
  const f = path.join(dist, url.pathname === '/admin' ? 'admin.html' : url.pathname === '/' ? 'index.html' : url.pathname);
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(4173, r));

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=/tmp/aureo-chrome', '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch('http://127.0.0.1:9333/json')).json(); if (targets.length) break; } catch { /* retry */ } await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails)); return r.result.result.value; };
const until = async (expr, label) => { for (let i = 0; i < 60; i++) { if (await ev(expr)) return; await sleep(100); } throw new Error('timeout: ' + label); };
const shot = async (file) => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); };
const setVal = (sel, v) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const p = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value').set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
const click = (expr) => ev(`(${expr}).click()`);
const saveBtn = `[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Guardar cambios')`;

const errors = [];
await cdp('Runtime.enable'); await cdp('Page.enable');
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description || '')); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error ' + JSON.stringify(d.params.args.map((a) => a.value || a.description))); });

try {
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: 'http://127.0.0.1:4173/admin' });
  // 1. Not authed -> login form with labelled password
  await until(`!!document.querySelector('#pw')`, 'login');
  assert.strictEqual(await ev(`document.querySelector('label[for=pw]').textContent`), 'Contraseña');
  assert.strictEqual(await ev(`document.querySelector('meta[name=robots]').content`), 'noindex, nofollow');
  // wrong password -> inline error
  await setVal('#pw', 'nope'); await click(`document.querySelector('form button[type=submit]')`);
  await until(`document.querySelector('#pw-e')`, 'login error');
  console.log('login error:', await ev(`document.querySelector('#pw-e').textContent`));
  await setVal('#pw', 'secret'); await click(`document.querySelector('form button[type=submit]')`);
  await until(`document.querySelector('.admin')`, 'editor');
  assert.strictEqual(await ev(`${saveBtn}.disabled`), true, 'save disabled when clean');
  assert.strictEqual(await ev(`document.querySelectorAll('section.sec').length`), 15);
  await shot('/tmp/admin-1440.png');

  // 2. Edit -> dirty, save enabled; beforeunload registered (indirect: state text)
  await setVal('#f-hero-title', 'Título nuevo de prueba');
  await until(`document.querySelector('.state').textContent.includes('Cambios sin guardar')`, 'dirty');
  assert.strictEqual(await ev(`${saveBtn}.disabled`), false);
  // invalid: empty -> save disabled + inline error + summary
  await setVal('#f-hero-lead', '');
  await until(`document.querySelector('#f-hero-lead-e')`, 'inline err');
  assert.strictEqual(await ev(`${saveBtn}.disabled`), true);
  console.log('summary:', await ev(`document.querySelector('.notice.err').textContent`));
  assert.ok(await ev(`!!document.querySelector('.side .badge-e')`), 'sidebar error badge');
  // restore the section default via confirm
  await click(`document.querySelector('#sec-hero .restore')`);
  await until(`document.querySelector('.confirm')`, 'confirm');
  await click(`document.querySelector('.confirm .danger')`);
  await until(`!document.querySelector('#f-hero-lead-e')`, 'restored');
  assert.ok((await ev(`document.querySelector('#f-hero-title').value`)).startsWith('Diseña tu ruta'));
  assert.strictEqual(await ev(`${saveBtn}.disabled`), true, 'restored == saved defaults -> not dirty');
  // 3. list ops: add/reorder/remove on chips + mix weight
  await setVal('#f-hero-title', 'Título editado');
  await click(`document.querySelector('#sec-hero .btn-s:not(.restore)')`);
  await until(`document.querySelectorAll('#f-chips li').length === 5`, 'chip added');
  assert.strictEqual(await ev(`document.activeElement.tagName`), 'INPUT', 'focus moves to new item');
  assert.strictEqual(await ev(`${saveBtn}.disabled`), true, 'empty new chip -> invalid');
  await setVal('#f-chips-4', 'Etiqueta nueva');
  await click(`document.querySelector('[aria-label="Subir etiqueta 5"]')`);
  await until(`document.querySelector('#f-chips-3').value === 'Etiqueta nueva'`, 'moved up');
  await setVal('#f-mix-0-1', '0'); await until(`document.querySelector('#f-mix-0-1-e')`, 'mix err');
  await setVal('#f-mix-0-1', '40');
  await until(`!document.querySelector('#f-mix-0-1-e')`, 'mix ok');
  await setVal('#f-waPhone', '3000'); await until(`document.querySelector('#f-waPhone-e')`, 'phone err');
  await setVal('#f-waPhone', '573001112233');
  await until(`document.querySelector('.link-p')?.textContent.startsWith('https://wa.me/573001112233?text=')`, 'wa preview');
  await shot('/tmp/admin-1440-edited.png');

  // 4. Save -> first PUT answers 401 (expired): login shown WITHOUT losing edits, then auto retry
  await click(saveBtn);
  await until(`document.querySelector('#pw') && document.body.textContent.includes('Tu sesión terminó')`, 'expired login');
  await setVal('#pw', 'secret'); await click(`document.querySelector('form button[type=submit]')`);
  await until(`document.body.textContent.includes('Guardado. La publicación puede tardar uno o dos minutos')`, 'saved after relogin');
  assert.strictEqual(state.putCount, 1);
  assert.strictEqual(state.saved.hero.title, 'Título editado');
  assert.strictEqual(state.saved.chips[3], 'Etiqueta nueva');
  assert.strictEqual(state.saved.mix[0][1], 40); assert.strictEqual(typeof state.saved.mix[0][1], 'number');
  assert.strictEqual(state.saved.waPhone, '573001112233');
  assert.strictEqual(Object.keys(state.saved).length, 33 - 0 || 1);
  console.log('saved keys:', Object.keys(state.saved).length);
  assert.ok((await ev(`document.querySelector('.state').textContent`)).includes('Todo guardado'));
  assert.strictEqual(await ev(`${saveBtn}.disabled`), true);

  // 5. published:false -> prominent warning
  state.published = false;
  await setVal('#f-hero-badge', 'Cohorte #19 · Inicia el 18 de noviembre!');
  await click(saveBtn);
  await until(`document.body.textContent.includes('NO publicado')`, 'warn');
  console.log('warn:', await ev(`document.querySelector('[aria-live=polite] .notice').textContent`).then((t) => t.slice(0, 120)));
  // 6. Reload -> GET returns saved content merged
  await cdp('Page.reload'); await until(`document.querySelector('#f-hero-title')`, 'reload');
  assert.strictEqual(await ev(`document.querySelector('#f-hero-title').value`), 'Título editado');
  // 7. Logout
  await click(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Salir'))`);
  await until(`document.querySelector('#pw')`, 'logged out');

  // 8. Mobile 390: no horizontal overflow, targets >= 44px, screenshot
  await setVal('#pw', 'secret'); await click(`document.querySelector('form button[type=submit]')`); await until(`document.querySelector('.admin')`, 'editor again');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(300);
  console.log('overflow-x at 390:', await ev(`document.documentElement.scrollWidth - document.documentElement.clientWidth`));
  console.log('small targets:', await ev(`JSON.stringify([...document.querySelectorAll('button,a,input:not([type=hidden]),textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || (e.tagName !== 'INPUT' && e.tagName !== 'TEXTAREA' && r.width < 43.5)); }).slice(0, 8).map(e => e.tagName + ' ' + (e.getAttribute('aria-label') || e.textContent.slice(0, 30)) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)))`));
  await shot('/tmp/admin-390.png');
  // landing still loads
  await cdp('Page.navigate', { url: 'http://127.0.0.1:4173/' }); await until(`document.querySelector('h1')?.textContent.includes('Diseña tu ruta')`, 'landing');
  console.log('landing ok; page errors:', errors.length ? errors : 'none');
} finally {
  chrome.kill(); server.close();
}
