import React, { useEffect, useRef } from 'react';
import { blank } from './schema.js';
import { MAX_ITEMS } from './validate.js';

export const idOf = (path) => 'f-' + path.replace(/[^\w]+/g, '-');
const swap = (a, i, j) => { const n = a.slice(); [n[i], n[j]] = [n[j], n[i]]; return n; };
const HEX = /^#[0-9A-Fa-f]{6}$/;

const ICONS = {
  up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7', plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01', info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01',
  check: 'M5 13l4 4 10-10', out: 'M15 4h5v16h-5M10 8l-4 4 4 4M6 12h10'
};
export const Icon = ({ n }) => (
  <svg className="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={ICONS[n]} /></svg>
);

const ErrorLine = ({ id, children }) => (
  <p className="err" id={id}><Icon n="alert" /><span><span className="sr">Error: </span>{children}</span></p>
);

export function Field({ path, label, srPrefix, hint, error, long, value, onChange, hideLabel, ...rest }) {
  const id = idOf(path);
  const props = {
    id, value, onChange: (e) => onChange(e.target.value), 'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [hint && id + '-h', error && id + '-e'].filter(Boolean).join(' ') || undefined, ...rest
  };
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr' : undefined}>{srPrefix && <span className="sr">{srPrefix}: </span>}{label}</label>
      {long ? <textarea rows={3} {...props} /> : <input type="text" {...props} />}
      {hint && <p className="hint" id={id + '-h'}>{hint}</p>}
      {error && <ErrorLine id={id + '-e'}>{error}</ErrorLine>}
    </div>
  );
}

