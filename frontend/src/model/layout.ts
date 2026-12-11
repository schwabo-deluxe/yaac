/** Automatic arrangement ("Anordnen"): signal-flow layouts (main path straight on top), variants ranked by quality. */

import { t } from "../i18n";
import {
  blockObstacles,
  blockRect,
  blockSize,
  FRAME_TITLE,
  GRID,
  inputsOf,
  intersects,
  labelBox,
  NOTE,
  offRasterSegments,
  PIN_CLEAR,
  ports,
  RASTER,
  routeNets,
  snap,
  textRects,
  tightCrossings,
  wireOverlaps,
  type WireOverlap,
  wiresNearBlocks,
  wiresThrough,
  type Rect,
  type RouteIn,
  type WireHit,
  type XY,
} from "./geometry";
import type { Command, PlanModel } from "./plan-model";

/** What the layout needs of a model: the catalog (an area stands in as a block with an entry of its own). */
export type Cat = Pick<PlanModel, "catalog">;
import type { BlockData, WireData } from "./types";
import { entryOf } from "./code-block";
import { constantBoxes, constantsExt } from "./params";
import { inputSwaps, swappedWires, wireEnds, type InputSwap } from "./commute";

export type Positions = Map<string, { x: number; y: number }>;

export interface Variant {
  name: string;
  pos: Positions;
  score: number;
  /** Problems left after the clean-up (see ``problems``); 0 = clean. */
  left: number;
  /**
   * Wires that change places on interchangeable inputs (+ × & ≥1 …) so that they do not cross, relative
   * to the wires the variants were made from; the arrangement is made and cleaned up for the wires
   * after these swaps.
   */
  swaps: InputSwap[];
}

/** A variant whose (costly) clean-up runs on first use. */
export interface LazyVariant {
  name: string;
  result(): Variant;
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
  /** Keep the columns of the longest path as they are (no common left edges). */
  ragged?: boolean;
  /** A block fed by many sources moves in among them (wires from above and below). */
  centre?: boolean;
  /**
   * The sources of a fan-in stand in this many staggered columns right in front of the block they feed
   * (in the order of its inputs, column by column in turn), instead of in one tall stack on the left.
   */
  fold?: number;
  /** The columns of a folded stack are filled from the farthest one on (else from the nearest). */
  farFirst?: boolean;
  /** Runs of sources of one size in a folded stack get columns of their own, one run below the other. */
  runs?: boolean;
}

/** Horizontal room between columns and lanes is this much more than the bare shape needs (gaps, bus room, fold gap). */
const H_STRETCH = 1.3;

/** Sheets wider than this get wrapped into rows (``wrap`` variant). */
const WRAP_WIDTH = 1600;

const VARIANTS: Options[] = [
  { name: "Signal flow, rows", gap: 120, vgap: 60, skipControl: true, wrap: true, centre: true },
  { name: "Signal flow", gap: 120, vgap: 60, skipControl: true, centre: true },
  { name: "Signal flow, wide", gap: 200, vgap: 90, skipControl: true, centre: true },
  { name: "Signal flow, compact", gap: 80, vgap: 30, skipControl: true, centre: true },
  { name: "first input straight", gap: 120, vgap: 60, skipControl: false },
];

/**
 * Blocks feeding the inputs above the straight-through one: from this many on, the first input goes
 * straight instead (one such block keeps the chain straight, its single crossing is the lesser evil).
 */
const ABOVE_MAX = 2;
/** Room between sources stacked in one column: below the texts of the upper one, one raster step. */
const SOURCE_GAP = RASTER;
/** Columns at most this far apart start at one left edge. */
const COLUMN_SNAP = 2 * RASTER;
/** Source-fed inputs from which the fed block moves in among its sources (``centre``). */
const FAN_MIN = 4;
/** Room around the buses in front of a fan-in: three steps after the sources, two before the block. */
const BUS_ROOM = 6.5 * RASTER;
/** A sheet more than this many times as high as wide gets its source stacks folded into columns. */
const TALL = 2;
/** The shapes folding aims at, height by width: 1:1, 4:3 and 16:9. */
const SHAPES = [1, 3 / 4, 9 / 16];
/** A sheet this close to one of the shapes (factor) is in shape: the best of those layouts wins. */
const SHAPE_TOL = 1.25;
/** Sources of one size in a row from which they form a run with columns of their own (``runs``). */
const RUN_MIN = 3;
/** Most columns a stack of sources is folded into. */
const FOLD_MAX = 6;
/** Room between the columns of a folded stack (blocks closer than 30 count as one column). */
const FOLD_GAP = 3 * RASTER;
/** Room between the sources in one column of a folded stack: the id of the lower one clears the texts of the upper one. */
const FOLD_VGAP = 26;

/** Room a lone block keeps to the texts of its neighbours when it moves onto the row of its wire. */
const JOG_GAP = 4;
/** Farthest a lone block moves onto the row of its wire. */
const JOG_MAX = 4 * RASTER;

/** Inputs that steer a block rather than carry its main signal. */
const CONTROL = new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]);
const SINK_TYPES = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;

/**
 * ``ids`` with the ones hanging on one block (``feeder``) in a row, in the order of that block's outputs
 * (``index``), where the first of them stood: their wires fan out without crossing.
 */
function fanOut(ids: string[], feeder: (id: string) => string | undefined, index: (id: string) => number): string[] {
  const groups = new Map<string, string[]>();
  for (const id of ids) {
    const f = feeder(id);
    if (f !== undefined) groups.set(f, [...(groups.get(f) ?? []), id]);
  }
  const out: string[] = [];
  const done = new Set<string>();
  for (const id of ids) {
    if (done.has(id)) continue;
    const f = feeder(id);
    const group = f === undefined ? [id] : groups.get(f)!.map((g, i) => ({ g, i, k: index(g) })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.g);
    for (const g of group) done.add(g) && out.push(g);
  }
  return out;
}

/**
 * Signal-flow layout like a hand-drawn FBD sheet: the chain into each output runs straight on one lane
 * (main path on top), side logic gets lanes below, sources sit in the left column, outputs on the right.
 */
