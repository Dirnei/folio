// Test fixtures derived from the fictional sample.
import { sampleDocument } from '../src/sample/sample';
import type { AppDocument, TimelineSection } from '../src/lib/schema';

export function longLetter(): AppDocument {
  const doc = sampleDocument();
  const p = doc.letter.paragraphs;
  doc.letter.paragraphs = [...p, ...p, ...p, ...p];
  return doc;
}

export function manyEntries(): AppDocument {
  const doc = sampleDocument();
  const work = doc.cv.sections[0] as TimelineSection;
  const base = work.entries[0];
  work.entries = Array.from({ length: 12 }, (_, i) => ({
    ...base,
    date: `${String(i + 1).padStart(2, '0')}/2000 - 12/2000`,
    organization: `Musterfirma ${i + 1}`,
    bullets: Array.from({ length: 8 }, (_, j) => `Aufgabe ${j + 1} bei Musterfirma ${i + 1} mit etwas längerem Text, der umbricht`),
  }));
  return doc;
}

export function withoutPhoto(): AppDocument {
  const doc = sampleDocument();
  doc.person.photo = null;
  return doc;
}

export function coverDisabled(): AppDocument {
  const doc = sampleDocument();
  doc.cover.enabled = false;
  return doc;
}

export function emptyOptionals(): AppDocument {
  const doc = sampleDocument();
  doc.person.phone = '';
  doc.person.signature = null;
  doc.letter.subject = '';
  const work = doc.cv.sections[0] as TimelineSection;
  work.entries[0].role = '';
  return doc;
}

export function withSkills(): AppDocument {
  const doc = sampleDocument();
  doc.cv.sections.push({
    kind: 'skills',
    title: 'Kenntnisse',
    icon: 'chart',
    groups: [
      { title: 'Software', skills: [{ label: 'MS-Office', level: 4 }, { label: 'Muster-Software', level: 5 }, { label: 'Tabellen', level: 2 }] },
      { title: 'Sprachen', skills: [{ label: 'Deutsch', level: 5 }, { label: 'Englisch', level: 3 }] },
      { title: 'Persönlich', skills: [{ label: 'Teamarbeit', level: 5 }, { label: 'Organisation', level: 4 }] },
    ],
  });
  return doc;
}

/** The same document rendered with another template. */
export function inTemplate(doc: AppDocument, id: string): AppDocument {
  doc.design = id;
  return doc;
}
