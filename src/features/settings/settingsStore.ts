import { db } from '../../db/db';
import type { Currency } from '../../lib/format';
import type { UserProfile } from '../../types/contract';

export interface AppSettings {
  currency: Currency;
  /** Erinnerung (Tage) vor Ablauf der Kündigungsfrist – für .ics-Alarme */
  reminderLeadDays: number;
  profile: UserProfile;
}

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'EUR',
  reminderLeadDays: 14,
  profile: { fullName: '', street: '', zipCity: '' },
};

const KEY = 'app';

export async function loadSettings(): Promise<AppSettings> {
  const entry = await db.settings.get(KEY);
  const stored = (entry?.value ?? {}) as Partial<AppSettings>;
  return { ...DEFAULT_SETTINGS, ...stored, profile: { ...DEFAULT_SETTINGS.profile, ...stored.profile } };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<void> {
  const current = await loadSettings();
  await db.settings.put({ key: KEY, value: { ...current, ...patch } });
}
