import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Contract } from '../../types/contract';
import { costByCategory, getUpcomingDeadlines, summarizeCosts } from '../../lib/contractMath';
import { Button } from '../../components/Button';
import { KpiCards } from './KpiCards';
import { DeadlineRadar } from './DeadlineRadar';
import { CategoryBreakdown } from './CategoryBreakdown';
import { SampleDataBanner } from '../contracts/SampleDataBanner';

interface Props {
  contracts: Contract[];
  onOpen: (id: number) => void;
  onShowAll: () => void;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 11) return 'Guten Morgen';
  if (h < 18) return 'Guten Tag';
  return 'Guten Abend';
}

export function DashboardPage({ contracts, onOpen, onShowAll }: Props) {
  const summary = useMemo(() => summarizeCosts(contracts), [contracts]);
  const upcoming = useMemo(() => getUpcomingDeadlines(contracts, 3), [contracts]);
  const shares = useMemo(() => costByCategory(contracts), [contracts]);

  return (
    <div className="space-y-8 sm:space-y-10">
      <header>
        <p className="text-sm text-stone-500 dark:text-stone-400">{greeting()} 👋</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Deine Verträge auf einen Blick</h1>
      </header>

      <SampleDataBanner contracts={contracts} />
      <KpiCards summary={summary} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 lg:gap-6">
        <div className="min-w-0 lg:col-span-3">
          <DeadlineRadar items={upcoming} onOpen={onOpen} />
          {contracts.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onShowAll} className="mt-3">
              Alle Verträge ansehen <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
        <div className="min-w-0 lg:col-span-2">
          <CategoryBreakdown shares={shares} />
        </div>
      </div>
    </div>
  );
}
