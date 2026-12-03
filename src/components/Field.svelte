<script lang="ts">
  import { autosize } from '../lib/autosize';
  let {
    label,
    value = $bindable(),
    multiline = false,
    placeholder = '',
    type = 'text',
    hint = '',
  }: {
    label: string;
    value: string;
    multiline?: boolean;
    placeholder?: string;
    type?: string;
    hint?: string;
  } = $props();
  const id = $props.id();
</script>

<div class="field">
  <label for={id}>{label}</label>
  {#if multiline}
    <textarea {id} rows="1" {placeholder} bind:value aria-describedby={hint ? `${id}-hint` : undefined} {@attach autosize(() => value)}></textarea>
  {:else}
    <input {id} {type} {placeholder} bind:value aria-describedby={hint ? `${id}-hint` : undefined} />
  {/if}
  {#if hint}<small id="{id}-hint">{hint}</small>{/if}
</div>
