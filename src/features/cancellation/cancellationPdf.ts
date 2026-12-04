import type { Contract, UserProfile } from '../../types/contract';
import { buildCancellationLetter } from './cancellationLetter';

/** A4-Kündigungsschreiben angelehnt an DIN 5008 (Form B). jsPDF wird erst bei Bedarf geladen. */
export async function createCancellationPdf(c: Contract, profile: UserProfile): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const letter = buildCancellationLetter(c, profile);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const left = 25;
  const right = 190;
  const width = right - left;
  const ink: [number, number, number] = [15, 23, 42];
  const muted: [number, number, number] = [100, 116, 139];

  doc.setProperties({ title: letter.subject, creator: 'PactlySync' });
  doc.setFont('helvetica', 'normal');

  // Absender (oben rechts)
  doc.setFontSize(10).setTextColor(...ink);
  letter.senderLines.forEach((line, i) => doc.text(line, right, 20 + i * 5, { align: 'right' }));

  // Rücksendeangabe + Empfänger im Anschriftfeld
  doc.setFontSize(7).setTextColor(...muted);
  doc.text(letter.returnLine, left, 50, { maxWidth: 85 });
  doc.setDrawColor(203, 213, 225).setLineWidth(0.2).line(left, 51.5, left + 85, 51.5);
  doc.setFontSize(11).setTextColor(...ink);
  letter.recipientLines.forEach((line, i) => doc.text(line, left, 58 + i * 5.5));

  // Ort, Datum
  doc.setFontSize(10).text(letter.placeDate, right, 100, { align: 'right' });

  // Betreff
  doc.setFont('helvetica', 'bold').setFontSize(12).text(letter.subject, left, 112, { maxWidth: width });

  // Referenzen
  let y = 121;
  doc.setFontSize(10);
  for (const [label, value] of letter.references) {
    doc.setFont('helvetica', 'normal').setTextColor(...muted).text(`${label}:`, left, y);
    doc.setTextColor(...ink).text(value, left + 32, y);
    y += 5.5;
  }

  // Fließtext
  y += 6;
  doc.setFont('helvetica', 'normal').setFontSize(11).setTextColor(...ink);
  for (const p of letter.paragraphs) {
    const lines = doc.splitTextToSize(p, width) as string[];
    doc.text(lines, left, y, { lineHeightFactor: 1.45 });
    y += lines.length * 5.6 + 4;
  }

  // Unterschrift
  y += 16;
  doc.setDrawColor(148, 163, 184).setLineWidth(0.3).line(left, y, left + 70, y);
  doc.setFontSize(9).setTextColor(...muted).text('Unterschrift', left, y + 4.5);
  doc.setFontSize(10).setTextColor(...ink).text(letter.signatureName, left, y + 10);

  return doc.output('blob');
}
