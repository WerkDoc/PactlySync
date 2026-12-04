import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export const inputClass = cn(
  'h-11 w-full rounded-xl bg-white px-3.5 text-sm text-slate-900 ring-1 ring-slate-200 transition',
  'placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500',
  'dark:bg-slate-950/50 dark:text-slate-100 dark:ring-white/10 dark:placeholder:text-slate-500',
);

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-400 dark:text-slate-500">{hint}</span>}
    </label>
  );
}
