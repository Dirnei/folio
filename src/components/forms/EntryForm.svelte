<script lang="ts">
  import BulletEditor from '../BulletEditor.svelte';
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import { firstLine, getEditor } from '../../lib/editor.svelte';
  import type { TimelineSection } from '../../lib/schema';
  let { s, e }: { s: number; e: number } = $props();
  const ed = getEditor();
  const doc = $derived(ed.doc!);
  const section = $derived(doc.cv.sections[s] as TimelineSection);
  const entry = $derived(section.entries[e]);
  const count = $derived(section.entries.length);
</script>

<DetailHeader title={firstLine(entry.organization) || 'Neuer Eintrag'}
  crumbs={[['Lebenslauf', { kind: 'cv' }], [section.title || 'Abschnitt', { kind: 'section', s }]]}>
  {#snippet actions()}
    <button type="button" class="icon" aria-label="Eintrag nach oben" title="Nach oben" disabled={e === 0} onclick={() => ed.moveEntry(s, e, e - 1)}>↑</button>
    <button type="button" class="icon" aria-label="Eintrag nach unten" title="Nach unten" disabled={e === count - 1} onclick={() => ed.moveEntry(s, e, e + 1)}>↓</button>
    <button type="button" onclick={() => ed.duplicateEntry(s, e)}>Duplizieren</button>
    <button type="button" class="danger" aria-label="Eintrag löschen" onclick={() => ed.removeEntry(s, e)}>Löschen</button>
  {/snippet}
</DetailHeader>

<div class="two">
  <Field label="Zeitraum" bind:value={entry.date} placeholder="z. B. seit 05/2016" />
  <Field label="Ort" bind:value={entry.place} />
</div>
<Field label="Arbeitgeber / Einrichtung" multiline bind:value={entry.organization} />
<Field label="Position / Abschluss" bind:value={entry.role} hint="Optional." />
<BulletEditor bind:items={entry.bullets} />
