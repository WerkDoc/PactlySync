import { ChevronRight, Radar } from 'lucide-react';
import { Card, SectionHeader } from '../../components/Card';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DaysBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import type { UpcomingDeadline } from '../../lib/contractMath';
import { formatDateDE } from '../../lib/dateUtils';

interface Props {
  items: UpcomingDeadline[];
  onOpen: (id: number) => void;
}

export function DeadlineRadar({ items, onOpen }: Props) {
  return (
    <section>
      <SectionHeader title="Fristen-Radar" subtitle="Die nächsten Kündigungsfristen im Blick" />
      <Card className="divide-y divide-slate-100 dark:divide-white/5">
        {items.length === 0 && (
          <EmptyState icon={Radar} title="Keine anstehenden Fristen" text="Sobald du Verträge anlegst, erscheinen hier die nächsten Kündigungsfristen." />
        )}
        {items.map(({ contract, info, status }) => (
          <button
            key={contract.id}
            type="button"
            onClick={() => onOpen(contract.id!)}
            className="group flex w-full items-center gap-4 px-4 py-4 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 sm:px-5 dark:hover:bg-white/[0.03]"
          >
            <CategoryIcon category={contract.category} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{contract.name}</p>
              <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                Kündigen bis <span className="tabular-nums">{formatDateDE(info.deadline)}</span>
                <span className="hidden sm:inline"> · Ende {formatDateDE(info.termEnd)}</span>
              </p>
            </div>
            <DaysBadge status={status} daysLeft={info.daysLeft} />
            <ChevronRight className="hidden size-4 text-slate-300 transition group-hover:translate-x-0.5 sm:block dark:text-slate-600" aria-hidden />
          </button>
        ))}
      </Card>
    </section>
  );
}
