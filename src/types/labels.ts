import type { BillingInterval, ContractCategory } from './contract';

export const INTERVAL_LABELS: Record<BillingInterval, string> = {
  monthly: 'Monatlich',
  quarterly: 'Vierteljährlich',
  'semi-annual': 'Halbjährlich',
  yearly: 'Jährlich',
};

export const CATEGORY_LABELS: Record<ContractCategory, string> = {
  streaming: 'Streaming & Medien',
  mobile: 'Mobilfunk',
  internet: 'Internet & TV',
  insurance: 'Versicherung',
  fitness: 'Fitness & Sport',
  energy: 'Strom & Gas',
  software: 'Software & Cloud',
  finance: 'Finanzen',
  other: 'Sonstiges',
};

/** Tailwind-Farbklassen pro Kategorie (Balken + Punkt) */
export const CATEGORY_COLORS: Record<ContractCategory, string> = {
  streaming: 'bg-rose-500',
  mobile: 'bg-sky-500',
  internet: 'bg-indigo-500',
  insurance: 'bg-amber-500',
  fitness: 'bg-emerald-500',
  energy: 'bg-yellow-400',
  software: 'bg-violet-500',
  finance: 'bg-teal-500',
  other: 'bg-stone-400',
};
