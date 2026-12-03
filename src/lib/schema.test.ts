import { describe, expect, it } from 'vitest';
import { appDocumentSchema, emptyDocument } from './schema';
import { sampleDocument } from '../sample/sample';

describe('application document schema', () => {
  it('accepts the sample document', () => {
    expect(appDocumentSchema.safeParse(sampleDocument()).success).toBe(true);
  });

  it('accepts the empty document', () => {
    expect(appDocumentSchema.safeParse(emptyDocument()).success).toBe(true);
  });

  it('accepts a title-only timeline entry (no role, no bullets)', () => {
    const doc = emptyDocument();
    doc.cv.sections.push({
      kind: 'timeline',
      title: 'Ausbildung',
      icon: 'graduation',
      entries: [{ date: '09/2019', place: 'X', organization: 'Praxisanleitung' } as never],
    });
    const parsed = appDocumentSchema.parse(doc);
    const section = parsed.cv.sections[0];
    expect(section.kind === 'timeline' && section.entries[0]).toMatchObject({ role: '', bullets: [] });
  });

  it('rejects unknown icons and section kinds', () => {
    const doc = emptyDocument() as any;
    doc.cv.sections.push({ kind: 'timeline', title: 'A', icon: 'rocket', entries: [] });
    expect(appDocumentSchema.safeParse(doc).success).toBe(false);
    doc.cv.sections = [{ kind: 'table', title: 'A', icon: 'notes', rows: [] }];
    expect(appDocumentSchema.safeParse(doc).success).toBe(false);
  });

  it('rejects a missing field', () => {
    const doc = emptyDocument() as any;
    delete doc.person.email;
    expect(appDocumentSchema.safeParse(doc).success).toBe(false);
  });
});

describe('sample document', () => {
  it('fills every field and uses fictional data only', () => {
    const s = sampleDocument();
    for (const v of [s.person.name, s.person.street, s.person.zipCity, s.person.phone, s.person.email, s.position, s.place, s.date]) {
      expect(v).not.toBe('');
    }
    expect(s.person.photo).not.toBeNull();
    expect(s.person.signature).not.toBeNull();
    expect(s.letter.recipient.length).toBeGreaterThan(0);
    expect(s.letter.paragraphs.length).toBeGreaterThan(0);
    expect(s.cv.sidebar.length).toBeGreaterThan(0);
    expect(s.cv.profile).not.toBe('');
    expect(s.cv.sections.some((x) => x.kind === 'timeline')).toBe(true);
    expect(s.cv.sections.some((x) => x.kind === 'keyvalue')).toBe(true);
    expect(s.attachments.length).toBeGreaterThan(0);
    expect(s.person.email).toMatch(/@example\.com$/);
  });
});
