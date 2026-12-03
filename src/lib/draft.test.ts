import 'fake-indexeddb/auto';
import { createStore } from 'idb-keyval';
import { describe, expect, it, vi } from 'vitest';
import { createDraftStore, DRAFT_WRITE_ERROR } from './draft';
import { emptyDocument } from './schema';
import { sampleDocument } from '../sample/sample';

let n = 0;
const freshStore = () => createStore(`test-${n++}`, 'draft');

describe('draft store', () => {
  it('returns null when nothing is stored', async () => {
    expect(await createDraftStore({ store: freshStore() }).load()).toBeNull();
  });

  it('restores an edited document including blobs after a "reload"', async () => {
    const store = freshStore();
    const drafts = createDraftStore({ store, debounceMs: 10 });
    const doc = sampleDocument();
    doc.person.name = 'Erika Beispiel';
    drafts.save(doc);
    await drafts.flush();

    const reloaded = await createDraftStore({ store }).load();
    expect(reloaded?.person.name).toBe('Erika Beispiel');
    const photo = new Uint8Array(await reloaded!.person.photo!.blob.arrayBuffer());
    expect(photo).toEqual(new Uint8Array(await doc.person.photo!.blob.arrayBuffer()));
    expect(reloaded!.attachments).toHaveLength(1);
  });

  it('debounces saves and keeps only the last state', async () => {
    const store = freshStore();
    const drafts = createDraftStore({ store, debounceMs: 20 });
    const a = sampleDocument();
    a.place = 'A';
    const b = sampleDocument();
    b.place = 'B';
    drafts.save(a);
    drafts.save(b);
    await new Promise((r) => setTimeout(r, 60));
    expect((await drafts.load())?.place).toBe('B');
  });

  it('"Neu" replaces the stored draft with an empty document', async () => {
    const store = freshStore();
    const drafts = createDraftStore({ store });
    await drafts.replace(sampleDocument());
    await drafts.replace(emptyDocument());
    const loaded = await drafts.load();
    expect(loaded?.person.name).toBe('');
    expect(loaded?.attachments).toEqual([]);
  });

  it('reports write failures in German', async () => {
    const onError = vi.fn();
    const drafts = createDraftStore({
      store: (() => Promise.reject(new Error('QuotaExceeded'))) as never,
      onError,
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await drafts.replace(sampleDocument());
    expect(onError).toHaveBeenCalledWith(DRAFT_WRITE_ERROR);
  });
});
