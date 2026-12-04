export type Currency = 'EUR' | 'CHF' | 'USD' | 'GBP';

export const CURRENCIES: Currency[] = ['EUR', 'CHF', 'USD', 'GBP'];

const formatters = new Map<Currency, Intl.NumberFormat>();

export function formatMoney(value: number, currency: Currency = 'EUR'): string {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat('de-DE', { style: 'currency', currency });
    formatters.set(currency, f);
  }
  return f.format(value);
}

export function formatPercent(share: number): string {
  return `${Math.round(share * 100)} %`;
}

/** „Heute“, „Morgen“, „in 5 Tagen“, „vor 2 Tagen“ */
export function formatDaysLeft(days: number): string {
  if (days === 0) return 'Heute';
  if (days === 1) return 'Morgen';
  if (days < 0) return `vor ${-days} Tagen`;
  return `${days} Tage`;
}
