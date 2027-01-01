'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils.js';

export function BarChart({ data, height = 132, ariaLabel = 'Bar chart', formatValue = (v) => String(v), className }) {
  const reduced = useReducedMotion();
  const max = Math.max(1, ...data.map((d) => d.value || 0));
  return (
    <div role="img" aria-label={ariaLabel} className={cn('w-full', className)}>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d, i) => {
          const pct = Math.max((d.value || 0) / max * 100, d.value ? 4 : 0);
          return (
            <div key={d.label + i} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
              <div className="relative flex w-full flex-1 items-end">
                <motion.div
                  initial={reduced ? false : { height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{ duration: 0.45, delay: reduced ? 0 : i * 0.03, ease: 'easeOut' }}
                  title={`${d.label}: ${formatValue(d.value)}`}
                  className={cn(
                    'w-full rounded-t-md bg-primary/75 transition-colors group-hover:bg-primary',
                    !d.value && 'bg-secondary',
                  )}
                />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground truncate max-w-full">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Sparkline({ values, className }) {
  const reduced = useReducedMotion();
  const max = Math.max(1, ...values);
  return (
    <div className={cn('flex h-8 items-end gap-1', className)} aria-hidden="true">
      {values.map((v, i) => (
        <motion.div
          key={i}
          initial={reduced ? false : { height: 0 }}
          animate={{ height: `${Math.max(v ? 10 : 0, (v / max) * 100)}%` }}
          transition={{ duration: 0.4, delay: reduced ? 0 : i * 0.02 }}
          className={cn('flex-1 rounded-sm', v ? 'bg-primary/60' : 'bg-border')}
        />
      ))}
    </div>
  );
}
