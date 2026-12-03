// Template checks: compiles every template in templates/ with the same typst.ts version the
// browser uses. Run with `npm run template:check`. A new template folder is picked up
// automatically and has to pass the contract below (see templates/README.md).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compileWithProbes, type Probe } from './node-typst';
import { pdfPagesText } from './pdf-text';
import { coverDisabled, emptyOptionals, inTemplate, longLetter, manyEntries, withoutPhoto, withSkills } from './fixtures';
import type { AppDocument } from '../src/lib/schema';
import { DEFAULT_TEMPLATE, TEMPLATES } from '../src/lib/templates';
import { computeTargets, type PageBox, type Probe as MarkProbe } from '../src/render/marks';
import { sampleDocument } from '../src/sample/sample';

const starts = (probes: Probe[]) =>
  Object.fromEntries(probes.filter((p) => p.kind === 'doc-start').map((p) => [p.doc, p.page]));
const pageNumbers = (probes: Probe[], doc: string) =>
  probes.filter((p) => p.kind === 'page-number' && p.doc === doc).map((p) => [p.page, p.n]);

/** Every element the editor can select, for a document. */
function selectableIds(doc: AppDocument): string[] {
  const ids = ['sidebar', 'profile'];
  doc.cv.sections.forEach((s, i) => {
    ids.push(`s${i}`);
    if (s.kind === 'timeline') s.entries.forEach((_, j) => ids.push(`s${i}e${j}`));
    if (s.kind === 'keyvalue') s.rows.forEach((_, k) => ids.push(`s${i}r${k}`));
    if (s.kind === 'skills') s.groups.forEach((_, k) => ids.push(`s${i}g${k}`));
  });
  return ids;
}

