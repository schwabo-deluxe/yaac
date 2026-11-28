/** Areas (FRAME): which blocks lie in which area. */
import { AREA_IN, AREA_OUT, blockRect, containsRect, FRAME, ports } from "./geometry";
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

/**
 * An area as one block, for arranging the sheet: its (fitted) size, its area connections as ports on
 * its left and right edge at their height. ``conns`` are its own area connections at their new places;
 * a port is named after its connection block.
 */
export function standIn(
  frame: BlockData,
  size: { width: number; height: number },
  conns: BlockData[],
  catalog: Catalog,
): { block: BlockData; entry: CatalogEntry } {
  const side = (re: RegExp, dir: "in" | "out") =>
    conns
      .filter((b) => re.test(b.type))
      .flatMap((b) => {
        const p = ports(b, catalog.get(b.type)).find((q) => q.dir === dir);
        return p ? [{ name: b.id, dir, x: dir === "in" ? 0 : size.width, y: p.y - frame.y, type: catalog.get(b.type)!.inputs.IN }] : [];
      })
      .sort((a, b) => a.y - b.y);
  const ins = side(AREA_IN, "in");
  const outs = side(AREA_OUT, "out");
  const type = `${FRAME}:${frame.id}`;
  const entry: CatalogEntry = {
    type,
    category: "area",
    symbol: "",
    color: "",
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(ins.map((p) => [p.name, p.type])),
    outputs: Object.fromEntries(outs.map((p) => [p.name, p.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: { w: size.width, h: size.height, ports: [...ins, ...outs].map(({ name, dir, x, y }) => ({ name, dir, x, y })) },
  };
  return { block: { id: frame.id, type, x: frame.x, y: frame.y, params: {} }, entry };
}
