import { expect, test } from '@playwright/test';
import { exportJson, exportPdf, form, openApp, outlineEntries, outlineSection, previewPageCount, section, waitForPreview } from './helpers';
import { PNG, testPdf } from './fixtures';

test.describe('editor', () => {
  test('loads the fictional sample and renders cover, letter and CV', async ({ page }) => {
    await openApp(page);
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Max Mustermann');
    expect(await previewPageCount(page)).toBe(3);
  });

  test('edits reach the preview and the exported PDF (cover, letter, CV)', async ({ page }) => {
    await openApp(page);
    const before = await page.locator('[data-testid=preview-pages]').innerHTML();
    await page.getByLabel('Name', { exact: true }).fill('Erika Beispiel');
    await expect.poll(() => page.locator('[data-testid=preview-pages]').innerHTML()).not.toBe(before);
    await waitForPreview(page);

    const pdf = await exportPdf(page);
    expect(pdf.name).toBe('Bewerbung_Erika_Beispiel.pdf');
    for (const p of pdf.pages.slice(0, 3)) expect(p).toContain('Erika Beispiel');
    await expect(page.getByTestId('notice')).toContainText(/PDF exportiert \(\d+ KB\)/);
  });

  test('letter: edit a paragraph and add a recipient line', async ({ page }) => {
    await openApp(page);
    await section(page, 'Anschreiben');
    const text = page.getByLabel('Text', { exact: true });
    const paragraphs = (await text.inputValue()).split('\n\n');
    await text.fill(['Dies ist ein neuer erster Absatz.', ...paragraphs.slice(1)].join('\n\n'));
    const recipient = page.getByLabel('Empfänger', { exact: true });
    await recipient.fill((await recipient.inputValue()) + '\nPostfach 99');
    await waitForPreview(page);
    const { pages } = await exportPdf(page);
    expect(pages[1]).toContain('Dies ist ein neuer erster Absatz.');
    expect(pages[1]).not.toContain(paragraphs[0].slice(0, 30));
    expect(pages[1]).toContain('Postfach 99');
  });

  test('CV: reordering entries changes the order; removing a section removes it (with undo)', async ({ page }) => {
    await openApp(page);
    await outlineEntries(page).nth(1).click();
    await expect(form(page).getByRole('heading', { level: 2 })).toHaveText('Beispiel AG');
    await form(page).getByRole('button', { name: 'Eintrag nach oben' }).click();
    await expect(outlineEntries(page).first()).toContainText('Beispiel AG');
    await expect(outlineEntries(page).first()).toHaveAttribute('aria-current', 'true');

    await outlineSection(page, 'Fort- & Weiterbildungen').click();
    await form(page).getByRole('button', { name: 'Abschnitt löschen' }).click();
    await expect(page.getByTestId('notice')).toContainText('gelöscht');
    await expect(outlineSection(page, 'Fort- & Weiterbildungen')).toHaveCount(0);
    await page.getByTestId('notice').getByRole('button', { name: 'Rückgängig' }).click();
    await expect(outlineSection(page, 'Fort- & Weiterbildungen')).toHaveCount(1);
    await form(page).getByRole('button', { name: 'Abschnitt löschen' }).click();
    await waitForPreview(page);

    const { pages } = await exportPdf(page);
    const cv = pages[2];
    expect(cv.indexOf('Beispiel AG')).toBeLessThan(cv.indexOf('Musterfirma GmbH'));
    expect(cv).not.toContain('Fort- & Weiterbildungen');
  });

  test('CV: reorder sections and entries from the keyboard in the outline', async ({ page }) => {
    await openApp(page);
    await outlineSection(page, 'Ausbildung').focus();
    await page.keyboard.press('Alt+ArrowUp');
    await expect(page.locator('.outline .o-head').first()).toContainText('Ausbildung');
    await expect(page.locator('.outline .o-head').first()).toBeFocused();
    await outlineEntries(page).first().focus();
    await page.keyboard.press('Alt+ArrowDown');
    await expect(outlineEntries(page).first()).toContainText('Musterschule');
  });

  test('CV: add a section with an entry and bullets', async ({ page }) => {
    await openApp(page);
    await section(page, 'Lebenslauf');
    await form(page).getByRole('button', { name: /Abschnitt mit Einträgen/ }).click();
    await form(page).getByLabel('Überschrift').fill('Ehrenamt');
    await form(page).getByRole('button', { name: '+ Eintrag' }).click();
    await form(page).getByLabel('Zeitraum').fill('seit 2020');
    await form(page).getByLabel('Arbeitgeber / Einrichtung').fill('Musterverein e.V.');
    await form(page).getByRole('button', { name: '+ Stichpunkt' }).click();
    await page.keyboard.type('Kassenwart');
    await expect(outlineSection(page, 'Ehrenamt')).toHaveCount(1);
    await expect(outlineEntries(page).last()).toContainText('Musterverein e.V.');
    await waitForPreview(page);
    const { pages } = await exportPdf(page);
    const cv = pages.slice(2, -1).join(' ');
    expect(cv).toContain('Ehrenamt');
    expect(cv).toContain('Musterverein e.V.');
    expect(cv).toContain('• Kassenwart');
  });

  test('skill bars: add a group, set levels by click and keyboard, switch to the modern design', async ({ page }) => {
    await openApp(page);
    await section(page, 'Lebenslauf');
    await form(page).getByRole('button', { name: /Abschnitt mit Kenntnisbalken/ }).click();
    await form(page).getByLabel('Überschrift').fill('Fähigkeiten');
    await form(page).getByRole('textbox', { name: 'Gruppe 1', exact: true }).fill('Software');
    await form(page).getByLabel('Kenntnis 1 in Gruppe 1').fill('Tabellenkalkulation');
    const level = form(page).getByRole('radiogroup', { name: 'Stufe für Tabellenkalkulation' });
    await level.getByRole('radio', { name: /^4 von 5/ }).click();
    await expect(level.getByRole('radio', { name: /^4 von 5/ })).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(level.getByRole('radio', { name: /^5 von 5/ })).toBeFocused();
    await expect(level.getByRole('radio', { name: /^5 von 5/ })).toHaveAttribute('aria-checked', 'true');
    await expect(outlineSection(page, 'Fähigkeiten')).toHaveCount(1);

    const modern = page.getByRole('group', { name: 'Vorlage' }).getByRole('button', { name: 'Modern' });
    await modern.click();
    await expect(modern).toHaveAttribute('aria-pressed', 'true');
    await waitForPreview(page);
    const { pages } = await exportPdf(page);
    const all = pages.join(' ');
    expect(all).toContain('Kontakt');
    expect(all).toContain('Tabellenkalkulation');
    const json = JSON.parse((await exportJson(page)).text);
    expect(json.design).toBe('modern');
    expect(json.cv.sections.at(-1)).toMatchObject({ kind: 'skills', groups: [{ title: 'Software', skills: [{ label: 'Tabellenkalkulation', level: 5 }] }] });
  });

  test('bullets type like a list: Enter splits, Backspace joins, pasted lines become bullets', async ({ page }) => {
    await openApp(page);
    await outlineEntries(page).first().click();
    const bullets = form(page).locator('.bullets textarea');
    await expect(bullets).toHaveCount(4);
    await bullets.first().click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.keyboard.type('Neu');
    await expect(bullets).toHaveCount(5);
    await expect(form(page).getByRole('textbox', { name: 'Stichpunkt 2', exact: true })).toHaveValue('Neu');
    await expect(form(page).getByRole('textbox', { name: 'Stichpunkt 2', exact: true })).toBeFocused();
    for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace');
    await expect(bullets).toHaveCount(4);
    await expect(form(page).getByRole('textbox', { name: 'Stichpunkt 1', exact: true })).toHaveValue('Planung und Durchführung von Musterprozessen');

    await form(page).getByRole('textbox', { name: 'Stichpunkt 4', exact: true }).evaluate((el: HTMLTextAreaElement) => {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
      const data = new DataTransfer();
      data.setData('text/plain', '\n• Eins\n- Zwei\n');
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await expect(bullets).toHaveCount(6);
    await expect(form(page).getByRole('textbox', { name: 'Stichpunkt 5', exact: true })).toHaveValue('Eins');
    await expect(form(page).getByRole('textbox', { name: 'Stichpunkt 6', exact: true })).toHaveValue('Zwei');
    await waitForPreview(page);
    const { pages } = await exportPdf(page);
    expect(pages[2]).toContain('• Zwei');
  });

  test('the preview highlights the selected entry, and clicking the page selects it', async ({ page }) => {
    await openApp(page);
    const mark = page.getByTestId('preview-mark');
    await expect(mark).toHaveCount(0);
    await outlineEntries(page).nth(1).click();
    await expect(mark).toBeVisible();
    await expect(page.locator('.preview-bar')).toContainText('Seite 3 von 3');
    await page.waitForTimeout(700); // smooth scroll
    const box = (await mark.boundingBox())!;

    // Another entry on the same (fully visible) page: the preview does not move.
    await outlineEntries(page).first().click();
    await expect(form(page).getByRole('heading', { level: 2 })).toHaveText(/Musterfirma/);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(form(page).getByRole('heading', { level: 2 })).toHaveText('Beispiel AG');
    await expect(outlineEntries(page).nth(1)).toHaveAttribute('aria-current', 'true');
  });

  test('photo upload shows a thumbnail; unsupported files are rejected', async ({ page }) => {
    await openApp(page);
    await page.getByTestId('upload-Foto').setInputFiles({ name: 'neu.png', mimeType: 'image/png', buffer: PNG });
    await expect(page.locator('.image-field').first().locator('img')).toBeVisible();
    await page.getByTestId('upload-Foto').setInputFiles({ name: 'foto.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') });
    await expect(page.getByTestId('notice')).toContainText('„foto.gif“ wird nicht unterstützt');
    await page.locator('.image-field').first().getByRole('button', { name: 'Entfernen' }).click();
    await expect(page.locator('.image-field').first().locator('.placeholder')).toBeVisible();
  });

  test('attachments: add, count pages, reject other types, merge into the PDF in order', async ({ page }) => {
    await openApp(page);
    await section(page, 'Anlagen');
    await expect(page.locator('.attachments li')).toHaveCount(1);
    await page.getByTestId('upload-attachments').setInputFiles([
      { name: 'zwei.pdf', mimeType: 'application/pdf', buffer: await testPdf(2) },
      { name: 'scan.png', mimeType: 'image/png', buffer: PNG },
      { name: 'notiz.txt', mimeType: 'text/plain', buffer: Buffer.from('x') },
    ]);
    await expect(page.getByTestId('notice')).toContainText('„notiz.txt“ wird nicht unterstützt');
    await expect(page.locator('.attachments li')).toHaveCount(3);
    await expect(page.locator('.attachments li').nth(1)).toContainText('2 Seiten');
    await expect(page.locator('.attachments li').nth(2)).toContainText('1 Seite');

    // Move the PNG before the 2-page PDF.
    await page.locator('.attachments li').nth(2).getByRole('button', { name: 'Anlage nach oben' }).click();
    const { pages } = await exportPdf(page);
    // 3 generated + 1 sample certificate + 1 image page + 2 PDF pages
    expect(pages).toHaveLength(7);
    expect(pages[3]).toContain('Musterzeugnis');
    expect(pages[4].trim()).toBe('');
    expect(pages[5]).toContain('Testanlage 1');
    expect(pages[6]).toContain('Testanlage 2');
  });

  test('cover can be disabled', async ({ page }) => {
    await openApp(page);
    await section(page, 'Deckblatt');
    await page.getByLabel('Deckblatt erzeugen').uncheck();
    await expect.poll(() => previewPageCount(page)).toBe(2);
  });

  test('narrow screens switch between "Bearbeiten" and "Vorschau" tabs', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openApp(page).catch(() => undefined); // preview is hidden on the edit tab
    await expect(page.getByRole('tab', { name: 'Bearbeiten' })).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toBeVisible();
    await expect(page.locator('.preview-pane')).toBeHidden();
    await page.getByRole('tab', { name: 'Vorschau' }).click();
    await expect(page.locator('.preview-pane')).toBeVisible();
    await expect(page.getByLabel('Name', { exact: true })).toBeHidden();
  });
});

