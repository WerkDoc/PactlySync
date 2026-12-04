import { Car, Dumbbell, Home, Music, Smartphone, Tv, Wifi, Zap, type LucideIcon } from 'lucide-react';
import type { ContractDraft } from '../../types/contract';

export interface ContractTemplate {
  id: string;
  label: string;
  icon: LucideIcon;
  values: Partial<ContractDraft>;
}

/** Schnellvorlagen mit typischen Konditionen – Werte sind nur Startpunkte und editierbar. */
export const CONTRACT_TEMPLATES: ContractTemplate[] = [
  {
    id: 'netflix',
    label: 'Netflix',
    icon: Tv,
    values: { name: 'Netflix', provider: 'Netflix International B.V.', category: 'streaming', amount: 13.99, interval: 'monthly', cancellationPeriodDays: 0, autoRenewsMonthlyAfterMinTerm: false, providerAddress: 'Karperstraat 8\n1075 KZ Amsterdam\nNiederlande' },
  },
  {
    id: 'spotify',
    label: 'Spotify',
    icon: Music,
    values: { name: 'Spotify Premium', provider: 'Spotify AB', category: 'streaming', amount: 11.99, interval: 'monthly', cancellationPeriodDays: 0, autoRenewsMonthlyAfterMinTerm: false, providerAddress: 'Regeringsgatan 19\n111 53 Stockholm\nSchweden' },
  },
  {
    id: 'mobile',
    label: 'Mobilfunk',
    icon: Smartphone,
    values: { name: 'Handyvertrag', category: 'mobile', amount: 24.99, interval: 'monthly', cancellationPeriodDays: 30, autoRenewsMonthlyAfterMinTerm: true },
  },
  {
    id: 'internet',
    label: 'Internet / DSL',
    icon: Wifi,
    values: { name: 'Internet & Festnetz', category: 'internet', amount: 39.99, interval: 'monthly', cancellationPeriodDays: 30, autoRenewsMonthlyAfterMinTerm: true },
  },
  {
    id: 'car-insurance',
    label: 'Kfz-Versicherung',
    icon: Car,
    values: { name: 'Kfz-Versicherung', category: 'insurance', amount: 420, interval: 'yearly', cancellationPeriodDays: 30, autoRenewsMonthlyAfterMinTerm: false },
  },
  {
    id: 'liability',
    label: 'Haftpflicht',
    icon: Home,
    values: { name: 'Privathaftpflicht', category: 'insurance', amount: 65, interval: 'yearly', cancellationPeriodDays: 90, autoRenewsMonthlyAfterMinTerm: false },
  },
  {
    id: 'gym',
    label: 'Fitnessstudio',
    icon: Dumbbell,
    values: { name: 'Fitnessstudio', category: 'fitness', amount: 29.9, interval: 'monthly', cancellationPeriodDays: 30, autoRenewsMonthlyAfterMinTerm: true },
  },
  {
    id: 'energy',
    label: 'Strom',
    icon: Zap,
    values: { name: 'Stromvertrag', category: 'energy', amount: 85, interval: 'monthly', cancellationPeriodDays: 30, autoRenewsMonthlyAfterMinTerm: true },
  },
];
