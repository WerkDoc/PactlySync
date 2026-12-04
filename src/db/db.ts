import Dexie, { type EntityTable } from 'dexie';
import type { Contract } from '../types/contract';

export interface SettingEntry {
  key: string;
  value: unknown;
}

export const db = new Dexie('pactlysync') as Dexie & {
  contracts: EntityTable<Contract, 'id'>;
  settings: EntityTable<SettingEntry, 'key'>;
};

db.version(1).stores({
  contracts: '++id, name, category, status, nextBillingDate, isSample',
  settings: 'key',
});
