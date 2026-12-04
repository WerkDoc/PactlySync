import type { Contract } from '../../types/contract';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DaysBadge } from '../../components/StatusBadge';
import { getCancellationDeadline, getDeadlineStatus, monthlyCost } from '../../lib/contractMath';
import { formatDateDE } from '../../lib/dateUtils';
import { INTERVAL_LABELS } from '../../types/labels';
import { cn } from '../../lib/cn';
import { useSettings } from '../settings/SettingsProvider';

export function ContractListItem({ contract: c, onOpen }: { contract: Contract; onOpen: () => void }) {
  const { money } = useSettings();
  const info = getCancellationDeadline(c);
  const status = getDeadlineStatus(c);
  const cancelled = c.status === 'cancelled';

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          'flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-stone-50 sm:px-5 dark:hover:bg-white/[0.03]',
          cancelled && 'opacity-60',
        )}
      >
        <CategoryIcon category={c.category} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 truncate font-medium">
            <span className="truncate">{c.name}</span>
            {c.isSample && (
              <span className="shrink-0 rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-stone-500 dark:bg-white/5 dark:text-stone-400">
                Beispiel
              </span>
            )}
          </p>
          <p className="mt-0.5 truncate text-sm text-stone-500 dark:text-stone-400">
            {cancelled ? 'Gekündigt' : <>Frist <span className="tabular-nums">{formatDateDE(info.deadline)}</span></>}
            <span className="hidden sm:inline"> · {c.provider || INTERVAL_LABELS[c.interval]}</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="font-semibold tabular-nums">
            {money(monthlyCost(c))}
            <span className="text-xs font-normal text-stone-400"> /M</span>
          </span>
          <DaysBadge status={status} daysLeft={info.daysLeft} />
        </div>
      </button>
    </li>
  );
}
