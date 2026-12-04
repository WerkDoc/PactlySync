import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export const inputClass = cn(
  'h-11 w-full rounded-xl bg-white px-3.5 text-base text-stone-900 sm:text-sm ring-1 ring-stone-200 transition',
  'placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-500',
  'dark:bg-stone-950/50 dark:text-stone-100 dark:ring-white/10 dark:placeholder:text-stone-500',
);

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-medium text-stone-600 dark:text-stone-400">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-stone-400 dark:text-stone-500">{hint}</span>}
    </label>
  );
}
