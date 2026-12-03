<script lang="ts">
  import DetailHeader from '../DetailHeader.svelte';
  import Field from '../Field.svelte';
  import IconPicker from '../IconPicker.svelte';
  import PairsEditor from '../PairsEditor.svelte';
  import SkillsEditor from '../SkillsEditor.svelte';
  import { firstLine, getEditor } from '../../lib/editor.svelte';
  let { s }: { s: number } = $props();
  const ed = getEditor();
  const doc = $derived(ed.doc!);
  const section = $derived(doc.cv.sections[s]);
  const count = $derived(doc.cv.sections.length);
</script>

<DetailHeader title={section.title || 'Neuer Abschnitt'} crumbs={[['Lebenslauf', { kind: 'cv' }]]}>
  {#snippet actions()}
    <button type="button" class="icon" aria-label="Abschnitt nach oben" title="Nach oben" disabled={s === 0} onclick={() => ed.moveSection(s, s - 1)}>↑</button>
    <button type="button" class="icon" aria-label="Abschnitt nach unten" title="Nach unten" disabled={s === count - 1} onclick={() => ed.moveSection(s, s + 1)}>↓</button>
    <button type="button" class="danger" aria-label="Abschnitt löschen" onclick={() => ed.removeSection(s)}>Löschen</button>
  {/snippet}
</DetailHeader>

<Field label="Überschrift" bind:value={section.title} />
<IconPicker bind:value={section.icon} />

{#if section.kind === 'timeline'}
  <h3>Einträge</h3>
  {#if section.entries.length}
    <ul class="summary-list">
      {#each section.entries as entry, e (e)}
        <li>
          <button type="button" onclick={() => ed.select({ kind: 'entry', s, e })}>
            <span class="s-meta date">{entry.date || '–'}</span>
            <span class="s-title">{firstLine(entry.organization) || 'Neuer Eintrag'}</span>
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="lead">Noch keine Einträge.</p>
  {/if}
  <button type="button" class="add" onclick={() => ed.addEntry(s)}>+ Eintrag</button>
{:else if section.kind === 'skills'}
  <SkillsEditor bind:groups={section.groups} />
{:else}
  <h3>Zeilen</h3>
  <PairsEditor bind:rows={section.rows} />
{/if}
