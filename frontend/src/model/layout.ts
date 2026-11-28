/** Automatic arrangement ("Anordnen"): signal-flow layouts (main path straight on top), variants ranked by quality. */

import { t } from "../i18n";
import { blockObstacles, blockSize, GRID, labelBox, NOTE, ports, routeNets, snap, tightCrossings, wireNearBlock, wireOverlaps, type RouteIn } from "./geometry";
import type { Command, PlanModel } from "./plan-model";
import type { BlockData, WireData } from "./types";

export type Positions = Map<string, { x: number; y: number }>;

export interface Variant {
  name: string;
  pos: Positions;
  score: number;
}

interface Options {
  name: string;
  /** Horizontal gap between connected blocks. */
  gap: number;
  /** Vertical gap between lanes. */
  vgap: number;
  /** Skip control inputs (selector, reset, …) when choosing the straight-through input. */
  skipControl: boolean;
  /** Break chains that get too wide: the next group of blocks starts a new row on the left. */
  wrap?: boolean;
}

/** Sheets wider than this get wrapped into rows (``wrap`` variant). */
const WRAP_WIDTH = 1600;

const VARIANTS: Options[] = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: true, wrap: true },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: true },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: true },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: true },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: false },
];

/** Inputs that steer a block rather than carry its main signal. */
const CONTROL = new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]);
const SINK_TYPES = /^(OUT_|REF_OUT_)/;

/**
 * Signal-flow layout like a hand-drawn FBD sheet: the chain into each output runs straight on one lane
 * (main path on top), side logic gets lanes below, sources sit in the left column, outputs on the right.
 */
