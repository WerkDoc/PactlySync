import type { DeadlineStatus } from '../types/contract';
import { cn } from '../lib/cn';
import { formatDaysLeft } from '../lib/format';

const STYLES: Record<DeadlineStatus, string> = {
  safe: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  warning: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/20',
  urgent: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
  cancelled: 'bg-stone-100 text-stone-500 ring-stone-500/15 dark:bg-white/5 dark:text-stone-400 dark:ring-white/10',
};

const DOT: Record<DeadlineStatus, string> = {
  safe: 'bg-emerald-500',
  warning: 'bg-orange-500',
  urgent: 'bg-rose-500',
  cancelled: 'bg-stone-400',
};

export const STATUS_LABELS: Record<DeadlineStatus, string> = {
  safe: 'Entspannt',
  warning: 'Bald fällig',
  urgent: 'Dringend',
  cancelled: 'Gekündigt',
};

/** Resttage-Badge in Ampelfarbe */
export function DaysBadge({ status, daysLeft, className }: { status: DeadlineStatus; daysLeft: number; className?: string }) {
  const label = status === 'cancelled' ? 'Gekündigt' : formatDaysLeft(daysLeft);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ring-1 ring-inset',
        STYLES[status],
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', DOT[status])} aria-hidden />
      {label}
    </span>
  );
}
