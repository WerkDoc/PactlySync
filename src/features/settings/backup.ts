import { db } from '../../db/db';
import type { Contract } from '../../types/contract';
import { CATEGORY_LABELS, INTERVAL_LABELS } from '../../types/labels';
import { loadSettings, saveSettings, type AppSettings } from './settingsStore';

export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupFile {
  app: 'PactlySync';
  schemaVersion: number;
  exportedAt: string;
  contracts: Contract[];
  settings?: AppSettings;
}

export async function createBackup(): Promise<BackupFile> {
  return {
    app: 'PactlySync',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    contracts: await db.contracts.toArray(),
    settings: await loadSettings(),
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validateContract(raw: unknown, index: number): Contract {
  const fail = (msg: string) => {
    throw new Error(`Vertrag #${index + 1}: ${msg}`);
  };
  if (!isObj(raw)) fail('ungültiges Format');
  const c = raw as Record<string, unknown>;
  if (typeof c.name !== 'string' || !c.name.trim()) fail('Name fehlt');
  if (typeof c.amount !== 'number' || !Number.isFinite(c.amount) || c.amount < 0) fail('Betrag ungültig');
  if (typeof c.interval !== 'string' || !(c.interval in INTERVAL_LABELS)) fail('Intervall ungültig');
  if (typeof c.nextBillingDate !== 'string' || !ISO_DATE.test(c.nextBillingDate)) fail('Abrechnungsdatum ungültig');
  if (typeof c.cancellationPeriodDays !== 'number' || c.cancellationPeriodDays < 0) fail('Kündigungsfrist ungültig');

  const now = new Date().toISOString();
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);
  return {
    name: c.name as string,
    provider: str(c.provider) ?? '',
    category: typeof c.category === 'string' && c.category in CATEGORY_LABELS ? (c.category as Contract['category']) : 'other',
    amount: c.amount as number,
    interval: c.interval as Contract['interval'],
    nextBillingDate: c.nextBillingDate as string,
    cancellationPeriodDays: Math.floor(c.cancellationPeriodDays as number),
    autoRenewsMonthlyAfterMinTerm: c.autoRenewsMonthlyAfterMinTerm === true,
    minTermEndDate: typeof c.minTermEndDate === 'string' && ISO_DATE.test(c.minTermEndDate) ? c.minTermEndDate : undefined,
    customerNumber: str(c.customerNumber),
    contractNumber: str(c.contractNumber),
    providerAddress: str(c.providerAddress),
    notes: str(c.notes),
    status: c.status === 'cancelled' ? 'cancelled' : 'active',
    isSample: c.isSample === true,
    createdAt: str(c.createdAt) ?? now,
    updatedAt: str(c.updatedAt) ?? now,
  };
}

/** Parst und validiert eine Backup-Datei. Wirft verständliche Fehler. */
export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  if (!isObj(data) || data.app !== 'PactlySync' || !Array.isArray(data.contracts)) {
    throw new Error('Das ist keine PactlySync-Sicherung.');
  }
  if (typeof data.schemaVersion === 'number' && data.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new Error('Diese Sicherung stammt aus einer neueren App-Version.');
  }
  return {
    app: 'PactlySync',
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
    contracts: data.contracts.map(validateContract),
    settings: isObj(data.settings) ? (data.settings as unknown as AppSettings) : undefined,
  };
}

/** Ersetzt alle Verträge durch die aus der Sicherung (atomar). */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  await db.transaction('rw', db.contracts, db.settings, async () => {
    await db.contracts.clear();
    await db.contracts.bulkAdd(backup.contracts);
    // Beispieldaten nach einem Import nie wieder automatisch anlegen
    await db.settings.put({ key: 'sampleDataSeeded', value: true });
    if (backup.settings) await saveSettings(backup.settings);
  });
}
