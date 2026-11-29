/** Areas (FRAME): which blocks lie in which area. */
import { AREA_IN, AREA_OUT, blockRect, containsRect, FRAME, frameSize, HEADER, MIN_WIDTH, ports, RASTER, ROW, snap } from "./geometry";
import type { BlockData, CatalogEntry, PortType } from "./types";
import { entryOf } from "./code-block";

type Catalog = Map<string, CatalogEntry>;

/**
 * The area (FRAME) each block belongs to: the smallest one its body lies completely inside (the same
 * rule as a marquee). Blocks in no area are left out.
 */
export function frameOwners(blocks: BlockData[], catalog: Catalog): Map<string, string> {
  const frames = blocks
    .filter((b) => b.type === FRAME)
    .map((f) => ({ id: f.id, r: blockRect(f, entryOf(catalog, f)) }))
    .sort((a, b) => a.r.w * a.r.h - b.r.w * b.r.h);
  const out = new Map<string, string>();
  for (const b of blocks) {
    const r = blockRect(b, entryOf(catalog, b));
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
    .map((f) => ({ id: f.id, r: blockRect(f, entryOf(catalog, f)) }));
  const out = new Set<string>();
  for (const b of blocks) {
    const r = blockRect(b, entryOf(catalog, b));
    if (rects.some((f) => f.id !== b.id && containsRect(f.r, r))) out.add(b.id);
  }
  return out;
}

/** A collapsed area (FRAME with ``params.collapsed``). */
export const isCollapsed = (b: BlockData) => b.type === FRAME && b.params.collapsed === true;

/** Catalog entry of a stand-in block for an area (type ``FRAME:<id>``). */
function boxEntry(
  frame: BlockData,
  ins: { name: string; type: PortType }[],
  outs: { name: string; type: PortType }[],
  box: NonNullable<CatalogEntry["box"]>,
): CatalogEntry {
  return {
    type: `${FRAME}:${frame.id}`,
    category: "area",
    symbol: "",
    color: AREA_COLOR,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(ins.map((p) => [p.name, p.type])),
    outputs: Object.fromEntries(outs.map((p) => [p.name, p.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box,
  };
}

/** Header color of a collapsed area. */
export const AREA_COLOR = "#78909c";

/** The title of an area: the first line of its comment. */
export const frameTitle = (b: BlockData) => (b.comment ?? "").split(/\r?\n/)[0].trim();

/** The area connections that lie directly in ``frame`` (not in an area inside it), top to bottom. */
function connections(frame: BlockData, blocks: BlockData[], owners: Map<string, string>, re: RegExp): BlockData[] {
  return blocks.filter((b) => re.test(b.type) && owners.get(b.id) === frame.id).sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * How the sheet looks with collapsed areas: their contents are hidden, each one is shown as a block
 * (a stand-in with its id and a type of its own) with a port per area connection (inputs left,
 * outputs right). Wires to and from an area connection end at that port; wires inside are hidden.
 */
export interface CollapsedView {
  /** Blocks inside a collapsed area. */
  hidden: Set<string>;
  /** Stand-in per shown collapsed area. */
  stand: Map<string, { block: BlockData; entry: CatalogEntry }>;
  /** Where a port of a hidden area connection is shown: ``id|port|dir`` -> stand-in port. */
  shown: Map<string, { id: string; port: string }>;
  /** The real port behind a stand-in port: ``id|port|dir`` -> block port. */
  real: Map<string, { id: string; port: string }>;
}

export const portKey = (id: string, port: string, dir: "in" | "out") => `${id}|${port}|${dir}`;

export function collapsedView(blocks: BlockData[], catalog: Catalog): CollapsedView {
  const view: CollapsedView = { hidden: new Set(), stand: new Map(), shown: new Map(), real: new Map() };
  const collapsed = blocks.filter(isCollapsed);
  if (!collapsed.length) return view;
  view.hidden = frameContents(blocks, catalog, collapsed.map((f) => f.id));
  const owners = frameOwners(blocks, catalog);
  for (const f of collapsed) {
    if (view.hidden.has(f.id)) continue;
    const ins = connections(f, blocks, owners, AREA_IN);
    const outs = connections(f, blocks, owners, AREA_OUT);
    const label = (b: BlockData) => String(b.params.name ?? "") || b.id;
    const chars = (l: BlockData[]) => Math.max(0, ...l.map((b) => label(b).length));
    // as wide as the area, so its outputs stay at its right edge; the area's space stays reserved
    const area = frameSize(f.params);
    const w = Math.max(area.w, MIN_WIDTH + 40, snap((chars(ins) + chars(outs)) * 7 + 40, RASTER), snap(frameTitle(f).length * 7 + 50, RASTER));
    const h = HEADER + Math.max(ins.length, outs.length, 1) * ROW;
    const y = (i: number) => HEADER + i * ROW + ROW / 2;
    const ports = [
      ...ins.map((b, i) => ({ name: b.id, dir: "in" as const, x: 0, y: y(i) })),
      ...outs.map((b, i) => ({ name: b.id, dir: "out" as const, x: w, y: y(i) })),
    ];
    const labels = Object.fromEntries([...ins, ...outs].map((b) => [b.id, label(b)]));
    const type = (b: BlockData) => entryOf(catalog, b)?.inputs.IN ?? "REAL";
    const entry = boxEntry(
      f,
      ins.map((b) => ({ name: b.id, type: type(b) })),
      outs.map((b) => ({ name: b.id, type: type(b) })),
      { w, h, ports, labels, collapsed: true, area },
    );
    entry.symbol = frameTitle(f);
    view.stand.set(f.id, { block: { id: f.id, type: entry.type, x: f.x, y: f.y, params: {} }, entry });
    for (const b of ins) {
      view.shown.set(portKey(b.id, "IN", "in"), { id: f.id, port: b.id });
      view.real.set(portKey(f.id, b.id, "in"), { id: b.id, port: "IN" });
    }
    for (const b of outs) {
      view.shown.set(portKey(b.id, "OUT", "out"), { id: f.id, port: b.id });
      view.real.set(portKey(f.id, b.id, "out"), { id: b.id, port: "OUT" });
    }
  }
  return view;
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
        const p = ports(b, entryOf(catalog, b)).find((q) => q.dir === dir);
        return p ? [{ name: b.id, dir, x: dir === "in" ? 0 : size.width, y: p.y - frame.y, type: entryOf(catalog, b)!.inputs.IN }] : [];
      })
      .sort((a, b) => a.y - b.y);
  const ins = side(AREA_IN, "in");
  const outs = side(AREA_OUT, "out");
  const entry = boxEntry(frame, ins, outs, {
    w: size.width,
    h: size.height,
    ports: [...ins, ...outs].map(({ name, dir, x, y }) => ({ name, dir, x, y })),
  });
  return { block: { id: frame.id, type: entry.type, x: frame.x, y: frame.y, params: {} }, entry };
}