function layout(blocks: BlockData[], wires: WireData[], m: PlanModel, o: Options): Positions {
  const byId = new Map(blocks.map((b) => [b.id, b] as const));
  const size = (id: string) => {
    const b = byId.get(id)!;
    return blockSize(m.catalog.get(b.type), b.params, b.comment);
  };
  // texts under a block (entity, comment) may be wider than the block: keep them apart too
  const label = new Map(blocks.map((b) => [b.id, labelBox(b, size(b.id).w)] as const));
  const ext = (id: string) => label.get(id)!.ext;
  const inPorts = (id: string) => Object.keys(m.catalog.get(byId.get(id)!.type)?.inputs ?? {});
  const incoming = new Map(blocks.map((b) => [b.id, [] as WireData[]]));
  const outgoing = new Map(blocks.map((b) => [b.id, [] as WireData[]]));
  for (const w of wires) {
    if (w.from[0] === w.to[0]) continue;
    incoming.get(w.to[0])?.push(w);
    outgoing.get(w.from[0])?.push(w);
  }
  for (const [id, list] of incoming) {
    const order = inPorts(id);
    list.sort((a, b) => order.indexOf(a.to[1]) - order.indexOf(b.to[1]));
  }
  const isSource = (id: string) => !incoming.get(id)!.length;

  // DAG without back edges (feedback loops), so x follows the signal direction
  const dag = new Map(blocks.map((b) => [b.id, [] as string[]]));
  const state = new Map<string, number>();
  const visit = (id: string) => {
    state.set(id, 1);
    for (const w of outgoing.get(id)!) {
      const n = w.to[0];
      if (state.get(n) === 1) continue;
      if (!dag.get(id)!.includes(n)) dag.get(id)!.push(n);
      if (!state.has(n)) visit(n);
    }
    state.set(id, 2);
  };
  const byPos = [...blocks].sort((a, b) => a.y - b.y || a.x - b.x);
  byPos.forEach((b) => isSource(b.id) && !state.has(b.id) && visit(b.id));
  byPos.forEach((b) => !state.has(b.id) && visit(b.id));
  const preds = new Map(blocks.map((b) => [b.id, new Set<string>()]));
  for (const [id, ns] of dag) for (const n of ns) preds.get(n)!.add(id);

  // lanes: walk back from each output; the straight-through input continues the lane, other inputs open new lanes
  const lane = new Map<string, number>();
  const primary = new Map<string, WireData>();
  let lanes = 0;
  const assign = (id: string, l: number) => {
    lane.set(id, l);
    const ins = incoming.get(id)!.filter((w) => preds.get(id)!.has(w.from[0]));
    const free = ins.filter((w) => !lane.has(w.from[0]));
    const main = (w: WireData) => !(o.skipControl && CONTROL.has(w.to[1]));
    const pick =
      free.find((w) => main(w) && !isSource(w.from[0])) ?? free.find(main) ?? free.find((w) => !isSource(w.from[0]));
    if (pick) {
      primary.set(id, pick);
      assign(pick.from[0], l);
    }
    for (const w of ins) if (!lane.has(w.from[0])) assign(w.from[0], lanes++);
  };
  const sinks = byPos.filter((b) => SINK_TYPES.test(b.type) || (!outgoing.get(b.id)!.length && !isSource(b.id)));
  for (const s of sinks) if (!lane.has(s.id)) assign(s.id, lanes++);
  for (const b of byPos) if (!lane.has(b.id)) assign(b.id, lanes++);

  // x: longest path in pixels; sources left, explicit outputs right-aligned
  const topo: string[] = [];
  const seen = new Set<string>();
  const post = (id: string) => {
    seen.add(id);
    dag.get(id)!.forEach((n) => !seen.has(n) && post(n));
    topo.push(id);
  };
  byPos.forEach((b) => !seen.has(b.id) && post(b.id));
  topo.reverse();
  const step = (id: string, n: string) => size(id).w + Math.max(o.gap, ext(id) + ext(n) + 30);
  const isOut = (id: string) => SINK_TYPES.test(byId.get(id)!.type) && !isSource(id);
  /** x positions and total width when the links in ``cut`` (``from>to``) do not push right. */
  const columns = (cut: Set<string>) => {
    const x = new Map(blocks.map((b) => [b.id, 0]));
    for (const id of topo)
      for (const n of dag.get(id)!) if (!cut.has(`${id}>${n}`)) x.set(n, Math.max(x.get(n)!, x.get(id)! + step(id, n)));
    const right = Math.max(0, ...blocks.filter((b) => !isOut(b.id)).map((b) => x.get(b.id)! + size(b.id).w + o.gap));
    for (const b of blocks) if (isOut(b.id)) x.set(b.id, Math.max(x.get(b.id)!, right));
    return { x, width: Math.max(0, ...blocks.map((b) => x.get(b.id)! + size(b.id).w)) };
  };
  let cols = columns(new Set());
  if (o.wrap && cols.width > WRAP_WIDTH) {
    // a group = one lane plus the lanes that feed it; cutting the group's links to the rest lets the
    // group start on the left in its own rows (it feeds the rest with backward wires). Greedy: cut the
    // group that narrows the sheet most, while the sheet is too wide.
    const ancestors = (id: string, acc: Set<string>) => {
      for (const p of preds.get(id)!) if (!acc.has(p)) { acc.add(p); ancestors(p, acc); }
      return acc;
    };
    const groups = new Map<string, string[]>();
    for (let l = 0; l < lanes; l++) {
      const anc = new Set<string>();
      for (const b of blocks) if (lane.get(b.id) === l) ancestors(b.id, anc);
      const ls = new Set([l, ...[...anc].filter((a) => !isSource(a)).map((a) => lane.get(a)!)]);
      const links: string[] = [];
      for (const [id, ns] of dag) for (const n of ns) if (ls.has(lane.get(id)!) && !ls.has(lane.get(n)!)) links.push(`${id}>${n}`);
      if (links.length) groups.set([...ls].sort().join(","), links);
    }
    const cut = new Set<string>();
    for (let k = 0; k < 6 && cols.width > WRAP_WIDTH; k++) {
      let best: { links: string[]; c: typeof cols } | null = null;
      for (const links of groups.values()) {
        if (links.every((e) => cut.has(e))) continue;
        const next = new Set([...cut, ...links]);
        // never cut every input of a block: it would lose its place in the flow
        if (blocks.some((b) => preds.get(b.id)!.size && [...preds.get(b.id)!].every((p) => next.has(`${p}>${b.id}`)))) continue;
        const c = columns(next);
        if (!best || c.width < best.c.width) best = { links, c };
      }
      if (!best || best.c.width > cols.width * 0.9) break;
      best.links.forEach((e) => cut.add(e));
      cols = best.c;
    }
  }
  const x = cols.x;

  // y: inside a lane, line up each straight input with its predecessor's output; then drop the lane
  // as high as it fits below the lanes already placed
  const portY = (id: string, dir: "in" | "out", name: string) =>
    ports({ ...byId.get(id)!, x: 0, y: 0 }, m.catalog.get(byId.get(id)!.type)).find((p) => p.dir === dir && p.name === name)?.y ?? 0;
  const pos: Positions = new Map();
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  let minBase = 0;
  for (let l = 0; l < lanes; l++) {
    const ids = topo.filter((id) => lane.get(id) === l);
    if (!ids.length) continue;
    const rel = new Map<string, number>();
    for (const id of ids) {
      const w = primary.get(id);
      rel.set(id, w && rel.has(w.from[0]) ? rel.get(w.from[0])! + portY(w.from[0], "out", w.from[1]) - portY(id, "in", w.to[1]) : 0);
    }
    // an input fed from further back in the same lane must not run behind the blocks in between:
    // drop the block (and the rest of its lane with it) until that input is below them
    for (const id of ids) {
      let drop = 0;
      for (const w of incoming.get(id)!) {
        const src = w.from[0];
        if (w === primary.get(id) || !rel.has(src) || src === id) continue;
        const x1 = x.get(src)! + size(src).w;
        const x2 = x.get(id)!;
        const between = ids.filter((b) => b !== src && b !== id && x.get(b)! < x2 && x.get(b)! + size(b).w > x1);
        if (!between.length) continue;
        const y = rel.get(id)! + portY(id, "in", w.to[1]);
        const tops = between.map((b) => rel.get(b)! - 16);
        const bottoms = between.map((b) => rel.get(b)! + size(b).h + label.get(b)!.h);
        if (y > Math.min(...tops) && y < Math.max(...bottoms)) drop = Math.max(drop, Math.max(...bottoms) + GRID - y);
      }
      if (!drop) continue;
      drop = Math.ceil(drop / GRID) * GRID;
      // the block and everything following it on the lane's straight path
      const moved = new Set([id]);
      for (const other of ids) {
        const p = primary.get(other);
        if (p && moved.has(p.from[0])) moved.add(other);
      }
      for (const b of moved) rel.set(b, rel.get(b)! + drop);
    }
    const top = Math.min(...rel.values());
    const rects = ids.map((id) => {
      const s = size(id);
      return { id, x: x.get(id)! - ext(id), dy: rel.get(id)! - top, w: s.w + 2 * ext(id), h: s.h + label.get(id)!.h };
    });
    const hits = (base: number) =>
      rects.some((r) =>
        placed.some((p) => r.x < p.x + p.w + 30 && p.x < r.x + r.w + 30 && base + r.dy < p.y + p.h && p.y < base + r.dy + r.h),
      );
    let base = minBase;
    while (hits(base)) base += GRID;
    for (const r of rects) {
      pos.set(r.id, { x: r.x + ext(r.id), y: base + r.dy });
      placed.push({ x: r.x, y: base + r.dy - 16, w: r.w, h: r.h + 16 + o.vgap });
    }
    minBase = base;
  }
  return pos;
}

