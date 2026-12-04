import { ArrowUpDown, Search, X } from 'lucide-react';
import type { ContractCategory } from '../../types/contract';
import { CATEGORY_LABELS } from '../../types/labels';
import { SORT_LABELS, type ContractFilter, type SortKey } from '../../lib/contractFilters';
import { inputClass } from '../../components/Field';
import { cn } from '../../lib/cn';

interface Props {
  filter: ContractFilter;
  onChange: (f: ContractFilter) => void;
  categories: ContractCategory[];
}

export function ContractToolbar({ filter, onChange, categories }: Props) {
  const set = <K extends keyof ContractFilter>(key: K, value: ContractFilter[K]) => onChange({ ...filter, [key]: value });
  const chips: (ContractCategory | 'all')[] = ['all', ...categories];

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            type="search"
            value={filter.query}
            onChange={(e) => set('query', e.target.value)}
            placeholder="Suchen nach Name, Anbieter, Kundennr. …"
            aria-label="Verträge durchsuchen"
            className={cn(inputClass, 'pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden')}
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => set('query', '')}
              aria-label="Suche leeren"
              className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <label className="relative">
          <span className="sr-only">Sortierung</span>
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <select
            value={filter.sort}
            onChange={(e) => set('sort', e.target.value as SortKey)}
            className={cn(inputClass, 'w-auto appearance-none pl-10 pr-4')}
          >
            {Object.entries(SORT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {chips.map((cat) => {
          const active = filter.category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => set('category', cat)}
              aria-pressed={active}
              className={cn(
                'h-8 shrink-0 rounded-full px-3.5 text-sm font-medium transition',
                active
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/10',
              )}
            >
              {cat === 'all' ? 'Alle' : CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
