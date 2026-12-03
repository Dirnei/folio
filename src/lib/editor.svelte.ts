/** Shared editor state: the document, what is selected, notices (with undo). */
import { getContext, setContext } from 'svelte';
import type { AppDocument, CvSection, TimelineEntry } from './schema';
import { indexAfterMove, moveTo, validSelection, type Selection } from './selection';

export interface Notice {
  kind: 'info' | 'error';
  text: string;
  undo?: () => void;
}

export class EditorState {
  doc = $state<AppDocument | null>(null);
  #sel = $state<Selection>({ kind: 'person' });
  notice = $state<Notice | null>(null);

  get sel(): Selection {
    return this.doc ? validSelection(this.#sel, this.doc) : this.#sel;
  }

  select(sel: Selection) {
    this.#sel = sel;
  }

  info(text: string, undo?: () => void) {
    this.notice = { kind: 'info', text, undo };
  }

  error(text: string) {
    this.notice = { kind: 'error', text };
  }

  get sections(): CvSection[] {
    return this.doc!.cv.sections;
  }

  addSection(kind: CvSection['kind']) {
    if (kind === 'timeline') this.sections.push({ kind, title: '', icon: 'briefcase', entries: [] });
    else if (kind === 'skills') this.sections.push({ kind, title: '', icon: 'chart', groups: [{ title: '', skills: [{ label: '', level: 3 }] }] });
    else this.sections.push({ kind, title: '', icon: 'notes', rows: [] });
    this.select({ kind: 'section', s: this.sections.length - 1 });
  }

  moveSection(from: number, to: number) {
    moveTo(this.sections, from, to);
    const sel = this.sel;
    if (sel.kind === 'section' || sel.kind === 'entry') this.select({ ...sel, s: indexAfterMove(sel.s, from, to) });
  }

  removeSection(s: number) {
    const [removed] = this.sections.splice(s, 1);
    this.select({ kind: 'cv' });
    this.info(`Abschnitt „${removed.title || 'ohne Überschrift'}“ gelöscht.`, () => {
      this.sections.splice(s, 0, removed);
      this.select({ kind: 'section', s });
    });
  }

  entries(s: number): TimelineEntry[] {
    const section = this.sections[s];
    return section?.kind === 'timeline' ? section.entries : [];
  }

  addEntry(s: number) {
    const list = this.entries(s);
    list.push({ date: '', place: '', organization: '', role: '', bullets: [] });
    this.select({ kind: 'entry', s, e: list.length - 1 });
  }

  moveEntry(s: number, from: number, to: number) {
    moveTo(this.entries(s), from, to);
    const sel = this.sel;
    if (sel.kind === 'entry' && sel.s === s) this.select({ ...sel, e: indexAfterMove(sel.e, from, to) });
  }

  duplicateEntry(s: number, e: number) {
    const list = this.entries(s);
    list.splice(e + 1, 0, structuredClone($state.snapshot(list[e])) as TimelineEntry);
    this.select({ kind: 'entry', s, e: e + 1 });
    this.info('Eintrag dupliziert.');
  }

  removeEntry(s: number, e: number) {
    const list = this.entries(s);
    const [removed] = list.splice(e, 1);
    this.select({ kind: 'section', s });
    this.info(`Eintrag „${firstLine(removed.organization) || removed.date || 'ohne Titel'}“ gelöscht.`, () => {
      list.splice(e, 0, removed);
      this.select({ kind: 'entry', s, e });
    });
  }
}

/** "1 Eintrag", "3 Einträge". */
export function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** "3 Einträge", "2 Zeilen", "5 Kenntnisse" for a section. */
export function sectionSummary(section: CvSection): string {
  if (section.kind === 'timeline') return count(section.entries.length, 'Eintrag', 'Einträge');
  if (section.kind === 'keyvalue') return count(section.rows.length, 'Zeile', 'Zeilen');
  return count(section.groups.reduce((n, g) => n + g.skills.length, 0), 'Kenntnis', 'Kenntnisse');
}

export function firstLine(s: string): string {
  return s.split('\n')[0].trim();
}

const KEY = Symbol('editor');
export const setEditor = (state: EditorState) => setContext(KEY, state);
export const getEditor = () => getContext<EditorState>(KEY);
