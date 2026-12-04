import type { Contract } from '../../types/contract';
import { getCancellationDeadline } from '../../lib/contractMath';
import { addDays, formatDateDE } from '../../lib/dateUtils';

const CRLF = '\r\n';

/** RFC 5545 Text-Escaping */
function escapeText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Zeilen > 75 Oktette falten (UTF-8-sicher, keine Multibyte-Zeichen zerteilen). */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const len = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // Folgezeilen beginnen mit einem Leerzeichen
    if (bytes + len > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += len;
  }
  out.push(current);
  return out.join(`${CRLF} `);
}

const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Alarm um 09:00 Uhr, `days` Tage vor einem Ganztagestermin */
function alarm(days: number, text: string): string[] {
  const trigger = days > 1 ? `-P${days - 1}DT15H` : days === 1 ? '-PT15H' : 'PT9H';
  return ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(text)}`, `TRIGGER:${trigger}`, 'END:VALARM'];
}

export function buildDeadlineEvent(c: Contract, reminderLeadDays = 14, today = new Date()): string[] {
  const info = getCancellationDeadline(c, today);
  const summary = `Kündigungsfrist: ${c.name}`;
  const description = [
    `Letzter Tag, um „${c.name}“${c.provider ? ` (${c.provider})` : ''} zu kündigen.`,
    `Vertragsende bei fristgerechter Kündigung: ${formatDateDE(info.termEnd)}.`,
    c.customerNumber ? `Kundennummer: ${c.customerNumber}` : '',
    'Erstellt mit PactlySync.',
  ]
    .filter(Boolean)
    .join('\n');

  const lead = Math.max(1, Math.round(reminderLeadDays));
  const lines = [
    'BEGIN:VEVENT',
    `UID:pactlysync-${c.id ?? 'x'}-${ymd(info.deadline)}@pactlysync.app`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART;VALUE=DATE:${ymd(info.deadline)}`,
    `DTEND;VALUE=DATE:${ymd(addDays(info.deadline, 1))}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'TRANSP:TRANSPARENT',
    'CATEGORIES:Kündigungsfrist',
    ...alarm(lead, `In ${lead} Tagen endet die Kündigungsfrist für ${c.name}.`),
  ];
  if (lead > 1) lines.push(...alarm(1, `Morgen endet die Kündigungsfrist für ${c.name}.`));
  lines.push('END:VEVENT');
  return lines;
}

/** Baut eine vollständige .ics-Datei für einen oder mehrere Verträge. */
export function buildIcsCalendar(contracts: Contract[], reminderLeadDays = 14, today = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PactlySync//Fristen-Export//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...contracts.flatMap((c) => buildDeadlineEvent(c, reminderLeadDays, today)),
    'END:VCALENDAR',
  ];
  return lines.map(fold).join(CRLF) + CRLF;
}
