import { useState } from 'react';
import { CalendarPlus, FileDown } from 'lucide-react';
import type { Contract } from '../../types/contract';
import { Button } from '../../components/Button';
import { downloadBlob, slugify } from '../../lib/download';
import { useSettings } from '../settings/SettingsProvider';
import { buildIcsCalendar } from './ics';
import { createCancellationPdf } from './cancellationPdf';

export function CancellationActions({ contract }: { contract: Contract }) {
  const { settings } = useSettings();
  const [busy, setBusy] = useState(false);
  const slug = slugify(contract.name);
  const profileMissing = !settings.profile.fullName.trim();

  const exportIcs = () => {
    const ics = buildIcsCalendar([contract], settings.reminderLeadDays);
    downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), `kuendigungsfrist-${slug}.ics`);
  };

  const exportPdf = async () => {
    setBusy(true);
    try {
      const blob = await createCancellationPdf(contract, settings.profile);
      downloadBlob(blob, `kuendigung-${slug}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Button icon={FileDown} onClick={() => void exportPdf()} disabled={busy}>
          Kündigung als PDF
        </Button>
        <Button variant="secondary" icon={CalendarPlus} onClick={exportIcs}>
          In Kalender (.ics)
        </Button>
      </div>
      <p className="mt-2.5 text-xs text-slate-400 dark:text-slate-500">
        Erinnerung {settings.reminderLeadDays} Tage vor Fristende.
        {profileMissing && ' Tipp: Hinterlege deinen Namen & Adresse in den Einstellungen, damit das Schreiben vollständig ist.'}
      </p>
    </div>
  );
}
