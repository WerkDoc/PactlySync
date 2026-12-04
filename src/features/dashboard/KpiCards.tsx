import { CalendarRange, FileCheck2, Wallet, type LucideIcon } from 'lucide-react';
import { Card } from '../../components/Card';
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
    <Card className={`p-5 sm:p-6 ${className ?? ''}`}>
      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
        <Icon className="size-4" strokeWidth={1.75} aria-hidden />
        <span className="text-xs font-medium sm:text-sm">{label}</span>
      </div>
      <p
        className={`mt-3 font-semibold tracking-tight tabular-nums ${
          emphasis ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl lg:text-3xl'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
    </Card>
  );
}
