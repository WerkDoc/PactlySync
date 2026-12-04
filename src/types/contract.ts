export type BillingInterval = 'monthly' | 'quarterly' | 'semi-annual' | 'yearly';

export type ContractCategory =
  | 'streaming'
  | 'mobile'
  | 'internet'
  | 'insurance'
  | 'fitness'
  | 'energy'
  | 'software'
  | 'finance'
  | 'other';

export type ContractStatus = 'active' | 'cancelled';

/** Ampel-Status einer Kündigungsfrist */
export type DeadlineStatus = 'safe' | 'warning' | 'urgent' | 'cancelled';

export interface Contract {
  id?: number;
  name: string;
  provider: string;
  category: ContractCategory;
  /** Betrag pro Abrechnungsintervall in der gewählten Währung */
  amount: number;
  interval: BillingInterval;
  /** ISO-Datum (YYYY-MM-DD) der nächsten Abrechnung / des nächsten Laufzeitendes */
  nextBillingDate: string;
  /** Kündigungsfrist in Tagen vor Laufzeitende */
  cancellationPeriodDays: number;
  /** Mindestlaufzeit abgelaufen → Vertrag verlängert sich monatlich (Gesetz für faire Verbraucherverträge, seit 03/2022) */
  autoRenewsMonthlyAfterMinTerm: boolean;
  /** Optional: Ende der Mindestlaufzeit (YYYY-MM-DD) */
  minTermEndDate?: string;
  customerNumber?: string;
  contractNumber?: string;
  providerAddress?: string;
  notes?: string;
  status: ContractStatus;
  /** Markiert automatisch angelegte Beispieldaten */
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ContractDraft = Omit<Contract, 'id' | 'createdAt' | 'updatedAt'>;

export interface UserProfile {
  fullName: string;
  street: string;
  zipCity: string;
}
