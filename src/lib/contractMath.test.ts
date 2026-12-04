import { describe, expect, it } from 'vitest';
import {
  costByCategory,
  getCancellationDeadline,
  getDeadlineStatus,
  getNextBillingDate,
  monthlyCost,
  summarizeCosts,
  yearlyCost,
} from './contractMath';
import { toISODate } from './dateUtils';
import type { Contract } from '../types/contract';

const today = new Date(2026, 11, 4); // 04.12.2026

const base: Contract = {
  name: 'Test',
  provider: 'Anbieter',
  category: 'other',
  amount: 12,
  interval: 'monthly',
  nextBillingDate: '2026-12-20',
  cancellationPeriodDays: 0,
  autoRenewsMonthlyAfterMinTerm: false,
  status: 'active',
  createdAt: '',
  updatedAt: '',
};

describe('Kosten-Normalisierung', () => {
  it.each([
    ['monthly', 10, 10, 120],
    ['quarterly', 30, 10, 120],
    ['semi-annual', 60, 10, 120],
    ['yearly', 120, 10, 120],
  ] as const)('%s', (interval, amount, m, y) => {
    expect(monthlyCost({ amount, interval })).toBeCloseTo(m, 10);
    expect(yearlyCost({ amount, interval })).toBeCloseTo(y, 10);
  });

  it('ignoriert gekündigte Verträge in der Summe', () => {
    const s = summarizeCosts([base, { ...base, status: 'cancelled', amount: 99 }]);
    expect(s).toEqual({ monthly: 12, yearly: 144, activeCount: 1 });
  });

  it('verteilt Kosten auf Kategorien', () => {
    const shares = costByCategory([
      { ...base, category: 'streaming', amount: 30 },
      { ...base, category: 'mobile', amount: 10 },
    ]);
    expect(shares[0]).toMatchObject({ category: 'streaming', monthly: 30, share: 0.75 });
  });
});

describe('Kündigungsfrist', () => {
  it('Frist = Laufzeitende − Kündigungsfrist', () => {
    const r = getCancellationDeadline({ ...base, cancellationPeriodDays: 10 }, today);
    expect(toISODate(r.deadline)).toBe('2026-12-10');
    expect(r.daysLeft).toBe(6);
  });

  it('rollt bei verpasster Frist um das Intervall weiter (jährlich)', () => {
    const r = getCancellationDeadline(
      { ...base, interval: 'yearly', nextBillingDate: '2026-12-31', cancellationPeriodDays: 90 },
      today,
    );
    expect(toISODate(r.termEnd)).toBe('2027-12-31');
    expect(toISODate(r.deadline)).toBe('2027-10-02');
  });

  it('klemmt Monatsenden korrekt', () => {
    const r = getCancellationDeadline({ ...base, nextBillingDate: '2026-01-31' }, today);
    expect(toISODate(r.termEnd)).toBe('2026-12-31');
  });

  it('faire Verbraucherverträge: max. 1 Monat Frist, monatlich kündbar', () => {
    const r = getCancellationDeadline(
      { ...base, interval: 'yearly', nextBillingDate: '2026-06-01', cancellationPeriodDays: 90, autoRenewsMonthlyAfterMinTerm: true },
      today,
    );
    expect(r.mode).toBe('monthly-after-min-term');
    expect(r.noticeDays).toBe(30);
    // 01.01.2027 wäre bis 02.12.2026 zu kündigen gewesen → nächster Termin 01.02.2027
    expect(toISODate(r.termEnd)).toBe('2027-02-01');
    expect(toISODate(r.deadline)).toBe('2027-01-02');
  });

  it('laufende Mindestlaufzeit hat Vorrang, solange ihre Frist erreichbar ist', () => {
    const r = getCancellationDeadline(
      { ...base, cancellationPeriodDays: 90, autoRenewsMonthlyAfterMinTerm: true, minTermEndDate: '2027-06-30' },
      today,
    );
    expect(r.mode).toBe('fixed-term');
    expect(toISODate(r.termEnd)).toBe('2027-06-30');
  });

  it('nächste Abbuchung rollt in die Zukunft', () => {
    expect(toISODate(getNextBillingDate({ nextBillingDate: '2026-10-15', interval: 'quarterly' }, today))).toBe('2027-01-15');
  });
});

describe('Ampel', () => {
  it.each([
    [3, 'urgent'],
    [20, 'warning'],
    [45, 'safe'],
  ] as const)('%i Tage → %s', (days, status) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    expect(getDeadlineStatus({ ...base, nextBillingDate: toISODate(d) }, today)).toBe(status);
  });

  it('gekündigt', () => {
    expect(getDeadlineStatus({ ...base, status: 'cancelled' }, today)).toBe('cancelled');
  });
});