/** Crossings + bends + total wire length (lower is better). */
export function score(blocks: BlockData[], wires: WireData[], m: PlanModel, pos: Positions): number {
  const at = new Map(blocks.map((b) => [b.id, { ...b, ...(pos.get(b.id) ?? {}) }] as const));
  const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let len = 0;
  let bends = 0;
  let back = 0;
  for (const w of wires) {
    const a = at.get(w.from[0]);
    const b = at.get(w.to[0]);
    if (!a || !b) continue;
    const p = ports(a, m.catalog.get(a.type)).find((q) => q.dir === "out" && q.name === w.from[1]);
    const q = ports(b, m.catalog.get(b.type)).find((r) => r.dir === "in" && r.name === w.to[1]);
    if (!p || !q) continue;
    segs.push({ x1: p.x, y1: p.y, x2: q.x, y2: q.y });
    len += Math.abs(q.x - p.x) + Math.abs(q.y - p.y);
    if (Math.abs(q.y - p.y) > 1) bends++;
    if (q.x < p.x) back++;
  }
  let cross = 0;
  for (let i = 0; i < segs.length; i++)
    for (let j = i + 1; j < segs.length; j++) {
      const s = segs[i];
      const t = segs[j];
      const ox = Math.min(s.x2, t.x2) - Math.max(s.x1, t.x1);
      if (ox > 0 && (s.y1 - t.y1) * (s.y2 - t.y2) < 0) cross++;
    }
  return cross * 1000 + back * 500 + bends * 40 + len / 10;
}

