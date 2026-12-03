import type { AppDocument } from '../lib/schema';
import { compilePdf } from './typst';
import { mergeAttachments } from './merge';

/** Builds the complete application PDF (generated pages + attachments) in the browser. */
export async function buildApplicationPdf(doc: AppDocument): Promise<Uint8Array> {
  const generated = await compilePdf(doc);
  return mergeAttachments(generated, doc.attachments);
}

/** Triggers a browser download of `data` as `fileName`. */
export function downloadBytes(data: Uint8Array | string, fileName: string, type: string) {
  const part = typeof data === 'string' ? data : new Uint8Array(data);
  const url = URL.createObjectURL(new Blob([part], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
