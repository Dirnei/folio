import { describe, expect, it } from 'vitest';
import { exportFileName, exportJsonText, ImportError, parseJsonText } from './io';
import { sampleDocument } from '../sample/sample';
import type { AppDocument } from './schema';

async function bytes(b: Blob) {
  return new Uint8Array(await b.arrayBuffer());
}

async function expectSameDocument(a: AppDocument, b: AppDocument) {
  const strip = (d: AppDocument) => ({ ...d, person: { ...d.person, photo: null, signature: null }, attachments: [] });
  expect(strip(b)).toEqual(strip(a));
  expect(await bytes(b.person.photo!.blob)).toEqual(await bytes(a.person.photo!.blob));
  expect(await bytes(b.person.signature!.blob)).toEqual(await bytes(a.person.signature!.blob));
  expect(b.attachments.map((x) => [x.name, x.type])).toEqual(a.attachments.map((x) => [x.name, x.type]));
  for (let i = 0; i < a.attachments.length; i++) {
    expect(await bytes(b.attachments[i].blob)).toEqual(await bytes(a.attachments[i].blob));
  }
}

describe('JSON export / import', () => {
  it('round-trips text, images and attachments byte-identically', async () => {
    const doc = sampleDocument();
    const restored = parseJsonText(await exportJsonText(doc));
    await expectSameDocument(doc, restored);
  });

  it('a second export of the re-imported data is identical to the first', async () => {
    const first = await exportJsonText(sampleDocument());
    const second = await exportJsonText(parseJsonText(first));
    expect(second).toBe(first);
  });

  it('preserves section and entry order', async () => {
    const doc = sampleDocument();
    doc.cv.sections.reverse();
    const restored = parseJsonText(await exportJsonText(doc));
    expect(restored.cv.sections.map((s) => s.title)).toEqual(doc.cv.sections.map((s) => s.title));
  });

  it('imports files without a design as classic and round-trips skills and the design', async () => {
    const old = JSON.parse(await exportJsonText(sampleDocument()));
    delete old.design;
    expect(parseJsonText(JSON.stringify(old)).design).toBe('classic');
    expect(() => parseJsonText(JSON.stringify({ ...old, design: 'gibtsnicht' }))).toThrow(/Unbekannte Vorlage „gibtsnicht“/);
    const doc = sampleDocument();
    doc.design = 'modern';
    doc.cv.sections.push({ kind: 'skills', title: 'Kenntnisse', icon: 'chart', groups: [{ title: 'Software', skills: [{ label: 'Tabellen', level: 4 }] }] });
    const back = parseJsonText(await exportJsonText(doc));
    expect(back.design).toBe('modern');
    expect(back.cv.sections.at(-1)).toEqual(doc.cv.sections.at(-1));
    expect(() => parseJsonText(JSON.stringify({ ...old, cv: { ...old.cv, sections: [{ kind: 'skills', title: '', icon: 'chart', groups: [{ title: '', skills: [{ label: 'x', level: 9 }] }] }] } }))).toThrow(ImportError);
  });

  it('names the file after the person', () => {
    expect(exportFileName(sampleDocument(), 'json')).toBe('Bewerbung_Max_Mustermann.json');
    expect(exportFileName(sampleDocument(), 'pdf')).toBe('Bewerbung_Max_Mustermann.pdf');
  });

  it('rejects non-JSON with a German message', () => {
    expect(() => parseJsonText('not json')).toThrowError(/keine gültige JSON-Datei/);
  });

  it('rejects unrelated JSON', () => {
    expect(() => parseJsonText('{"foo":1}')).toThrowError(/keine exportierte Bewerbungs-Datei/);
  });

  it('rejects an unknown schema version', async () => {
    const json = JSON.parse(await exportJsonText(sampleDocument()));
    json.schemaVersion = 99;
    expect(() => parseJsonText(JSON.stringify(json))).toThrowError(/Unbekannte Version "99"/);
  });

  it('rejects schema violations and names the field', async () => {
    const json = JSON.parse(await exportJsonText(sampleDocument()));
    json.person.name = 42;
    try {
      parseJsonText(JSON.stringify(json));
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ImportError);
      expect((e as Error).message).toMatch(/person\.name/);
    }
  });

  it('rejects embedded files of unsupported type', async () => {
    const json = JSON.parse(await exportJsonText(sampleDocument()));
    json.attachments[0].data = 'data:text/plain;base64,aGVsbG8=';
    expect(() => parseJsonText(JSON.stringify(json))).toThrowError(ImportError);
  });
});
