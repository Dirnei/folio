<script lang="ts">
  import { onMount } from 'svelte';
  import Outline from './Outline.svelte';
  import Preview from './Preview.svelte';
  import AttachmentsForm from './forms/AttachmentsForm.svelte';
  import CoverForm from './forms/CoverForm.svelte';
  import CvOverview from './forms/CvOverview.svelte';
  import EntryForm from './forms/EntryForm.svelte';
  import LetterForm from './forms/LetterForm.svelte';
  import PersonForm from './forms/PersonForm.svelte';
  import ProfileForm from './forms/ProfileForm.svelte';
  import SectionForm from './forms/SectionForm.svelte';
  import SidebarForm from './forms/SidebarForm.svelte';
  import { createDraftStore } from '../lib/draft';
  import { EditorState, setEditor } from '../lib/editor.svelte';
  import { exportFileName, exportJsonText, ImportError, parseJsonText } from '../lib/io';
  import { emptyDocument, type AppDocument } from '../lib/schema';
  import { TEMPLATES } from '../lib/templates';
  import { selectionOf, targetOf } from '../lib/selection';
  import { buildApplicationPdf, downloadBytes } from '../render/export';
  import { formatFileSize } from '../render/merge';
  import { sampleDocument } from '../sample/sample';

  const ed = setEditor(new EditorState());
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

  let exporting = $state(false);
  let tab = $state<'edit' | 'preview'>('edit');
  let outlineOpen = $state(false);
  let detail = $state<HTMLElement>();

  const drafts = createDraftStore({ onError: (text) => ed.error(text) });

  onMount(async () => {
    ed.doc = (await drafts.load()) ?? sampleDocument();
    const flush = () => void drafts.flush();
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  });

  // Autosave every change (debounced in the store).
  $effect(() => {
    if (ed.doc) drafts.save($state.snapshot(ed.doc) as AppDocument);
  });

  // Start each newly selected item at the top of the form.
  $effect(() => {
    void JSON.stringify(ed.sel);
    detail?.scrollTo({ top: 0 });
  });

  // Info notices disappear after a while; errors stay until closed.
  $effect(() => {
    const n = ed.notice;
    if (!n || n.kind === 'error') return;
    const t = setTimeout(() => ed.notice === n && (ed.notice = null), n.undo ? 10000 : 6000);
    return () => clearTimeout(t);
  });

  async function importFile(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const imported = parseJsonText(await file.text());
      ed.doc = imported;
      ed.select({ kind: 'person' });
      await drafts.replace(imported);
      ed.info(`„${file.name}“ wurde importiert.`);
    } catch (err) {
      ed.error(err instanceof ImportError ? err.message : 'Die Datei kann nicht gelesen werden.');
    }
  }

  async function exportData() {
    if (!ed.doc) return;
    const snapshot = $state.snapshot(ed.doc) as AppDocument;
    downloadBytes(await exportJsonText(snapshot), exportFileName(snapshot, 'json'), 'application/json');
    ed.info('Daten wurden exportiert. Mit „Importieren“ können Sie später weiterarbeiten.');
  }

  async function exportPdf() {
    if (!ed.doc || exporting) return;
    exporting = true;
    ed.info('PDF wird erstellt …');
    try {
      const snapshot = $state.snapshot(ed.doc) as AppDocument;
      const pdf = await buildApplicationPdf(snapshot);
      downloadBytes(pdf, exportFileName(snapshot, 'pdf'), 'application/pdf');
      ed.info(`PDF exportiert (${formatFileSize(pdf.byteLength)}).`);
    } catch (err) {
      console.error(err);
      ed.error('Das PDF konnte nicht erstellt werden: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      exporting = false;
    }
  }

  async function reset() {
    if (!confirm('Alle Eingaben, Bilder und Anlagen löschen und mit einer leeren Bewerbung beginnen?')) return;
    ed.doc = emptyDocument();
    ed.select({ kind: 'person' });
    await drafts.replace(emptyDocument());
    ed.info('Neue, leere Bewerbung begonnen.');
  }

  function pickFromPreview(target: string) {
    const sel = selectionOf(target);
    if (sel) ed.select(sel);
  }

  const target = $derived(ed.doc ? targetOf(ed.sel, ed.doc) : null);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (outlineOpen = false)} />

