'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui/button.jsx';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog.jsx';
import { Input, Label, Select, Textarea } from './ui/input.jsx';
import { Checkbox } from './ui/checkbox.jsx';

export default function FormDialog({ config, onSave, onDelete, onClose }) {
  const [values, setValues] = useState({});
  const open = !!config;

  useEffect(() => {
    if (!config) return;
    const initial = config.initial || {};
    const next = {};
    config.fields.forEach((f) => {
      next[f.name] = initial[f.name] != null ? initial[f.name] : (f.type === 'checkbox' ? false : '');
    });
    setValues(next);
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
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle id="modal-title">{config.title}</DialogTitle>
        </DialogHeader>
        <form id="modal-form" onSubmit={submit} className="space-y-4">
          <div className="space-y-3.5">
            {config.fields.map((f) => (
              <div className="space-y-1.5" key={f.name}>
                {f.type === 'checkbox' ? (
                  <div className="flex items-center gap-2.5 pt-1">
                    <Checkbox id={`f-${f.name}`} checked={!!values[f.name]} onCheckedChange={(v) => set(f.name, v === true)} />
                    <Label htmlFor={`f-${f.name}`} className="text-sm font-medium text-foreground cursor-pointer">{f.label}</Label>
                  </div>
                ) : (
                  <>
                    <Label htmlFor={`f-${f.name}`}>{f.label}</Label>
                    {f.type === 'select' ? (
                      <Select id={`f-${f.name}`} required={f.required} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                        {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </Select>
                    ) : f.type === 'textarea' ? (
                      <Textarea id={`f-${f.name}`} required={f.required} rows={f.rows || 3} placeholder={f.placeholder || ''}
                        value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                    ) : (
                      <Input id={`f-${f.name}`} type={f.type || 'text'} required={f.required} placeholder={f.placeholder || ''}
                        min={f.min} max={f.max} step={f.step} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <DialogFooter className="pt-2">
            {onDelete ? <Button type="button" variant="outline" className="text-destructive hover:text-destructive mr-auto" onClick={onDelete}>Delete</Button> : null}
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
