import { describe, expect, it } from 'vitest';
import { sampleDocument } from '../sample/sample';
import { indexAfterMove, moveTo, selectionOf, targetOf, validSelection } from './selection';

describe('selection', () => {
  it('maps selections to preview targets and back', () => {
    const doc = sampleDocument();
    expect(targetOf({ kind: 'entry', s: 1, e: 0 }, doc)).toBe('s1e0');
    expect(targetOf({ kind: 'section', s: 2 }, doc)).toBe('s2');
    expect(targetOf({ kind: 'person' }, doc)).toBe('doc:cover');
    doc.cover.enabled = false;
    expect(targetOf({ kind: 'person' }, doc)).toBe('doc:letter');
    expect(targetOf({ kind: 'attachments' }, doc)).toBeNull();

    expect(selectionOf('s1e0')).toEqual({ kind: 'entry', s: 1, e: 0 });
    expect(selectionOf('s3r2')).toEqual({ kind: 'section', s: 3 });
    expect(selectionOf('profile')).toEqual({ kind: 'profile' });
    expect(selectionOf('nonsense')).toBeNull();
  });

  it('falls back to the parent when the selected item is gone', () => {
    const doc = sampleDocument();
    expect(validSelection({ kind: 'entry', s: 0, e: 99 }, doc)).toEqual({ kind: 'section', s: 0 });
    expect(validSelection({ kind: 'section', s: 99 }, doc)).toEqual({ kind: 'cv' });
    expect(validSelection({ kind: 'entry', s: 0, e: 1 }, doc)).toEqual({ kind: 'entry', s: 0, e: 1 });
  });

  it('keeps an index on the same item when another item moves', () => {
    const list = ['a', 'b', 'c', 'd'];
    for (const [from, to] of [[0, 3], [3, 0], [1, 2], [2, 1]]) {
      for (let i = 0; i < list.length; i++) {
        const moved = [...list];
        moveTo(moved, from, to);
        expect(moved[indexAfterMove(i, from, to)], `${from}->${to} @${i}`).toBe(list[i]);
      }
    }
  });
});
