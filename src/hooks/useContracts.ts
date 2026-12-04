import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import type { Contract } from '../types/contract';

/** Alle Verträge live aus IndexedDB. `undefined` solange geladen wird. */
export function useContracts(): Contract[] | undefined {
  return useLiveQuery(() => db.contracts.toArray(), []);
}

export function useContract(id: number | null): Contract | undefined {
  return useLiveQuery(() => (id == null ? undefined : db.contracts.get(id)), [id]);
}