/**
 * Distinct variants for the blocks, in a fixed order, anchored at the current top-left. Notes go on
 * top, one below the other in their current order, and the blocks below them.
 */
export function arrangeVariants(blocks: BlockData[], wires: WireData[], m: PlanModel): Variant[] {
  const movable = blocks.filter((b) => b.type !== NOTE);
  if (movable.length < 2) return [];
  const ids = new Set(movable.map((b) => b.id));
  const inner = wires.filter((w) => ids.has(w.from[0]) && ids.has(w.to[0]));
  const x0 = Math.min(...blocks.map((b) => b.x));
  const notes = blocks.filter((b) => b.type === NOTE).sort((a, b) => a.y - b.y || a.x - b.x);
  const notePos: Positions = new Map();
  let y0 = Math.min(...blocks.map((b) => b.y));
  for (const n of notes) {
    notePos.set(n.id, { x: snap(x0, GRID), y: snap(y0, GRID) });
    y0 += blockSize(m.catalog.get(n.type), n.params, n.comment).h + 2 * GRID;
  }
  if (notes.length) y0 += 2 * GRID; // room for the id labels of the top lane
  const seen = new Set<string>();
  const out: Variant[] = [];
  for (const o of VARIANTS) {
    const raw = layout(movable, inner, m, o);
    const pos: Positions = new Map([...raw].map(([id, p]) => [id, { x: snap(p.x + x0, GRID), y: snap(p.y + y0, GRID) }]));
    widenForWires(pos, movable, inner, m);
    for (const [id, p] of notePos) pos.set(id, p);
    const key = [...pos].map(([id, p]) => `${id}:${p.x},${p.y}`).join(";");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: o.name, pos, score: score(movable, inner, m, pos) });
  }
  return out; // fixed order: the signal-flow layout first
}

/** Routes of ``wires`` with blocks at ``pos`` (net = source port). */
function routesAt(pos: Positions, blocks: BlockData[], wires: WireData[], m: PlanModel) {
  const byId = new Map(blocks.map((b) => [b.id, { ...b, ...pos.get(b.id) }] as const));
  const items: RouteIn[] = [];
  const ends: [string, string][] = [];
  for (const w of wires) {
    const sb = byId.get(w.from[0]);
    const db = byId.get(w.to[0]);
    const a = sb && ports(sb, m.catalog.get(sb.type)).find((p) => p.dir === "out" && p.name === w.from[1]);
    const b = db && ports(db, m.catalog.get(db.type)).find((p) => p.dir === "in" && p.name === w.to[1]);
    if (a && b) {
      items.push({ a, b, net: `${w.from[0]}.${w.from[1]}` });
      ends.push([w.from[0], w.to[0]]);
    }
  }
  const obstacles = [...byId.values()].flatMap((b) => blockObstacles(b, m.catalog.get(b.type)));
  const bodies = [...byId.values()].map((b) => ({ id: b.id, r: { x: b.x, y: b.y, ...blockSize(m.catalog.get(b.type), b.params, b.comment) } }));
  return { routes: routeNets(items, undefined, obstacles).routes, nets: items.map((it) => it.net), ends, bodies };
}

