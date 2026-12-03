/**
 * Spreads the pages of a typst.ts SVG (stacked without gaps) apart by `gap` pt and gives
 * each page a white background, so page breaks are visible in the preview.
 */
import type { PageBox } from './marks';

export function spacePages(svgText: string, gap = 16): { svg: string; pages: number; boxes: PageBox[]; width: number; height: number } {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const svg = doc.documentElement;
  const pages = [...svg.querySelectorAll(':scope > g.typst-page')];
  let y = 0;
  let width = 0;
  const boxes: PageBox[] = [];
  for (const page of pages) {
    const w = Number(page.getAttribute('data-page-width'));
    const h = Number(page.getAttribute('data-page-height'));
    width = Math.max(width, w);
    page.setAttribute('transform', `translate(0, ${y})`);
    const bg = doc.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', String(w));
    bg.setAttribute('height', String(h));
    bg.setAttribute('fill', '#fff');
    bg.setAttribute('class', 'page-bg');
    page.insertBefore(bg, page.firstChild);
    boxes.push({ top: y, width: w, height: h });
    y += h + gap;
  }
  const height = Math.max(0, y - gap);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('data-pages', String(pages.length));
  return { svg: new XMLSerializer().serializeToString(svg), pages: pages.length, boxes, width, height };
}
