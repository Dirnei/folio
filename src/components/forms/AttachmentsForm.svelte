<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import ItemControls from '../ItemControls.svelte';
  import { getEditor } from '../../lib/editor.svelte';
  import { ATTACHMENT_TYPES, type StoredFile } from '../../lib/schema';
  import { attachmentPageCount, formatFileSize } from '../../render/merge';
  const ed = getEditor();
  const doc = $derived(ed.doc!);
  const id = $props.id();

  const pageCounts = new WeakMap<Blob, number | 'error'>();
  let counts = $state<Record<number, string>>({});
  let dragOver = $state(false);

  $effect(() => {
    const list = doc.attachments.map((a) => a);
    let cancelled = false;
    (async () => {
      const next: Record<number, string> = {};
      for (const [i, a] of list.entries()) {
        let n = pageCounts.get(a.blob);
        if (n === undefined) {
          n = await attachmentPageCount(a).catch(() => 'error' as const);
          pageCounts.set(a.blob, n);
        }
        next[i] = n === 'error' ? 'nicht lesbar' : n === 1 ? '1 Seite' : `${n} Seiten`;
      }
      if (!cancelled) counts = next;
    })();
    return () => (cancelled = true);
  });

  function add(files: File[]) {
    for (const file of files) {
      if (!(ATTACHMENT_TYPES as readonly string[]).includes(file.type)) {
        ed.error(`„${file.name}“ wird nicht unterstützt. Erlaubt sind PDF, JPEG und PNG.`);
        continue;
      }
      doc.attachments.push({ name: file.name, type: file.type as StoredFile['type'], blob: file });
    }
  }

  function pick(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    add(files);
  }

  function drop(e: DragEvent) {
    e.preventDefault();
    dragOver = false;
    add([...(e.dataTransfer?.files ?? [])]);
  }
</script>

<DetailHeader title="Anlagen" />
<p class="lead">Zeugnisse und andere Nachweise werden in dieser Reihenfolge unverändert an das PDF angehängt, Bilder je auf einer eigenen A4-Seite.</p>
{#if doc.attachments.length}
  <ul class="attachments">
    {#each doc.attachments as att, i (i)}
      <li>
        <span class="file-kind" aria-hidden="true">{att.type === 'application/pdf' ? 'PDF' : 'Bild'}</span>
        <span class="file-name">{att.name}</span>
        <small>{counts[i] ?? '…'}, {formatFileSize(att.blob.size)}</small>
        <ItemControls list={doc.attachments} index={i} what="Anlage" />
      </li>
    {/each}
  </ul>
{/if}
<label class="dropzone" class:over={dragOver} for={id}
  ondragover={(e) => { e.preventDefault(); dragOver = true; }} ondragleave={() => (dragOver = false)} ondrop={drop}>
  <strong>Anlagen hinzufügen</strong>
  <span>PDF, JPEG oder PNG auswählen oder hierher ziehen</span>
</label>
<input {id} type="file" multiple accept="application/pdf,image/jpeg,image/png" class="visually-hidden" onchange={pick} data-testid="upload-attachments" />
