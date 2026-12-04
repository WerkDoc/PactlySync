import { createContext, useContext, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type AppSettings } from './settingsStore';
import { formatMoney } from '../../lib/format';

interface SettingsContextValue {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => Promise<void>;
  money: (value: number) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const settings = useLiveQuery(loadSettings, [], DEFAULT_SETTINGS);
  const value: SettingsContextValue = {
    settings,
    update: saveSettings,
    money: (v) => formatMoney(v, settings.currency),
  };
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings muss innerhalb von <SettingsProvider> verwendet werden');
  return ctx;
}
