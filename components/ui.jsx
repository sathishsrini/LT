import { useState } from 'react';

const PATHS = {
  dashboard: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M14 14h7v7h-7z'],
  resources: ['M4 4h16v16H4z', 'M4 9h16', 'M9 9v11'],
  log: ['M6 3h9l4 4v14H6z', 'M15 3v5h4', 'M9 12h7', 'M9 16h5'],
  topics: ['M12 3 3 8l9 5 9-5-9-5z', 'M3 13l9 5 9-5', 'M3 17l9 5 9-5'],
  tests: ['M5 6h14v15H5z', 'M9 3v5', 'M15 3v5', 'M5 11h14', 'M9 16l2 2 4-4'],
  plus: ['M12 5v14', 'M5 12h14'],
  edit: ['M4 20h4L19 9l-4-4L4 16v4z', 'M14 6l4 4'],
  trash: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  download: ['M12 3v12', 'M7 10l5 5 5-5', 'M4 19h16'],
  theme: ['M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  back: ['M19 12H5', 'M11 6l-6 6 6 6'],
  info: ['M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9z', 'M12 11v6', 'M12 7h.01'],
  warning: ['M12 4 2.5 20h19L12 4z', 'M12 10v5', 'M12 17h.01'],
  check: ['M4 12l5 5L20 6'],
};

export function Icon({ name, size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(PATHS[name] || []).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

export function Button({ label, cls = '', onClick, icon, sm = false, type = 'button', hidden, ...rest }) {
  return (
    <button type={type} className={`btn ${sm ? 'sm ' : ''}${cls}`.trim()} onClick={onClick} hidden={hidden} {...rest}>
      {icon ? <Icon name={icon} size={sm ? 14 : 16} /> : null}
      <span>{label}</span>
    </button>
  );
}

export function Badge({ text, kind = 'not-started', plain = false }) {
  return <span className={`badge ${plain ? 'plain ' : ''}${kind}`}>{text}</span>;
}

export function ProgressBar({ pct, label = 'Progress' }) {
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={String(Math.round(pct))}>
      <span style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

export function Empty({ title, hint }) {
  return <div className="empty"><strong>{title}</strong>{hint ? <span>{hint}</span> : null}</div>;
}

export function PageHead({ title, sub, actions }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1><div className="sub">{sub}</div></div>
      {actions ? <div className="btn-row">{actions}</div> : null}
    </div>
  );
}

export function SectionCard({ title, count, body, addLabel, onAdd }) {
  return (
    <div className="card">
      <div className="card-head">
        <h2>{title} <span className="meta">· {count}</span></h2>
        <Button label={`+ ${addLabel}`} sm onClick={onAdd} icon="plus" />
      </div>
      {body}
    </div>
  );
}

export function FieldInline({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type={type} value={value} placeholder={placeholder || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function SelectInline({ label, options, value, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function InlineAdd({ placeholder, onAdd }) {
  const [value, setValue] = useState('');
  const submit = () => {
    const v = value.trim();
    if (v) onAdd(v);
    setValue('');
  };
  return (
    <div className="row gap-top">
      <input type="text" placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
      }} />
      <Button label="Add" sm icon="plus" onClick={submit} />
    </div>
  );
}