function layout(blocks: BlockData[], wires: WireData[], m: Cat, o: Options, wired: ReadonlySet<string> = new Set(), sourceGap = SOURCE_GAP): Positions {
  const byId = new Map(blocks.map((b) => [b.id, b] as const));
  const size = (id: string) => {
    const b = byId.get(id)!;
    return blockSize(entryOf(m.catalog, b), b.params, b.comment);
  };
  // texts under a block (entity, comment) may be wider than the block: keep them apart too
  const label = new Map(blocks.map((b) => [b.id, labelBox(b, size(b.id).w)] as const));
  const ext = (id: string) => label.get(id)!.ext;
  const inPorts = (id: string) => Object.keys(inputsOf(entryOf(m.catalog, byId.get(id)!), byId.get(id)!.params));
  // the constant fields left of the unwired inputs belong to the block too
  const consts = new Map(
    blocks.map((b) => {
      const open = new Set(inPorts(b.id).filter((p) => !wired.has(`${b.id}.${p}`)));
      return [b.id, constantsExt(b, entryOf(m.catalog, b), open)] as const;
    }),
  );
  /** Room a block takes left of its body: its texts or its constant fields, whatever reaches further. */
  const extL = (id: string) => Math.max(ext(id), consts.get(id)!);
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
  /** The sources feeding ``id``. */
  const sourcesOf = (id: string) => new Set(incoming.get(id)!.filter((w) => isSource(w.from[0])).map((w) => w.from[0]));
  /** The blocks ``src`` feeds. */
  const targets = (src: string) => new Set(outgoing.get(src)!.map((w) => w.to[0]));
  /** Whether ``to`` is downstream of ``from``. */
  const reaches = (from: string, to: string) => {
    const seen = new Set([from]);
    const todo = [from];
    while (todo.length)
      for (const n of targets(todo.pop()!)) {
        if (n === to) return true;
        if (!seen.has(n)) seen.add(n) && todo.push(n);
      }
    return false;
  };
  // siblings: blocks side by side (neither feeds the other) fed by many sources, some of which they
  // share (two blinds with the same sun, weather and presence): they stack tightly on the right, their
  // sources in one column on the left, each source on a lane of its own
  const many = new Set(blocks.filter((b) => sourcesOf(b.id).size >= FAN_MIN).map((b) => b.id));
  const apart = (a: string, b: string) => a !== b && many.has(b) && !reaches(a, b) && !reaches(b, a);
  const sibling = new Set([...many].filter((id) => [...sourcesOf(id)].some((s) => [...targets(s)].some((n) => apart(id, n)))));

  /** The one block feeding ``id`` (none when several do). */
  const feederOf = (id: string) => {
    const from = new Set(incoming.get(id)!.map((w) => w.from[0]));
    return from.size === 1 ? [...from][0] : undefined;
  };
  /** The topmost output of its feeder that ``id`` hangs on. */
  const outIndex = (id: string) => {
    const f = byId.get(feederOf(id)!)!;
    const order = Object.keys(entryOf(m.catalog, f)?.outputs ?? {});
    const at = ports({ ...f, x: 0, y: 0 }, entryOf(m.catalog, f)).filter((p) => p.dir === "out");
    const row = (name: string) => at.find((p) => p.name === name)?.y ?? order.indexOf(name);
    return Math.min(...incoming.get(id)!.map((w) => row(w.from[1])));
  };
  const explicitOut = (id: string) => SINK_TYPES.test(byId.get(id)!.type) && !isSource(id);
  // outputs: the explicit ones, and the device blocks at the end of the flow (a cover, a light: nothing
  // hangs on their outputs): they stand in the output column
  const isOut = (id: string) =>
    explicitOut(id) ||
    (!isSource(id) && !outgoing.get(id)!.length && entryOf(m.catalog, byId.get(id)!)?.category === "io" && !many.has(id));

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
  /** The block a lane was opened for (source -> the block it feeds). */
  const owner = new Map<string, string>();
  let lanes = 0;
  const assign = (id: string, l: number) => {
    lane.set(id, l);
    let ins = incoming.get(id)!.filter((w) => preds.get(id)!.has(w.from[0]));
    // (a sibling's sources stand in one column: none of them on its lane)
    const free = ins.filter((w) => !lane.has(w.from[0]) && !(sibling.has(id) && isSource(w.from[0])));
    const main = (w: WireData) => !(o.skipControl && CONTROL.has(w.to[1]));
    let pick =
      free.find((w) => main(w) && !isSource(w.from[0])) ?? free.find(main) ?? free.find((w) => !isSource(w.from[0]));
    // the blocks feeding the inputs above the straight one get lanes below it, so each of their wires
    // crosses the straight one: with several of them the first input goes straight instead, and the
    // feeding blocks follow below in the order of the inputs
    if (pick && new Set(free.slice(0, free.indexOf(pick)).map((w) => w.from[0])).size >= ABOVE_MAX) pick = free.find(main) ?? pick;
    if (pick) {
      primary.set(id, pick);
      assign(pick.from[0], l);
    }
    // a sibling's own sources first, the ones it shares after them (towards the next sibling)
    if (sibling.has(id)) ins = [...ins.filter((w) => targets(w.from[0]).size < 2), ...ins.filter((w) => targets(w.from[0]).size >= 2)];
    for (const w of ins)
      if (!lane.has(w.from[0])) {
        owner.set(w.from[0], id);
        assign(w.from[0], lanes++);
      }
  };
  const sinks = fanOut(
    byPos.filter((b) => SINK_TYPES.test(b.type) || (!outgoing.get(b.id)!.length && !isSource(b.id))).map((b) => b.id),
    (id) => (outgoing.get(id)!.length ? undefined : feederOf(id)),
    outIndex,
  ).map((id) => byId.get(id)!);
  for (const s of sinks) if (!lane.has(s.id)) assign(s.id, lanes++);
  for (const b of byPos) if (!lane.has(b.id)) assign(b.id, lanes++);
  /** Output ports downstream of ``id`` that feed it (feedback: their wires come back from the right). */
  const backInto = (id: string) => new Set(incoming.get(id)!.filter((w) => w.from[0] !== id && !preds.get(id)!.has(w.from[0])).map((w) => w.from.join("."))).size;
  /** Distinct source ports feeding ``id``. */
  const fanIn = (id: string) => new Set(incoming.get(id)!.filter((w) => isSource(w.from[0])).map((w) => w.from.join("."))).size;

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
  /** The stacks that get folded (``fold``): block -> the sources with a lane of their own that feed it, in the order of its inputs. */
  const stacks = new Map<string, string[]>();
  if ((o.fold ?? 1) > 1) {
    for (const id of [...owner.keys()].filter(isSource).sort((a, b) => lane.get(a)! - lane.get(b)!)) {
      const to = owner.get(id)!;
      stacks.set(to, [...(stacks.get(to) ?? []), id]);
    }
    // (not the sources of siblings: the column of the siblings is as high as theirs)
    for (const [to, ids] of stacks) if (ids.length < FAN_MIN || sibling.has(to)) stacks.delete(to);
  }
  // the first block of a lane fed by many sources moves in among them, so their wires come from above
  // and below in two staircases that share the bus columns (lane -> that block); with a folded stack
  // it stays on top, right of its sources
  const heads = new Map<number, string>();
  if (o.centre)
    for (let l = 0; l < lanes; l++) {
      const head = topo.find((id) => lane.get(id) === l && !isSource(id));
      if (head && fanIn(head) >= FAN_MIN && !stacks.has(head) && !sibling.has(head)) heads.set(l, head);
    }
  const isHead = new Set(heads.values());
  /** Room for the buses in front of a block fed by many sources, so they do not hug the blocks. */
  const busGap = (n: string) => {
    const k = fanIn(n);
    const cols = isHead.has(n) ? Math.ceil((k - 1) / 2) : k - 1;
    // (a wire coming back from further right lands in a column of its own in front of the block)
    return cols >= 3 ? (cols - 1 + backInto(n)) * RASTER + BUS_ROOM : 0;
  };
  // whole raster steps, so the arranged blocks need no rounding
  // (the buses of a folded stack start right of the texts of its nearest column)
  const step = (id: string, n: string) =>
    Math.ceil((size(id).w + Math.max(o.gap, ext(id) + extL(n) + 30, busGap(n) + (stacks.has(n) ? ext(id) : 0))) / RASTER) * RASTER;
  // folded stacks: the sources with a lane of their own feeding one block, in the order of its inputs,
  // go to the columns in turn (column 0 is the one next to the block), each with its outputs a bit
  // lower than the one before: the wires of the far columns run between the blocks of the near ones
  // and the buses keep their order (one staircase without crossings)
  // (``runs``: the sources of one size in a row are a run with columns of their own, fitted to their
  // size; the buses of the runs before it turn up before its rows, so it stands that much closer to the block)
  interface Run {
    /** Step from column to column. */
    cs: number;
    /** From the left edge of the nearest column to the block the stack feeds. */
    back: number;
    /** Right edge of the nearest column (texts included). */
    right: number;
  }
  interface Fold {
    to: string;
    col: Map<string, number>;
    run: Map<string, Run>;
    /** Right edge of the stack (texts included). */
    right: number;
  }
  const folds: Fold[] = [];
  const foldOf = new Map<string, Fold>();
  /** How far a source of a folded stack stands left of the block it feeds. */
  const back = (id: string) => {
    const f = foldOf.get(id)!;
    return f.run.get(id)!.back + f.col.get(id)! * f.run.get(id)!.cs;
  };
  /** Room a folded stack takes left of the block it feeds: that block stands this far right of the blocks before it, so the stack fits below them. */
  const reach = new Map<string, number>();
  for (const [to, ids] of stacks) {
    // the source on the lane of the block itself (its straight input) ends the first row
    const first = primary.get(to)?.from[0];
    const lead = first !== undefined && isSource(first) && lane.get(first) === lane.get(to) ? [first] : [];
    const all = [...lead, ...ids];
    // runs: where the size of the sources changes; short ones join the run before them (the first one the next)
    const parts: string[][] = [];
    const kind = (id: string) => `${size(id).w}x${size(id).h}`;
    for (const id of o.runs ? all : [])
      if (parts.length && kind(parts[parts.length - 1][0]) === kind(id)) parts[parts.length - 1].push(id);
      else parts.push([id]);
    for (let i = 0; i < parts.length && parts.length > 1; )
      if (parts[i].length >= RUN_MIN) i++;
      else if (i) parts.splice(i - 1, 2, [...parts[i - 1], ...parts[i]]);
      else parts.splice(0, 2, [...parts[0], ...parts[1]]);
    if (!parts.length) parts.push(all);
    const f: Fold = { to, col: new Map(), run: new Map(), right: 0 };
    folds.push(f);
    let before = 0;
    for (const part of parts) {
      const cols = Math.min(o.fold!, Math.max(parts.length > 1 ? Math.min(2, part.length) : 1, Math.floor(part.length / 2)));
      // (the columns start at one left edge each: room for the widest texts and constant fields left of it)
      const wide = Math.max(...part.map(extL)) + Math.max(...part.map((id) => size(id).w + ext(id)));
      // the buses of the sources before this run are out of its way
      const room = (id: string) => Math.max(o.gap, ext(id) + extL(to) + 30, Math.max(BUS_ROOM, busGap(to) - before * RASTER) + ext(id));
      const run: Run = { cs: Math.ceil((wide + FOLD_GAP) / RASTER) * RASTER, back: Math.ceil(Math.max(...part.map((id) => size(id).w + room(id))) / RASTER) * RASTER, right: 0 };
      const mine = part.filter((id) => !lead.includes(id));
      for (const id of part) {
        const i = mine.indexOf(id);
        f.col.set(id, i < 0 ? 0 : o.farFirst ? cols - 1 - (i % cols) : (i + part.length - mine.length) % cols);
        f.run.set(id, run);
        foldOf.set(id, f);
      }
      before += part.length;
    }
    reach.set(to, Math.ceil(Math.max(...all.map((id) => back(id) + extL(id))) / RASTER) * RASTER);
  }
  /** Step from ``id`` to ``n`` (the sources of a folded stack: to their place in its columns). */
  const dist = (id: string, n: string) => (foldOf.get(id)?.to === n ? back(id) : step(id, n));
  /** x positions and total width when the links in ``cut`` (``from>to``) do not push right. */
  const columns = (cut: Set<string>) => {
    // a folded stack needs its columns left of the block it feeds
    const x = new Map(blocks.map((b) => [b.id, 0]));
    for (const f of folds) {
      const far = Math.max(...[...f.col.keys()].map(back));
      for (const id of f.col.keys()) x.set(id, far - back(id));
    }
    const push = () => {
      for (const id of topo)
        for (const n of dag.get(id)!)
          if (!cut.has(`${id}>${n}`)) x.set(n, Math.max(x.get(n)!, x.get(id)! + Math.max(dist(id, n), isSource(id) ? 0 : (reach.get(n) ?? 0))));
    };
    push();
    // blocks a little apart start at one left edge (the rightmost of them), so blocks under each
    // other line up on the left and wider ones stand out to the right
    for (let k = 0; !o.ragged && k < 8; k++) {
      const xs = [...new Set(x.values())].sort((p, q) => p - q);
      const to = new Map<number, number>();
      for (let i = xs.length - 1; i >= 0; i--) to.set(xs[i], i + 1 < xs.length && xs[i + 1] - xs[i] <= COLUMN_SNAP ? to.get(xs[i + 1])! : xs[i]);
      if (xs.every((v) => to.get(v) === v)) break;
      for (const [id, v] of x) x.set(id, to.get(v)!);
      push();
    }
    const right = Math.ceil(Math.max(0, ...blocks.filter((b) => !isOut(b.id)).map((b) => x.get(b.id)! + size(b.id).w + o.gap)) / RASTER) * RASTER;
    for (const b of blocks) if (isOut(b.id)) x.set(b.id, Math.max(x.get(b.id)!, right));
    return { x, width: Math.max(0, ...blocks.map((b) => x.get(b.id)! + size(b.id).w)) };
  };
  let cols = columns(new Set());
  // (not with folded stacks: that sheet is too high, not too wide)
  if (o.wrap && !stacks.size && cols.width > WRAP_WIDTH) {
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
  // a folded stack stands right in front of the block it feeds (below what comes before that block),
  // unless one of its sources feeds a block further left as well
  for (const f of folds) {
    const ids = [...f.col.keys()];
    const at = (id: string) => x.get(f.to)! - back(id);
    if (ids.every((id) => at(id) >= x.get(id)! && dag.get(id)!.every((n) => at(id) + dist(id, n) <= x.get(n)!))) for (const id of ids) x.set(id, at(id));
    for (const id of ids) {
      const run = f.run.get(id)!;
      run.right = Math.max(run.right, x.get(id)! + size(id).w + ext(id));
    }
    f.right = Math.max(...ids.map((id) => f.run.get(id)!.right));
  }

  // y: inside a lane, line up each straight input with its predecessor's output; then drop the lane
  // as high as it fits below the lanes already placed
  const portY = (id: string, dir: "in" | "out", name: string) =>
    ports({ ...byId.get(id)!, x: 0, y: 0 }, entryOf(m.catalog, byId.get(id)!)).find((p) => p.dir === dir && p.name === name)?.y ?? 0;
  /** Rows of the wired outputs of ``id`` below its top, top-down. */
  const outRows = (id: string) => {
    const used = new Set(outgoing.get(id)!.map((w) => w.from[1]));
    return ports({ ...byId.get(id)!, x: 0, y: 0 }, entryOf(m.catalog, byId.get(id)!))
      .filter((p) => p.dir === "out" && used.has(p.name))
      .map((p) => p.y)
      .sort((a, b) => a - b);
  };
  /** A block with its texts (or the rows a source's wires run on, ``wire``) that is placed already. */
  interface Placed {
    x: number;
    y: number;
    w: number;
    h: number;
    src: boolean;
    wire?: boolean;
    /** An output block (outputs stack as closely as sources). */
    out?: boolean;
    /** Texts under the block take more than one line. */
    lines?: boolean;
  }
  /** Row of the first port of ``id`` below its top (none: its top). */
  const firstRow = (id: string) => ports({ ...byId.get(id)!, x: 0, y: 0 }, entryOf(m.catalog, byId.get(id)!))[0]?.y ?? 0;
  /** Place the lanes top-down; ``lower`` moves the blocks of a lane (not its sources) further down. */
  const placeLanes = (lower: ReadonlyMap<number, number>): Positions => {
    const pos: Positions = new Map();
    const placed: Placed[] = [];
    /** Where each lane starts, and the lowest output row of a folded stack so far. */
    const laneBase = new Map<number, number>();
    const foldRow = new Map<Fold, number>();
    /** Row of the straight input of ``to`` when ``src`` feeds an input below it (else none). */
    const straightRow = (to: string, src: string) => {
      const w = primary.get(to);
      const order = inPorts(to);
      const mine = Math.min(...incoming.get(to)!.filter((v) => v.from[0] === src).map((v) => order.indexOf(v.to[1])));
      return w && pos.has(to) && mine > order.indexOf(w.to[1]) ? pos.get(to)!.y + portY(to, "in", w.to[1]) : -Infinity;
    };
    let minBase = 0;
    /** Where the last lane with a sibling started. */
    let sibBase = -Infinity;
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
        drop = Math.ceil(drop / RASTER) * RASTER;
        // the block and everything following it on the lane's straight path
        const moved = new Set([id]);
        for (const other of ids) {
          const p = primary.get(other);
          if (p && moved.has(p.from[0])) moved.add(other);
        }
        for (const b of moved) rel.set(b, rel.get(b)! + drop);
      }
      const down = lower.get(l) ?? 0;
      if (down) for (const id of ids) if (!isSource(id)) rel.set(id, rel.get(id)! + down);
      // the ports on raster lines (the sheet starts half a step above one): blocks whose ports sit
      // half a step off (references, jumps) stand that much lower, and keep their room all the same
      const high = Math.min(...rel.values());
      const top = high - mod(GRID - (rel.get(ids[0])! - high + firstRow(ids[0])), RASTER);
      const rects: { id: string; x: number; dy: number; w: number; h: number; row?: boolean }[] = ids.map((id) => {
        const s = size(id);
        return { id, x: x.get(id)! - extL(id), dy: rel.get(id)! - top, w: s.w + extL(id) + ext(id), h: s.h + label.get(id)!.h };
      });
      // the straight wires of the lane: nothing placed already stands on their rows
      for (const id of ids) {
        const w = primary.get(id);
        if (!w || !rel.has(w.from[0])) continue;
        const from = x.get(w.from[0])! + size(w.from[0]).w;
        if (x.get(id)! > from) rects.push({ id: "", x: from, dy: rel.get(id)! - top + portY(id, "in", w.to[1]), w: x.get(id)! - from, h: 0, row: true });
      }
      // a source below another source needs no lane for wires in between: both feed to the right
      const lone = ids.length === 1 && isSource(ids[0]) ? ids : [];
      // a source in a far column of a folded stack: its wires pass the columns in front of it, so the
      // rows of its outputs stay free there (a rect without id)
      const fold = lone.length ? foldOf.get(ids[0]) : undefined;
      const outs = fold ? outRows(ids[0]) : [];
      if (fold && outs.length) {
        const from = x.get(ids[0])! + size(ids[0]).w;
        // (and the nearest columns of the runs after it, which stand further right)
        const right = fold.right;
        if (right > from) rects.push({ id: "", x: from, dy: rects[0].dy + outs[0], w: right - from, h: outs[outs.length - 1] - outs[0] });
      }
      // likewise the wires of other blocks into a block with a folded stack, from left of that stack
      if (!fold)
        for (const id of ids)
          for (const w of outgoing.get(id)!) {
            const f = folds.find((g) => g.to === w.to[0]);
            const from = x.get(id)! + size(id).w;
            if (f && lane.get(f.to) !== l && f.right > from) rects.push({ id: "", x: from, dy: rel.get(id)! - top + portY(id, "out", w.from[1]), w: f.right - from, h: 0 });
          }
      // (texts of several lines set the blocks apart already: half a step below them will do)
      // (the source a chain starts with stacks like a lone one: both feed to the right)
      const gap = (p: Placed, r: { id: string }) => ((p.src && (lone.length || (r.id && isSource(r.id)))) || (p.out && (feeder || (r.id && isOut(r.id)))) ? Math.min(p.lines && sourceGap === SOURCE_GAP ? GRID : sourceGap, o.vgap) : o.vgap);
      /** ``r`` at ``y`` too close to ``p``: blocks keep their gap, a wire row one raster step to blocks and rows, half a step to texts. */
      const clash = (r: { id: string; h: number; row?: boolean }, y: number, p: Placed) => {
        // (a straight wire of the lane: a raster step off the bodies, clear of the texts)
        if (r.row) return p.wire ? y > p.y - RASTER && y < p.y + p.h + RASTER : y > p.y - GRID && y < p.y + p.h + GRID + 2;
        if (!r.id && p.wire) return y < p.y + p.h + RASTER && p.y < y + r.h + RASTER;
        if (!r.id) return y < p.y + p.h + gap(p, r) && p.y - GRID < y + r.h;
        if (p.wire) return y - 16 - GRID < p.y + p.h && p.y < y + r.h + RASTER;
        return y < p.y + p.h + Math.max(gap(p, r), fold && p.src ? FOLD_VGAP : 0) && p.y < y + r.h;
      };
      const hits = (base: number) => rects.some((r) => placed.some((p) => r.x < p.x + p.w + 30 && p.x < r.x + r.w + 30 && clash(r, base + r.dy, p)));
      // the sources of a folded stack start level with the block they feed; each one's outputs below
      // those of the one before, so the buses keep the order of the inputs
      // (and below the row of the block's straight input when they feed the inputs after it)
      const above = fold ? Math.max(foldRow.get(fold) ?? -Infinity, straightRow(fold.to, ids[0])) : 0;
      const floor = fold && Math.max(laneBase.get(lane.get(fold.to)!) ?? 0, outs.length ? Math.ceil((above + RASTER - outs[0] - rects[0].dy) / RASTER) * RASTER : 0);
      // a lone source feeding a block placed already (e.g. its second source): level with that input if it fits,
      // a sibling stacks right below the one before it (not below all the sources of that one), an
      // output fed by a block placed already starts level with that block
      const feeder = ids.length === 1 && isOut(ids[0]) ? incoming.get(ids[0])![0] : undefined;
      const start = ids.some((id) => sibling.has(id))
        ? Math.min(minBase, Math.max(0, sibBase))
        : feeder && pos.has(feeder.from[0])
          ? Math.min(minBase, pos.get(feeder.from[0])!.y)
          : minBase;
      // (and not above the outputs of that block placed before it: they stack in the order of its outputs)
      const before = feeder ? [...targets(feeder.from[0])].filter((n) => n !== ids[0] && pos.has(n) && isOut(n)).map((n) => pos.get(n)!.y) : [];
      let base = floor ?? Math.floor(Math.max(start, ...before) / RASTER) * RASTER;
      // only next to it: a long wire could run on another one
      const near = (id: string, to: string) => pos.get(to)!.x - (x.get(id)! + size(id).w) <= step(id, to);
      // (not into a block among its sources: the stack would tear apart)
      // (not the sources of siblings: they stand in one closed column)
      const feed = (fold || lone.some((id) => [...targets(id)].some((n) => sibling.has(n))) ? [] : lone).flatMap((id) => outgoing.get(id)!.filter((w) => pos.has(w.to[0]) && !isHead.has(w.to[0]) && near(id, w.to[0])).map((w) => ({ id, w })))[0];
      const level = feed
        ? pos.get(feed.w.to[0])!.y + portY(feed.w.to[0], "in", feed.w.to[1]) - portY(feed.id, "out", feed.w.from[1]) - (rel.get(feed.id)! - top)
        : // (an output: level with the output feeding it)
          feeder && pos.has(feeder.from[0]) && pos.get(feeder.from[0])!.y + portY(feeder.from[0], "out", feeder.from[1]) - portY(ids[0], "in", feeder.to[1]) - rects[0].dy;
      if (level !== undefined && level !== false && level >= base && !hits(level)) base = level;
      else while (hits(base)) base += RASTER;
      for (const r of rects) {
        if (!r.id) {
          if (!r.row) placed.push({ x: r.x, y: base + r.dy, w: r.w, h: r.h, src: true, wire: true });
          continue;
        }
        pos.set(r.id, { x: r.x + extL(r.id), y: base + r.dy });
        placed.push({ x: r.x, y: base + r.dy - 16, w: r.w, h: r.h + 16, src: isSource(r.id), out: isOut(r.id), lines: label.get(r.id)!.h > 8 + 13 });
        const f = foldOf.get(r.id);
        const rows = f ? outRows(r.id) : [];
        if (f && rows.length) foldRow.set(f, Math.max(foldRow.get(f) ?? -Infinity, base + r.dy + rows[rows.length - 1]));
        // the straight wire into a block with a folded stack: the stack stands below the block before
        // it (not beside it, where that wire runs and the buses of the stack turn in)
        const w = stacks.has(r.id) ? primary.get(r.id) : undefined;
        if (w && rel.has(w.from[0])) {
          const src = w.from[0];
          const from = x.get(src)! + size(src).w;
          const row = base + r.dy + portY(r.id, "in", w.to[1]);
          const bottom = base + rel.get(src)! - top + size(src).h + label.get(src)!.h;
          placed.push({ x: from, y: row, w: x.get(r.id)! - from, h: Math.max(0, bottom - row), src: true, wire: true });
        }
      }
      laneBase.set(l, base);
      if (ids.some((id) => sibling.has(id))) sibBase = base;
      minBase = Math.max(minBase, base);
    }
    return pos;
  };
  let pos = placeLanes(new Map());
  // a block among its sources: level with the median of the outputs feeding it (one of them straight)
  const lower = new Map<number, number>();
  for (const [l, head] of heads) {
    const at = pos.get(head)!;
    const ds = incoming
      .get(head)!
      .filter((w) => isSource(w.from[0]) && pos.has(w.from[0]))
      .map((w) => pos.get(w.from[0])!.y + portY(w.from[0], "out", w.from[1]) - at.y - portY(head, "in", w.to[1]))
      .sort((a, b) => a - b);
    const d = Math.round(ds[ds.length >> 1] / RASTER) * RASTER;
    if (d >= RASTER) lower.set(l, d);
  }
  if (lower.size) pos = placeLanes(lower);
  return pos;
}

