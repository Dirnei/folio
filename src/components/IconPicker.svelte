<script lang="ts">
  import { ICON_LABELS, ICON_SVG } from '../lib/icons';
  import { ICONS, type IconName } from '../lib/schema';
  let { value = $bindable() }: { value: IconName } = $props();
  const id = $props.id();
</script>

<div class="field">
  <span class="group-label" id={id}>Symbol</span>
  <div class="icon-picker" role="radiogroup" aria-labelledby={id}>
    {#each ICONS as icon}
      <button type="button" role="radio" aria-checked={value === icon} aria-label={ICON_LABELS[icon]} title={ICON_LABELS[icon]}
        class="tile" onclick={() => (value = icon)}>{@html ICON_SVG[icon]}</button>
    {/each}
  </div>
</div>
