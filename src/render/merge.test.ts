import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { attachmentPageCount, formatFileSize, mergeAttachments } from './merge';
import { base64ToBytes } from '../lib/files';
import { SAMPLE_PHOTO_PNG } from '../sample/assets.generated';
import type { StoredFile } from '../lib/schema';

async function pdfWithPages(n: number, width = 300): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < n; i++) doc.addPage([width, 400]);
  return doc.save();
}

const pdfFile = async (n: number, width?: number): Promise<StoredFile> => ({
  name: `${n}.pdf`,
  type: 'application/pdf',
  blob: new Blob([(await pdfWithPages(n, width)) as Uint8Array<ArrayBuffer>]),
});

const pngFile = (): StoredFile => ({ name: 'scan.png', type: 'image/png', blob: new Blob([base64ToBytes(SAMPLE_PHOTO_PNG)]) });

describe('mergeAttachments', () => {
  it('appends PDF pages unchanged and one A4 page per image, in order', async () => {
    const generated = await pdfWithPages(3, 100);
    const merged = await PDFDocument.load(await mergeAttachments(generated, [await pdfFile(2, 200), pngFile()]));
    expect(merged.getPageCount()).toBe(6);
    const widths = merged.getPages().map((p) => Math.round(p.getWidth()));
    expect(widths).toEqual([100, 100, 100, 200, 200, 595]);
    expect(Math.round(merged.getPage(5).getHeight())).toBe(842);
  });

  it('returns the generated pages alone when there are no attachments', async () => {
    const merged = await PDFDocument.load(await mergeAttachments(await pdfWithPages(2), []));
    expect(merged.getPageCount()).toBe(2);
  });

  it('counts attachment pages', async () => {
    expect(await attachmentPageCount(await pdfFile(4))).toBe(4);
    expect(await attachmentPageCount(pngFile())).toBe(1);
  });

  it('formats sizes in German', () => {
    expect(formatFileSize(500)).toBe('1 KB');
    expect(formatFileSize(300 * 1024)).toBe('300 KB');
    expect(formatFileSize(3.4 * 1024 * 1024)).toBe('3,4 MB');
  });
});
