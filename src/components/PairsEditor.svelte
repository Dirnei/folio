<script lang="ts">
  // Label/value rows (CV sidebar, list sections) as a compact two-column table.
  import { autosize } from '../lib/autosize';
  import { moveTo } from '../lib/selection';
  let {
    rows = $bindable(),
    labelHeading = 'Bezeichnung',
    valueHeading = 'Inhalt',
    what = 'Zeile',
  }: { rows: { label: string; value: string }[]; labelHeading?: string; valueHeading?: string; what?: string } = $props();
</script>

<div class="pairs">
  {#if rows.length}
    <div class="pairs-head" aria-hidden="true"><span>{labelHeading}</span><span>{valueHeading}</span></div>
  {/if}
  {#each rows as row, i (i)}
    <div class="pair">
      <input aria-label="{labelHeading} {i + 1}" bind:value={row.label} />
      <textarea rows="1" aria-label="{valueHeading} {i + 1}" bind:value={row.value} {@attach autosize(() => row.value)}></textarea>
      <div class="row-actions">
        <button type="button" class="icon quiet" aria-label="{what} nach oben" title="Nach oben" disabled={i === 0} onclick={() => moveTo(rows, i, i - 1)}>↑</button>
        <button type="button" class="icon quiet" aria-label="{what} nach unten" title="Nach unten" disabled={i === rows.length - 1} onclick={() => moveTo(rows, i, i + 1)}>↓</button>
        <button type="button" class="icon quiet danger" aria-label="{what} entfernen" title="Entfernen" onclick={() => rows.splice(i, 1)}>✕</button>
      </div>
    </div>
  {/each}
  <button type="button" class="add" onclick={() => rows.push({ label: '', value: '' })}>+ {what}</button>
</div>
