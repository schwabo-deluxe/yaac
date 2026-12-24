/** Quick add: a short click on an output opens a search; the chosen block is placed right of it and wired. Pure, no DOM. */

import { GRID, inputsOf, ports, RASTER, type XY } from "./geometry";
import { FRAME, NOTE } from "./geometry";
import { fold, matchesSearch } from "./search-keys";
import { compatible } from "./wiring";
import type { BlockData, CatalogEntry, PortType } from "./types";

/** Most hits shown in the list. */
export const QUICK_MAX = 8;

/** First input of a block that accepts ``type`` (``undefined``: none). */
export function firstInput(entry: CatalogEntry, params: BlockData["params"], type: PortType): string | undefined {
  return Object.entries(inputsOf(entry, params)).find(([, t]) => compatible(type, t))?.[0];
}

/**
 * Blocks that can take a signal of ``type``, matching ``filter`` (type, symbol, title, description):
 * hits at the start of the type or title first, then the rest in catalog order.
 */
export function quickMatches(catalog: CatalogEntry[], type: PortType, filter: string): CatalogEntry[] {
  const f = fold(filter.trim());
  const rank = (e: CatalogEntry) => {
    if (!f) return 0;
    if (fold(e.type).startsWith(f) || fold(e.symbol) === f) return 0;
    if (fold(e.title).startsWith(f)) return 1;
    return matchesSearch(e, f) ? 2 : 3;
  };
  return catalog
    .filter((e) => e.type !== NOTE && e.type !== FRAME && firstInput(e, e.params, type) !== undefined)
    .map((e, i) => ({ e, r: rank(e), i }))
    .filter((x) => x.r < 3)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, QUICK_MAX)
    .map((x) => x.e);
}

/**
 * Position of a new block right of the output ``out`` so that its input ``input`` lies in the output's
 * row, on the raster; moved down while it would overlap ``taken`` (rectangles of the other blocks).
 */
export function placeAfter(
  block: BlockData,
  entry: CatalogEntry,
  input: string,
  out: XY,
  size: { w: number; h: number },
  taken: { x: number; y: number; w: number; h: number }[],
): XY {
  const p = ports({ ...block, x: 0, y: 0 }, entry).find((q) => q.dir === "in" && q.name === input)!;
  const x = Math.ceil((out.x + 3 * RASTER) / RASTER) * RASTER;
  let y = out.y - p.y;
  const free = (y: number) =>
    !taken.some((r) => x < r.x + r.w + GRID && r.x < x + size.w + GRID && y < r.y + r.h + 2 * GRID && r.y < y + size.h + 2 * GRID);
  for (let i = 0; i < 50 && !free(y); i++) y += RASTER;
  return { x, y };
}

/** Rectangle on screen (canvas pixels). */
export interface ScreenRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Where the next-block popup (``size``, at least ``minH`` high) goes so that it does not cover ``block``: above or
 * below it (the side with room for the whole list first, the lower half of the view prefers above so that the
 * on-screen keyboard rarely hides it), else the larger side if it still has room for ``minH`` (the list then scrolls:
 * ``h`` is the height to use), else right or left; ``null`` when there is no such place in a ``view`` of that size.
 * ``top`` keeps that much free at the upper edge (overlays such as the warning chip).
 */
export function quickAddSpot(
  block: ScreenRect,
  view: { w: number; h: number },
  size: { w: number; h: number; minH?: number },
  gap = 8,
  top = 4,
): { left: number; top: number; h: number } | null {
  const m = 4;
  const minH = Math.min(size.minH ?? size.h, size.h);
  const clampX = (x: number) => Math.max(m, Math.min(x, view.w - size.w - m));
  const clampY = (y: number, h: number) => Math.max(top, Math.min(y, view.h - h - m));
  const above = { room: block.y - gap - top, place: (h: number) => ({ left: clampX(block.x), top: block.y - gap - h, h }) };
  const below = { room: view.h - m - (block.y + block.h + gap), place: (h: number) => ({ left: clampX(block.x), top: block.y + block.h + gap, h }) };
  const lowHalf = block.y + block.h / 2 > view.h / 2;
  const order = lowHalf ? [above, below] : [below, above];
  for (const s of order) if (s.room >= size.h) return s.place(size.h);
  const best = above.room >= below.room ? above : below;
  if (best.room >= minH) return best.place(Math.min(best.room, size.h));
  const h = Math.min(size.h, view.h - 2 * m);
  const right = block.x + block.w + gap;
  if (right + size.w <= view.w - m) return { left: right, top: clampY(block.y, h), h };
  const left = block.x - gap - size.w;
  if (left >= m) return { left, top: clampY(block.y, h), h };
  return null;
}
