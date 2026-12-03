import { describe, expect, it } from 'vitest';
import { computeTargets, hitTest, type PageBox, type Probe } from './marks';

const pages: PageBox[] = [
  { top: 0, width: 595, height: 842 },
  { top: 858, width: 595, height: 842 },
];
const t = (target: string, part: 'head' | 'end', page: number, y: number, x = 187.3): Probe => ({ kind: 'target', target, part, page, x, y });

describe('marks', () => {
  it('builds rectangles in preview coordinates and ends a section with its last entry', () => {
    const targets = computeTargets(
      [
        { kind: 'doc-start', doc: 'cv', page: 2, x: 187.3, y: 113 },
        t('s0', 'head', 1, 100),
        t('s0e0', 'head', 1, 130),
        t('s0e0', 'end', 1, 200),
        t('s0', 'end', 1, 230),
      ],
      pages,
    );
    expect(targets.get('doc:cv')).toMatchObject({ page: 1, highlight: false, rects: [{ y: 858, h: 842 }] });
    const entry = targets.get('s0e0')!;
    expect(entry.rects).toHaveLength(1);
    expect(entry.rects[0].y).toBeCloseTo(124);
    expect(entry.rects[0].y + entry.rects[0].h).toBeCloseTo(205);
    const section = targets.get('s0')!;
    expect(section.rects[0].y + section.rects[0].h).toBeCloseTo(205);
  });

  it('splits an element that continues on the next page', () => {
    const targets = computeTargets([t('s1', 'head', 1, 700), t('s1', 'end', 2, 150)], pages);
    const rects = targets.get('s1')!.rects;
    expect(rects).toHaveLength(2);
    expect(rects[1].y).toBeGreaterThan(858);
  });

  it('hit-tests the smallest element under the pointer', () => {
    const targets = computeTargets(
      [t('s0', 'head', 1, 100), t('s0e0', 'head', 1, 130), t('s0e0', 'end', 1, 200), t('s0', 'end', 1, 230), t('sidebar', 'head', 1, 184, 0), t('sidebar', 'end', 1, 370, 0)],
      pages,
    );
    expect(hitTest(targets, 300, 150)).toBe('s0e0');
    expect(hitTest(targets, 300, 110)).toBe('s0');
    expect(hitTest(targets, 80, 300)).toBe('sidebar');
    expect(hitTest(targets, 300, 600)).toBeNull();
  });
});

describe('marks with a frame marker', () => {
  it('uses the template geometry, card widths and the lowest child as section end', () => {
    const targets = computeTargets(
      [
        { kind: 'frame', page: 1, x: 46, y: 54, top: 54, bottom: 52, right: 46 },
        t('s0', 'head', 1, 100, 46),
        { ...t('s0g0', 'head', 1, 130, 46), w: 245 },
        t('s0g0', 'end', 1, 260, 46),
        { ...t('s0g1', 'head', 1, 130, 305), w: 245 },
        t('s0g1', 'end', 1, 200, 305),
        t('s0', 'end', 1, 300, 46),
        t('sidebar', 'head', 1, 210, 46),
        t('sidebar', 'end', 1, 260, 46),
      ],
      pages,
    );
    const right = targets.get('s0g1')!.rects[0];
    expect(right.x).toBeCloseTo(299);
    expect(right.x + right.w).toBeCloseTo(556);
    const section = targets.get('s0')!.rects[0];
    expect(section.y + section.h).toBeCloseTo(265);
    expect(section.x + section.w).toBeCloseTo(553);
    // Without a sidebar in the frame, personal data is highlighted in the text column.
    expect(targets.get('sidebar')!.rects[0].x).toBeCloseTo(40);
  });
});
