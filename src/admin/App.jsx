import { FieldView, Icon } from './editors.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { hydrate, normalize, scanWarnings, topFields, validate, waLink } from './validate.js';

import { SECTIONS } from './schema.js';

const MESSAGES = {
  401: 'La contraseña no es correcta.',
  403: 'La solicitud fue rechazada por seguridad. Recarga la página e inténtalo de nuevo.',
  413: 'El contenido es demasiado grande (máximo 100 KB). Reduce los textos e inténtalo de nuevo.',
  415: 'El navegador envió un formato inesperado. Recarga la página e inténtalo de nuevo.',
  429: 'Demasiados intentos. Espera unos 15 minutos antes de volver a intentarlo.',
  500: 'El servidor no está configurado correctamente. Avisa al equipo técnico.',
  422: 'Hay demasiadas respuestas para exportarlas desde aquí. Avisa al equipo técnico.',
  502: 'No se pudo acceder al almacenamiento de contenido. Inténtalo de nuevo en unos minutos.',
  0: 'No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.'
};
const messageFor = (status) => MESSAGES[status] || 'Ocurrió un error inesperado. Inténtalo de nuevo.';

async function api(method, url, body) {
  try {
    const res = await fetch(url, {
      method, credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    let data = {};
    try { data = (await res.json()) || {}; } catch { /* non-JSON response */ }
    return { status: res.status, data };
  } catch {
    return { status: 0, data: {} };
  }
}

const sectionOf = (path) => SECTIONS.find((s) => s.fields.some((f) => path === f.key || path.startsWith(f.key + '.') || path.startsWith(f.key + '[')));

function Login({ expired, onLogin }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);
  useEffect(() => { ref.current && ref.current.focus(); }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (busy || !pw) return;
    setBusy(true); setError('');
    const r = await api('POST', '/api/login', { password: pw });
    setBusy(false);
    if (r.status === 200 && r.data.ok) { setPw(''); onLogin(); } else setError(messageFor(r.status));
  };
  return (
    <main className="login">
      <form onSubmit={submit} className="card">
        <h1>Administrar contenido</h1>
        {expired
          ? <p className="notice warn" role="status"><Icon n="alert" /><span><strong>Tu sesión terminó.</strong> Tus cambios siguen aquí. Inicia sesión de nuevo para continuar.</span></p>
          : <p className="muted">Ingresa la contraseña del equipo para editar la página de Cimiento.</p>}
        <div className="field">
          <label htmlFor="pw">Contraseña</label>
          <input id="pw" ref={ref} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'pw-e' : undefined} />
        </div>
        <div aria-live="assertive">{error && <p className="err" id="pw-e" role="alert"><Icon n="alert" /><span><span className="sr">Error: </span>{error}</span></p>}</div>
        <button type="submit" className="btn-p" disabled={busy || !pw}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  );
}

function Confirm({ text, onYes, onNo }) {
  const ref = useRef(null);
  useEffect(() => { ref.current && ref.current.focus(); }, []);
  return (
    <div className="notice warn confirm" role="alert">
      <Icon n="alert" /><span>{text}</span>
      <span className="row-btns">
        <button type="button" className="btn-s danger" ref={ref} onClick={onYes}>Sí, restaurar</button>
        <button type="button" className="btn-s" onClick={onNo}>Cancelar</button>
      </span>
    </div>
  );
}

function Alerts({ items }) {
  return items.map((a, i) => (
    <p key={i} className={'notice ' + (a.kind === 'warn' ? 'warn' : 'hintbox')}>
      <Icon n={a.kind === 'warn' ? 'alert' : 'info'} /><span><strong>{a.kind === 'warn' ? 'Atención: ' : 'Nota: '}</strong>{a.text}</span>
    </p>
  ));
}

function WaPreview({ content }) {
  const ok = /^\d{8,15}$/.test(content.waPhone.trim());
  const link = waLink(content.waPhone.trim(), content.waMessage.trim());
  return (
    <div className="preview">
      <p className="hint">Enlace que usarán los botones de la página</p>
      {ok ? <><code className="link-p">{link}</code> <a href={link} target="_blank" rel="noopener noreferrer">Probar enlace (se abre en otra pestaña)</a></>
        : <p className="muted">Escribe un teléfono válido para ver el enlace.</p>}
    </div>
  );
}

