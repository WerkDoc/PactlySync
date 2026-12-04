import type { ContractDraft, ContractCategory, BillingInterval } from '../../types/contract';
import { CATEGORY_LABELS, INTERVAL_LABELS } from '../../types/labels';
import { Field, inputClass } from '../../components/Field';
import { cn } from '../../lib/cn';
import type { DraftErrors } from './contractDraft';

interface Props {
  draft: ContractDraft;
  amountText: string;
  errors: DraftErrors;
  set: <K extends keyof ContractDraft>(key: K, value: ContractDraft[K]) => void;
  setAmountText: (v: string) => void;
}

const NOTICE_PRESETS = [0, 14, 30, 90];

/** Autofokus nur mit Maus/Trackpad – auf Touch-Geräten würde sonst sofort die Tastatur aufgehen. */
const hasFinePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

const Err = ({ msg }: { msg?: string }) => (msg ? <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{msg}</span> : null);

export function ContractFormFields({ draft, amountText, errors, set, setAmountText }: Props) {
  return (
    <div className="space-y-5">
      <Field label="Bezeichnung *">
        <input className={inputClass} value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="z. B. Netflix Standard" autoFocus={hasFinePointer()} />
        <Err msg={errors.name} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Anbieter">
          <input className={inputClass} value={draft.provider} onChange={(e) => set('provider', e.target.value)} placeholder="Firma" />
        </Field>
        <Field label="Kategorie">
          <select className={inputClass} value={draft.category} onChange={(e) => set('category', e.target.value as ContractCategory)}>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Betrag *">
          <input className={cn(inputClass, 'tabular-nums')} inputMode="decimal" value={amountText} onChange={(e) => setAmountText(e.target.value)} placeholder="0,00" />
          <Err msg={errors.amount} />
        </Field>
        <Field label="Zahlungsintervall">
          <select className={inputClass} value={draft.interval} onChange={(e) => set('interval', e.target.value as BillingInterval)}>
            {Object.entries(INTERVAL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Nächste Abrechnung / Laufzeitende *" hint="Ab diesem Datum verlängert sich der Vertrag, falls nicht gekündigt.">
        <input type="date" className={inputClass} value={draft.nextBillingDate} onChange={(e) => set('nextBillingDate', e.target.value)} />
        <Err msg={errors.nextBillingDate} />
      </Field>

      <Field label="Kündigungsfrist (Tage)">
        <div className="flex gap-2">
          <div className="w-20 shrink-0">
            <input
              type="number"
              min={0}
              className={cn(inputClass, 'tabular-nums')}
              value={draft.cancellationPeriodDays}
              onChange={(e) => set('cancellationPeriodDays', Number(e.target.value))}
            />
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-4 gap-1.5">
            {NOTICE_PRESETS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => set('cancellationPeriodDays', d)}
                className={cn(
                  'h-11 rounded-xl text-xs sm:text-sm font-medium tabular-nums ring-1 transition',
                  draft.cancellationPeriodDays === d
                    ? 'bg-stone-900 text-white ring-stone-900 dark:bg-white dark:text-stone-900 dark:ring-white'
                    : 'text-stone-600 ring-stone-200 hover:bg-stone-50 dark:text-stone-300 dark:ring-white/10 dark:hover:bg-white/5',
                )}
              >
                {d === 0 ? 'Jederzeit' : `${d} T.`}
              </button>
            ))}
          </div>
        </div>
        <Err msg={errors.cancellationPeriodDays} />
      </Field>

      <div className="rounded-2xl bg-stone-50 p-4 ring-1 ring-stone-200/60 dark:bg-white/[0.03] dark:ring-white/5">
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span>
            <span className="block text-sm font-medium">Monatlich kündbar nach Mindestlaufzeit</span>
            <span className="mt-0.5 block text-xs text-stone-500 dark:text-stone-400">
              Gesetz für faire Verbraucherverträge: danach max. 1 Monat Kündigungsfrist.
            </span>
          </span>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={draft.autoRenewsMonthlyAfterMinTerm}
            onChange={(e) => set('autoRenewsMonthlyAfterMinTerm', e.target.checked)}
          />
          <span
            aria-hidden
            className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-stone-300 transition after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-brand-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 dark:bg-white/15"
          />
        </label>
        {draft.autoRenewsMonthlyAfterMinTerm && (
          <Field label="Ende der Mindestlaufzeit (optional)" hint="Leer lassen, wenn die Mindestlaufzeit bereits abgelaufen ist." className="mt-4">
            <input type="date" className={inputClass} value={draft.minTermEndDate ?? ''} onChange={(e) => set('minTermEndDate', e.target.value)} />
          </Field>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Kundennummer">
          <input className={inputClass} value={draft.customerNumber ?? ''} onChange={(e) => set('customerNumber', e.target.value)} />
        </Field>
        <Field label="Vertragsnummer">
          <input className={inputClass} value={draft.contractNumber ?? ''} onChange={(e) => set('contractNumber', e.target.value)} />
        </Field>
      </div>

      <Field label="Anschrift des Anbieters" hint="Wird als Empfänger im Kündigungsschreiben verwendet.">
        <textarea rows={3} className={cn(inputClass, 'h-auto py-2.5')} value={draft.providerAddress ?? ''} onChange={(e) => set('providerAddress', e.target.value)} placeholder={'Straße Nr.\nPLZ Ort'} />
      </Field>

      <Field label="Notizen">
        <textarea rows={2} className={cn(inputClass, 'h-auto py-2.5')} value={draft.notes ?? ''} onChange={(e) => set('notes', e.target.value)} />
      </Field>
    </div>
  );
}