/**
 * Wires must never run on top of each other nor closer than one grid step past other blocks: where
 * the router finds no free lane in a gap, shift everything right of (or below) it a little and route again.
 * Crossings right next to a corner get a little room too, when that is all that is left.
 */
function widenForWires(pos: Positions, blocks: BlockData[], wires: WireData[], m: PlanModel): void {
  let tightRounds = 3;
  for (let round = 0; round < 12; round++) {
    const { routes, nets, ends, bodies } = routesAt(pos, blocks, wires, m);
    const hit = wireOverlaps(routes, nets)[0];
    if (hit) {
      const at = hit.dir === "v" ? hit.c : hit.lo; // widen the gap at the first overlap
      for (const p of pos.values()) if (p.x > at) p.x += 2 * GRID;
      continue;
    }
    // keep wires one grid step away from blocks they do not connect: open the gap the wire runs in
    const near = wireNearBlock(routes, nets, ends, bodies);
    if (!near) {
      // last: a crossing right next to a corner gets more room (a few times at most, it is only cosmetic)
      const tc = tightRounds-- > 0 ? tightCrossings(routes, nets)[0] : undefined;
      if (!tc) return;
      const at = Math.min(tc.corner, tc.x) - 0.5;
      for (const p of pos.values()) if (p.x > at) p.x += 2 * GRID;
      continue;
    }
    // the block beyond the wire moves away; a block before it stays and the rest moves on
    const { r, c } = near;
    const from = (near.dir === "v" ? r.x + r.w / 2 > c ? c : r.x + 1 : r.y + r.h / 2 > c ? c : r.y + 1) - 0.5;
    for (const p of pos.values())
      if (near.dir === "v" && p.x > from) p.x += 2 * GRID;
      else if (near.dir === "h" && p.y > from) p.y += 2 * GRID;
  }
}

const WIRE_COORDS = ["x", "y", "xa", "xb"] as const;

/** Set absolute positions and reset manual wire routing between the moved blocks (one undo step). */
export class SetPositions implements Command {
  private prev: Positions = new Map();
  constructor(
    readonly pos: Positions,
    public label = t("Arrange"),
  ) {}
  /** Manual wire routing between the arranged blocks; it no longer fits once they move. */
  private prevWires = new Map<WireData, Pick<WireData, (typeof WIRE_COORDS)[number]>>();
  do(m: PlanModel): void {
    for (const [id, p] of this.pos) {
      const b = m.block(id);
      if (!b) continue;
      this.prev.set(id, { x: b.x, y: b.y });
      b.x = p.x;
      b.y = p.y;
    }
    this.prevWires.clear();
    for (const w of m.plan.wires) {
      if (!this.pos.has(w.from[0]) || !this.pos.has(w.to[0])) continue;
      if (!WIRE_COORDS.some((k) => w[k] !== undefined)) continue;
      this.prevWires.set(w, Object.fromEntries(WIRE_COORDS.map((k) => [k, w[k]])));
      for (const k of WIRE_COORDS) delete w[k];
    }
  }
  undo(m: PlanModel): void {
    for (const [id, p] of this.prev) {
      const b = m.block(id);
      if (b) Object.assign(b, p);
    }
    for (const [w, c] of this.prevWires) for (const k of WIRE_COORDS) if (c[k] !== undefined) w[k] = c[k];
  }
}