/** Width and height of the blocks at ``pos`` (bodies and texts). */
export function extent(pos: Positions, blocks: BlockData[], m: Cat): { w: number; h: number } {
  const rects = blocks.flatMap((b) => {
    const p = pos.get(b.id);
    if (!p) return [];
    const at = { ...b, ...p };
    const e = entryOf(m.catalog, b);
    return [blockRect(at, e), ...textRects(at, e)].filter((r): r is Rect => !!r);
  });
  if (!rects.length) return { w: 0, h: 0 };
  return {
    w: Math.max(...rects.map((r) => r.x + r.w)) - Math.min(...rects.map((r) => r.x)),
    h: Math.max(...rects.map((r) => r.y + r.h)) - Math.min(...rects.map((r) => r.y)),
  };
}

/**
 * The layout for ``o``, kept in shape: a sheet that comes out more than twice as high as wide (stacks
 * of sources make it grow downwards only) gets its stacks folded into columns. Of the layouts close
 * to 1:1, 4:3 or 16:9 the best one wins (little area, few crossings and bends, short wires, close
 * to its shape), or else the one closest to one of the shapes.
 */
function shaped(blocks: BlockData[], wires: WireData[], m: Cat, o: Options, wired: ReadonlySet<string>, sourceGap?: number): Positions {
  const tall = (p: Positions) => {
    const { w, h } = extent(p, blocks, m);
    return h / Math.max(w / H_STRETCH, 1);
  };
  /** How far (factor) a sheet is from the nearest of the shapes. */
  const off = (r: number) => Math.min(...SHAPES.map((s) => Math.max(r / s, s / r)));
  const plain = layout(blocks, wires, m, o, wired, sourceGap);
  if (tall(plain) <= TALL) return plain;
  const cost = (p: Positions) => {
    const { w, h } = extent(p, blocks, m);
    return (score(blocks, wires, m, p) + (w * h) / 1000) * (1 + (off(h / Math.max(w / H_STRETCH, 1)) - 1) / 4);
  };
  let best = { pos: plain, off: off(tall(plain)), cost: Infinity };
  const seen = new Set<string>();
  for (let fold = 2; fold <= FOLD_MAX; fold++)
    for (const runs of [true, false])
      // both ways to fill the columns: which one packs closer depends on where the outputs sit on the sources
      for (const farFirst of [false, true]) {
        const pos = layout(blocks, wires, m, { ...o, fold, farFirst, runs }, wired, sourceGap);
        const key = posKey(pos);
        if (seen.has(key)) continue;
        seen.add(key);
        const c = { pos, off: Math.max(off(tall(pos)), SHAPE_TOL), cost: cost(pos) };
        if (c.off < best.off - 1e-6 || (c.off < best.off + 1e-6 && c.cost < best.cost)) best = c;
      }
  return best.pos;
}