<header class="appbar">
  <a class="brand" href={base}><img src={`${base}brand/folio-mark.svg`} alt="" width="28" height="28" />Folio</a>
  <div class="actions" role="toolbar" aria-label="Aktionen">
    <button type="button" class="ghost" onclick={reset} disabled={!ed.doc}>Neu</button>
    <label class="button ghost" for="import-file">Importieren</label>
    <input id="import-file" type="file" accept=".json,application/json" class="visually-hidden" onchange={importFile} data-testid="import-file" />
    <button type="button" class="ghost" onclick={exportData} disabled={!ed.doc}>Daten exportieren</button>
    <button type="button" class="primary" onclick={exportPdf} disabled={!ed.doc || exporting}>PDF exportieren</button>
  </div>
</header>

<div class="tabs" role="tablist" aria-label="Ansicht">
  <button type="button" role="tab" aria-selected={tab === 'edit'} onclick={() => (tab = 'edit')}>Bearbeiten</button>
  <button type="button" role="tab" aria-selected={tab === 'preview'} onclick={() => (tab = 'preview')}>Vorschau</button>
</div>

{#if ed.doc}
  <div class="workspace" data-tab={tab} class:outline-open={outlineOpen}>
    <aside class="outline-pane">
      <Outline onpicked={() => (outlineOpen = false)} />
    </aside>
    {#if outlineOpen}
      <button type="button" class="scrim" aria-label="Gliederung schließen" onclick={() => (outlineOpen = false)}></button>
    {/if}
    <section class="form-pane" aria-label="Bearbeiten" bind:this={detail}>
      <button type="button" class="outline-toggle" aria-expanded={outlineOpen} onclick={() => (outlineOpen = !outlineOpen)}>Gliederung</button>
      <div class="form-body">
        {#if ed.sel.kind === 'person'}
          <PersonForm />
        {:else if ed.sel.kind === 'cover'}
          <CoverForm />
        {:else if ed.sel.kind === 'letter'}
          <LetterForm />
        {:else if ed.sel.kind === 'cv'}
          <CvOverview />
        {:else if ed.sel.kind === 'sidebar'}
          <SidebarForm />
        {:else if ed.sel.kind === 'profile'}
          <ProfileForm />
        {:else if ed.sel.kind === 'section'}
          {#key ed.sel.s}<SectionForm s={ed.sel.s} />{/key}
        {:else if ed.sel.kind === 'entry'}
          {#key `${ed.sel.s}-${ed.sel.e}`}<EntryForm s={ed.sel.s} e={ed.sel.e} />{/key}
        {:else}
          <AttachmentsForm />
        {/if}
      </div>
    </section>
    <section class="preview-pane" aria-label="Vorschau">
      <Preview doc={ed.doc} {target} onpick={pickFromPreview}>
        {#snippet tools()}
          {#if TEMPLATES.length <= 3}
            <div class="design-switch" role="group" aria-label="Vorlage">
              {#each TEMPLATES as t (t.id)}
                <button type="button" aria-pressed={ed.doc!.design === t.id} title={t.description} onclick={() => (ed.doc!.design = t.id)}>{t.name}</button>
              {/each}
            </div>
          {:else}
            <select class="design-select" aria-label="Vorlage" bind:value={ed.doc!.design}>
              {#each TEMPLATES as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
            </select>
          {/if}
        {/snippet}
      </Preview>
    </section>
  </div>
{:else}
  <p class="loading">Wird geladen …</p>
{/if}

<div class="toasts" aria-live="polite">
  {#if ed.notice}
    <div class="notice {ed.notice.kind}" role={ed.notice.kind === 'error' ? 'alert' : 'status'} data-testid="notice">
      <span>{ed.notice.text}</span>
      {#if ed.notice.undo}
        <button type="button" class="link" onclick={() => { ed.notice?.undo?.(); ed.notice = null; }}>Rückgängig</button>
      {/if}
      <button type="button" class="icon quiet" aria-label="Hinweis schließen" onclick={() => (ed.notice = null)}>✕</button>
    </div>
  {/if}
</div>
