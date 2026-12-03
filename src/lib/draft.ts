import { createStore, get, set, type UseStore } from 'idb-keyval';
import { appDocumentSchema, type AppDocument } from './schema';

const KEY = 'current';

export const DRAFT_WRITE_ERROR =
  'Der Entwurf konnte nicht im Browser gespeichert werden (evtl. ist der Speicher voll). Bitte exportieren Sie Ihre Daten, um nichts zu verlieren.';

export interface DraftStoreOptions {
  debounceMs?: number;
  onError?: (message: string) => void;
  store?: UseStore;
}

/**
 * Keeps the current document in the browser's IndexedDB.
 * Blobs are stored natively (structured clone), so no base64 overhead.
 */
export function createDraftStore({ debounceMs = 800, onError, store }: DraftStoreOptions = {}) {
  const db = store ?? createStore('bewerbung', 'draft');
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: AppDocument | undefined;

  async function write(doc: AppDocument) {
    try {
      await set(KEY, doc, db);
    } catch (e) {
      console.error(e);
      onError?.(DRAFT_WRITE_ERROR);
    }
  }

  return {
    /** Loads the stored draft, or null if none/invalid. */
    async load(): Promise<AppDocument | null> {
      try {
        const raw = await get(KEY, db);
        if (!raw) return null;
        const parsed = appDocumentSchema.safeParse(raw);
        return parsed.success ? parsed.data : null;
      } catch (e) {
        console.error(e);
        return null;
      }
    },
    /** Schedules a debounced save. `doc` must be a plain object (no proxies). */
    save(doc: AppDocument) {
      pending = doc;
      clearTimeout(timer);
      timer = setTimeout(() => void this.flush(), debounceMs);
    },
    /** Writes a pending save immediately. */
    async flush() {
      clearTimeout(timer);
      if (pending) {
        const doc = pending;
        pending = undefined;
        await write(doc);
      }
    },
    /** Replaces the stored draft immediately (used for "Neu" and import). */
    async replace(doc: AppDocument) {
      clearTimeout(timer);
      pending = undefined;
      await write(doc);
    },
  };
}