/** Corners of a route (points on a straight line do not count). */
const corners = (pts: XY[]) => pts.slice(1, -1).filter((c, i) => (pts[i].x === c.x) !== (c.x === pts[i + 2].x)).length;

/**
 * A wire that does not run straight into the lone block at its end (a source or an output with no
 * other wire): that block moves onto the row the wire runs on (its longest stretch), a few raster steps
 * at most, when it has the room there, the wire gets fewer corners and the others stay as clean. So a
 * wire that misses its row by a step, or comes along below a block in its way, ends without a jog.
 * Returns the problems left (``weight``).
 */
function straighten(pos: Positions, blocks: BlockData[], wires: WireData[], m: Cat, left: number): number {
  const byId = new Map(blocks.map((b) => [b.id, b] as const));
  const count = new Map<string, number>();
  for (const w of wires) for (const id of new Set([w.from[0], w.to[0]])) count.set(id, (count.get(id) ?? 0) + 1);
  const rects = (id: string, grow: number) => {
    const b = { ...byId.get(id)!, ...pos.get(id)! };
    const e = entryOf(m.catalog, b);
    return [blockRect(b, e), ...textRects(b, e)].filter((r): r is Rect => !!r).map((r) => ({ x: r.x - grow, y: r.y - grow, w: r.w + 2 * grow, h: r.h + 2 * grow }));
  };
  let now = routesAt(pos, blocks, wires, m);
  for (let i = 0; i < now.routes.length; i++) {
    const pts = now.routes[i];
    const n = corners(pts);
    if (!n) continue;
    // the longest level stretch of the wire
    let run = { y: pts[0].y, len: -1 };
    for (let k = 1; k < pts.length; k++) if (pts[k].y === pts[k - 1].y && Math.abs(pts[k].x - pts[k - 1].x) > run.len) run = { y: pts[k].y, len: Math.abs(pts[k].x - pts[k - 1].x) };
    const [from, to] = now.ends[i];
    // (the source first: an output keeps its place among the outputs)
    for (const [end, d] of [[from, run.y - pts[0].y], [to, run.y - pts[pts.length - 1].y]] as const) {
      if (count.get(end) !== 1 || !d || Math.abs(d) > JOG_MAX) continue;
      const p = pos.get(end)!;
      p.y += d;
      const mine = rects(end, JOG_GAP);
      const free = !blocks.some((o) => o.id !== end && rects(o.id, 0).some((r) => mine.some((q) => intersects(q, r))));
      const next = free ? routesAt(pos, blocks, wires, m) : undefined;
      // (the routes keep their order: one per wire)
      const l = next && corners(next.routes[i]) < n ? weight(problems(pos, blocks, wires, m)) : Infinity;
      if (l <= left) {
        left = l;
        now = next!;
        break;
      }
      p.y -= d;
    }
  }
  return left;
}

