<script lang="ts">
  // The document's outline: navigate by clicking, reorder CV sections and entries by
  // dragging or with Alt+↑/↓.
  import { tick } from 'svelte';
  import { count, firstLine, getEditor } from '../lib/editor.svelte';
  import { ICON_SVG } from '../lib/icons';
  import { sameSelection, type Selection } from '../lib/selection';
  let { onpicked }: { onpicked?: () => void } = $props();
  const ed = getEditor();
  const doc = $derived(ed.doc!);

  type ListId = 'sections' | `entries-${number}`;
  let drag = $state<{ list: ListId; from: number } | null>(null);
  let drop = $state<{ list: ListId; at: number } | null>(null);
  let nav: HTMLElement;

  const current = (sel: Selection) => (sameSelection(ed.sel, sel) ? 'true' : undefined);

  function pick(sel: Selection) {
    ed.select(sel);
    onpicked?.();
  }

  function move(list: ListId, from: number, to: number) {
    if (list === 'sections') ed.moveSection(from, to);
    else ed.moveEntry(Number(list.slice(8)), from, to);
  }

  async function keydown(e: KeyboardEvent, list: ListId, i: number, length: number) {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to < 0 || to >= length) return;
    move(list, i, to);
    await tick();
    nav.querySelector<HTMLElement>(`[data-row="${list}:${to}"]`)?.focus();
  }

  function dragstart(e: DragEvent, list: ListId, from: number) {
    e.stopPropagation();
    drag = { list, from };
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', '');
  }

  function dragover(e: DragEvent, list: ListId, i: number) {
    if (!drag || drag.list !== list) return;
    e.preventDefault();
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    drop = { list, at: i + (e.clientY > r.top + r.height / 2 ? 1 : 0) };
  }

  function dropped(e: DragEvent) {
    e.preventDefault();
    if (drag && drop && drag.list === drop.list) {
      const to = drop.at > drag.from ? drop.at - 1 : drop.at;
      move(drag.list, drag.from, to);
    }
    drag = drop = null;
  }

  const marker = (list: ListId, i: number) =>
    drop?.list === list ? (drop.at === i ? 'drop-before' : drop.at === i + 1 ? 'drop-after' : '') : '';
</script>

<nav class="outline" aria-label="Gliederung" bind:this={nav}>
  <button type="button" class="o-doc" aria-current={current({ kind: 'person' })} onclick={() => pick({ kind: 'person' })}>
    Person<span class="o-sub">{doc.person.name || 'Name fehlt'}</span>
  </button>
  <button type="button" class="o-doc" aria-current={current({ kind: 'cover' })} onclick={() => pick({ kind: 'cover' })}>
    Deckblatt<span class="o-sub">{doc.cover.enabled ? 'wird erzeugt' : 'ausgeschaltet'}</span>
  </button>
  <button type="button" class="o-doc" aria-current={current({ kind: 'letter' })} onclick={() => pick({ kind: 'letter' })}>
    Anschreiben<span class="o-sub">{count(doc.letter.paragraphs.length, 'Absatz', 'Absätze')}</span>
  </button>

  <button type="button" class="o-doc" aria-current={current({ kind: 'cv' })} onclick={() => pick({ kind: 'cv' })}>Lebenslauf</button>
  <ul class="o-tree">
    <li><button type="button" class="o-leaf" aria-current={current({ kind: 'sidebar' })} onclick={() => pick({ kind: 'sidebar' })}>Persönliche Daten</button></li>
    <li><button type="button" class="o-leaf" aria-current={current({ kind: 'profile' })} onclick={() => pick({ kind: 'profile' })}>Profil</button></li>
    {#each doc.cv.sections as section, s (s)}
      <li class="o-section {marker('sections', s)}" class:dragging={drag?.list === 'sections' && drag.from === s}
        ondragover={(e) => dragover(e, 'sections', s)} ondrop={dropped}>
        <button type="button" class="o-head" draggable="true" data-row="sections:{s}"
          aria-current={current({ kind: 'section', s })}
          title="Ziehen oder Alt+↑/↓ zum Verschieben"
          ondragstart={(e) => dragstart(e, 'sections', s)} ondragend={() => (drag = drop = null)}
          onkeydown={(e) => keydown(e, 'sections', s, doc.cv.sections.length)}
          onclick={() => pick({ kind: 'section', s })}>
          <span class="tile small" aria-hidden="true">{@html ICON_SVG[section.icon]}</span>
          <span class="o-title">{section.title || 'Ohne Überschrift'}</span>
        </button>
        {#if section.kind === 'timeline'}
          {@const list = `entries-${s}` as ListId}
          <ul class="o-entries">
            {#each section.entries as entry, e (e)}
              <li class={marker(list, e)} class:dragging={drag?.list === list && drag.from === e}
                ondragover={(ev) => dragover(ev, list, e)} ondrop={dropped}>
                <button type="button" class="o-entry" draggable="true" data-row="{list}:{e}"
                  aria-current={current({ kind: 'entry', s, e })} title="Ziehen oder Alt+↑/↓ zum Verschieben"
                  ondragstart={(ev) => dragstart(ev, list, e)} ondragend={() => (drag = drop = null)}
                  onkeydown={(ev) => keydown(ev, list, e, section.entries.length)}
                  onclick={() => pick({ kind: 'entry', s, e })}>
                  <span class="o-date">{entry.date || '–'}</span>
                  <span class="o-title">{firstLine(entry.organization) || 'Neuer Eintrag'}</span>
                </button>
              </li>
            {/each}
            <li><button type="button" class="o-add" onclick={() => { ed.addEntry(s); onpicked?.(); }}>+ Eintrag</button></li>
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  <button type="button" class="o-doc" aria-current={current({ kind: 'attachments' })} onclick={() => pick({ kind: 'attachments' })}>
    Anlagen<span class="o-sub">{count(doc.attachments.length, 'Datei', 'Dateien')}</span>
  </button>
</nav>