function SurveyResults({ onExpired }) {
  const [stats, setStats] = useState(null); // null while loading
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setStats(null); setError('');
    const r = await api('GET', '/api/survey-export');
    if (r.status === 401) return onExpired();
    if (r.status === 200 && typeof r.data.total === 'number') return setStats(r.data);
    setError(messageFor(r.status));
  };
  useEffect(() => { load(); }, []);

  const download = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/survey-export?format=csv', { credentials: 'same-origin' });
      if (res.status === 401) return onExpired();
      if (!res.ok) return setError(messageFor(res.status));
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `respuestas-encuesta-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(messageFor(0));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="sec-encuesta" className="sec" aria-labelledby="h-encuesta">
      <h2 id="h-encuesta" tabIndex={-1}>Respuestas de la encuesta</h2>
      <p className="muted">Aquí puedes descargar las respuestas de /encuesta. Contienen datos personales: guarda el archivo solo donde lo necesites y bórralo cuando ya no haga falta.</p>
      <div aria-live="polite">
        {error && <p className="notice err" role="alert"><Icon n="alert" /><span>{error}</span></p>}
      </div>
      {stats === null && !error && <p className="muted" role="status">Cargando respuestas…</p>}
      {stats && (
        <dl className="stats">
          <div><dt>Total</dt><dd>{stats.total}</dd></div>
          {Object.entries(stats.perfiles).map(([k, n]) => <div key={k}><dt>Perfil {k}</dt><dd>{n}</dd></div>)}
        </dl>
      )}
      {stats && stats.total === 0 && <p className="muted">Todavía no hay respuestas guardadas.</p>}
      <div className="row-btns">
        <button type="button" className="btn-p" onClick={download} disabled={busy || !stats || stats.total === 0}>{busy ? 'Preparando…' : 'Descargar CSV'}</button>
        <button type="button" className="btn-s" onClick={load} disabled={busy || (stats === null && !error)}>Actualizar</button>
      </div>
    </section>
  );
}

export default function App() {
  const [phase, setPhase] = useState('loading'); // loading | login | editor | fatal
  const [content, setContentState] = useState(null);
  const [snap, setSnap] = useState('');
  const [serverFields, setServerFields] = useState([]);
  const [notice, setNotice] = useState(null);
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const ref = useRef({});
  const pendingSave = useRef(false);

  const body = useMemo(() => (content ? normalize(content) : null), [content]);
  const { fields: errors, count } = useMemo(() => (body ? validate(body) : { fields: {}, count: 0 }), [body]);
  const allErrors = useMemo(() => {
    const e = { ...errors };
    if (body) serverFields.forEach((p) => { if (!e[p]) e[p] = 'El servidor rechazó este valor. Revísalo.'; });
    return e;
  }, [errors, serverFields, body]);
  const dirty = body !== null && JSON.stringify(body) !== snap;
  ref.current = { content, body, snap };

  const setContent = (next) => { setContentState(next); setServerFields([]); };

  const load = async () => {
    setPhase('loading');
    const r = await api('GET', '/api/content');
    if (r.status === 401) return setPhase('login');
    if (r.status !== 200 || !('content' in r.data)) {
      setNotice({ kind: 'err', text: r.status === 200 ? 'Respuesta inesperada del servidor. ¿Estás en /admin del sitio publicado (o con vercel dev)?' : messageFor(r.status) });
      return setPhase('fatal');
    }
    const c = hydrate(r.data.content);
    setContentState(c); setSnap(JSON.stringify(normalize(c))); setPhase('editor');
  };
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const save = async () => {
    const { body: b, snap: s } = ref.current;
    if (busy || !b || JSON.stringify(b) === s || validate(b).count) return;
    setBusy(true); setNotice(null);
    const r = await api('PUT', '/api/content', b);
    setBusy(false);
    if (r.status === 401) { pendingSave.current = true; setExpired(true); return setPhase('login'); }
    if (r.status === 200 && r.data.ok) {
      setSnap(JSON.stringify(b)); setServerFields([]);
      setNotice(r.data.published
        ? { kind: 'ok', text: 'Guardado. La publicación puede tardar uno o dos minutos.' }
        : { kind: 'warn', text: `Guardado, pero NO publicado: la página pública no cambiará hasta que se publique. Avisa al equipo técnico. Detalle: ${r.data.warning || 'no se pudo iniciar la publicación.'}` });
      return;
    }
    if (r.status === 400 && r.data.error === 'validation_failed') {
      const f = Array.isArray(r.data.fields) ? r.data.fields : [];
      setServerFields(f);
      return setNotice({ kind: 'err', text: `El servidor rechazó ${f.length || 'algunos'} campos. Revisa los marcados con error.` });
    }
    setNotice({ kind: 'err', text: r.status === 400 ? 'La solicitud no es válida. Recarga la página e inténtalo de nuevo.' : messageFor(r.status) });
  };

  const onLogin = () => {
    setNotice(null);
    if (!content) return load();
    setExpired(false); setPhase('editor');
  };
  useEffect(() => {
    if (phase === 'editor' && pendingSave.current) { pendingSave.current = false; save(); }
  }, [phase]);

  const logout = async () => {
    if (dirty && !window.confirm('Tienes cambios sin guardar. ¿Quieres salir de todas formas?')) return;
    await api('POST', '/api/logout');
    setContentState(null); setSnap(''); setNotice(null); setExpired(false); setPhase('login');
  };

  const restore = (sec) => {
    const defaults = hydrate(null);
    const keys = sec ? sec.fields.map((f) => f.key) : topFields.map((f) => f.key);
    setContent({ ...content, ...Object.fromEntries(keys.map((k) => [k, defaults[k]])) });
    setConfirm(null);
    setNotice({ kind: 'warn', text: 'Valores originales restaurados en pantalla. Pulsa "Guardar cambios" para aplicarlos.' });
  };

  if (phase === 'loading') return <p className="boot" role="status">Cargando…</p>;
  if (phase === 'login') return <Login expired={expired} onLogin={onLogin} />;
  if (phase === 'fatal') {
    return (
      <main className="login"><div className="card">
        <h1>No se pudo cargar</h1>
        {notice && <p className="err" role="alert"><Icon n="alert" /><span>{notice.text}</span></p>}
        <button type="button" className="btn-p" onClick={load}>Reintentar</button>
      </div></main>
    );
  }

  const secErrors = (sec) => Object.keys(allErrors).filter((p) => sectionOf(p) === sec).length;
  const total = Object.keys(allErrors).length;
  const unmatched = serverFields.filter((p) => !sectionOf(p));
  const reason = busy ? 'Guardando…' : total ? `Corrige ${total} ${total === 1 ? 'error' : 'errores'} para guardar` : dirty ? '' : 'Sin cambios por guardar';

  return (
    <div className="admin">
      <header className="top">
        <div className="top-in">
          <h1>Administrar contenido</h1>
          <span className={'state ' + (dirty ? 'dirty' : 'clean')} role="status">
            <Icon n={dirty ? 'alert' : 'check'} />{dirty ? 'Cambios sin guardar' : 'Todo guardado'}
          </span>
          <span className="top-actions">
            {reason && <span className="muted" id="why">{reason}</span>}
            <button type="button" className="btn-p" onClick={save} disabled={busy || !dirty || total > 0} aria-describedby={reason ? 'why' : undefined}>Guardar cambios</button>
            <button type="button" className="btn-s" onClick={logout}><Icon n="out" />Salir</button>
          </span>
        </div>
      </header>

      <div className="layout">
        <nav className="side" aria-label="Secciones">
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}><a href={'#sec-' + s.id}>{s.title}{secErrors(s) > 0 && <span className="badge-e">{secErrors(s)} {secErrors(s) === 1 ? 'error' : 'errores'}</span>}</a></li>
            ))}
            <li><a href="#sec-encuesta">Respuestas de la encuesta</a></li>
          </ul>
          <button type="button" className="btn-s" onClick={() => setConfirm('all')}>Restaurar todo a los valores originales</button>
        </nav>

        <main className="content">
          <div aria-live="polite">
            {notice && <p className={'notice ' + notice.kind}><Icon n={notice.kind === 'ok' ? 'check' : 'alert'} /><span>{notice.text}</span></p>}
          </div>
          <div aria-live="assertive">
            {total > 0 && <p className="notice err" role="alert"><Icon n="alert" /><span><strong>{total} {total === 1 ? 'campo necesita' : 'campos necesitan'} corrección.</strong> Están marcados en cada sección.{unmatched.length > 0 && ` Otros campos rechazados por el servidor: ${unmatched.join(', ')}.`}</span></p>}
          </div>
          {confirm === 'all' && <Confirm text="Se reemplazará todo el contenido en pantalla por los valores originales. Tus cambios sin guardar se perderán." onYes={() => restore(null)} onNo={() => setConfirm(null)} />}

          {SECTIONS.map((sec) => {
            const risky = sec.scan ? scanWarnings(body, sec.scan) : [];
            return (
              <section key={sec.id} id={'sec-' + sec.id} className="sec" aria-labelledby={'h-' + sec.id}>
                <h2 id={'h-' + sec.id} tabIndex={-1}>{sec.title}</h2>
                {sec.alerts && <Alerts items={sec.alerts} />}
                {risky.length > 0 && (
                  <p className="notice warn"><Icon n="alert" /><span><strong>Revisa estos textos:</strong> contienen porcentajes o palabras como "garantizado" ({risky.join(', ')}). No prometas rentabilidades garantizadas ni cifras de retorno específicas. Puedes guardar de todas formas.</span></p>
                )}
                <div className="fields">
                  {sec.fields.map((f) => (
                    <FieldView key={f.key} spec={f} value={content[f.key]} path={f.key} errors={allErrors} onChange={(v) => setContent({ ...content, [f.key]: v })} />
                  ))}
                </div>
                {sec.preview === 'wa' && <WaPreview content={content} />}
                {confirm === sec.id
                  ? <Confirm text={`Se restaurarán los valores originales de "${sec.title}". Tus cambios sin guardar en esta sección se perderán.`} onYes={() => restore(sec)} onNo={() => setConfirm(null)} />
                  : <button type="button" className="btn-s restore" onClick={() => setConfirm(sec.id)}>Restaurar esta sección a los valores originales</button>}
              </section>
            );
          })}
          <SurveyResults onExpired={() => { setExpired(true); setPhase('login'); }} />
        </main>
      </div>
    </div>
  );
}
