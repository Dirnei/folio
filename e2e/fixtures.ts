import { PDFDocument, StandardFonts } from 'pdf-lib';

/** A small n-page PDF with "Testanlage <i>" on each page. */
export async function testPdf(pages: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) doc.addPage([595, 842]).drawText(`Testanlage ${i}`, { x: 50, y: 780, size: 20, font });
  return Buffer.from(await doc.save());
}

// 1x1 transparent PNG
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
