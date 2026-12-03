/**
 * Turns the template's position markers (`probe` in templates/shared/lib.typ) into rectangles
 * in preview coordinates, so the preview can scroll to and highlight what is being edited
 * and map a click on a page back to the element under the pointer.
 */

/** One page in the preview SVG: its vertical offset and size, in pt. */
export interface PageBox {
  top: number;
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TargetBox {
  /** 0-based page index of the first rectangle. */
  page: number;
  rects: Rect[];
  /** False for whole-document targets (only scrolled to, not highlighted). */
  highlight: boolean;
}

export interface Probe {
  kind: string;
  page: number; // 1-based physical page
  x: number; // pt from the page's top left
  y: number;
  target?: string;
  part?: 'head' | 'end';
  /** Width of the element (pt), for elements narrower than the text column. */
  w?: number;
  doc?: string;
  // kind "frame": CV page geometry (pt), see `frame` in templates/shared/lib.typ.
  top?: number;
  bottom?: number;
  right?: number;
  side?: number;
}

/** CV page geometry: content top/bottom on continuation pages, right margin, sidebar width. */
interface Frame {
  top: number;
  bottom: number;
  right: number;
  side?: number;
}

// Used when a template emits no frame marker (every template should; the tests check it).
const DEFAULT_FRAME: Frame = { top: 40, bottom: 40, right: 40 };
const PAD_X = 6;
const PAD_TOP = 6;
const PAD_BOTTOM = 5;

const later = (a: Probe, b: Probe) => a.page > b.page || (a.page === b.page && a.y > b.y);

export function computeTargets(probes: Probe[], pages: PageBox[]): Map<string, TargetBox> {
  const out = new Map<string, TargetBox>();
  const ends = new Map<string, Probe>();
  const heads = new Map<string, Probe>();
  const f = probes.find((p) => p.kind === 'frame');
  const frame: Frame = f ? { top: f.top!, bottom: f.bottom!, right: f.right!, side: f.side } : DEFAULT_FRAME;

  for (const p of probes) {
    if (p.kind === 'doc-start' && p.doc) {
      const page = pages[p.page - 1];
      if (page) out.set(`doc:${p.doc}`, { page: p.page - 1, highlight: false, rects: [{ x: 0, y: page.top, w: page.width, h: page.height }] });
    } else if (p.target && p.part === 'head' && !heads.has(p.target)) {
      heads.set(p.target, p);
    } else if (p.target && p.part === 'end') {
      ends.set(p.target, p);
    }
  }

  for (const [id, head] of heads) {
    let end = ends.get(id);
    if (!end) continue;
    // A section ends with its lowest entry/row/group (its own end marker sits after the trailing gap).
    if (/^s\d+$/.test(id)) {
      const child = new RegExp(`^${id}[erg]\\d+$`);
      let last: Probe | undefined;
      for (const [k, v] of ends) if (child.test(k) && (!last || later(v, last))) last = v;
      if (last) end = last;
    }
    const inSidebar = (id === 'sidebar' || id === 'profile') && frame.side !== undefined;
    const rects: Rect[] = [];
    for (let n = head.page; n <= end.page; n++) {
      const page = pages[n - 1];
      if (!page) continue;
      const x0 = inSidebar ? 4 : head.x - PAD_X;
      const x1 = inSidebar
        ? frame.side! - 4
        : head.w !== undefined
          ? head.x + head.w + PAD_X
          : page.width - frame.right + PAD_X - 2;
      const y0 = n === head.page ? head.y - PAD_TOP : frame.top - PAD_TOP;
      const y1 = n === end.page ? end.y + PAD_BOTTOM : page.height - frame.bottom;
      if (y1 > y0) rects.push({ x: x0, y: page.top + y0, w: x1 - x0, h: y1 - y0 });
    }
    if (rects.length) out.set(id, { page: head.page - 1, highlight: true, rects });
  }
  return out;
}

/** The smallest highlightable target under the point (pt, preview coordinates). */
export function hitTest(targets: Map<string, TargetBox>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestArea = Infinity;
  for (const [id, t] of targets) {
    if (!t.highlight) continue;
    for (const r of t.rects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && r.w * r.h < bestArea) {
        best = id;
        bestArea = r.w * r.h;
      }
    }
  }
  return best;
}
