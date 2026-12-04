import type { Contract, UserProfile } from '../../types/contract';
import { getCancellationDeadline } from '../../lib/contractMath';
import { formatDateDE } from '../../lib/dateUtils';

export interface CancellationLetter {
  senderLines: string[];
  returnLine: string;
  recipientLines: string[];
  placeDate: string;
  subject: string;
  references: [string, string][];
  paragraphs: string[];
  signatureName: string;
}

const or = (value: string | undefined, placeholder: string) => (value && value.trim() ? value.trim() : placeholder);

/** Inhalt eines deutschen Kündigungsschreibens – unabhängig vom PDF-Rendering, daher testbar. */
export function buildCancellationLetter(c: Contract, profile: UserProfile, today = new Date()): CancellationLetter {
  const name = or(profile.fullName, '[Vor- und Nachname]');
  const street = or(profile.street, '[Straße und Hausnummer]');
  const zipCity = or(profile.zipCity, '[PLZ Ort]');
  const city = profile.zipCity.trim().replace(/^\d{4,5}\s*/, '');
  const { termEnd } = getCancellationDeadline(c, today);

  const recipient = [or(c.provider, '[Anbieter]'), ...(c.providerAddress?.trim() ? c.providerAddress.trim().split(/\r?\n/) : ['[Straße Nr.]', '[PLZ Ort]'])];

  const references: [string, string][] = [
    ['Vertrag', c.name],
    ['Kundennummer', or(c.customerNumber, '[Kundennummer]')],
  ];
  if (c.contractNumber) references.push(['Vertragsnummer', c.contractNumber]);

  return {
    senderLines: [name, street, zipCity],
    returnLine: `${name} · ${street} · ${zipCity}`,
    recipientLines: recipient,
    placeDate: `${city ? `${city}, ` : ''}${formatDateDE(today)}`,
    subject: `Kündigung meines Vertrags „${c.name}“`,
    references,
    paragraphs: [
      'Sehr geehrte Damen und Herren,',
      `hiermit kündige ich den oben genannten Vertrag fristgerecht zum nächstmöglichen Termin. Nach meiner Berechnung ist dies der ${formatDateDE(termEnd)}.`,
      'Bitte senden Sie mir eine schriftliche Bestätigung der Kündigung unter Angabe des genauen Beendigungszeitpunkts zu.',
      'Eine erteilte Einzugsermächtigung bzw. ein SEPA-Lastschriftmandat widerrufe ich zum Vertragsende. Einer weiteren Kontaktaufnahme zu Werbe- oder Rückgewinnungszwecken widerspreche ich.',
      'Mit freundlichen Grüßen',
    ],
    signatureName: name,
  };
}
