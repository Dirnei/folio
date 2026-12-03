import type { AppDocument, StoredFile } from '../lib/schema';

/** Path of the data file the template reads. */
export const DATA_PATH = '/data.json';
/** Entry file of the template inside the compiler's virtual filesystem. */
export const MAIN_PATH = '/templates/main.typ';

export interface RenderInput {
  /** Files to map into the compiler's virtual filesystem (data + images). */
  files: Map<string, Uint8Array>;
}

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg' };

async function addImage(files: Map<string, Uint8Array>, name: string, f: StoredFile | null) {
  if (!f) return null;
  const path = `/assets/${name}.${EXT[f.type] ?? 'bin'}`;
  files.set(path, new Uint8Array(await f.blob.arrayBuffer()));
  return path;
}

/**
 * Builds what the template needs: /data.json (the document with images replaced by
 * virtual paths, attachments omitted — they are merged later) plus the image files.
 */
export async function buildRenderInput(doc: AppDocument): Promise<RenderInput> {
  const files = new Map<string, Uint8Array>();
  const photo = await addImage(files, 'photo', doc.person.photo);
  const signature = await addImage(files, 'signature', doc.person.signature);
  const { attachments: _omit, ...rest } = doc;
  const data = { ...rest, person: { ...doc.person, photo, signature } };
  files.set(DATA_PATH, new TextEncoder().encode(JSON.stringify(data)));
  return { files };
}
