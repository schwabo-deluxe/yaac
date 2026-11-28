/** Areas (FRAME): which blocks lie in which area. */
import { blockRect, containsRect, FRAME } from "./geometry";
import type { BlockData, CatalogEntry } from "./types";

type Catalog = Map<string, CatalogEntry>;

/**
 * The area (FRAME) each block belongs to: the smallest one its body lies completely inside (the same
 * rule as a marquee). Blocks in no area are left out.
 */
export function frameOwners(blocks: BlockData[], catalog: Catalog): Map<string, string> {
  const frames = blocks
    .filter((b) => b.type === FRAME)
    .map((f) => ({ id: f.id, r: blockRect(f, catalog.get(f.type)) }))
    .sort((a, b) => a.r.w * a.r.h - b.r.w * b.r.h);
  const out = new Map<string, string>();
  for (const b of blocks) {
    const r = blockRect(b, catalog.get(b.type));
    const own = frames.find((f) => f.id !== b.id && containsRect(f.r, r));
    if (own) out.set(b.id, own.id);
  }
  return out;
}

/** Everything inside the areas ``ids`` (nested areas and their blocks too), without those areas. */
export function frameContents(blocks: BlockData[], catalog: Catalog, ids: Iterable<string>): Set<string> {
  const rects = [...ids]
    .map((id) => blocks.find((b) => b.id === id && b.type === FRAME))
    .filter((f): f is BlockData => !!f)
    .map((f) => ({ id: f.id, r: blockRect(f, catalog.get(f.type)) }));
  const out = new Set<string>();
  for (const b of blocks) {
    const r = blockRect(b, catalog.get(b.type));
    if (rects.some((f) => f.id !== b.id && containsRect(f.r, r))) out.add(b.id);
  }
  return out;
}
