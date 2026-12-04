import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Contract, UserProfile } from '../../types/contract';
import { Card, SectionHeader } from '../../components/Card';
import { Field, inputClass } from '../../components/Field';
import { CURRENCIES, type Currency } from '../../lib/format';
import { useSettings } from './SettingsProvider';
import { BackupCard } from './BackupCard';

const LEAD_OPTIONS = [3, 7, 14, 30];

export function SettingsPage({ contracts }: { contracts: Contract[] }) {
  const { settings, update } = useSettings();

  return (
    <div className="space-y-8 sm:space-y-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Einstellungen</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
          Privacy-First: Alles bleibt in der lokalen Datenbank deines Browsers.
        </p>
      </header>

      <section>
        <SectionHeader title="Allgemein" />
        <Card className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <Field label="Währung">
            <select className={inputClass} value={settings.currency} onChange={(e) => void update({ currency: e.target.value as Currency })}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Erinnerung vor Fristende" hint="Gilt für alle .ics-Kalender-Exporte.">
            <select
              className={inputClass}
              value={settings.reminderLeadDays}
              onChange={(e) => void update({ reminderLeadDays: Number(e.target.value) })}
            >
              {LEAD_OPTIONS.map((d) => (
                <option key={d} value={d}>{d} Tage vorher</option>
              ))}
            </select>
          </Field>
        </Card>
      </section>

      <ProfileSection profile={settings.profile} onSave={(profile) => update({ profile })} />

      <BackupCard contracts={contracts} />
    </div>
  );
}

function ProfileSection({ profile, onSave }: { profile: UserProfile; onSave: (p: UserProfile) => Promise<void> }) {
  const [draft, setDraft] = useState(profile);
  const [synced, setSynced] = useState(profile);
  const same = (a: UserProfile, b: UserProfile) => JSON.stringify(a) === JSON.stringify(b);
  // Externe Änderungen (Laden aus DB, Backup-Import) übernehmen – Render-Phase-Sync statt Effekt
  if (profile !== synced) {
    setSynced(profile);
    if (!same(profile, draft)) setDraft(profile);
  }
  const dirty = !same(draft, profile);
  const field = (key: keyof UserProfile, label: string, placeholder: string) => (
    <Field label={label}>
      <input
        className={inputClass}
        value={draft[key]}
        placeholder={placeholder}
        onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        onBlur={() => dirty && void onSave(draft)}
        autoComplete={key === 'fullName' ? 'name' : key === 'street' ? 'street-address' : 'postal-code'}
      />
    </Field>
  );

  return (
    <section>
      <SectionHeader title="Absender für Kündigungen" subtitle="Wird nur lokal gespeichert und in das PDF eingesetzt." />
      <Card className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
        {field('fullName', 'Vor- und Nachname', 'Max Mustermann')}
        {field('street', 'Straße & Hausnummer', 'Musterstraße 1')}
        {field('zipCity', 'PLZ & Ort', '10115 Berlin')}
      </Card>
    </section>
  );
}
