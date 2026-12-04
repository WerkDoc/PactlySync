import { useCallback, useEffect, useState } from 'react';
import type { Contract } from './types/contract';
import { AppShell } from './components/AppShell';
import { useTheme } from './hooks/useTheme';
import { useHashRoute } from './hooks/useHashRoute';
import { useContracts } from './hooks/useContracts';
import { seedIfEmpty } from './db/contracts';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { ContractsPage } from './features/contracts/ContractsPage';
import { ContractDetailSheet } from './features/contracts/ContractDetailSheet';
import { ContractFormSheet } from './features/contracts/ContractFormSheet';
import { SettingsPage } from './features/settings/SettingsPage';

/** `undefined` = geschlossen, `null` = neuer Vertrag, Contract = bearbeiten */
type FormState = Contract | null | undefined;

export default function App() {
  const { theme, toggle } = useTheme();
  const { route, navigate } = useHashRoute();
  const contracts = useContracts();
  const [detailId, setDetailId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(undefined);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    void seedIfEmpty();
  }, []);

  const openForm = useCallback((c: Contract | null) => {
    setFormKey((k) => k + 1);
    setForm(c);
  }, []);
  const closeDetail = useCallback(() => setDetailId(null), []);
  const closeForm = useCallback(() => setForm(undefined), []);

  const detail = detailId != null ? contracts?.find((c) => c.id === detailId) : undefined;

  return (
    <AppShell route={route} onNavigate={navigate} theme={theme} onToggleTheme={toggle} onAdd={() => openForm(null)}>
      {contracts === undefined ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/5" />
          ))}
        </div>
      ) : route === 'contracts' ? (
        <ContractsPage contracts={contracts} onOpen={setDetailId} onAdd={() => openForm(null)} />
      ) : route === 'settings' ? (
        <SettingsPage contracts={contracts} />
      ) : (
        <DashboardPage contracts={contracts} onOpen={setDetailId} onShowAll={() => navigate('contracts')} />
      )}

      {detail && form === undefined && (
        <ContractDetailSheet contract={detail} onClose={closeDetail} onEdit={(c) => openForm(c)} />
      )}
      {form !== undefined && (
        <ContractFormSheet
          key={formKey}
          contract={form}
          onClose={closeForm}
          onSaved={(id) => {
            closeForm();
            setDetailId(id);
          }}
        />
      )}
    </AppShell>
  );
}
