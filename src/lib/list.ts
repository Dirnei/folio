/** Moves item `i` by `delta` positions within `arr` (in place). No-op at the edges. */
export function move<T>(arr: T[], i: number, delta: number): void {
  const j = i + delta;
  if (j < 0 || j >= arr.length) return;
  const [item] = arr.splice(i, 1);
  arr.splice(j, 0, item);
}

export function removeAt<T>(arr: T[], i: number): void {
  arr.splice(i, 1);
}
