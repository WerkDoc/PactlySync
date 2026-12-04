import { PieChart } from 'lucide-react';
import { Card, SectionHeader } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import type { CategoryShare } from '../../lib/contractMath';
import { formatPercent } from '../../lib/format';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../../types/labels';
import type { ContractCategory } from '../../types/contract';
import { useSettings } from '../settings/SettingsProvider';

export function CategoryBreakdown({ shares }: { shares: CategoryShare<ContractCategory>[] }) {
  const { money } = useSettings();
  return (
    <section>
      <SectionHeader title="Kosten nach Kategorie" subtitle="Monatlicher Anteil" />
      <Card className="p-5 sm:p-6">
        {shares.length === 0 ? (
          <EmptyState icon={PieChart} title="Noch keine Kosten" text="Lege deinen ersten Vertrag an, um die Verteilung zu sehen." />
        ) : (
          <>
            {/* Gestapelter Gesamtbalken */}
            <div className="mb-6 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
              {shares.map((s) => (
                <div key={s.category} className={CATEGORY_COLORS[s.category]} style={{ width: `${s.share * 100}%` }} />
              ))}
            </div>
            <ul className="space-y-4">
              {shares.map((s) => (
                <li key={s.category}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className={`size-2 shrink-0 rounded-full ${CATEGORY_COLORS[s.category]}`} aria-hidden />
                      <span className="truncate font-medium">{CATEGORY_LABELS[s.category]}</span>
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <span className="font-medium">{money(s.monthly)}</span>
                      <span className="ml-2 inline-block w-10 text-right text-stone-400 dark:text-stone-500">{formatPercent(s.share)}</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-white/5">
                    <div
                      className={`h-full rounded-full ${CATEGORY_COLORS[s.category]} transition-[width] duration-500`}
                      style={{ width: `${Math.max(s.share * 100, 2)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </section>
  );
}
