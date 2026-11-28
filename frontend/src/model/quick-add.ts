/** Quick add: a short click on an output opens a search; the chosen block is placed right of it and wired. Pure, no DOM. */

import { GRID, inputsOf, ports, RASTER, type XY } from "./geometry";
import { FRAME, NOTE } from "./geometry";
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
  const f = filter.trim().toLowerCase();
  const rank = (e: CatalogEntry) => {
    if (!f) return 0;
    if (e.type.toLowerCase().startsWith(f) || e.symbol.toLowerCase() === f) return 0;
    if (e.title.toLowerCase().startsWith(f)) return 1;
    return `${e.type} ${e.symbol} ${e.title} ${e.desc}`.toLowerCase().includes(f) ? 2 : 3;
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
