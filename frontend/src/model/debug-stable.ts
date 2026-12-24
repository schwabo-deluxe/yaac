/** Heights that only grow while a block is shown: the page never shrinks under a tap (the scroll position would be clamped and the content jumps). */
export function ratchet(held: number, now: number): number {
  return Math.ceil(Math.max(held, now));
}