// Reorderable list shell (add / remove / up / down). `row(item, i, setItem)` renders one item.
function ListShell({ path, label, hint, error, items, onChange, itemLabel, make, row, inline }) {
  const root = useRef(null);
  const pending = useRef(null);
  useEffect(() => {
    const p = pending.current;
    if (!p || !root.current) return;
    pending.current = null;
    const q = (s) => root.current.querySelector(s);
    const el = p.row != null
      ? q(`[data-row="${path}:${p.row}"] input, [data-row="${path}:${p.row}"] textarea`)
      : q(`[data-act="${path}:${p.act}"]:not(:disabled)`) || q(`[data-act="${path}:${p.alt}"]:not(:disabled)`);
    if (el) el.focus();
  });
  const move = (i, d) => {
    const j = i + d;
    pending.current = { act: `${d < 0 ? 'up' : 'down'}-${j}`, alt: `${d < 0 ? 'down' : 'up'}-${j}` };
    onChange(swap(items, i, j));
  };
  const add = () => { pending.current = { row: items.length }; onChange([...items, make()]); };
  const remove = (i) => { pending.current = { row: Math.max(0, i - 1) }; onChange(items.filter((_, j) => j !== i)); };
  const btn = (act, i, name, icon, onClick, disabled) => (
    <button type="button" className="icon-btn" data-act={`${path}:${act}-${i}`} aria-label={`${name} ${itemLabel.toLowerCase()} ${i + 1}`} title={name} onClick={onClick} disabled={disabled}><Icon n={icon} /></button>
  );
  return (
    <fieldset className="list" id={idOf(path)} ref={root}>
      <legend>{label}</legend>
      {hint && <p className="hint">{hint}</p>}
      {error && <ErrorLine>{error}</ErrorLine>}
      <ol>
        {items.map((it, i) => (
          <li key={i} className={'row-item' + (inline ? ' inline' : '')} data-row={`${path}:${i}`}>
            <div className="row-head">
              <span className="row-n">{itemLabel} {i + 1}</span>
              <span className="row-btns">
                {btn('up', i, 'Subir', 'up', () => move(i, -1), i === 0)}
                {btn('down', i, 'Bajar', 'down', () => move(i, 1), i === items.length - 1)}
                {btn('rm', i, 'Eliminar', 'trash', () => remove(i), items.length <= 1)}
              </span>
            </div>
            <div className="row-body">{row(it, i, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}</div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn-s" onClick={add} disabled={items.length >= MAX_ITEMS}><Icon n="plus" />Agregar {itemLabel.toLowerCase()}</button>
    </fieldset>
  );
}

function MixEditor({ spec, value, onChange, path, errors }) {
  const total = value.reduce((a, r) => a + (Number(r[1]) > 0 ? Number(r[1]) : 0), 0);
  const share = (r) => (total && Number(r[1]) > 0 ? Math.round((Number(r[1]) / total) * 100) : 0);
  const col = (r) => (HEX.test(r[0]) ? r[0] : 'transparent');
  return (
    <div>
      <ListShell
        path={path} label={spec.label} hint={spec.hint} error={errors[path]} items={value} onChange={onChange}
        itemLabel={spec.itemLabel} make={() => blank(spec)}
        row={(r, i, set) => {
          const p = `${path}[${i}]`;
          const put = (k, v) => set(r.map((x, j) => (j === k ? v : x)));
          const err = errors[`${p}[0]`];
          const pre = `${spec.itemLabel} ${i + 1}`;
          return (
            <div className="cols mix-row">
              <div className="field">
                <label htmlFor={idOf(p + '[0]')}><span className="sr">{pre}: </span>Color</label>
                <div className="color">
                  <input type="color" aria-label={`Selector de color, ${pre.toLowerCase()}`} value={HEX.test(r[0]) ? r[0].toLowerCase() : '#000000'} onChange={(e) => put(0, e.target.value.toUpperCase())} />
                  <input id={idOf(p + '[0]')} type="text" value={r[0]} maxLength={7} spellCheck="false" aria-invalid={err ? 'true' : undefined} aria-describedby={err ? idOf(p + '[0]') + '-e' : undefined} onChange={(e) => put(0, e.target.value)} />
                </div>
                {err && <ErrorLine id={idOf(p + '[0]') + '-e'}>{err}</ErrorLine>}
              </div>
              <Field path={`${p}[1]`} label="Peso" srPrefix={pre} value={r[1]} onChange={(v) => put(1, v)} error={errors[`${p}[1]`]} inputMode="decimal" />
              <Field path={`${p}[2]`} label="Título" srPrefix={pre} value={r[2]} onChange={(v) => put(2, v)} error={errors[`${p}[2]`]} />
              <Field path={`${p}[3]`} label="Descripción" srPrefix={pre} long value={r[3]} onChange={(v) => put(3, v)} error={errors[`${p}[3]`]} />
            </div>
          );
        }}
      />
      <div className="mix-preview">
        <p className="hint">Vista previa de la barra</p>
        <div className="bar-p" role="img" aria-label={'Proporciones: ' + value.map((r) => `${r[2] || 'sin título'} ${share(r)} por ciento`).join(', ')}>
          {value.map((r, i) => <span key={i} style={{ flex: `${Number(r[1]) > 0 ? Number(r[1]) : 0} 1 0`, background: col(r) }} />)}
        </div>
        <ul className="legend-p">
          {value.map((r, i) => <li key={i}><span className="sw" style={{ background: col(r) }} aria-hidden="true" />{r[2] || 'Sin título'} <span className="muted">({share(r)} % de la barra)</span></li>)}
        </ul>
      </div>
    </div>
  );
}

export function FieldView({ spec, value, onChange, path, errors }) {
  const err = errors[path];
  const shell = { path, label: spec.label, hint: spec.hint, error: err, items: value, onChange, itemLabel: spec.itemLabel };
  switch (spec.type) {
    case 'text': case 'long':
      return <Field path={path} label={spec.label} hint={spec.hint} error={err} long={spec.type === 'long'} value={value} onChange={onChange} inputMode={spec.inputMode} />;
    case 'list':
      return (
        <ListShell {...shell} inline make={() => ''}
          row={(it, i, set) => <Field path={`${path}[${i}]`} label={`${spec.itemLabel} ${i + 1}`} hideLabel value={it} onChange={set} error={errors[`${path}[${i}]`]} />} />
      );
    case 'tuples':
      return (
        <ListShell {...shell} make={() => blank(spec)}
          row={(it, i, set) => (
            <div className="cols">
              {spec.cols.map((c, k) => (
                <Field key={k} path={`${path}[${i}][${k}]`} label={c.optional ? `${c.label} (opcional)` : c.label} srPrefix={`${spec.itemLabel} ${i + 1}`} long={c.long}
                  value={it[k] ?? ''} onChange={(v) => set(spec.cols.map((_, m) => (m === k ? v : it[m] ?? '')))} error={errors[`${path}[${i}][${k}]`]} />
              ))}
            </div>
          )} />
      );
    case 'mix':
      return <MixEditor spec={spec} value={value} onChange={onChange} path={path} errors={errors} />;
    case 'sessions':
      return (
        <ListShell {...shell} make={() => blank(spec)}
          row={(it, i, set) => <ObjectFields fields={spec.fields} value={it} onChange={set} path={`${path}[${i}]`} errors={errors} />} />
      );
    default:
      return (
        <fieldset className="group">
          <legend>{spec.label}</legend>
          <ObjectFields fields={spec.fields} value={value} onChange={onChange} path={path} errors={errors} />
        </fieldset>
      );
  }
}

export function ObjectFields({ fields, value, onChange, path, errors }) {
  return (
    <div className="fields">
      {fields.map((f) => (
        <FieldView key={f.key} spec={f} value={value[f.key]} path={`${path}.${f.key}`} errors={errors} onChange={(v) => onChange({ ...value, [f.key]: v })} />
      ))}
    </div>
  );
}
