<script lang="ts">
  // A bullet list that types like one in a word processor:
  // Enter splits into a new bullet, Backspace at the start joins with the previous one,
  // Shift+Enter keeps a line break inside a bullet, pasting several lines adds several bullets.
  import { tick } from 'svelte';
  import { autosize } from '../lib/autosize';
  import { moveTo } from '../lib/selection';
  let { items = $bindable(), label = 'Stichpunkte' }: { items: string[]; label?: string } = $props();
  const id = $props.id();
  let refs: HTMLTextAreaElement[] = $state([]);

  async function focus(i: number, pos: number | 'end') {
    await tick();
    const ta = refs[i];
    if (!ta) return;
    ta.focus();
    const p = pos === 'end' ? ta.value.length : pos;
    ta.setSelectionRange(p, p);
  }

  function keydown(e: KeyboardEvent, i: number) {
    const ta = e.currentTarget as HTMLTextAreaElement;
    const { selectionStart: start, selectionEnd: end, value } = ta;
    const collapsed = start === end;
    if (e.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      items[i] = value.slice(0, start);
      items.splice(i + 1, 0, value.slice(end));
      void focus(i + 1, 0);
    } else if (e.key === 'Backspace' && collapsed && start === 0) {
      if (i > 0) {
        e.preventDefault();
        const prev = items[i - 1];
        items[i - 1] = prev + value;
        items.splice(i, 1);
        void focus(i - 1, prev.length);
      } else if (value === '') {
        e.preventDefault();
        items.splice(0, 1);
        if (items.length) void focus(0, 0);
      }
    } else if (e.key === 'Delete' && collapsed && start === value.length && i < items.length - 1) {
      e.preventDefault();
      items[i] = value + items[i + 1];
      items.splice(i + 1, 1);
      void focus(i, start);
    } else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const to = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= items.length) return;
      moveTo(items, i, to);
      void focus(to, start);
    } else if (e.key === 'ArrowUp' && collapsed && start === 0 && i > 0) {
      e.preventDefault();
      void focus(i - 1, 'end');
    } else if (e.key === 'ArrowDown' && collapsed && start === value.length && i < items.length - 1) {
      e.preventDefault();
      void focus(i + 1, 0);
    }
  }

  function paste(e: ClipboardEvent, i: number) {
    const text = (e.clipboardData?.getData('text/plain') ?? '').replace(/\s+$/, '');
    if (!/\r?\n/.test(text)) return;
    e.preventDefault();
    // Strip list markers; blank lines between items are dropped, but a leading line
    // break still starts a new bullet (the first line joins the current bullet).
    const raw = text.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[•·▪◦‣\-–*]|\d+[.)])\s+/, '').trim());
    const lines = [raw[0], ...raw.slice(1).filter(Boolean)];
    const ta = e.currentTarget as HTMLTextAreaElement;
    const before = ta.value.slice(0, ta.selectionStart);
    const after = ta.value.slice(ta.selectionEnd);
    const last = lines.length - 1;
    const added = lines.map((l, k) => (k === 0 ? before : '') + l + (k === last ? after : ''));
    items.splice(i, 1, ...added);
    void focus(i + last, (last === 0 ? before.length : 0) + lines[last].length);
  }

  function add() {
    items.push('');
    void focus(items.length - 1, 0);
  }
</script>

<div class="bullets" role="group" aria-labelledby="{id}-label" aria-describedby="{id}-hint">
  <span class="group-label" id="{id}-label">{label}</span>
  {#if items.length}
    <ul>
      {#each items as _, i (i)}
        <li>
          <span class="dot" aria-hidden="true">•</span>
          <textarea rows="1" aria-label="Stichpunkt {i + 1}" bind:value={items[i]} bind:this={refs[i]}
            onkeydown={(e) => keydown(e, i)} onpaste={(e) => paste(e, i)} {@attach autosize(() => items[i])}></textarea>
          <button type="button" class="icon quiet" aria-label="Stichpunkt {i + 1} entfernen" title="Entfernen"
            onclick={() => items.splice(i, 1)}>✕</button>
        </li>
      {/each}
    </ul>
  {/if}
  <button type="button" class="add" onclick={add}>+ Stichpunkt</button>
  <small id="{id}-hint">Enter beginnt einen neuen Stichpunkt, Umschalt+Enter bricht die Zeile um. Mehrere eingefügte Zeilen werden zu einzelnen Stichpunkten.</small>
</div>
