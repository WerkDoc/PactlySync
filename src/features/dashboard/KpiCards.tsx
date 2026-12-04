import { CalendarRange, FileCheck2, Wallet, type LucideIcon } from 'lucide-react';
import { Card } from '../../components/Card';
import { cn } from '../../lib/cn';
import type { CostSummary } from '../../lib/contractMath';
import { useSettings } from '../settings/SettingsProvider';

export function KpiCards({ summary }: { summary: CostSummary }) {
  const { money } = useSettings();
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      <Kpi
        className="col-span-2 lg:col-span-1"
        icon={Wallet}
        label="Monatliche Fixkosten"
        value={money(summary.monthly)}
        hint="normiert auf alle Intervalle"
        emphasis
      />
      <Kpi icon={CalendarRange} label="Jährliche Gesamtkosten" value={money(summary.yearly)} hint="hochgerechnet" />
      <Kpi icon={FileCheck2} label="Aktive Verträge" value={String(summary.activeCount)} hint="laufend" />
    </div>
  );
}

interface KpiProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  emphasis?: boolean;
  className?: string;
}

function Kpi({ icon: Icon, label, value, hint, emphasis, className }: KpiProps) {
  return (
    <Card
      className={cn(
        'p-5 sm:p-6',
        emphasis &&
          'relative overflow-hidden bg-linear-to-br from-stone-900 via-[#2a160d] to-[#4a2a12] text-white ring-brand-900/40 dark:ring-brand-400/15',
        className,
      )}
    >
      {emphasis && (
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-brand-400/20 blur-3xl" />
      )}
      <div className={cn('relative flex items-center gap-2', emphasis ? 'text-brand-200/80' : 'text-stone-500 dark:text-stone-400')}>
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
        <span className="text-xs font-medium sm:text-sm">{label}</span>
      </div>
      <p
        className={cn(
          'relative mt-3 font-semibold tracking-tight tabular-nums',
          emphasis
            ? 'bg-linear-to-r from-brand-200 via-brand-300 to-brand-400 bg-clip-text text-3xl text-transparent sm:text-4xl'
            : 'text-xl sm:text-2xl lg:text-3xl',
        )}
      >
        {value}
      </p>
      <p className={cn('relative mt-1 text-xs', emphasis ? 'text-brand-100/50' : 'text-stone-400 dark:text-stone-500')}>{hint}</p>
    </Card>
  );
}
