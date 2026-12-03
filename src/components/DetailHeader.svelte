<script lang="ts">
  import type { Snippet } from 'svelte';
  import { getEditor } from '../lib/editor.svelte';
  import type { Selection } from '../lib/selection';
  let { title, crumbs = [], actions }: { title: string; crumbs?: [string, Selection][]; actions?: Snippet } = $props();
  const ed = getEditor();
</script>

<header class="detail-head">
  {#if crumbs.length}
    <nav class="crumbs" aria-label="Pfad">
      {#each crumbs as [label, sel], i}
        {#if i > 0}<span aria-hidden="true">›</span>{/if}
        <button type="button" class="link" onclick={() => ed.select(sel)}>{label}</button>
      {/each}
    </nav>
  {/if}
  <div class="title-row">
    <h2>{title}</h2>
    {#if actions}<div class="detail-actions">{@render actions()}</div>{/if}
  </div>
</header>
