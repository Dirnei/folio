<script lang="ts">
  import { move, removeAt } from '../lib/list';
  let { list, index, what }: { list: unknown[]; index: number; what: string } = $props();
</script>

<div class="row-actions">
  <button type="button" class="icon quiet" title="Nach oben" aria-label="{what} nach oben"
    disabled={index === 0} onclick={() => move(list, index, -1)}>↑</button>
  <button type="button" class="icon quiet" title="Nach unten" aria-label="{what} nach unten"
    disabled={index === list.length - 1} onclick={() => move(list, index, 1)}>↓</button>
  <button type="button" class="icon quiet danger" title="Entfernen" aria-label="{what} entfernen"
    onclick={() => removeAt(list, index)}>✕</button>
</div>
