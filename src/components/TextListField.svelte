<script lang="ts">
  // Edits a list of strings as one text: one item per line, or per paragraph (blank line).
  import { autosize } from '../lib/autosize';
  let {
    label,
    items = $bindable(),
    by = 'line',
    hint = '',
    placeholder = '',
  }: { label: string; items: string[]; by?: 'line' | 'paragraph'; hint?: string; placeholder?: string } = $props();
  const id = $props.id();
  const sep = $derived(by === 'line' ? '\n' : '\n\n');
  const text = $derived(items.join(sep));

  function input(e: Event) {
    const v = (e.currentTarget as HTMLTextAreaElement).value;
    items = v === '' ? [] : v.split(sep);
  }
  // Tidy up when leaving the field: drop empty paragraphs / trailing empty lines.
  function tidy() {
    const next = by === 'paragraph' ? items.map((p) => p.trim()).filter(Boolean) : trimEnd(items.map((l) => l.trimEnd()));
    if (next.join(sep) !== text) items = next;
  }
  function trimEnd(lines: string[]) {
    while (lines.length && lines.at(-1) === '') lines.pop();
    return lines;
  }
</script>

<div class="field">
  <label for={id}>{label}</label>
  <textarea {id} rows={by === 'line' ? 2 : 6} {placeholder} value={text} oninput={input} onblur={tidy}
    aria-describedby={hint ? `${id}-hint` : undefined} {@attach autosize(() => text)}></textarea>
  {#if hint}<small id="{id}-hint">{hint}</small>{/if}
</div>
