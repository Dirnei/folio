<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { AppDocument } from '../lib/schema';
  import { computeTargets, hitTest, type PageBox, type TargetBox } from '../render/marks';
  import { spacePages } from '../render/pages';
  import { renderPreview } from '../render/typst';

  let {
    doc,
    target = null,
    onpick,
    delay = 500,
    tools,
  }: { doc: AppDocument; target?: string | null; onpick?: (target: string) => void; delay?: number; tools?: Snippet } = $props();

  const GAP = 16;
  const PX_PER_PT = 96 / 72;

  let svg = $state('');
  let boxes = $state<PageBox[]>([]);
  let size = $state({ width: 0, height: 0 });
  let targets = $state(new Map<string, TargetBox>());
  let error = $state('');
  let busy = $state(true);
  let generation = 0;

  let desk = $state<HTMLDivElement>();
  let deskSize = $state({ width: 0, height: 0 });
  let zoom = $state<number | 'fit'>('fit');
  let currentPage = $state(1);
  let hover = $state<string | null>(null);

  $effect(() => {
    const snapshot = $state.snapshot(doc) as AppDocument;
    const mine = ++generation;
    const timer = setTimeout(async () => {
      busy = true;
      try {
        const out = await renderPreview(snapshot);
        if (mine !== generation) return;
        const spaced = spacePages(out.svg, GAP);
        svg = spaced.svg;
        boxes = spaced.boxes;
        size = { width: spaced.width, height: spaced.height };
        targets = computeTargets(out.probes, spaced.boxes);
        error = '';
      } catch (e) {
        console.error(e);
        // Keep the last good preview and show a notice.
        if (mine === generation) error = 'Die Vorschau konnte nicht erstellt werden: ' + (e instanceof Error ? e.message : String(e));
      } finally {
        if (mine === generation) busy = false;
      }
    }, svg ? delay : 0);
    return () => clearTimeout(timer);
  });

  // px per pt: "fit" shows one whole page in the pane.
  const fitScale = $derived.by(() => {
    const page = boxes[0];
    if (!page || !deskSize.width) return PX_PER_PT * 0.75;
    return Math.max(0.2, Math.min((deskSize.width - 48) / page.width, (deskSize.height - 32) / page.height));
  });
  const scale = $derived(zoom === 'fit' ? fitScale : zoom);
  const percent = $derived(Math.round((scale / PX_PER_PT) * 100));

  function zoomBy(factor: number) {
    zoom = Math.min(PX_PER_PT * 3, Math.max(PX_PER_PT * 0.25, scale * factor));
  }

  $effect(() => {
    if (!desk) return;
    const ro = new ResizeObserver(([e]) => (deskSize = { width: e.contentRect.width, height: e.contentRect.height }));
    ro.observe(desk);
    return () => ro.disconnect();
  });

  function updateCurrentPage() {
    if (!desk || !boxes.length) return;
    const middle = (desk.scrollTop + desk.clientHeight / 2) / scale;
    const i = boxes.findIndex((b) => middle < b.top + b.height + GAP / 2);
    currentPage = (i < 0 ? boxes.length - 1 : i) + 1;
  }
  $effect(() => {
    void scale;
    void boxes;
    updateCurrentPage();
  });

  // Bring the selected element into view when the selection changes or the element moves.
  const active = $derived(target ? targets.get(target) : undefined);
  let shown = '';
  $effect(() => {
    if (!desk || !active || !target) return;
    const first = active.rects[0];
    const key = `${target}@${first.y}@${scale}`;
    if (key === shown) return;
    const targetChanged = !shown.startsWith(`${target}@`);
    shown = key;
    const top = first.y * scale;
    const last = active.rects.at(-1)!;
    const bottom = (last.y + last.h) * scale;
    const page = boxes[active.page];
    const pageTop = page.top * scale;
    const pageBottom = (page.top + page.height) * scale;
    const view = { top: desk.scrollTop, bottom: desk.scrollTop + desk.clientHeight };
    const visible = (a: number, b: number) => a >= view.top - 1 && b <= view.bottom + 1;
    let to: number | undefined;
    if (!active.highlight) {
      // A whole document: show its first page, unless already looking at it.
      if (targetChanged && currentPage !== active.page + 1) to = pageTop - 16;
    } else if (pageBottom - pageTop <= desk.clientHeight - 16 && bottom - top < pageBottom - pageTop) {
      // The page fits: show all of it, so the element is seen in context.
      if (!visible(pageTop, pageBottom) && (targetChanged || !visible(top, bottom))) to = pageTop - 16;
    } else if (!visible(top + 8, bottom - 8)) {
      to = Math.min(top - 24, (top + bottom) / 2 - desk.clientHeight / 2);
    }
    if (to !== undefined) {
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      desk.scrollTo({ top: Math.max(0, to), behavior: smooth ? 'smooth' : 'auto' });
    }
  });

  function pointToTarget(e: MouseEvent): string | null {
    const sheet = e.currentTarget as HTMLElement;
    const r = sheet.getBoundingClientRect();
    return hitTest(targets, (e.clientX - r.left) / scale, (e.clientY - r.top) / scale);
  }
</script>

<div class="preview" data-testid="preview" aria-busy={busy}>
  <div class="preview-bar">
    {@render tools?.()}
    <span class="page-count" aria-live="off">{boxes.length ? `Seite ${currentPage} von ${boxes.length}` : ' '}</span>
    <span class="status" role="status">{busy && svg ? 'Wird aktualisiert …' : ''}</span>
    <div class="zoom" role="group" aria-label="Zoom">
      <button type="button" class="icon quiet" aria-label="Verkleinern" onclick={() => zoomBy(1 / 1.2)}>−</button>
      <button type="button" class="quiet zoom-fit" aria-pressed={zoom === 'fit'} title="Ganze Seite zeigen" onclick={() => (zoom = 'fit')}>{percent} %</button>
      <button type="button" class="icon quiet" aria-label="Vergrößern" onclick={() => zoomBy(1.2)}>+</button>
    </div>
  </div>
  {#if error}<div class="preview-error" role="alert">{error}</div>{/if}
  <div class="desk" bind:this={desk} onscroll={updateCurrentPage}>
    {#if svg}
      <!-- Clicking on the page selects the element under the pointer; the outline is the keyboard route. -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="sheet" class:pointing={hover !== null} style:width="{size.width * scale}px" style:height="{size.height * scale}px"
        onmousemove={(e) => (hover = pointToTarget(e))} onmouseleave={() => (hover = null)}
        onclick={(e) => { const t = pointToTarget(e); if (t) onpick?.(t); }}>
        <div class="pages" data-testid="preview-pages">{@html svg}</div>
        <svg class="marks" viewBox="0 0 {size.width} {size.height}" preserveAspectRatio="none" aria-hidden="true">
          {#if active?.highlight}
            {#each active.rects as r}
              <rect class="mark" data-testid="preview-mark" x={r.x} y={r.y} width={r.w} height={r.h} rx="3" />
            {/each}
          {/if}
          {#if hover && hover !== target}
            {#each targets.get(hover)?.rects ?? [] as r}
              <rect class="hover" x={r.x} y={r.y} width={r.w} height={r.h} rx="3" />
            {/each}
          {/if}
        </svg>
      </div>
    {:else if !error}
      <div class="loading">Vorschau wird geladen …</div>
    {/if}
  </div>
</div>
