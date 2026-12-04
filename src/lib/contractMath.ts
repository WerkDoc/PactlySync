import type { BillingInterval, Contract, DeadlineStatus } from '../types/contract';
import { addDays, addMonths, diffInDays, parseISODate, startOfDay } from './dateUtils';

/* ------------------------------------------------------------------ */
/* Kosten-Normalisierung                                               */
/* ------------------------------------------------------------------ */

/** Länge eines Abrechnungsintervalls in Monaten */
export const INTERVAL_MONTHS: Record<BillingInterval, number> = {
  monthly: 1,
  quarterly: 3,
  'semi-annual': 6,
  yearly: 12,
};

/** Effektive Jahreskosten: Betrag × Abrechnungen pro Jahr (exakt, ohne Rundung). */
export function yearlyCost(c: Pick<Contract, 'amount' | 'interval'>): number {
  return c.amount * (12 / INTERVAL_MONTHS[c.interval]);
}

/** Effektive Monatskosten: Jahreskosten / 12 (exakt, ohne Rundung). */
export function monthlyCost(c: Pick<Contract, 'amount' | 'interval'>): number {
  return yearlyCost(c) / 12;
}

/** Rundet kaufmännisch auf Cent – nur für Anzeige/Export verwenden. */
export function roundCents(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/* ------------------------------------------------------------------ */
/* Kündigungsfristen                                                    */
/* ------------------------------------------------------------------ */

/**
 * Gesetz für faire Verbraucherverträge (§ 309 Nr. 9 BGB, gilt seit 01.03.2022):
 * Nach Ablauf der Mindestlaufzeit darf sich ein Vertrag nur noch auf unbestimmte Zeit
 * verlängern und muss jederzeit mit einer Frist von höchstens einem Monat kündbar sein.
 */
export const MAX_NOTICE_DAYS_AFTER_MIN_TERM = 30;

/** Schwellenwerte für die Ampel (in Tagen bis zur Kündigungsfrist) */
export const URGENT_DAYS = 7;
export const WARNING_DAYS = 30;

export type DeadlineMode = 'fixed-term' | 'monthly-after-min-term';

export interface DeadlineInfo {
  /** Spätester Tag, an dem die Kündigung beim Anbieter eingehen muss */
  deadline: Date;
  /** Vertragsende, wenn bis `deadline` gekündigt wird */
  termEnd: Date;
  /** Kalendertage von heute bis `deadline` (0 = heute letzter Tag) */
  daysLeft: number;
  /** Tatsächlich angewendete Kündigungsfrist in Tagen */
  noticeDays: number;
  mode: DeadlineMode;
}

type DeadlineInput = Pick<
  Contract,
  'nextBillingDate' | 'cancellationPeriodDays' | 'autoRenewsMonthlyAfterMinTerm' | 'minTermEndDate' | 'interval'
>;

/**
 * Findet das früheste Laufzeitende `anchor + k·stepMonths` (k ≥ 0), dessen Kündigungsfrist
 * (`Ende − noticeDays`) heute noch nicht verstrichen ist.
 */
function nextReachableTermEnd(anchor: Date, stepMonths: number, noticeDays: number, today: Date): Date {
  // Grobe Startschätzung, damit sehr alte Ankerdaten nicht tausende Iterationen brauchen
  const monthsBehind = Math.max(0, Math.floor(-diffInDays(today, anchor) / 31) - 1);
  let k = Math.floor(monthsBehind / stepMonths);
  for (let guard = 0; guard < 10_000; guard++, k++) {
    const end = addMonths(anchor, k * stepMonths);
    if (diffInDays(today, addDays(end, -noticeDays)) >= 0) return end;
  }
  throw new Error('Kündigungsfrist konnte nicht berechnet werden');
}

/**
 * Berechnet das nächste späteste Kündigungsdatum.
 *
 * - Normalfall: Laufzeitende = `nextBillingDate`; ist dessen Frist verstrichen,
 *   rollt die Laufzeit um das Abrechnungsintervall weiter.
 * - `autoRenewsMonthlyAfterMinTerm`: Nach Ende der Mindestlaufzeit gilt eine Frist von max.
 *   einem Monat und der Vertrag ist monatlich beendbar (Gesetz für faire Verbraucherverträge).
 *   Läuft die Mindestlaufzeit noch und ist deren Frist noch erreichbar, zählt zunächst diese.
 */
export function getCancellationDeadline(c: DeadlineInput, todayInput: Date = new Date()): DeadlineInfo {
  const today = startOfDay(todayInput);
  const anchor = parseISODate(c.nextBillingDate);
  const notice = Math.max(0, Math.floor(c.cancellationPeriodDays || 0));
  const intervalMonths = INTERVAL_MONTHS[c.interval];

  const build = (termEnd: Date, noticeDays: number, mode: DeadlineMode): DeadlineInfo => {
    const deadline = addDays(termEnd, -noticeDays);
    return { deadline, termEnd, daysLeft: diffInDays(today, deadline), noticeDays, mode };
  };

  if (!c.autoRenewsMonthlyAfterMinTerm) {
    return build(nextReachableTermEnd(anchor, intervalMonths, notice, today), notice, 'fixed-term');
  }

  const minTermEnd = c.minTermEndDate ? parseISODate(c.minTermEndDate) : undefined;
  if (minTermEnd && diffInDays(today, addDays(minTermEnd, -notice)) >= 0) {
    // Mindestlaufzeit läuft noch und ihre reguläre Frist ist noch erreichbar
    return build(minTermEnd, notice, 'fixed-term');
  }

  // Nach Mindestlaufzeit: Frist max. 1 Monat, Vertragsende im Monatsrhythmus ab Abrechnungsdatum
  const shortNotice = Math.min(notice, MAX_NOTICE_DAYS_AFTER_MIN_TERM);
  const monthlyAnchor = minTermEnd && minTermEnd > anchor ? minTermEnd : anchor;
  return build(nextReachableTermEnd(monthlyAnchor, 1, shortNotice, today), shortNotice, 'monthly-after-min-term');
}

/** Nächster Abbuchungstermin ≥ heute (rollt `nextBillingDate` um das Intervall weiter). */
export function getNextBillingDate(
  c: Pick<Contract, 'nextBillingDate' | 'interval'>,
  today: Date = new Date(),
): Date {
  return nextReachableTermEnd(parseISODate(c.nextBillingDate), INTERVAL_MONTHS[c.interval], 0, startOfDay(today));
}

/** Ampel-Status anhand der verbleibenden Tage bis zur Kündigungsfrist. */
export function getDeadlineStatus(
  c: DeadlineInput & Pick<Contract, 'status'>,
  today: Date = new Date(),
): DeadlineStatus {
  if (c.status === 'cancelled') return 'cancelled';
  const { daysLeft } = getCancellationDeadline(c, today);
  if (daysLeft <= URGENT_DAYS) return 'urgent';
  if (daysLeft <= WARNING_DAYS) return 'warning';
  return 'safe';
}

/* ------------------------------------------------------------------ */
/* Aggregationen fürs Dashboard                                         */
/* ------------------------------------------------------------------ */

export interface CostSummary {
  monthly: number;
  yearly: number;
  activeCount: number;
}

export function summarizeCosts(contracts: Contract[]): CostSummary {
  const active = contracts.filter((c) => c.status === 'active');
  const yearly = active.reduce((sum, c) => sum + yearlyCost(c), 0);
  return { monthly: yearly / 12, yearly, activeCount: active.length };
}

export interface CategoryShare<K extends string = string> {
  category: K;
  monthly: number;
  share: number; // 0..1
}

export function costByCategory(contracts: Contract[]): CategoryShare<Contract['category']>[] {
  const totals = new Map<Contract['category'], number>();
  for (const c of contracts) {
    if (c.status !== 'active') continue;
    totals.set(c.category, (totals.get(c.category) ?? 0) + monthlyCost(c));
  }
  const total = [...totals.values()].reduce((a, b) => a + b, 0);
  return [...totals.entries()]
    .map(([category, monthly]) => ({ category, monthly, share: total > 0 ? monthly / total : 0 }))
    .sort((a, b) => b.monthly - a.monthly);
}

export interface UpcomingDeadline {
  contract: Contract;
  info: DeadlineInfo;
  status: DeadlineStatus;
}

/** Aktive Verträge, sortiert nach der nächsten Kündigungsfrist. */
export function getUpcomingDeadlines(contracts: Contract[], limit = 3, today: Date = new Date()): UpcomingDeadline[] {
  return contracts
    .filter((c) => c.status === 'active')
    .map((contract) => ({ contract, info: getCancellationDeadline(contract, today), status: getDeadlineStatus(contract, today) }))
    .sort((a, b) => a.info.daysLeft - b.info.daysLeft)
    .slice(0, limit);
}
