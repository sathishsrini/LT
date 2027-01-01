'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Button, Icon } from './ui.jsx';

const PopupContext = createContext(null);
export const usePopup = () => useContext(PopupContext);

export function PopupProvider({ children }) {
  const dialogRef = useRef(null);
  const settleRef = useRef(null);
  const toastTimer = useRef(null);
  const previousFocus = useRef(null);
  const [opts, setOpts] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const finish = useCallback((result) => {
    const settle = settleRef.current;
    settleRef.current = null;
    if (dialogRef.current?.open) dialogRef.current.close();
    if (previousFocus.current?.focus) previousFocus.current.focus();
    settle?.(result);
  }, []);

  const show = useCallback((config) => {
    if (settleRef.current) finish(false);
    previousFocus.current = document.activeElement;
    return new Promise((resolve) => {
      settleRef.current = resolve;
      setOpts(config);
    });
  }, [finish]);

  const alert = useCallback((title, text) => show({ title, text, icon: 'info' }), [show]);
  const confirm = useCallback((title, text, danger = false) =>
    show({ title, text, icon: danger ? 'warning' : 'info', confirm: true, danger, okText: danger ? 'Delete' : 'Confirm' }),
  [show]);
  const confirmDelete = useCallback((message, action) => {
    confirm('Delete this item?', message, true).then((ok) => { if (ok) action(); });
  }, [confirm]);

  const toast = useCallback((message) => {
    setToastMsg(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3200);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (!opts) return;
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    d?.querySelector('#popup-ok')?.focus();
  }, [opts]);

  return (
    <PopupContext.Provider value={{ alert, confirm, confirmDelete, toast }}>
      {children}
      <dialog ref={dialogRef} className="popup" aria-labelledby="popup-title" aria-describedby="popup-text"
        onClick={(e) => { if (e.target === dialogRef.current) finish(false); }}
        onCancel={(e) => { e.preventDefault(); finish(false); }}>
        <div className="popup-body">
          <div className={`popup-icon${opts?.danger ? ' danger' : ''}`}><Icon name={opts?.icon || 'info'} size={22} /></div>
          <div className="popup-title" id="popup-title">{opts?.title || ''}</div>
          <div className="popup-text" id="popup-text">{opts?.text || ''}</div>
        </div>
        <div className="popup-foot">
          {opts?.confirm ? <Button label={opts.cancelText || 'Cancel'} onClick={() => finish(false)} /> : null}
          <Button id="popup-ok" label={opts?.okText || 'OK'} cls={opts?.danger ? 'danger-solid' : 'primary'} onClick={() => finish(true)} />
        </div>
      </dialog>
      <div className="toast" role="status" aria-live="polite" hidden={!toastMsg}>
        <Icon name="check" size={16} /><span>{toastMsg}</span>
      </div>
    </PopupContext.Provider>
  );
}
