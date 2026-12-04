import { useState } from 'react';
import type { Contract, ContractDraft } from '../../types/contract';
import { SlideOver } from '../../components/SlideOver';
import { Button } from '../../components/Button';
import { addContract, updateContract } from '../../db/contracts';
import { getCancellationDeadline, monthlyCost } from '../../lib/contractMath';
import { formatDateDE } from '../../lib/dateUtils';
import { useSettings } from '../settings/SettingsProvider';
import { draftFromContract, emptyDraft, normalizeDraft, validateDraft, type DraftErrors } from './contractDraft';
import { ContractFormFields } from './ContractFormFields';
import { TemplatePicker } from './TemplatePicker';
import type { ContractTemplate } from './templates';

interface Props {
  /** `null` → neuer Vertrag */
  contract: Contract | null;
  onClose: () => void;
  onSaved: (id: number) => void;
}

/** Akzeptiert „1.234,56“, „13,99“ und „13.99“ */
const parseAmount = (text: string) => {
  const t = text.trim();
  if (!t) return NaN;
  return Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t);
};
const amountToText = (n: number) => (n ? n.toFixed(2).replace('.', ',') : '');

/** Wird vom Aufrufer per `key` neu gemountet, damit der Zustand frisch ist. */
export function ContractFormSheet({ contract, onClose, onSaved }: Props) {
  const isEdit = contract != null;
  const [draft, setDraft] = useState<ContractDraft>(() => (contract ? draftFromContract(contract) : emptyDraft()));
  const [amountText, setAmountText] = useState(() => amountToText(draft.amount));
  const [errors, setErrors] = useState<DraftErrors>({});
  const [saving, setSaving] = useState(false);
  const { money } = useSettings();

  const set = <K extends keyof ContractDraft>(key: K, value: ContractDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const applyTemplate = (t: ContractTemplate) => {
    setDraft((d) => ({ ...d, ...t.values }));
    if (t.values.amount != null) setAmountText(amountToText(t.values.amount));
  };

  const current: ContractDraft = { ...draft, amount: parseAmount(amountText) };

  const preview = Object.keys(validateDraft(current)).length
    ? null
    : { monthly: monthlyCost(current), deadline: getCancellationDeadline(current) };

  const save = async () => {
    const errs = validateDraft(current);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const data = normalizeDraft(current);
      if (isEdit) {
        await updateContract(contract.id!, data);
        onSaved(contract.id!);
      } else {
        onSaved(await addContract(data));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SlideOver
      open
      onClose={onClose}
      title={isEdit ? 'Vertrag bearbeiten' : 'Neuer Vertrag'}
      subtitle={isEdit ? contract.name : 'Wähle eine Vorlage oder trage alles selbst ein'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} className="flex-1">Abbrechen</Button>
          <Button onClick={() => void save()} disabled={saving} className="flex-1">
            {isEdit ? 'Speichern' : 'Vertrag anlegen'}
          </Button>
        </>
      }
    >
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        {!isEdit && <TemplatePicker onPick={applyTemplate} />}

        {preview && (
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-linear-to-br from-stone-900 to-[#3a2010] p-4 text-white ring-1 ring-brand-400/15">
            <div>
              <p className="text-xs text-brand-100/60">Effektiv pro Monat</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-brand-300">{money(preview.monthly)}</p>
            </div>
            <div>
              <p className="text-xs text-brand-100/60">Kündigen bis</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-brand-300">{formatDateDE(preview.deadline.deadline)}</p>
            </div>
          </div>
        )}

        <ContractFormFields draft={draft} amountText={amountText} errors={errors} set={set} setAmountText={setAmountText} />
        <button type="submit" hidden />
      </form>
    </SlideOver>
  );
}
