'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Button } from './ui/button.jsx';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog.jsx';

const PopupContext = createContext(null);
export const usePopup = () => useContext(PopupContext);

export function PopupProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const [toast, setToast] = useState(null);
  const settleRef = useRef(null);
  const toastTimer = useRef(null);
  const reduced = useReducedMotion();

  const finish = useCallback((result) => {
    const settle = settleRef.current;
    settleRef.current = null;
    setOpts(null);
    settle?.(result);
  }, []);

  const show = useCallback((config) => {
    if (settleRef.current) finish(false);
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

  const notify = useCallback((message, variant = 'success') => {
    setToast({ message, variant, id: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  return (
    <PopupContext.Provider value={{ alert, confirm, confirmDelete, toast: notify }}>
      {children}
      <Dialog open={!!opts} onOpenChange={(open) => { if (!open && opts) finish(false); }}>
        {opts ? (
          <DialogContent className="max-w-md text-center">
            <DialogHeader className="items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${opts.danger ? 'bg-destructive/12 text-destructive' : 'bg-primary/12 text-primary'}`}>
                {opts.danger ? <AlertTriangle className="h-6 w-6" /> : opts.icon === 'warning' ? <AlertTriangle className="h-6 w-6" /> : <Info className="h-6 w-6" />}
              </div>
              <DialogTitle>{opts.title}</DialogTitle>
              {opts.text ? <DialogDescription className="leading-relaxed">{opts.text}</DialogDescription> : null}
            </DialogHeader>
            <DialogFooter className="justify-center sm:justify-center">
              {opts.confirm ? <Button variant="outline" onClick={() => finish(false)}>{opts.cancelText || 'Cancel'}</Button> : null}
              <Button id="popup-ok" variant={opts.danger ? 'destructive' : 'default'} onClick={() => finish(true)}>
                {opts.okText || 'OK'}
              </Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-2 max-[760px]:left-4 max-[760px]:right-4 max-[760px]:bottom-20">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={reduced ? false : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-card-foreground shadow-lg"
            >
              {toast.variant === 'error' ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              )}
              <span>{toast.message}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </PopupContext.Provider>
  );
}
