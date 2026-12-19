import { useEffect, useRef, useState } from 'react';
import { ENDPOINT, P } from './questions.js';

const KEY = 'cimiento-encuesta-2';
const CAMPOS = ['nombre', 'correo', 'celular'];
const ISO = 'M103 10V32Q103 42 94 47L36 77Q24 83 24 100V120Q24 129 13 133Q13 118 9 102V80Q9 59 30 50ZM103 57.5V88L57 112Q48 117 48 129V136Q40 135 35 126V103Q35 94 43 90ZM103 103V128Q103 134 94 136.5L64 143.5H57V135Q57 128 63 124Z';
const LOGO = '/brand/logo/cimiento-horizontal-color-fondo-oscuro.svg';

const DIA = 24 * 60 * 60 * 1000;
// web: honeypot (people never see it, bots fill it). t0: when the survey started, for the time-to-complete check.
const vacio = () => ({ perfil: null, i: 0, r: {}, id: null, en: false, web: '', t0: 0, c: { nombre: '', correo: '', celular: '' } });
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const porEnlace = () => { const h = location.hash.slice(1); return Object.hasOwn(P, h) ? h : null; };
const guardar = (s) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ } };
const cargar = () => {
  try {
    const g = JSON.parse(sessionStorage.getItem(KEY));
    if (g && g.r && g.c && (!g.perfil || (Object.hasOwn(P, g.perfil) && P[g.perfil].q[g.i]))) return g;
  } catch (e) { /* ignore corrupt storage */ }
  return null;
};
const arranque = () => {
  const g = cargar() || vacio();
  const h = porEnlace();
  if (g.en && g.perfil && (!h || h === g.perfil)) return { s: g, view: 'encuesta' };
  const base = h && h !== g.perfil ? { ...g, perfil: null, i: 0, r: {}, id: null } : g;
  return { s: { ...base, en: false }, view: 'portada' };
};
const texto = (q, r) => {
  const a = r[q.id];
  if (!a) return '';
  if (q.t === 'abierta') return a.txt.trim();
  // "|" is the separator between options on the server, so it cannot appear inside the free text.
  return a.v.map((v) => (v === 'Otro' && a.otro.trim() ? 'Otro: ' + a.otro.trim().replaceAll('|', '/') : v)).join(' | ');
};

const Logo = ({ cls = '' }) => <img src={LOGO} alt="Cimiento Invest" width="1003" height="271" className={`sv-logo ${cls}`} />;

