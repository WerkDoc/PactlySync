import { useRef, useState } from 'react';
import { CalendarPlus, Download, Upload } from 'lucide-react';
import type { Contract } from '../../types/contract';
import { Card, SectionHeader } from '../../components/Card';
import { Button } from '../../components/Button';
import { downloadBlob } from '../../lib/download';
import { toISODate } from '../../lib/dateUtils';
import { buildIcsCalendar } from '../cancellation/ics';
import { createBackup, parseBackup, restoreBackup } from './backup';
import { useSettings } from './SettingsProvider';

type Notice = { kind: 'ok' | 'error'; text: string } | null;

export function BackupCard({ contracts }: { contracts: Contract[] }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const { settings } = useSettings();
  const active = contracts.filter((c) => c.status === 'active');

  const exportJson = async () => {
    const backup = await createBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `pactlysync-backup-${toISODate(new Date())}.json`);
    setNotice({ kind: 'ok', text: `${backup.contracts.length} Verträge exportiert.` });
  };

  const exportAllIcs = () => {
    const ics = buildIcsCalendar(active, settings.reminderLeadDays);
    downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), 'pactlysync-fristen.ics');
  };

  const importJson = async (file: File) => {
    try {
      const backup = parseBackup(await file.text());
      const ok = window.confirm(
        `${backup.contracts.length} Verträge importieren?\n\nAlle aktuell gespeicherten Verträge (${contracts.length}) werden dabei ersetzt.`,
      );
      if (!ok) return;
      await restoreBackup(backup);
      setNotice({ kind: 'ok', text: `${backup.contracts.length} Verträge wiederhergestellt.` });
    } catch (e) {
      setNotice({ kind: 'error', text: e instanceof Error ? e.message : 'Import fehlgeschlagen.' });
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <section>
      <SectionHeader title="Backup & Export" subtitle="Deine Daten verlassen nie dein Gerät – außer du exportierst sie." />
      <Card className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-2.5 sm:grid-cols-3">
          <Button icon={Download} onClick={() => void exportJson()}>JSON exportieren</Button>
          <Button variant="secondary" icon={Upload} onClick={() => fileInput.current?.click()}>JSON importieren</Button>
          <Button variant="secondary" icon={CalendarPlus} onClick={exportAllIcs} disabled={active.length === 0}>
            Alle Fristen (.ics)
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && void importJson(e.target.files[0])}
        />
        {notice && (
          <p
            role="status"
            className={
              notice.kind === 'ok'
                ? 'text-sm text-emerald-700 dark:text-emerald-400'
                : 'text-sm text-rose-600 dark:text-rose-400'
            }
          >
            {notice.text}
          </p>
        )}
      </Card>
    </section>
  );
}
