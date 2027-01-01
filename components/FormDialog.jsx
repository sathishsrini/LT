'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from './ui.jsx';

export default function FormDialog({ config, onSave, onDelete, onClose }) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState({});

  useEffect(() => {
    if (!config) return;
    const initial = config.initial || {};
    const next = {};
    config.fields.forEach((f) => {
      next[f.name] = initial[f.name] != null ? initial[f.name] : (f.type === 'checkbox' ? false : '');
    });
    setValues(next);
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    return () => { if (d?.open) d.close(); };
  }, [config]);

  if (!config) return null;
  const set = (name, value) => setValues((p) => ({ ...p, [name]: value }));

  const submit = (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    const out = {};
    config.fields.forEach((f) => {
      const v = values[f.name];
      out[f.name] = f.type === 'checkbox' ? !!v : f.type === 'number' ? (v === '' ? '' : Number(v)) : String(v ?? '').trim();
    });
    onSave(out);
  };

  return (
    <dialog ref={dialogRef} className="form-dialog" aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
      onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form onSubmit={submit}>
        <div className="modal-head">
          <h2 id="modal-title">{config.title}</h2>
          <Button label="" sm cls="icon-only" icon="close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="modal-body">
          {config.fields.map((f) => (
            <div className="field" key={f.name} style={{ marginBottom: 12 }}>
              <label htmlFor={`f-${f.name}`}>{f.label}</label>
              {f.type === 'select' ? (
                <select id={`f-${f.name}`} required={f.required} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                  {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea id={`f-${f.name}`} required={f.required} rows={f.rows || 3} placeholder={f.placeholder || ''}
                  value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
              ) : f.type === 'checkbox' ? (
                <input id={`f-${f.name}`} type="checkbox" checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />
              ) : (
                <input id={`f-${f.name}`} type={f.type || 'text'} required={f.required} placeholder={f.placeholder || ''}
                  min={f.min} max={f.max} step={f.step} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
              )}
            </div>
          ))}
        </div>
        <div className="modal-foot">
          {onDelete ? <Button label="Delete" sm cls="danger" onClick={onDelete} /> : null}
          <Button label="Cancel" sm onClick={onClose} />
          <Button label="Save" sm cls="primary" type="submit" />
        </div>
      </form>
    </dialog>
  );
}
