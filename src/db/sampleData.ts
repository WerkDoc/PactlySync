import type { ContractDraft } from '../types/contract';
import { addDays, toISODate } from '../lib/dateUtils';

/** Drei realistische Beispielverträge, relativ zum heutigen Datum, damit das Radar sofort etwas zeigt. */
export function buildSampleContracts(today = new Date()): ContractDraft[] {
  const d = (days: number) => toISODate(addDays(today, days));
  return [
    {
      name: 'Netflix Standard',
      provider: 'Netflix International B.V.',
      category: 'streaming',
      amount: 13.99,
      interval: 'monthly',
      nextBillingDate: d(12),
      cancellationPeriodDays: 0,
      autoRenewsMonthlyAfterMinTerm: false,
      customerNumber: 'NF-48213977',
      providerAddress: 'Karperstraat 8\n1075 KZ Amsterdam\nNiederlande',
      status: 'active',
      isSample: true,
    },
    {
      name: 'Mobilfunk Allnet 20 GB',
      provider: 'Telekom Deutschland GmbH',
      category: 'mobile',
      amount: 29.95,
      interval: 'monthly',
      nextBillingDate: d(41),
      cancellationPeriodDays: 30,
      autoRenewsMonthlyAfterMinTerm: true,
      customerNumber: '7701 2289 45',
      contractNumber: 'MV-2023-118842',
      providerAddress: 'Landgrabenweg 151\n53227 Bonn',
      status: 'active',
      isSample: true,
    },
    {
      name: 'Kfz-Haftpflicht & Teilkasko',
      provider: 'HUK-COBURG',
      category: 'insurance',
      amount: 412.6,
      interval: 'yearly',
      nextBillingDate: d(58),
      cancellationPeriodDays: 30,
      autoRenewsMonthlyAfterMinTerm: false,
      customerNumber: 'KV 554 120 873',
      contractNumber: 'KFZ-88412-B',
      providerAddress: 'Bahnhofsplatz\n96444 Coburg',
      status: 'active',
      isSample: true,
    },
  ];
}
