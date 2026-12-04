import { describe, expect, it } from 'vitest';
import type { Contract } from '../../types/contract';
import { buildIcsCalendar } from './ics';
import { buildCancellationLetter } from './cancellationLetter';
import { parseBackup } from '../settings/backup';

const today = new Date(2026, 11, 4);
const contract: Contract = {
  id: 7,
  name: 'Fitnessstudio Premium, Süd',
  provider: 'FitCo GmbH',
  category: 'fitness',
  amount: 29.9,
  interval: 'monthly',
  nextBillingDate: '2027-01-15',
  cancellationPeriodDays: 30,
  autoRenewsMonthlyAfterMinTerm: false,
  customerNumber: 'K-123',
  status: 'active',
  createdAt: '',
  updatedAt: '',
};

describe('.ics Export', () => {
  const ics = buildIcsCalendar([contract], 14, today);

  it('enthält Ganztagestermin am Fristende und 14-Tage-Alarm', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20261216');
    expect(ics).toContain('DTEND;VALUE=DATE:20261217');
    expect(ics).toContain('TRIGGER:-P13DT15H');
    expect(ics).toContain('SUMMARY:Kündigungsfrist: Fitnessstudio Premium\\, Süd');
  });

  it('nutzt CRLF und faltet lange Zeilen auf ≤ 75 Oktette', () => {
    const lines = ics.split('\r\n');
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    for (const l of lines) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
  });
});

describe('Kündigungsschreiben', () => {
  it('setzt Platzhalter, wenn das Profil leer ist', () => {
    const l = buildCancellationLetter(contract, { fullName: '', street: '', zipCity: '' }, today);
    expect(l.senderLines[0]).toBe('[Vor- und Nachname]');
    expect(l.paragraphs[1]).toContain('zum nächstmöglichen Termin');
    expect(l.paragraphs[1]).toContain('15.01.2027');
    expect(l.references).toContainEqual(['Kundennummer', 'K-123']);
  });

  it('übernimmt Ort aus PLZ & Ort', () => {
    const l = buildCancellationLetter(contract, { fullName: 'Max', street: 'Weg 1', zipCity: '10115 Berlin' }, today);
    expect(l.placeDate).toBe('Berlin, 04.12.2026');
  });
});

describe('Backup-Import', () => {
  it('lehnt fremde Dateien ab', () => {
    expect(() => parseBackup('{"foo":1}')).toThrow('keine PactlySync-Sicherung');
    expect(() => parseBackup('nope')).toThrow('kein gültiges JSON');
  });

  it('validiert und bereinigt Verträge', () => {
    const { id: _id, ...rest } = contract;
    const b = parseBackup(JSON.stringify({ app: 'PactlySync', schemaVersion: 1, contracts: [{ ...rest, category: 'xyz' }] }));
    expect(b.contracts[0].category).toBe('other');
    expect(() => parseBackup(JSON.stringify({ app: 'PactlySync', contracts: [{ name: 'x' }] }))).toThrow('Vertrag #1');
  });
});
