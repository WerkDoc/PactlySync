import { Sparkles, Trash2 } from 'lucide-react';
import type { Contract } from '../../types/contract';
import { deleteSampleContracts } from '../../db/contracts';
import { Button } from '../../components/Button';

/** Hinweis + Ein-Klick-Löschen, solange Beispielverträge vorhanden sind. */
export function SampleDataBanner({ contracts }: { contracts: Contract[] }) {
  const sampleCount = contracts.filter((c) => c.isSample).length;
  if (sampleCount === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-emerald-50 px-4 py-3.5 ring-1 ring-emerald-600/10 sm:flex-row sm:items-center sm:justify-between dark:bg-emerald-500/[0.07] dark:ring-emerald-400/15">
      <p className="flex items-start gap-2.5 text-sm text-emerald-900 dark:text-emerald-200">
        <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          Du siehst {sampleCount} Beispielverträge. Probier alles aus – und lösche sie mit einem Klick, wenn du startklar bist.
        </span>
      </p>
      <Button
        variant="secondary"
        size="sm"
        icon={Trash2}
        onClick={() => void deleteSampleContracts()}
        className="self-start sm:self-auto"
      >
        Beispieldaten löschen
      </Button>
    </div>
  );
}
