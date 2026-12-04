import { Ban, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import type { Contract } from '../../types/contract';
import { SlideOver } from '../../components/SlideOver';
import { Button } from '../../components/Button';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DaysBadge } from '../../components/StatusBadge';
import { deleteContract, setContractStatus } from '../../db/contracts';
import { getCancellationDeadline, getDeadlineStatus, getNextBillingDate, monthlyCost, yearlyCost } from '../../lib/contractMath';
import { formatDateDE } from '../../lib/dateUtils';
import { CATEGORY_LABELS, INTERVAL_LABELS } from '../../types/labels';
import { useSettings } from '../settings/SettingsProvider';
import { CancellationActions } from '../cancellation/CancellationActions';

interface Props {
  contract: Contract;
  onClose: () => void;
  onEdit: (c: Contract) => void;
}

export function ContractDetailSheet({ contract: c, onClose, onEdit }: Props) {
  const { money } = useSettings();
  const info = getCancellationDeadline(c);
  const status = getDeadlineStatus(c);
  const cancelled = c.status === 'cancelled';

  const remove = async () => {
    if (!window.confirm(`„${c.name}“ wirklich löschen?`)) return;
    await deleteContract(c.id!);
    onClose();
  };

  const rows: [string, string][] = [
    ['Kategorie', CATEGORY_LABELS[c.category]],
    ['Zahlung', `${money(c.amount)} · ${INTERVAL_LABELS[c.interval]}`],
    ['Jahreskosten', money(yearlyCost(c))],
    ['Nächste Abbuchung', formatDateDE(getNextBillingDate(c))],
    ['Kündigungsfrist', info.noticeDays === 0 ? 'Jederzeit' : `${info.noticeDays} Tage`],
    ['Vertragsende bei Kündigung', formatDateDE(info.termEnd)],
  ];
  if (c.customerNumber) rows.push(['Kundennummer', c.customerNumber]);
  if (c.contractNumber) rows.push(['Vertragsnummer', c.contractNumber]);

  return (
    <SlideOver
      open
      onClose={onClose}
      title={c.name}
      subtitle={c.provider || CATEGORY_LABELS[c.category]}
      footer={
        <>
          <Button variant="danger" icon={Trash2} onClick={() => void remove()} aria-label="Löschen" />
          <Button
            variant="secondary"
            icon={cancelled ? RotateCcw : Ban}
            onClick={() => void setContractStatus(c.id!, cancelled ? 'active' : 'cancelled')}
            className="flex-1"
          >
            {cancelled ? 'Reaktivieren' : 'Als gekündigt markieren'}
          </Button>
          <Button variant="secondary" icon={Pencil} onClick={() => onEdit(c)} aria-label="Bearbeiten" />
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <CategoryIcon category={c.category} className="size-12" />
          <div>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">{money(monthlyCost(c))}</p>
            <p className="text-sm text-stone-500 dark:text-stone-400">effektiv pro Monat</p>
          </div>
        </div>

        <div className="rounded-2xl bg-stone-50 p-4 ring-1 ring-stone-200/60 dark:bg-white/[0.03] dark:ring-white/5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-stone-500 dark:text-stone-400">{cancelled ? 'Status' : 'Spätestens kündigen bis'}</p>
            <DaysBadge status={status} daysLeft={info.daysLeft} />
          </div>
          {!cancelled && <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{formatDateDE(info.deadline)}</p>}
          {!cancelled && info.mode === 'monthly-after-min-term' && (
            <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
              Mindestlaufzeit vorbei: Nach dem Gesetz für faire Verbraucherverträge ist der Vertrag monatlich mit max. einem Monat Frist kündbar.
            </p>
          )}
        </div>

        {!cancelled && <CancellationActions contract={c} />}

        <dl className="divide-y divide-stone-100 text-sm dark:divide-white/5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="text-stone-500 dark:text-stone-400">{k}</dt>
              <dd className="text-right font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        {c.notes && <p className="whitespace-pre-line rounded-2xl bg-stone-50 p-4 text-sm text-stone-600 dark:bg-white/[0.03] dark:text-stone-300">{c.notes}</p>}
      </div>
    </SlideOver>
  );
}
