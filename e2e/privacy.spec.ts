import { expect, test } from '@playwright/test';
import { BASE, exportJson, exportPdf, openApp, section, waitForPreview } from './helpers';
import { testPdf } from './fixtures';

test.describe('privacy', () => {
  test('a full session only ever talks to the site’s own origin', async ({ page }) => {
    const requests: string[] = [];
    const cspViolations: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    page.on('console', (m) => {
      if (/Content.Security.Policy/i.test(m.text())) cspViolations.push(m.text());
    });

    await openApp(page);
    await page.getByLabel('Name', { exact: true }).fill('Erika Beispiel');
    await section(page, 'Anlagen');
    await page.getByTestId('upload-attachments').setInputFiles({ name: 'zwei.pdf', mimeType: 'application/pdf', buffer: await testPdf(2) });
    await waitForPreview(page);
    const json = await exportJson(page);
    await page.getByTestId('import-file').setInputFiles(json.path);
    await expect(page.getByTestId('notice')).toContainText('wurde importiert');
    await waitForPreview(page);
    await exportPdf(page);
    await page.getByRole('link', { name: 'Datenschutz' }).click();
    await expect(page.getByRole('heading', { name: 'Datenschutzerklärung' })).toBeVisible();

    const origin = new URL(page.url()).origin;
    const foreign = requests.filter((u) => /^https?:/.test(u) && new URL(u).origin !== origin);
    expect(foreign).toEqual([]);
    expect(requests.some((u) => u.endsWith('.wasm'))).toBe(true);
    expect(requests.some((u) => u.includes('/fonts/OpenSans-Regular.ttf'))).toBe(true);
    expect(cspViolations).toEqual([]);
  });

  test('declares a content security policy restricted to its own origin', async ({ page }) => {
    await page.goto(BASE);
    const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).not.toMatch(/https?:\/\//);
  });

  test('works offline once loaded: edit, preview, export', async ({ page, context }) => {
    await openApp(page);
    await exportPdf(page); // warms up the compiler (WASM + fonts)
    await context.setOffline(true);
    await page.getByLabel('Name', { exact: true }).fill('Offline Test');
    await waitForPreview(page);
    const json = await exportJson(page);
    expect(json.text).toContain('Offline Test');
    await page.getByTestId('import-file').setInputFiles(json.path);
    await expect(page.getByTestId('notice')).toContainText('wurde importiert');
    const pdf = await exportPdf(page);
    expect(pdf.pages[0]).toContain('Offline Test');
    await context.setOffline(false);
  });
});

test.describe('legal pages', () => {
  for (const path of ['', 'impressum/', 'datenschutz/']) {
    test(`footer links on "/${path}"`, async ({ page }) => {
      await page.goto(BASE + path);
      const footer = page.locator('.site-footer');
      await expect(footer.getByRole('link', { name: 'Impressum' })).toHaveAttribute('href', `${BASE}impressum/`);
      await expect(footer.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', `${BASE}datenschutz/`);
    });
  }

  test('Datenschutzerklärung covers local processing, IndexedDB and GitHub Pages', async ({ page }) => {
    await page.goto(BASE + 'datenschutz/');
    const text = await page.locator('article').innerText();
    expect(text).toContain('ausschließlich lokal in Ihrem Browser');
    expect(text).toContain('IndexedDB');
    expect(text).toContain('GitHub Pages');
    expect(text).toContain('IP-Adresse');
  });

  test('Impressum page exists', async ({ page }) => {
    await page.goto(BASE + 'impressum/');
    await expect(page.getByRole('heading', { name: 'Impressum' })).toBeVisible();
    // Without OPERATOR_* variables the build shows placeholders, never raw tokens.
    const text = await page.locator('article').innerText();
    expect(text).toContain('[Vorname Nachname]');
    expect(text).not.toContain('{{');
  });
});
