import { expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pdfPagesText } from '../tests/pdf-text';

export const BASE = '/bewerbung/';

export async function openApp(page: Page) {
  await page.goto(BASE);
  await waitForPreview(page);
}

/** Waits until the preview shows rendered pages and is idle. */
export async function waitForPreview(page: Page) {
  await expect(page.locator('[data-testid=preview-pages] svg')).toBeVisible();
  await expect(page.getByTestId('preview')).toHaveAttribute('aria-busy', 'false');
}

export async function previewPageCount(page: Page) {
  return Number(await page.locator('[data-testid=preview-pages] svg').getAttribute('data-pages'));
}

/** Selects a top-level part of the application in the outline. */
export async function section(page: Page, name: 'Person' | 'Deckblatt' | 'Anschreiben' | 'Lebenslauf' | 'Anlagen') {
  await page.locator('.outline .o-doc').filter({ hasText: new RegExp(`^${name}`) }).click();
}

/** The detail form (middle column). */
export const form = (page: Page) => page.locator('.form-pane');

/** Outline rows of the CV entries / section headings. */
export const outlineEntries = (page: Page) => page.locator('.outline .o-entry');
export const outlineSection = (page: Page, title: string) => page.locator('.outline .o-head').filter({ hasText: title });

/** Clicks "PDF exportieren" and returns the downloaded file name, bytes and page texts. */
export async function exportPdf(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PDF exportieren' }).click();
  const d = await download;
  const bytes = new Uint8Array(await readFile(await d.path()));
  return { name: d.suggestedFilename(), bytes, pages: await pdfPagesText(bytes) };
}

export async function exportJson(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Daten exportieren' }).click();
  const d = await download;
  return { name: d.suggestedFilename(), path: await d.path(), text: await readFile(await d.path(), 'utf8') };
}
