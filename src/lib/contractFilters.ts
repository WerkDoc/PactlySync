import type { Contract, ContractCategory } from '../types/contract';
import { getCancellationDeadline, monthlyCost } from './contractMath';

export type SortKey = 'deadline' | 'cost' | 'name';

export interface ContractFilter {
  query: string;
  category: ContractCategory | 'all';
  sort: SortKey;
}

export const SORT_LABELS: Record<SortKey, string> = {
  deadline: 'Nächste Frist',
  cost: 'Höchste Kosten',
  name: 'Name',
};

function matches(c: Contract, q: string): boolean {
  if (!q) return true;
  const hay = [c.name, c.provider, c.customerNumber, c.contractNumber, c.notes]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((term) => hay.includes(term));
}

export function filterAndSortContracts(
  contracts: Contract[],
  { query, category, sort }: ContractFilter,
  today: Date = new Date(),
): Contract[] {
  const list = contracts.filter(
    (c) => (category === 'all' || c.category === category) && matches(c, query.trim()),
  );

  const byName = (a: Contract, b: Contract) => a.name.localeCompare(b.name, 'de');
  const cancelledLast = (a: Contract, b: Contract) =>
    Number(a.status === 'cancelled') - Number(b.status === 'cancelled');

  if (sort === 'name') return list.sort(byName);
  if (sort === 'cost') {
    return list.sort((a, b) => cancelledLast(a, b) || monthlyCost(b) - monthlyCost(a) || byName(a, b));
  }
  const days = new Map(list.map((c) => [c, getCancellationDeadline(c, today).daysLeft]));
  return list.sort((a, b) => cancelledLast(a, b) || days.get(a)! - days.get(b)! || byName(a, b));
}