/** Crossings + bends + total wire length (lower is better). */
export function score(blocks: BlockData[], wires: WireData[], m: Cat, pos: Positions): number {
  const at = new Map(blocks.map((b) => [b.id, { ...b, ...(pos.get(b.id) ?? {}) }] as const));
  const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let len = 0;
  let bends = 0;
  let back = 0;
  for (const w of wires) {
    const a = at.get(w.from[0]);
    const b = at.get(w.to[0]);
    if (!a || !b) continue;
    const p = ports(a, entryOf(m.catalog, a)).find((q) => q.dir === "out" && q.name === w.from[1]);
    const q = ports(b, entryOf(m.catalog, b)).find((r) => r.dir === "in" && r.name === w.to[1]);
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

/** Room between notes stacked one below the other. */
const NOTE_GAP = 2 * GRID;
/** Places tried for the notes (the best ones first) before they go to the top left. */
const NOTE_TRIES = 6;

/**
 * Put ``notes`` (one below the other, in their order) above the column of the main consumer they
 * describe: the block fed by the most inputs (of equals the leftmost, then the topmost), left-aligned
 * with it, or further left so they stay within the right edge of the sheet; above and clear of
 * everything under them (blocks, texts, constant fields, wires), so lower down where that column starts
 * lower. Of those places the one with the smallest sheet wins (of equals the one nearest the consumer);
 * the top left is the fallback (no consumer, or the wires get worse with the notes there). The sheet
 * then moves down until the notes start at the top of ``anchor``.
 * Sets the places in ``pos``; returns the problems left (``weight``).
 */
function placeNotes(pos: Positions, notes: BlockData[], blocks: BlockData[], wires: WireData[], m: Cat, wired: ReadonlySet<string>, anchor: XY, left: number): number {
  const sizes = notes.map((n) => blockSize(entryOf(m.catalog, n), n.params, n.comment));
  const nw = Math.max(...sizes.map((s) => s.w));
  const nh = sizes.reduce((a, s) => a + s.h, 0) + (notes.length - 1) * NOTE_GAP;
  // what the sheet holds, with the room the notes keep from it: bodies, constant fields and wires one
  // raster step, texts half a step (the room their boxes have around them already)
  const rects: Rect[] = [];
  const all: { r: Rect; gap: number }[] = [];
  for (const b of blocks) {
    const at = { ...b, ...pos.get(b.id)! };
    const e = entryOf(m.catalog, at);
    const texts = textRects(at, e).filter((r): r is Rect => !!r);
    const open = new Set(Object.keys(inputsOf(e, at.params)).filter((p) => !wired.has(`${b.id}.${p}`)));
    const consts = constantBoxes(at, e, open).map((c) => ({ x: at.x + c.x, y: at.y + c.y, w: c.w, h: c.h }));
    rects.push(blockRect(at, e), ...texts);
    all.push(...[blockRect(at, e), ...consts].map((r) => ({ r, gap: RASTER })), ...texts.map((r) => ({ r, gap: 0 })));
  }
  for (const pts of routesAt(pos, blocks, wires, m).routes)
    for (let i = 1; i < pts.length; i++) {
      const [p, q] = [pts[i - 1], pts[i]];
      all.push({ r: { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) }, gap: RASTER });
    }
  const sheet = {
    x: Math.min(...rects.map((r) => r.x)),
    y: Math.min(...rects.map((r) => r.y)),
    r: Math.max(...rects.map((r) => r.x + r.w)),
    b: Math.max(...rects.map((r) => r.y + r.h)),
  };
  /** Top of the notes at ``x``: clear above everything under them. */
  const yAt = (x: number) => {
    const under = all.filter(({ r }) => r.x < x + nw + RASTER && r.x + r.w > x - RASTER);
    return Math.floor(((under.length ? Math.min(...under.map(({ r, gap }) => r.y - gap)) : sheet.y) - nh) / RASTER) * RASTER;
  };
  // the main consumer: fed by the most inputs (not an output)
  const fed = new Map<string, Set<string>>();
  for (const w of wires) if (w.from[0] !== w.to[0]) fed.set(w.to[0], (fed.get(w.to[0]) ?? new Set()).add(w.to[1]));
  const main = blocks
    .filter((b) => fed.has(b.id) && !SINK_TYPES.test(b.type))
    .map((b) => ({ id: b.id, ...pos.get(b.id)! }))
    .sort((a, b) => fed.get(b.id)!.size - fed.get(a.id)!.size || a.x - b.x || a.y - b.y)[0];
  const fallback = snap(anchor.x, RASTER);
  const xs: number[] = [];
  if (main) {
    // left-aligned with its column, else moved left (not past the left edge) until within the sheet
    const lo = Math.max(fallback, Math.floor((sheet.r - nw) / RASTER) * RASTER);
    for (let x = snap(main.x, RASTER); !xs.length || x >= lo; x -= RASTER) xs.push(x);
  }
  // the smallest sheet wins, of equals the one nearest the consumer
  const cands = [...new Set([...xs, fallback])]
    .map((x, i) => {
      const y = yAt(x);
      return { x, y, i, area: (Math.max(sheet.r, x + nw) - Math.min(sheet.x, x)) * (sheet.b - Math.min(sheet.y, y)) };
    })
    .sort((a, b) => a.area - b.area || a.i - b.i);
  const tries = cands.slice(0, NOTE_TRIES - 1);
  if (!tries.some((c) => c.x === fallback)) tries.push(cands.find((c) => c.x === fallback)!);
  const stack = (x: number, y: number) => {
    let at = y;
    return notes.map((n, i) => {
      const p = { ...n, x, y: at };
      at += sizes[i].h + NOTE_GAP;
      return p;
    });
  };
  let best: { y: number; placed: BlockData[]; left: number } | undefined;
  for (const c of tries) {
    const placed = stack(c.x, c.y);
    const l = weight(problems(pos, blocks, wires, m, placed));
    if (!best || l < best.left) best = { y: c.y, placed, left: l };
    if (l <= left) break;
  }
  // the sheet keeps its top: everything down until the notes start there
  const down = Math.max(0, snap(anchor.y, RASTER) - best!.y);
  if (down) for (const p of pos.values()) p.y += down;
  for (const n of best!.placed) pos.set(n.id, { x: n.x, y: n.y + down });
  return best!.left;
}

/**
 * The variants for the blocks, in a fixed order, anchored at the current top-left; the raw layouts are
 * computed at once (variants with the same raw layout only once), the clean-up of each on first use.
 * Notes go one below the other in their current order above the main consumer (see ``placeNotes``). With
 * ``others`` (the blocks around a selection) the arranged blocks move down or right until they keep
 * clear of them. ``at`` sets the top-left instead of the blocks' current one.
 *
 * Wires on interchangeable inputs (catalog ``commutative``) are put in the order of their sources as
 * the variant places them (``Variant.swaps``): sources whose order is given by something else no
 * longer cross in front of such a block.
 */
export function lazyVariants(
  blocks: BlockData[],
  wires: WireData[],
  m: Cat,
  others: BlockData[] = [],
  at?: { x: number; y: number },
): LazyVariant[] {
  const movable = blocks.filter((b) => b.type !== NOTE);
  if (movable.length < 2) return [];
  const ids = new Set(movable.map((b) => b.id));
  const byId = new Map(movable.map((b) => [b.id, b] as const));
  // copies: a variant is cleaned up later, when the wires of the plan may have changed places already
  const given = wires.filter((w) => ids.has(w.from[0]) && ids.has(w.to[0])).map((w) => ({ ...w, to: [...w.to] as [string, string] }));
  const x0 = at?.x ?? Math.min(...blocks.map((b) => b.x));
  const notes = blocks.filter((b) => b.type === NOTE).sort((a, b) => a.y - b.y || a.x - b.x);
  const top = at?.y ?? Math.min(...blocks.map((b) => b.y));
  // the ports of the top lane on a raster line (they sit half a raster step into the rows)
  const y0 = Math.ceil((top - GRID) / RASTER) * RASTER + GRID;
  // inputs fed by any wire (also from outside the arranged blocks) show no constant field
  const wired = new Set(wires.map((w) => `${w.to[0]}.${w.to[1]}`));
  const seen = new Set<string>();
  const out: LazyVariant[] = [];
  const place = (raw: Positions): Positions => new Map([...raw].map(([id, p]) => [id, onRaster(byId.get(id)!, p.x + x0, p.y + y0, m)]));
  for (const o of VARIANTS) {
    let raw = shaped(movable, given, m, o, wired);
    let inner = given;
    const swaps = inputSwaps(movable, m, wireEnds(movable, given, m, raw));
    if (swaps.length) {
      inner = swappedWires(given, swaps);
      // the sources follow the new order of the inputs where that settles and is no worse
      const again = shaped(movable, inner, m, o, wired);
      if (!inputSwaps(movable, m, wireEnds(movable, inner, m, again)).length && score(movable, inner, m, again) <= score(movable, inner, m, raw)) raw = again;
    }
    let pos = place(raw);
    const key = posKey(pos) + (swaps.length ? JSON.stringify(swaps) : "");
    if (seen.has(key)) continue;
    seen.add(key);
    let done: Variant | undefined;
    out.push({
      name: o.name,
      result: () => {
        if (!done) {
          let left = widenForWires(pos, movable, inner, m);
          if (left) {
            // the wires found no clean way around the closely stacked sources: try again with full lanes between them
            const loose = place(shaped(movable, inner, m, o, wired, o.vgap));
            const l = widenForWires(loose, movable, inner, m);
            if (l < left) [pos, left] = [loose, l];
          }
          if (left) {
            // common left edges can put port rows of neighbouring columns on one line: try without
            const ragged = place(shaped(movable, inner, m, { ...o, ragged: true }, wired));
            const l = widenForWires(ragged, movable, inner, m);
            if (l < left) [pos, left] = [ragged, l];
          }
          left = straighten(pos, movable, inner, m, left);
          if (notes.length) left = placeNotes(pos, notes, movable, inner, m, wired, { x: x0, y: top }, left);
          if (others.length) clearOf(pos, blocks, others, m);
          done = { name: o.name, pos, score: score(movable, inner, m, pos), left, swaps };
        }
        return done;
      },
    });
  }
  return out;
}

/**
 * The variants with the first clean one first, or else the one with the fewest problems left (the
 * others are only cleaned up when the first one is not clean; the costly compact one only for up to
 * 60 blocks).
 */
export function bestFirst(variants: LazyVariant[], count: number): LazyVariant[] {
  if (!variants.length || !variants[0].result().left) return variants;
  const cand = variants.filter((v) => count <= 60 || !v.name.endsWith("compact"));
  let best = cand[0];
  for (const v of cand) {
    if (v.result().left < best.result().left) best = v;
    if (!best.result().left) break;
  }
  return [best, ...variants.filter((v) => v !== best)];
}

const mod = (v: number, n: number) => ((v % n) + n) % n;

export const posKey = (pos: Positions) => [...pos].map(([id, p]) => `${id}:${p.x},${p.y}`).join(";");

/** Room kept between arranged blocks and the blocks around them (wires may run there). */
const CLEAR = 2 * RASTER;

/** Where the blocks of an area (FRAME) start: below its title band, a margin in from its edge. */
export function frameAnchor(frame: BlockData): { x: number; y: number } {
  return { x: Math.ceil((frame.x + CLEAR) / RASTER) * RASTER, y: frame.y + FRAME_TITLE + RASTER };
}

/** Size of the area (FRAME) that holds the blocks at ``pos`` (bodies and texts) with a margin, on the raster. */
export function fitFrame(frame: BlockData, blocks: BlockData[], pos: Positions, m: Cat): { width: number; height: number } {
  const rects = blocks.flatMap((b) => {
    const p = pos.get(b.id);
    if (!p) return [];
    const at = { ...b, ...p };
    const e = entryOf(m.catalog, b);
    return [blockRect(at, e), ...textRects(at, e)].filter((r): r is Rect => !!r);
  });
  if (!rects.length) return { width: frame.params.width as number, height: frame.params.height as number };
  const right = Math.max(...rects.map((r) => r.x + r.w)) + CLEAR;
  const bottom = Math.max(...rects.map((r) => r.y + r.h)) + CLEAR;
  return {
    width: Math.max(80, Math.ceil((right - frame.x) / RASTER) * RASTER),
    height: Math.max(60, Math.ceil((bottom - frame.y) / RASTER) * RASTER),
  };
}

/**
 * Move the blocks at ``pos`` as a whole by the shortest raster offset (in any direction) that keeps
 * each of their bodies and texts CLEAR away from ``others``.
 */
export function clearOf(pos: Positions, blocks: BlockData[], others: BlockData[], m: Cat): void {
  const rects = (b: BlockData) => {
    const e = entryOf(m.catalog, b);
    return [blockRect(b, e), ...textRects(b, e)].filter((r): r is Rect => !!r);
  };
  const mine = blocks
    .flatMap((b) => (pos.has(b.id) ? rects({ ...b, ...pos.get(b.id)! }) : []))
    .map((r) => ({ x: r.x - CLEAR, y: r.y - CLEAR, w: r.w + 2 * CLEAR, h: r.h + 2 * CLEAR }));
  const theirs = others.flatMap(rects);
  if (!mine.length || !theirs.length) return;
  const free = (dx: number, dy: number) =>
    !mine.some((a) => theirs.some((r) => intersects({ ...a, x: a.x + dx, y: a.y + dy }, r)));
  // ring by ring (in raster steps), the nearest free offset of the first ring that has one
  for (let d = 0; d < 400; d++) {
    let best: [number, number] | null = null;
    for (let i = -d; i <= d; i++)
      for (const [kx, ky] of [[i, -d], [i, d], [-d, i], [d, i]]) {
        if (best && Math.hypot(kx, ky) >= Math.hypot(...best)) continue;
        if (free(kx * RASTER, ky * RASTER)) best = [kx, ky];
      }
    if (best) {
      for (const p of pos.values()) {
        p.x += best[0] * RASTER;
        p.y += best[1] * RASTER;
      }
      return;
    }
  }
}

/** Distinct variants for the blocks, in a fixed order (all cleaned up; see ``lazyVariants``). */
export function arrangeVariants(blocks: BlockData[], wires: WireData[], m: Cat): Variant[] {
  const seen = new Set<string>();
  return lazyVariants(blocks, wires, m)
    .map((v) => v.result())
    .filter((v) => {
      const key = posKey(v.pos);
      return !seen.has(key) && !!seen.add(key);
    });
}

/** Raster position near (x, y) for ``b``: its ports on raster lines. */
export function onRaster(b: BlockData, x: number, y: number, m: Cat): { x: number; y: number } {
  const p = ports({ ...b, x: 0, y: 0 }, entryOf(m.catalog, b))[0];
  const off = p ? ((p.y % RASTER) + RASTER) % RASTER : 0;
  return { x: snap(x, RASTER), y: snap(y + off, RASTER) - off };
}

/**
 * Routes of ``wires`` with blocks at ``pos`` (net = source port). ``fixed`` blocks (notes) do not move
 * but are obstacles like in the editor, so the routes checked here are the ones shown.
 */
export function routesAt(pos: Positions, blocks: BlockData[], wires: WireData[], m: Cat, fixed: BlockData[] = []) {
  const byId = new Map([...fixed, ...blocks].map((b) => [b.id, { ...b, ...pos.get(b.id) }] as const));
  const items: RouteIn[] = [];
  const ends: [string, string][] = [];
  for (const w of wires) {
    const sb = byId.get(w.from[0]);
    const db = byId.get(w.to[0]);
    const a = sb && ports(sb, entryOf(m.catalog, sb)).find((p) => p.dir === "out" && p.name === w.from[1]);
    const b = db && ports(db, entryOf(m.catalog, db)).find((p) => p.dir === "in" && p.name === w.to[1]);
    if (a && b) {
      items.push({ a, b, net: `${w.from[0]}.${w.from[1]}` });
      ends.push([w.from[0], w.to[0]]);
    }
  }
  const obstacles = [...byId.values()].flatMap((b) => blockObstacles(b, entryOf(m.catalog, b)));
  const bodies = [...byId.values()].map((b) => ({ id: b.id, r: { x: b.x, y: b.y, ...blockSize(entryOf(m.catalog, b), b.params, b.comment) } }));
  const texts = [...byId.values()].flatMap((b) =>
    textRects(b, entryOf(m.catalog, b)).flatMap((r) => (r ? [{ id: b.id, r }] : [])),
  );
  return { routes: routeNets(items, undefined, obstacles).routes, nets: items.map((it) => it.net), ends, bodies, texts };
}

/** Move every block whose ``axis`` coordinate is beyond ``from`` one raster step further. */
export interface Shift {
  axis: "x" | "y";
  /** Where the problem is (rows are fixed top-down, then columns left to right). */
  at: number;
  from: number;
  /** What it is about (for tests and debugging). */
  why: string;
  /** Only cosmetic (a crossing right next to a corner): a few rounds at most. */
  cosmetic?: boolean;
  /** Wires on top of each other: fixed before everything else. */
  hard?: boolean;
  /** Only blocks with x inside this range move. */
  xr?: [number, number];
  /** The other way to part the same wire and block, tried when this one does not help. */
  alt?: Omit<Shift, "alt">;
}

/**
 * Everything that is not yet clean, as the shift that makes room for it: wires closer than one raster
 * step to blocks they do not connect, wires through texts (half a step around them), wires of different
 * nets closer than one step, wires between the raster lines.
 */
export function problems(pos: Positions, blocks: BlockData[], wires: WireData[], m: Cat, fixed: BlockData[] = []): Shift[] {
  const { routes, nets, ends, bodies, texts } = routesAt(pos, blocks, wires, m, fixed);
  const body = new Map(bodies.map((b) => [b.id, b.r] as const));
  const out: Shift[] = [];
  // the block whose port row a horizontal runs on (it moves the wire up and down)
  const owner = (h: WireHit) => {
    const pts = routes[h.n];
    const [src, dst] = ends[h.n];
    const id = pts[0].y === h.c ? src : pts[pts.length - 1].y === h.c ? dst : undefined;
    return id === undefined ? undefined : body.get(id)!;
  };
  /**
   * Shift that parts a wire and block ``r``: the wire goes below the block (``below``) or the block below
   * the wire. Rows only move down, so when the wire's own block cannot move without the other, the
   * other one moves on past it. Columns: the block moves right of the wire, or the wire right of the block.
   */
  const apart = (h: WireHit, r: Rect, below: boolean, why: string): Shift => {
    if (h.dir === "v") {
      const [a, b] = [r.x + 0.5, Math.min(h.c, r.x) - 0.5];
      return { axis: "x", at: h.c, from: below ? a : b, why, alt: { axis: "x", at: h.c, from: below ? b : a, why } };
    }
    const o = owner(h);
    const cut = Math.min(h.c, r.y);
    // owner and block side by side in one row: only the owner's side (below) or the block's side moves
    const side = (mine: boolean): [number, number] => {
      const right = (o!.x > r.x) === mine; // the side that moves
      const edge = r.x + (right === mine ? 0.5 : -0.5); // r itself moves unless it is the owner's side
      return right ? [edge, Infinity] : [-Infinity, edge];
    };
    if (below) {
      if (!o || o.y > r.y + 0.5) return { axis: "y", at: h.c, from: r.y + 0.5, why };
      if (o.y < r.y - 0.5) return { axis: "y", at: h.c, from: r.y - 0.5, why };
      return { axis: "y", at: h.c, from: o.y - 0.5, xr: side(true), why };
    }
    if (!o || o.y < cut - 0.5) return { axis: "y", at: h.c, from: cut - 0.5, why };
    if (o.y > r.y + 0.5) return { axis: "y", at: h.c, from: r.y + 0.5, why };
    return { axis: "y", at: h.c, from: r.y - 0.5, xr: side(false), why };
  };
  const past = (h: WireHit, r: Rect) => (h.dir === "h" ? h.c > r.y + r.h / 2 : h.c > r.x + r.w / 2);
  for (const h of wiresNearBlocks(routes, nets, ends, bodies, RASTER)) out.push(apart(h, h.r, past(h, h.r), `near ${h.id}`));
  for (const h of wiresThrough(routes, texts)) {
    const b = body.get(h.id)!;
    // the texts under a block: the wire goes below them; the id label above it: the block goes down
    out.push(apart(h, b, h.dir === "h" ? h.r.y >= b.y + b.h - 0.5 : past(h, b), `text ${h.id}`));
  }
  out.push(...overlapShifts(routes, nets));
  // the last vertical of a wire too close in front of its input pin: the block (and all right of the lane) move right
  routes.forEach((pts) => {
    const end = pts[pts.length - 1];
    for (let i = pts.length - 2; i >= 0; i--) {
      if (pts[i].x !== pts[i + 1].x || pts[i].y === pts[i + 1].y) continue;
      if (end.x - pts[i].x < PIN_CLEAR) out.push({ axis: "x", at: pts[i].x, from: pts[i].x + 0.5, why: "pin" });
      break;
    }
  });
  for (const s of offRasterSegments(routes)) out.push({ axis: s.dir === "h" ? "y" : "x", at: s.c, from: s.c - 0.5, why: "off raster" });
  if (!out.length)
    for (const tc of tightCrossings(routes, nets)) {
      const at = Math.min(tc.corner, tc.x) - 0.5;
      out.push({ axis: "x", at, from: at, cosmetic: true, why: "tight" });
    }
  return out;
}

/**
 * Shifts for wires of different nets closer than one raster step. Wires on top of each other are
 * ``hard`` (fixed first), per pair of segments: a pair that is only close is not hard, even on the
 * same line as a pair that is on top of each other.
 */
export function overlapShifts(routes: XY[][], nets: string[]): Shift[] {
  const pair = (o: WireOverlap) => `${o.dir}${o.c}|${o.lo}|${o.hi}`;
  const onTop = new Set(wireOverlaps(routes, nets).map(pair));
  return wireOverlaps(routes, nets, RASTER).map((o) => {
    const at = o.dir === "v" ? o.c : o.lo;
    return { axis: "x", at, from: at, why: "overlap", hard: onTop.has(pair(o)) || undefined };
  });
}

/** Problems left, wires on top of each other count a thousand times. */
const weight = (list: Shift[]) => list.length + 1000 * list.filter((s) => s.hard).length;

/** Rounds of the clean-up: each moves one part of the sheet by one raster step. */
const MAX_ROUNDS = 60;
/** Steps one problem may take before it is given up. */
const MAX_TRIES = 10;

/**
 * Make room until the wires are clean (see ``problems``): top-down first (a row that is too tight moves
 * everything below it down one raster step), then left to right (everything right of a tight column
 * moves right), routing again after every step, until nothing is left. Returns the problems left
 * (``weight``).
 */
function widenForWires(pos: Positions, blocks: BlockData[], wires: WireData[], m: Cat, fixed: BlockData[] = []): number {
  let tight = 3; // crossings right next to a corner only get a little room, it is cosmetic
  // a problem is given up by the shift it asks for: other problems asking for the same one go with it
  const key = (s: Shift) => `${s.axis}|${s.from}|${s.xr ?? ""}`;
  // problems (by kind and block) whose first shift did not help: their other shift is used
  const kind = (s: Shift) => `${s.why}|${s.axis}`;
  const other = new Set<string>();
  const copy = (p: Positions): Positions => new Map([...p].map(([id, q]) => [id, { ...q }]));
  // when a few steps bring no improvement, go back to the best state and leave its first problem as it is
  const given = new Set<string>();
  let best = { n: Infinity, pos: copy(pos), first: "", kind: "" };
  let stale = 0;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    // shifts that move nothing (nothing lies beyond) cannot help
    const moves = (s: Shift) => [...pos.values()].some((p) => p[s.axis] > s.from && (!s.xr || (p.x > s.xr[0] && p.x < s.xr[1])));
    const list = problems(pos, blocks, wires, m, fixed).filter((s) => !given.has(key(s)) && (moves(s) || (s.alt && moves(s.alt))));
    const rows = list.filter((s) => s.axis === "y").sort((a, b) => a.at - b.at);
    const cols = list.filter((s) => s.axis === "x").sort((a, b) => a.at - b.at);
    const first = list.filter((x) => x.hard).sort((a, b) => a.at - b.at)[0] ?? rows[0] ?? cols[0];
    if (!first) return given.size ? weight(problems(pos, blocks, wires, m, fixed)) : 0;
    const n = list.length + 1000 * list.filter((x) => x.hard).length;
    if (first.cosmetic && tight-- <= 0) {
      // the cosmetic steps did not help: back to the best state
      if (best.n >= n) return weight(list);
      for (const [id, p] of best.pos) pos.set(id, p);
      return weight(problems(pos, blocks, wires, m, fixed));
    }
    const s = first.alt && other.has(kind(first)) ? first.alt : first;
    if (n < best.n) {
      best = { n, pos: copy(pos), first: key(first), kind: first.alt && !other.has(kind(first)) ? kind(first) : "" };
      stale = 0;
    } else if (++stale >= MAX_TRIES) {
      for (const [id, p] of best.pos) pos.set(id, { ...p });
      if (best.kind) other.add(best.kind);
      else given.add(best.first);
      best = { n: Infinity, pos: copy(pos), first: "", kind: "" };
      stale = 0;
      continue;
    }
    for (const p of pos.values()) if (p[s.axis] > s.from && (!s.xr || (p.x > s.xr[0] && p.x < s.xr[1]))) p[s.axis] += RASTER;
  }
  if (best.n < Infinity) for (const [id, p] of best.pos) pos.set(id, p);
  return weight(problems(pos, blocks, wires, m, fixed));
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

/**
 * Blocks without a layout (made by scripts): all non-note blocks (at least 2) stand on one spot, or
 * 3+ of them share the same coordinates. Overlaps from hand edits (different coordinates) do not count.
 */
export function layoutMissing(blocks: BlockData[]): boolean {
  const own = blocks.filter((b) => b.type !== NOTE);
  const groups = new Map<string, number>();
  for (const b of own) groups.set(`${b.x},${b.y}`, (groups.get(`${b.x},${b.y}`) ?? 0) + 1);
  const biggest = Math.max(0, ...groups.values());
  return own.length >= 2 && (biggest === own.length || biggest >= 3);
}