test.describe('data', () => {
  test('export → import round trip in a fresh browser', async ({ page, browser }) => {
    await openApp(page);
    await page.getByLabel('Name', { exact: true }).fill('Erika Beispiel');
    await section(page, 'Anlagen');
    await page.getByTestId('upload-attachments').setInputFiles({ name: 'zwei.pdf', mimeType: 'application/pdf', buffer: await testPdf(2) });
    await waitForPreview(page);
    const exported = await exportJson(page);
    expect(exported.name).toBe('Bewerbung_Erika_Beispiel.json');
    const original = await exportPdf(page);

    const fresh = await browser.newPage();
    await openApp(fresh);
    await fresh.getByTestId('import-file').setInputFiles(exported.path);
    await expect(fresh.getByTestId('notice')).toContainText('wurde importiert');
    await expect(fresh.getByLabel('Name', { exact: true })).toHaveValue('Erika Beispiel');
    await waitForPreview(fresh);
    const reExported = await exportJson(fresh);
    expect(reExported.text).toBe(exported.text);
    const restored = await exportPdf(fresh);
    expect(restored.pages).toEqual(original.pages);
  });

  test('invalid import shows a German error and keeps the document', async ({ page }) => {
    await openApp(page);
    await page.getByTestId('import-file').setInputFiles({ name: 'kaputt.json', mimeType: 'application/json', buffer: Buffer.from('{nope') });
    await expect(page.getByTestId('notice')).toContainText('keine gültige JSON-Datei');
    await page.getByTestId('import-file').setInputFiles({
      name: 'alt.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ schemaVersion: 7 })),
    });
    await expect(page.getByTestId('notice')).toContainText('Unbekannte Version "7"');
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Max Mustermann');
  });

  test('draft survives a reload, including uploaded files', async ({ page }) => {
    await openApp(page);
    await page.getByLabel('Name', { exact: true }).fill('Reload Test');
    await section(page, 'Anlagen');
    await page.getByTestId('upload-attachments').setInputFiles({ name: 'zwei.pdf', mimeType: 'application/pdf', buffer: await testPdf(2) });
    await page.waitForTimeout(1500); // autosave debounce
    await page.reload();
    await waitForPreview(page);
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Reload Test');
    await section(page, 'Anlagen');
    await expect(page.locator('.attachments li')).toHaveCount(2);
  });

  test('"Neu" clears everything after confirmation, cancel keeps it', async ({ page }) => {
    await openApp(page);
    page.once('dialog', (d) => d.dismiss());
    await page.getByRole('button', { name: 'Neu', exact: true }).click();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Max Mustermann');

    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Neu', exact: true }).click();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
    await section(page, 'Anlagen');
    await expect(page.locator('.attachments li')).toHaveCount(0);
    await page.waitForTimeout(1500);
    await page.reload();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  });
});
