import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500 dark:bg-white/5 dark:text-stone-400">
        <Icon className="size-6" strokeWidth={1.75} aria-hidden />
      </span>
      <p className="font-medium">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-stone-500 dark:text-stone-400">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
