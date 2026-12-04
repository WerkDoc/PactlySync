import { db } from './db';
import type { Contract, ContractDraft } from '../types/contract';
import { buildSampleContracts } from './sampleData';

const now = () => new Date().toISOString();

export async function addContract(draft: ContractDraft): Promise<number> {
  const ts = now();
  return (await db.contracts.add({ ...draft, createdAt: ts, updatedAt: ts })) as number;
}

export async function updateContract(id: number, draft: Partial<ContractDraft>): Promise<void> {
  await db.contracts.update(id, { ...draft, updatedAt: now() });
}

export async function deleteContract(id: number): Promise<void> {
  await db.contracts.delete(id);
}

export async function setContractStatus(id: number, status: Contract['status']): Promise<void> {
  await db.contracts.update(id, { status, updatedAt: now() });
}

export async function deleteSampleContracts(): Promise<void> {
  await db.contracts.filter((c) => c.isSample === true).delete();
}

const SEEDED_KEY = 'sampleDataSeeded';

/** Legt beim allerersten Start Beispielverträge an (nur wenn DB leer und noch nie geseedet). */
export async function seedIfEmpty(): Promise<void> {
  await db.transaction('rw', db.contracts, db.settings, async () => {
    const seeded = await db.settings.get(SEEDED_KEY);
    if (seeded) return;
    const count = await db.contracts.count();
    if (count === 0) {
      const ts = now();
      await db.contracts.bulkAdd(
        buildSampleContracts().map((c) => ({ ...c, createdAt: ts, updatedAt: ts })),
      );
    }
    await db.settings.put({ key: SEEDED_KEY, value: true });
  });
}
