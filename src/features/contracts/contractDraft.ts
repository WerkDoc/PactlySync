import type { Contract, ContractDraft } from '../../types/contract';
import { addMonths, toISODate } from '../../lib/dateUtils';

export function emptyDraft(): ContractDraft {
  return {
    name: '',
    provider: '',
    category: 'other',
    amount: 0,
    interval: 'monthly',
    nextBillingDate: toISODate(addMonths(new Date(), 1)),
    cancellationPeriodDays: 30,
    autoRenewsMonthlyAfterMinTerm: false,
    minTermEndDate: '',
    customerNumber: '',
    contractNumber: '',
    providerAddress: '',
    notes: '',
    status: 'active',
  };
}

export function draftFromContract(c: Contract): ContractDraft {
  // id/createdAt/updatedAt werden bewusst entfernt
  const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = c;
  return { ...emptyDraft(), ...rest };
}

export type DraftErrors = Partial<Record<keyof ContractDraft, string>>;

export function validateDraft(d: ContractDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!d.name.trim()) errors.name = 'Bitte einen Namen angeben.';
  if (!Number.isFinite(d.amount) || d.amount < 0) errors.amount = 'Bitte einen gültigen Betrag angeben.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.nextBillingDate)) errors.nextBillingDate = 'Bitte ein Datum wählen.';
  if (!Number.isInteger(d.cancellationPeriodDays) || d.cancellationPeriodDays < 0 || d.cancellationPeriodDays > 730) {
    errors.cancellationPeriodDays = '0 – 730 Tage';
  }
  return errors;
}

/** Leere optionale Felder vor dem Speichern bereinigen */
export function normalizeDraft(d: ContractDraft): ContractDraft {
  const trim = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  return {
    ...d,
    name: d.name.trim(),
    provider: d.provider.trim(),
    amount: Math.round(d.amount * 100) / 100,
    minTermEndDate: trim(d.minTermEndDate),
    customerNumber: trim(d.customerNumber),
    contractNumber: trim(d.contractNumber),
    providerAddress: trim(d.providerAddress),
    notes: trim(d.notes),
    isSample: false,
  };
}
