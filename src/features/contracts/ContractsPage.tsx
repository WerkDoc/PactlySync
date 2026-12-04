import { useMemo, useState } from 'react';
import { FileText, Plus, SearchX } from 'lucide-react';
import type { Contract, ContractCategory } from '../../types/contract';
import { filterAndSortContracts, type ContractFilter } from '../../lib/contractFilters';
import { summarizeCosts } from '../../lib/contractMath';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { useSettings } from '../settings/SettingsProvider';
import { ContractToolbar } from './ContractToolbar';
import { ContractListItem } from './ContractListItem';
import { SampleDataBanner } from './SampleDataBanner';

interface Props {
  contracts: Contract[];
  onOpen: (id: number) => void;
  onAdd: () => void;
}

export function ContractsPage({ contracts, onOpen, onAdd }: Props) {
  const [filter, setFilter] = useState<ContractFilter>({ query: '', category: 'all', sort: 'deadline' });
  const { money } = useSettings();

  const categories = useMemo(
    () => [...new Set(contracts.map((c) => c.category))].sort() as ContractCategory[],
    [contracts],
  );
  const visible = useMemo(() => filterAndSortContracts(contracts, filter), [contracts, filter]);
  const visibleMonthly = useMemo(() => summarizeCosts(visible).monthly, [visible]);

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Verträge</h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            {visible.length} von {contracts.length} · <span className="tabular-nums">{money(visibleMonthly)}</span> / Monat
          </p>
        </div>
        {/* Nur Tablet: Smartphone hat den +-Button unten, Desktop die Sidebar */}
        <div className="hidden sm:block md:hidden">
          <Button icon={Plus} onClick={onAdd}>
            Hinzufügen
          </Button>
        </div>
      </header>

      <SampleDataBanner contracts={contracts} />

      {contracts.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileText}
            title="Noch keine Verträge"
            text="Lege deinen ersten Vertrag an – mit Schnellvorlagen dauert das nur Sekunden."
            action={<Button icon={Plus} onClick={onAdd}>Vertrag hinzufügen</Button>}
          />
        </Card>
      ) : (
        <>
          <ContractToolbar filter={filter} onChange={setFilter} categories={categories} />
          <Card>
            {visible.length === 0 ? (
              <EmptyState icon={SearchX} title="Keine Treffer" text="Passe Suche oder Filter an." />
            ) : (
              <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl dark:divide-white/5">
                {visible.map((c) => (
                  <ContractListItem key={c.id} contract={c} onOpen={() => onOpen(c.id!)} />
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
