/**
 * What the editor is currently editing, and how that maps to the markers ("targets") the
 * template places in the rendered document, so the preview can show and highlight it.
 */
import type { AppDocument } from './schema';

export type Selection =
  | { kind: 'person' }
  | { kind: 'cover' }
  | { kind: 'letter' }
  | { kind: 'cv' }
  | { kind: 'sidebar' }
  | { kind: 'profile' }
  | { kind: 'section'; s: number }
  | { kind: 'entry'; s: number; e: number }
  | { kind: 'attachments' };

export function sameSelection(a: Selection, b: Selection): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** The preview target for a selection: a CV element id or a document start ("doc:cv"). */
export function targetOf(sel: Selection, doc: AppDocument): string | null {
  switch (sel.kind) {
    case 'person':
    case 'cover':
      return doc.cover.enabled ? 'doc:cover' : 'doc:letter';
    case 'letter':
      return 'doc:letter';
    case 'cv':
      return 'doc:cv';
    case 'sidebar':
    case 'profile':
      return sel.kind;
    case 'section':
      return `s${sel.s}`;
    case 'entry':
      return `s${sel.s}e${sel.e}`;
    case 'attachments':
      return null;
  }
}

/** The selection for a clicked preview target (rows and skill groups select their section). */
export function selectionOf(target: string): Selection | null {
  if (target === 'sidebar' || target === 'profile') return { kind: target };
  if (target === 'doc:cover') return { kind: 'cover' };
  if (target === 'doc:letter') return { kind: 'letter' };
  if (target === 'doc:cv') return { kind: 'cv' };
  const m = /^s(\d+)(?:([erg])(\d+))?$/.exec(target);
  if (!m) return null;
  const s = Number(m[1]);
  if (m[2] === 'e') return { kind: 'entry', s, e: Number(m[3]) };
  return { kind: 'section', s };
}

/** Falls back to the nearest existing parent when the selected item no longer exists. */
export function validSelection(sel: Selection, doc: AppDocument): Selection {
  if (sel.kind !== 'section' && sel.kind !== 'entry') return sel;
  const section = doc.cv.sections[sel.s];
  if (!section) return { kind: 'cv' };
  if (sel.kind === 'entry' && (section.kind !== 'timeline' || !section.entries[sel.e])) return { kind: 'section', s: sel.s };
  return sel;
}

/**
 * Where an index ends up after moving the item at `from` to `to` in the same list
 * (used to keep the selection on the same item).
 */
export function indexAfterMove(index: number, from: number, to: number): number {
  if (index === from) return to;
  if (from < index && to >= index) return index - 1;
  if (from > index && to <= index) return index + 1;
  return index;
}

/** Moves the item at `from` so that it ends up at index `to` (in place). */
export function moveTo<T>(arr: T[], from: number, to: number): void {
  if (from === to || to < 0 || to >= arr.length) return;
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item);
}