export default function Survey() {
  const init = useRef(null);
  if (!init.current) init.current = arranque();
  const [s, setS] = useState(init.current.s);
  const [view, setView] = useState(init.current.view);
  const [sel, setSel] = useState(init.current.s.perfil || porEnlace());
  const [permiso, setPermiso] = useState(false);
  const [errs, setErrs] = useState({});
  const [aviso, setAviso] = useState('');
  const [sending, setSending] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [fin, setFin] = useState(null);
  const [copiado, setCopiado] = useState('');
  const foco = useRef(false);

  useEffect(() => { guardar(s); }, [s]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!foco.current) return;
    foco.current = false;
    document.getElementById(view === 'fin' ? 'ft' : 'leg')?.focus({ preventScroll: true });
  }, [view, s.i]);

  useEffect(() => {
    const onHash = () => { const h = porEnlace(); if (h && view === 'portada') setSel(h); };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, [view]);

  const portada = () => {
    setS((p) => ({ ...p, en: false }));
    setSel(s.perfil || porEnlace());
    setErrs({});
    setView('portada');
  };

  /* ── Portada ── */
  const REGLAS = {
    nombre: () => (s.c.nombre.trim().split(/\s+/).length > 1 ? '' : 'Escribe tu nombre y apellido.'),
    correo: () => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.c.correo.trim()) ? '' : 'Escribe un correo válido, como nombre@correo.com.'),
    celular: () => {
      const t = s.c.celular.trim(), n = t.replace(/\D/g, '').length;
      return /^[+\d\s().-]+$/.test(t) && n >= 10 && n <= 15 ? '' : 'Escribe tu celular con los 10 dígitos.';
    },
    perfil: () => (sel ? '' : 'Elige la frase que te describe.'),
    permiso: () => (permiso ? '' : 'Necesitamos tu autorización para guardar las respuestas.')
  };
  const setCampo = (k, v) => {
    setS((p) => ({ ...p, c: { ...p.c, [k]: v } }));
    if (errs[k]) setErrs((e) => ({ ...e, [k]: '' }));
  };
  const clearErr = (k) => { if (errs[k]) setErrs((e) => ({ ...e, [k]: '' })); };
  const empezar = (e) => {
    e.preventDefault();
    const next = {};
    Object.keys(REGLAS).forEach((k) => { next[k] = REGLAS[k](); });
    setErrs(next);
    const malo = Object.keys(next).find((k) => next[k]);
    if (malo) {
      document.getElementById(malo === 'perfil' ? 'p-' + Object.keys(P)[0] : malo)?.focus();
      return;
    }
    const c = { nombre: s.c.nombre.trim(), correo: s.c.correo.trim(), celular: s.c.celular.trim() };
    setS((p) => (p.perfil !== sel || !p.id ? { ...p, c, perfil: sel, i: 0, r: {}, id: nuevoId(), t0: Date.now(), en: true } : { ...p, c, en: true }));
    setAviso('');
    setFallo(false);
    foco.current = true;
    setView('encuesta');
  };

  /* ── Preguntas ── */
  const qs = s.perfil ? P[s.perfil].q : [];
  const q = qs[s.i];
  const a = q ? (s.r[q.id] || { v: [], otro: '', txt: '' }) : null;
  const setA = (patch) => { setAviso(''); setS((p) => ({ ...p, r: { ...p.r, [q.id]: { ...a, ...patch } } })); };
  const elige = (o, checked) => {
    if (q.t === 'una') { setA({ v: [o] }); return; }
    const so = q.solas || [];
    setA({ v: checked ? [...a.v.filter((x) => !(so.includes(o) || so.includes(x))), o] : a.v.filter((x) => x !== o) });
    if (checked && o === 'Otro') setTimeout(() => document.getElementById('otro-caja')?.scrollIntoView({ block: 'center' }), 0);
  };
  const atras = () => {
    setAviso('');
    setFallo(false);
    if (s.i) { foco.current = true; setS((p) => ({ ...p, i: p.i - 1 })); } else portada();
  };
  const siguiente = (e) => {
    e.preventDefault();
    if (sending) return;
    if (q.t !== 'abierta' && !a.v.length) { setAviso(q.t === 'una' ? 'Elige una opción para seguir.' : 'Elige al menos una opción para seguir.'); return; }
    if (a.v.includes('Otro') && !a.otro.trim()) { setAviso('Escribe cuál es esa otra opción para seguir.'); document.getElementById('otro')?.focus(); return; }
    setFallo(false);
    if (s.i < qs.length - 1) { foco.current = true; setS((p) => ({ ...p, i: p.i + 1 })); } else enviar();
  };

  async function enviar() {
    const p = P[s.perfil];
    if (ENDPOINT) {
      setSending(true);
      setAviso('');
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 25000);
      try {
        const ms = Math.round(Math.min(Date.now() - (s.t0 || 0), 6 * DIA));
        const res = await fetch(ENDPOINT, {
          method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: s.id, perfil: p.k, nombre: s.c.nombre, correo: s.c.correo, celular: s.c.celular, autoriza: true, website: s.web || '', ms, respuestas: Object.fromEntries(p.q.map((x) => [x.id, texto(x, s.r)])) })
        });
        const j = await res.json();
        if (!j.ok) throw new Error('rechazado');
      } catch (err) {
        setAviso('No pudimos guardar tus respuestas. Revisa tu conexión y vuelve a intentarlo. No perdiste nada de lo que marcaste.');
        setFallo(true);
        return;
      } finally {
        clearTimeout(tm);
        setSending(false);
      }
    }
    const C = [['Nombre completo', s.c.nombre], ['Correo', s.c.correo], ['Celular', s.c.celular]];
    const R = p.q.map((x) => [`${x.id}. ${x.p}`, texto(x, s.r)]);
    setFin({
      title: ENDPOINT ? 'Gracias por responder' : 'Así termina la encuesta',
      msg: ENDPOINT
        ? 'Recibimos tus respuestas. Nos ayudan a entender cómo decide la gente sobre su dinero y qué le serviría de verdad. Ya puedes cerrar esta página.'
        : 'Esta es la versión de revisión, así que no se guardó nada. Abajo está lo que habría llegado a tu hoja de cálculo.',
      review: !ENDPOINT,
      rows: [...C, ...R.map(([h, t]) => [h, t.replaceAll(' | ', '\n') || 'Sin respuesta'])],
      copy: C.map(([x, y]) => x + ': ' + y).join('\n') + '\n\n' + R.map(([h, t]) => `${h}\n${t || 'Sin respuesta'}`).join('\n\n')
    });
    setS(vacio());
    setPermiso(false);
    foco.current = true;
    setView('fin');
  }

  const copiar = async () => {
    try { await navigator.clipboard.writeText(fin.copy); setCopiado('Copiado'); } catch (e) { setCopiado('No se pudo copiar'); }
    setTimeout(() => setCopiado(''), 2000);
  };

  const banner = !ENDPOINT && <p className="sv-prueba">Versión de revisión: puedes responderla completa, pero las respuestas todavía no se guardan.</p>;

  if (view === 'portada') {
    return (
      <div className="sv">
        {banner}
        <header className="sv-hero">
          <svg className="sv-fondo" viewBox="9 10 94 133.5" aria-hidden="true"><path d={ISO} /></svg>
          <div className="sv-in"><a href="/" className="sv-home" aria-label="Cimiento Invest, ir al inicio"><Logo /></a></div>
          <div className="sv-in sv-cols">
            <div>
              <h1>¿Cómo decides qué hacer con tu dinero?</h1>
              <p className="sv-intro">Queremos entender qué lleva a una persona a invertir, o a no hacerlo. Cuéntanos lo que has hecho de verdad. No hay respuestas correctas.</p>
            </div>
            <form className="sv-datos" noValidate onSubmit={empezar}>
              <h2>Primero, cuéntanos quién eres</h2>
              <div className="sv-campo">
                <label htmlFor="nombre">Nombre completo</label>
                <input className="sv-texto" id="nombre" name="name" autoComplete="name" maxLength={120} value={s.c.nombre} onChange={(e) => setCampo('nombre', e.target.value)} aria-invalid={!!errs.nombre} aria-describedby="e-nombre" />
                <p className="sv-error" id="e-nombre">{errs.nombre}</p>
              </div>
              <div className="sv-par">
                <div className="sv-campo">
                  <label htmlFor="correo">Correo</label>
                  <input className="sv-texto" id="correo" name="email" type="email" inputMode="email" autoComplete="email" maxLength={160} value={s.c.correo} onChange={(e) => setCampo('correo', e.target.value)} aria-invalid={!!errs.correo} aria-describedby="e-correo" />
                  <p className="sv-error" id="e-correo">{errs.correo}</p>
                </div>
                <div className="sv-campo">
                  <label htmlFor="celular">Celular</label>
                  <input className="sv-texto" id="celular" name="tel" type="tel" inputMode="tel" autoComplete="tel" maxLength={25} value={s.c.celular} onChange={(e) => setCampo('celular', e.target.value)} aria-invalid={!!errs.celular} aria-describedby="e-celular" />
                  <p className="sv-error" id="e-celular">{errs.celular}</p>
                </div>
              </div>
              <div className="sv-web" aria-hidden="true">
                <label htmlFor="ref-extra">Deja este campo vacío</label>
                <input id="ref-extra" name="ref-extra" type="text" tabIndex={-1} autoComplete="off" maxLength={200} value={s.web || ''} onChange={(e) => setS((p) => ({ ...p, web: e.target.value }))} />
              </div>
              <h2 id="hp">¿Cuál de estas frases te describe?</h2>
              <div className="sv-ops" role="radiogroup" aria-labelledby="hp" aria-describedby="e-perfil">
                {Object.entries(P).map(([h, p]) => (
                  <label key={h} className="sv-op">
                    <input type="radio" name="perfil" id={`p-${h}`} value={h} checked={sel === h} onChange={() => { setSel(h); clearErr('perfil'); }} />
                    <span>{p.n}</span>
                  </label>
                ))}
              </div>
              <p className="sv-error" id="e-perfil">{errs.perfil}</p>
              <label className="sv-permiso">
                <input type="checkbox" id="permiso" checked={permiso} onChange={(e) => { setPermiso(e.target.checked); clearErr('permiso'); }} aria-describedby="e-permiso" />
                <span>Autorizo a Cimiento Invest a guardar mis datos y respuestas para esta investigación, y a contactarme sobre ella.</span>
              </label>
              <p className="sv-error" id="e-permiso">{errs.permiso}</p>
              <button className="sv-btn" type="submit">Empezar la encuesta</button>
            </form>
          </div>
        </header>
        <section className="sv-claro">
          <div>
            <div><h3>Toma unos tres minutos</h3><p>Son tus datos y de 4 a 8 preguntas según tu caso. Casi todas se responden eligiendo una opción.</p></div>
            <div><h3>Para qué pedimos tus datos</h3><p>Para saber quién respondió y poder contactarte sobre esta investigación.</p></div>
            <div><h3>No te compromete a nada</h3><p>Es una investigación. Responder no es una solicitud ni una recomendación de inversión.</p></div>
          </div>
        </section>
        <footer className="sv-foot">
          <div><strong>Construye tu futuro financiero.</strong><p>Toda inversión implica riesgo. Esta encuesta no ofrece ni promete rentabilidades.</p></div>
        </footer>
      </div>
    );
  }

  if (view === 'encuesta' && q) {
    const lleno = q.max && a.v.length >= q.max;
    const ayuda = (q.nota ? q.nota + ' ' : '') + (q.t === 'una' ? 'Elige una opción.' : q.t === 'abierta' ? 'Opcional. Escribe con tus palabras.' : q.max ? (lleno ? `Ya elegiste ${q.max}. Quita una si quieres cambiarla.` : `Elige máximo ${q.max}.`) : 'Puedes elegir varias.');
    const ultima = s.i === qs.length - 1;
    return (
      <div className="sv">
        {banner}
        <main className="sv-encuesta">
          <aside className="sv-lado">
            <button type="button" className="sv-home" aria-label="Cimiento Invest, volver al inicio de la encuesta" onClick={() => { if (!sending) portada(); }}><Logo /></button>
            <p className="sv-cuenta">Pregunta {s.i + 1} de {qs.length}</p>
            <div className="sv-capas" aria-hidden="true">
              {qs.map((x, n) => <i key={x.id} className={n < s.i ? 'ok' : n === s.i ? 'hoy' : ''} />)}
            </div>
          </aside>
          <section className="sv-panel">
            <form className="sv-form" noValidate autoComplete="off" onSubmit={siguiente}>
              <div className="sv-pregunta">
                <fieldset key={q.id}>
                  <legend tabIndex={-1} id="leg">{q.p}</legend>
                  <p className="sv-ayuda" id="ay">{ayuda}</p>
                  {q.t === 'abierta' ? (
                    <textarea className="sv-texto sv-area" id="abierta" maxLength={2000} aria-labelledby="leg" aria-describedby="ay" value={a.txt} onChange={(e) => setA({ txt: e.target.value })} />
                  ) : (
                    <>
                      <div className={`sv-ops${q.o.length > 7 ? ' dos' : ''}`}>
                        {q.o.map((o, n) => {
                          const marcado = a.v.includes(o);
                          return (
                            <label key={o} className="sv-op">
                              <input type={q.t === 'una' ? 'radio' : 'checkbox'} name="r" id={`o${n}`} value={o} checked={marcado} disabled={!!lleno && !marcado && !(q.solas || []).includes(o)} onChange={(e) => elige(o, e.target.checked)} />
                              <span>{o === 'Otro' ? 'Otro, ¿cuál?' : o}</span>
                            </label>
                          );
                        })}
                      </div>
                      {a.v.includes('Otro') && (
                        <div id="otro-caja" className="sv-otro">
                          <label htmlFor="otro">Cuéntanos cuál</label>
                          <input className="sv-texto" id="otro" maxLength={200} value={a.otro} onChange={(e) => setA({ otro: e.target.value })} />
                        </div>
                      )}
                    </>
                  )}
                </fieldset>
              </div>
              <div className="sv-pie">
                <p className="sv-aviso" role="alert">{aviso}</p>
                <div>
                  <button type="button" className="sv-btn sec" onClick={atras} disabled={sending}>Atrás</button>
                  <button type="submit" className="sv-btn" disabled={sending}>{sending ? 'Enviando…' : fallo ? 'Intentar de nuevo' : ultima ? 'Enviar' : 'Siguiente'}</button>
                </div>
              </div>
            </form>
          </section>
        </main>
      </div>
    );
  }

  if (view === 'fin' && fin) {
    return (
      <div className="sv">
        <main className="sv-fin">
          <div>
            <a href="/" className="sv-home" aria-label="Cimiento Invest, ir al inicio"><Logo /></a>
            <h2 tabIndex={-1} id="ft">{fin.title}</h2>
            <p className="sv-msg">{fin.msg}</p>
            {fin.review && (
              <div>
                <dl className="sv-resumen">
                  {fin.rows.map(([h, t]) => <div key={h}><dt>{h}</dt><dd>{t}</dd></div>)}
                </dl>
                <div className="sv-acc">
                  <button type="button" className="sv-btn" onClick={copiar}>{copiado || 'Copiar respuestas'}</button>
                  <button type="button" className="sv-btn sec" onClick={portada}>Probar otro perfil</button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return null;
}