describe('template discovery', () => {
  it('finds the default template first, every folder has a manifest and an entry file', () => {
    expect(TEMPLATES[0].id).toBe(DEFAULT_TEMPLATE);
    const folders = readdirSync('templates', { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'shared')
      .map((d) => d.name);
    expect(TEMPLATES.map((t) => t.id).sort()).toEqual(folders.sort());
    for (const t of TEMPLATES) {
      expect(t.id, 'folder name: lowercase letters, digits, dashes').toMatch(/^[a-z0-9-]+$/);
      expect(t.name.trim(), `${t.id}/template.json needs a "name"`).not.toBe('');
      expect(existsSync(`templates/${t.id}/template.typ`), `${t.id}/template.typ`).toBe(true);
    }
  });

  it('template sources contain no applicant data', () => {
    const files = readdirSync('templates', { recursive: true }).map(String).filter((f) => /\.(typ|json)$/.test(f));
    expect(files.length).toBeGreaterThan(8);
    for (const f of files) expect(readFileSync(`templates/${f}`, 'utf8'), f).not.toMatch(/Mustermann|Beispiel|Musterstadt/);
  });
});

describe.each(TEMPLATES.map((t) => [t.id]))('template "%s"', (id) => {
  const render = (doc: AppDocument) => compileWithProbes(inTemplate(doc, id));

  it('renders cover, letter and CV in order, each numbered from "Seite 1", the cover unnumbered', async () => {
    const r = await render(sampleDocument());
    const s = starts(r.probes);
    expect(s.cover).toBe(1);
    expect(s.letter).toBe(2);
    expect(s.cv).toBeGreaterThan(s.letter);
    expect(r.probes.some((p) => p.kind === 'page-number' && p.page === 1)).toBe(false);
    for (const doc of ['letter-start', 'cv-start']) {
      const numbers = pageNumbers(r.probes, doc);
      expect(numbers.length, doc).toBeGreaterThan(0);
      expect(numbers.map(([, n]) => n)).toEqual(numbers.map((_, i) => i + 1));
    }
  });

  it('produces selectable text with the content', async () => {
    const doc = withSkills();
    const r = await render(doc);
    const text = (await pdfPagesText(r.pdf)).join('\n');
    for (const s of ['Max Mustermann', 'Sehr geehrte Frau Beispiel,', 'Berufserfahrung', 'Musterfirma GmbH', 'Kenntnisse', 'Muster-Software', 'Erste-Hilfe-Refresher'])
      expect(text).toContain(s);
  });

  it('marks every editable element for the preview, plus the page geometry', async () => {
    const doc = withSkills();
    const r = await render(doc);
    expect(r.probes.find((p) => p.kind === 'frame'), 'call frame(…) in the CV').toBeDefined();
    const pages: PageBox[] = Array.from({ length: r.pages }, (_, i) => ({ top: i * 858, width: 595.28, height: 841.89 }));
    const targets = computeTargets(r.probes as unknown as MarkProbe[], pages);
    for (const t of selectableIds(doc)) expect(targets.has(t), `target "${t}" (head + end)`).toBe(true);
    expect(targets.has('doc:cover') && targets.has('doc:letter') && targets.has('doc:cv')).toBe(true);
  });

  it('flows a long letter onto more pages', async () => {
    const r = await render(longLetter());
    const numbers = pageNumbers(r.probes, 'letter-start');
    expect(numbers.length).toBeGreaterThanOrEqual(2);
    expect(numbers.map(([, n]) => n)).toEqual(numbers.map((_, i) => i + 1));
  });

  it('paginates a long CV without splitting entries', async () => {
    const r = await render(manyEntries());
    const numbers = pageNumbers(r.probes, 'cv-start');
    expect(numbers.length).toBeGreaterThanOrEqual(3);
    expect(numbers.map(([, n]) => n)).toEqual(numbers.map((_, i) => i + 1));
    const byOrg = new Map<string, number[]>();
    for (const e of r.probes.filter((p) => p.kind === 'entry')) byOrg.set(e.org as string, [...(byOrg.get(e.org as string) ?? []), e.page]);
    expect(byOrg.size).toBeGreaterThan(0);
    for (const [org, pages] of byOrg) expect(new Set(pages).size, org).toBe(1);
  });

  it('starts with the letter when the cover is disabled', async () => {
    const r = await render(coverDisabled());
    expect(starts(r.probes).letter).toBe(1);
    expect(starts(r.probes).cover).toBeUndefined();
  });

  it('renders without a photo and with empty optional fields', async () => {
    const r = await render(withoutPhoto());
    expect(r.probes.find((p) => p.doc === 'cover')?.photo).toBe(false);
    await expect(render(emptyOptionals())).resolves.toBeDefined();
  });
});

describe('classic', () => {
  it('fits the sample on one page each and uses its labels', async () => {
    const r = await compileWithProbes(sampleDocument());
    expect(r.pages).toBe(3);
    const [cover, letter, cv] = await pdfPagesText(r.pdf);
    expect(cover).toContain('Kontaktdaten:');
    expect(cover).toContain('Anlagen:');
    // Empty subject falls back to the position title.
    expect(letter).toContain('Bewerbung als Teamleitung Muster-Abteilung');
    expect(letter).toContain('Seite 1');
    expect(cv).toContain('Lebenslauf');
    expect(cv).toContain('Musterstadt den 01.12.2026');
  });

  it('omits lines of empty optional fields', async () => {
    const text = (await pdfPagesText((await compileWithProbes(emptyOptionals())).pdf)).join('\n');
    expect(text).not.toContain('Telefon:');
    expect(text).toContain('E-Mail: max.mustermann@example.com');
  });
});

describe('modern', () => {
  it('fits the sample on one page each and lays skill groups out as cards', async () => {
    expect((await compileWithProbes(inTemplate(sampleDocument(), 'modern'))).pages).toBe(3);
    const r = await compileWithProbes(inTemplate(withSkills(), 'modern'));
    const card = r.probes.find((p) => p.kind === 'target' && p.target === 's4g0' && p.part === 'head');
    expect(card?.w).toBeGreaterThan(200);
  });
});
