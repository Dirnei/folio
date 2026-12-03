import { PDFDocument } from 'pdf-lib';
import type { StoredFile } from '../lib/schema';

const A4: [number, number] = [595.28, 841.89];
const IMAGE_MARGIN = 28;

/**
 * Appends the attachments to the generated PDF, in order:
 * PDF attachments with all pages unchanged, images each on one A4 page, scaled to fit.
 */
export async function mergeAttachments(generated: Uint8Array, attachments: StoredFile[]): Promise<Uint8Array> {
  const out = await PDFDocument.load(generated);
  for (const att of attachments) {
    const bytes = new Uint8Array(await att.blob.arrayBuffer());
    if (att.type === 'application/pdf') {
      const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = await out.copyPages(src, src.getPageIndices());
      for (const p of pages) out.addPage(p);
    } else {
      const img = att.type === 'image/png' ? await out.embedPng(bytes) : await out.embedJpg(bytes);
      const page = out.addPage(A4);
      const scale = Math.min((A4[0] - 2 * IMAGE_MARGIN) / img.width, (A4[1] - 2 * IMAGE_MARGIN) / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      page.drawImage(img, { x: (A4[0] - w) / 2, y: (A4[1] - h) / 2, width: w, height: h });
    }
  }
  return out.save();
}

/** Number of pages an attachment contributes (images: 1). */
export async function attachmentPageCount(att: StoredFile): Promise<number> {
  if (att.type !== 'application/pdf') return 1;
  const doc = await PDFDocument.load(new Uint8Array(await att.blob.arrayBuffer()), { ignoreEncryption: true });
  return doc.getPageCount();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}
