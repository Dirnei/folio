import { describe, expect, it } from 'vitest';
import { move, removeAt } from './list';

describe('list helpers', () => {
  it('moves items up and down', () => {
    const a = ['a', 'b', 'c'];
    move(a, 1, -1);
    expect(a).toEqual(['b', 'a', 'c']);
    move(a, 1, 1);
    expect(a).toEqual(['b', 'c', 'a']);
  });

  it('ignores moves past the edges', () => {
    const a = ['a', 'b'];
    move(a, 0, -1);
    move(a, 1, 1);
    expect(a).toEqual(['a', 'b']);
  });

  it('removes an item', () => {
    const a = ['a', 'b', 'c'];
    removeAt(a, 1);
    expect(a).toEqual(['a', 'c']);
  });
});
