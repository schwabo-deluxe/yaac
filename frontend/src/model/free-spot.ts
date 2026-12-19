/** Placement of a block added by tap/click: the nearest free spot (on the raster), preferably in the visible area. Pure. */

import { GRID, RASTER } from "./geometry";

export interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Furthest search radius in raster steps. */
const MAX_STEPS = 40;

const overlaps = (a: FreeRect, b: FreeRect): boolean =>
  a.x < b.x + b.w + GRID && b.x < a.x + a.w + GRID && a.y < b.y + b.h + 2 * GRID && b.y < a.y + a.h + 2 * GRID;

/**
 * Position for a block of ``size`` at or near ``start`` that overlaps none of ``taken`` (a margin stays free).
 * Moves in raster steps, nearest candidates first, so the x/y raster phase of ``start`` is kept.
 * With ``visible`` the spot must lie inside it when there is one; otherwise the nearest free spot anywhere.
 * ``start`` itself when nothing is free within reach.
 */
export function freeSpot(start: { x: number; y: number }, size: { w: number; h: number }, taken: FreeRect[], visible?: FreeRect): { x: number; y: number } {
  const steps: [number, number][] = [];
  for (let i = -MAX_STEPS; i <= MAX_STEPS; i++) for (let j = -MAX_STEPS; j <= MAX_STEPS; j++) steps.push([i, j]);
  // horizontal moves are cheaper to read than vertical ones: blocks are wide, so weigh y double
  steps.sort((a, b) => a[0] * a[0] + 4 * a[1] * a[1] - (b[0] * b[0] + 4 * b[1] * b[1]));
  const inside = (r: FreeRect) =>
    !visible || (r.x >= visible.x && r.y >= visible.y && r.x + r.w <= visible.x + visible.w && r.y + r.h <= visible.y + visible.h);
  for (const only of visible ? [true, false] : [false]) {
    for (const [i, j] of steps) {
      const r = { x: start.x + i * RASTER, y: start.y + j * RASTER, w: size.w, h: size.h };
      if (only && !inside(r)) continue;
      if (!taken.some((t) => overlaps(r, t))) return { x: r.x, y: r.y };
    }
  }
  return start;
}
