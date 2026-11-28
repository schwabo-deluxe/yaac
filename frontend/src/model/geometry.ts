/** Block layout derived from catalog metadata (pure, no DOM). */

import { glyphOf, GLYPH_H, GLYPH_W } from "./glyphs";
import { N_INPUTS, type BlockData, type CatalogEntry, type PortType, type Value } from "./types";

export const GRID = 10;
export const HEADER = 20;
export const ROW = 20;
export const MIN_WIDTH = 80;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PortPos {
  name: string;
  x: number;
  y: number;
  dir: "in" | "out";
}

export function snap(v: number, grid = GRID): number {
  return Math.round(v / grid) * grid;
}

/** Number of inputs of an instance (variadic blocks: ``params.n_inputs``, clamped). */
export function inputCount(entry: CatalogEntry, params: Record<string, Value> = {}): number {
  const v = entry.variadic;
  if (!v) return Object.keys(entry.inputs).length;
  const n = params[N_INPUTS];
  return typeof n === "number" && Number.isInteger(n) ? Math.min(Math.max(n, v.min), v.max) : v.min;
}

/** Inputs of an instance with these params. */
export function inputsOf(entry: CatalogEntry | undefined, params: Record<string, Value> = {}): Record<string, PortType> {
  if (!entry) return {};
  if (!entry.variadic) return entry.inputs;
  return Object.fromEntries(Object.entries(entry.inputs).slice(0, inputCount(entry, params)));
}

/** Height of the +/− bar at the bottom of variadic blocks. */
export const VAR_BAR = 14;

export const NOTE = "NOTE";
const NOTE_PAD = 10;
const NOTE_LINE = 14;
const NOTE_CHAR = 6.4;

/** Note width from its ``width`` param, snapped to the grid and clamped to 80..800. */
export function noteWidth(params: Record<string, Value>): number {
  const w = typeof params.width === "number" ? params.width : 200;
  return snap(Math.min(800, Math.max(80, w)), GRID);
}

/** Word-wrapped lines of a note text for a box of width ``w``. */
export function noteLines(text: string | undefined, w: number): string[] {
  const max = Math.max(4, Math.floor((w - 2 * NOTE_PAD) / NOTE_CHAR));
  const out: string[] = [];
  for (const para of (text ?? "").split(/\r?\n/)) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      let wd = word;
      while (wd.length > max) {
        if (line) out.push(line);
        out.push(wd.slice(0, max));
        wd = wd.slice(max);
        line = "";
      }
      if (!line) line = wd;
      else if (line.length + 1 + wd.length <= max) line += ` ${wd}`;
      else {
        out.push(line);
        line = wd;
      }
    }
    out.push(line);
  }
  return out;
}

/** Size of a note box (text = block comment). */
export function noteSize(params: Record<string, Value>, text: string | undefined): { w: number; h: number } {
  const w = noteWidth(params);
  const lines = text ? noteLines(text, w).length : 1;
  return { w, h: snap(lines * NOTE_LINE + 2 * NOTE_PAD, GRID) };
}

export function blockSize(entry: CatalogEntry | undefined, params: Record<string, Value> = {}, text?: string): { w: number; h: number } {
  if (!entry) return { w: MIN_WIDTH, h: HEADER + ROW };
  if (entry.type === NOTE) return noteSize(params, text);
  if (entry.category === "ref") return { w: 6 * GRID, h: 2 * ROW };
  const ins = inputsOf(entry, params);
  const rows = Math.max(Object.keys(ins).length, Object.keys(entry.outputs).length, 1);
  const longest = Math.max(0, ...Object.keys(ins).map((p) => p.length)) +
    Math.max(0, ...Object.keys(entry.outputs).map((p) => p.length));
  // blocks with a pictogram get room for it between the port labels
  const extra = glyphOf(entry.type) ? GLYPH_W + 8 : 0;
  const w = Math.max(MIN_WIDTH, snap(longest * 7 + 30 + extra, GRID * 2));
  return { w, h: HEADER + rows * ROW + (entry.variadic ? VAR_BAR : 0) };
}

/** Center of the free area between input and output labels (block-local), where a pictogram goes. */
export function glyphCenter(entry: CatalogEntry): { x: number; y: number; scale: number } {
  const { w, h } = blockSize(entry);
  const len = (names: string[]) => (names.length ? Math.max(...names.map((n) => n.length)) * 6.2 + 8 : 0);
  const left = len(Object.keys(entry.inputs));
  const right = w - len(Object.keys(entry.outputs));
  // grow the pictogram in tall blocks, up to 1.6x, as far as the free area allows
  const scale = Math.max(1, Math.min(1.6, (right - left - 8) / GLYPH_W, (h - HEADER - 8) / GLYPH_H));
  return { x: (left + right) / 2, y: (HEADER + h) / 2, scale };
}

/** Short label shown under the block, e.g. the entity of IN/OUT blocks. */
export function subtitle(b: BlockData): string {
  const e = b.params.entity_id;
  if (typeof e === "string" && e) return e.length > 26 ? `…${e.slice(-25)}` : e;
  const v = b.params.value;
  return v === undefined || v === null ? "" : String(v);
}

/** Comment lines under the block (at most 3, shortened). */
export function commentLines(c: string | undefined): string[] {
  if (!c) return [];
  const lines = c.split(/\r?\n/).map((l) => (l.length > 40 ? `${l.slice(0, 39)}…` : l));
  return lines.length > 3 ? [...lines.slice(0, 2), `${lines[2]} …`] : lines;
}

/** Room the centered texts under a block need: overhang on each side of the body and height below it. */
export function labelBox(b: BlockData, w: number): { ext: number; h: number } {
  const sub = subtitle(b);
  const lines = commentLines(b.comment);
  const textW = Math.max(sub.length, ...lines.map((l) => l.length), 0) * 5;
  return { ext: Math.max(0, (textW - w) / 2), h: (sub ? 13 : 0) + lines.length * 11 + 8 };
}

export function blockRect(b: BlockData, entry: CatalogEntry | undefined): Rect {
  const { w, h } = blockSize(entry, b.params, b.comment);
  return { x: b.x, y: b.y, w, h };
}

/** Port anchor points in world coordinates. */
export function ports(b: BlockData, entry: CatalogEntry | undefined): PortPos[] {
  if (!entry) return [];
  const { w } = blockSize(entry, b.params);
  const out: PortPos[] = [];
  if (entry.category === "ref") {
    const y = b.y + ROW;
    for (const name of Object.keys(entry.inputs)) out.push({ name, x: b.x, y, dir: "in" });
    for (const name of Object.keys(entry.outputs)) out.push({ name, x: b.x + w, y, dir: "out" });
    return out;
  }
  Object.keys(inputsOf(entry, b.params)).forEach((name, i) =>
    out.push({ name, x: b.x, y: b.y + HEADER + i * ROW + ROW / 2, dir: "in" }),
  );
  Object.keys(entry.outputs).forEach((name, i) =>
    out.push({ name, x: b.x + w, y: b.y + HEADER + i * ROW + ROW / 2, dir: "out" }),
  );
  return out;
}

export interface XY {
  x: number;
  y: number;
}

/** Orthogonal wire points from an output port to an input port. */
export function wirePoints(a: XY, b: XY, stub = 15): XY[] {
  if (b.x >= a.x + 2 * stub) {
    const mx = snap((a.x + b.x) / 2);
    return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
  }
  const my = Math.round((a.y + b.y) / 2);
  return [a, { x: a.x + stub, y: a.y }, { x: a.x + stub, y: my }, { x: b.x - stub, y: my }, { x: b.x - stub, y: b.y }, b];
}

interface Lane {
  c: number; // fixed coordinate (x of a vertical, y of a horizontal)
  lo: number;
  hi: number;
  net: string;
}

/** Lanes indexed by rounded coordinate. */
type Lanes = Map<number, Lane[]>;

function addLane(lanes: Lanes, l: Lane): void {
  const k = Math.round(l.c);
  (lanes.get(k) ?? lanes.set(k, []).get(k)!).push(l);
}

function blocked(lanes: Lanes, c: number, lo: number, hi: number, net: string): boolean {
  const list = lanes.get(Math.round(c));
  return !!list?.some((l) => l.net !== net && l.lo < hi - 0.5 && lo < l.hi - 0.5);
}

const LANE_OFFSETS = [0, GRID, -GRID, 2 * GRID, -2 * GRID, 3 * GRID, -3 * GRID, 4 * GRID, -4 * GRID];

export interface RouteIn {
  a: XY;
  b: XY;
  /** Wires with the same net (source port) share one vertical bus. */
  net: string;
  /** Manual bus x (stored on the wire), else automatic. */
  x?: number;
  /** Manual y of the middle segment of a backward wire, else an automatic free lane. */
  y?: number;
  /** Manual x of a backward wire's vertical segments (source side / target side). */
  xa?: number;
  xb?: number;
}

export interface Junction extends XY {
  net: string;
}

/** True if wire goes forward (left to right) and can use a single vertical bus. */
export function isForward(a: XY, b: XY, stub = 15): boolean {
  return b.x >= a.x + 2 * stub;
}

/**
 * Route all wires. Forward wires of one net share a vertical bus (manual ``x`` or an automatic
 * free lane); backward wires loop around with a free horizontal lane. Wires of different nets never
 * run on top of each other. Junction dots mark where a net splits.
 */
export function routeNets(wires: RouteIn[], stub = 15): { routes: XY[][]; junctions: Junction[] } {
  const vert: Lanes = new Map();
  const horiz: Lanes = new Map();
  const routes: XY[][] = new Array(wires.length);
  const nets = new Map<string, number[]>();
  wires.forEach((w, i) => {
    if (isForward(w.a, w.b, stub)) (nets.get(w.net) ?? nets.set(w.net, []).get(w.net)!).push(i);
  });
  const lane = (pts: XY[], net: string) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p.x === q.x) addLane(vert, { c: p.x, lo: Math.min(p.y, q.y), hi: Math.max(p.y, q.y), net });
      else addLane(horiz, { c: p.y, lo: Math.min(p.x, q.x), hi: Math.max(p.x, q.x), net });
    }
  };
  for (const [net, idx] of nets) {
    const a = wires[idx[0]].a;
    const minB = Math.min(...idx.map((i) => wires[i].b.x));
    const ys = idx.map((i) => wires[i].b.y);
    const lo = Math.min(a.y, ...ys);
    const hi = Math.max(a.y, ...ys);
    const minX = a.x + stub / 2;
    const maxX = minB - stub / 2;
    const manual = idx.map((i) => wires[i].x).find((x) => x !== undefined);
    let bx: number;
    if (manual !== undefined) {
      bx = Math.min(Math.max(manual, minX), maxX);
    } else {
      const x0 = snap((a.x + minB) / 2);
      bx = LANE_OFFSETS.map((o) => x0 + o).find((x) => x > minX && x < maxX && !blocked(vert, x, lo, hi, net)) ?? x0;
    }
    for (const i of idx) {
      routes[i] = cleanPoints([a, { x: bx, y: a.y }, { x: bx, y: wires[i].b.y }, wires[i].b]);
      lane(routes[i], net);
    }
  }
  wires.forEach(({ a, b, net, y: manualY, xa, xb }, i) => {
    if (routes[i]) return;
    const pts = cleanPoints(wirePoints(a, b, stub));
    if (pts.length === 6) {
      // manual verticals: source side stays right of the output, target side left of the input
      if (xa !== undefined) {
        const x = Math.max(xa, a.x + stub / 2);
        pts[1] = { x, y: pts[1].y };
        pts[2] = { x, y: pts[2].y };
      }
      if (xb !== undefined) {
        const x = Math.min(xb, b.x - stub / 2);
        pts[3] = { x, y: pts[3].y };
        pts[4] = { x, y: pts[4].y };
      }
      const lo = Math.min(pts[2].x, pts[3].x), hi = Math.max(pts[2].x, pts[3].x);
      const y = manualY ?? LANE_OFFSETS.map((o) => pts[2].y + o).find((y) => !blocked(horiz, y, lo, hi, net));
      if (y !== undefined) {
        pts[2] = { x: pts[2].x, y };
        pts[3] = { x: pts[3].x, y };
      }
    }
    routes[i] = pts;
    lane(pts, net);
  });
  return { routes, junctions: findJunctions(wires.map((w) => w.net), routes) };
}

/** Points where three or more directions of the same net meet. */
export function findJunctions(nets: string[], routes: XY[][]): Junction[] {
  const byNet = new Map<string, XY[][]>();
  nets.forEach((n, i) => (byNet.get(n) ?? byNet.set(n, []).get(n)!).push(routes[i]));
  const out: Junction[] = [];
  for (const [net, lines] of byNet) {
    if (lines.length < 2) continue;
    const segs: [XY, XY][] = [];
    for (const pts of lines) for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
    const seen = new Set<string>();
    for (const pts of lines) {
      for (const p of pts.slice(1, -1)) {
        const key = `${p.x},${p.y}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const dirs = new Set<string>();
        for (const [s, t] of segs) {
          if (s.x === t.x && Math.abs(s.x - p.x) < 0.5) {
            const lo = Math.min(s.y, t.y), hi = Math.max(s.y, t.y);
            if (p.y >= lo - 0.5 && p.y <= hi + 0.5) {
              if (lo < p.y - 0.5) dirs.add("u");
              if (hi > p.y + 0.5) dirs.add("d");
            }
          } else if (s.y === t.y && Math.abs(s.y - p.y) < 0.5) {
            const lo = Math.min(s.x, t.x), hi = Math.max(s.x, t.x);
            if (p.x >= lo - 0.5 && p.x <= hi + 0.5) {
              if (lo < p.x - 0.5) dirs.add("l");
              if (hi > p.x + 0.5) dirs.add("r");
            }
          }
        }
        if (dirs.size >= 3) out.push({ x: p.x, y: p.y, net });
      }
    }
  }
  return out;
}

/** Distance from ``p`` to an orthogonal polyline and the nearest point on it. */
export function nearestOnPolyline(p: XY, pts: XY[]): { d: number; q: XY } {
  let best = { d: Infinity, q: pts[0] };
  for (let i = 0; i < pts.length - 1; i++) {
    const [s, t] = [pts[i], pts[i + 1]];
    const q = {
      x: Math.min(Math.max(p.x, Math.min(s.x, t.x)), Math.max(s.x, t.x)),
      y: Math.min(Math.max(p.y, Math.min(s.y, t.y)), Math.max(s.y, t.y)),
    };
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d < best.d) best = { d, q };
  }
  return best;
}

/** Drop consecutive duplicate points. */
export function cleanPoints(pts: XY[]): XY[] {
  return pts.filter((p, i) => i === 0 || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
}

export const HOP = 5;
const CORNER = 6;

/**
 * Line jumps: where a horizontal segment crosses a vertical segment of a wire from another
 * net (different source), the horizontal one hops over. Result: hops[line][segment] = x list.
 * Lines must be cleaned (see ``cleanPoints``); same-net crossings are connected, no hop.
 */
export function findHops(lines: { pts: XY[]; net: string }[], h = HOP, r = CORNER): number[][][] {
  const verts: { x: number; y1: number; y2: number; net: string }[] = [];
  const first = (x: number) => {
    let lo = 0, hi = verts.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (verts[mid].x <= x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  for (const { pts, net } of lines) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      if (a.x === b.x) verts.push({ x: a.x, y1: Math.min(a.y, b.y), y2: Math.max(a.y, b.y), net });
    }
  }
  verts.sort((p, q) => p.x - q.x);
  return lines.map(({ pts, net }) =>
    pts.slice(0, -1).map((a, i) => {
      const b = pts[i + 1];
      if (a.y !== b.y) return [];
      const lo = Math.min(a.x, b.x) + r + h;
      const hi = Math.max(a.x, b.x) - r - h;
      const xs: number[] = [];
      for (let k = first(lo); k < verts.length && verts[k].x < hi; k++) {
        const v = verts[k];
        if (v.net !== net && a.y > v.y1 + 1 && a.y < v.y2 - 1) xs.push(v.x);
      }
      xs.sort((p, q) => (b.x > a.x ? p - q : q - p));
      // drop hops that would overlap the previous one
      return xs.filter((x, k) => k === 0 || Math.abs(x - xs[k - 1]) > 2 * h);
    }),
  );
}

/**
 * SVG path through ``pts`` with rounded corners (radius limited by segment lengths) and optional hops.
 * Corners at points in ``sharp`` (``"x,y"``, e.g. junction dots) stay square so branches meet the dot exactly.
 */
export function roundedPath(pts: XY[], r = CORNER, hops?: number[][], h = HOP, sharp?: ReadonlySet<string>): string {
  const clean = cleanPoints(pts);
  if (clean.length < 2) return "";
  let d = `M${clean[0].x} ${clean[0].y}`;
  const jump = (seg: number) => {
    const xs = hops?.[seg];
    if (!xs?.length) return;
    const [a, b] = [clean[seg], clean[seg + 1]];
    const dir = Math.sign(b.x - a.x);
    for (const x of xs) d += `L${x - dir * h} ${a.y}A${h} ${h} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * h} ${a.y}`;
  };
  for (let i = 1; i < clean.length - 1; i++) {
    jump(i - 1);
    const [p, c, n] = [clean[i - 1], clean[i], clean[i + 1]];
    const lin = Math.hypot(c.x - p.x, c.y - p.y);
    const lout = Math.hypot(n.x - c.x, n.y - c.y);
    const rr = Math.min(r, lin / 2, lout / 2);
    if (rr <= 0 || (p.x === c.x && c.x === n.x) || (p.y === c.y && c.y === n.y) || sharp?.has(`${c.x},${c.y}`)) {
      d += `L${c.x} ${c.y}`;
      continue;
    }
    const ax = c.x - (Math.sign(c.x - p.x) * rr), ay = c.y - (Math.sign(c.y - p.y) * rr);
    const bx = c.x + (Math.sign(n.x - c.x) * rr), by = c.y + (Math.sign(n.y - c.y) * rr);
    d += `L${ax} ${ay}Q${c.x} ${c.y} ${bx} ${by}`;
  }
  jump(clean.length - 2);
  const last = clean[clean.length - 1];
  return `${d}L${last.x} ${last.y}`;
}

/** Only the hop arcs of a wire (same geometry as in ``roundedPath``), for the bridge overlay. */
export function hopArcs(pts: XY[], hops?: number[][], h = HOP): string {
  if (!hops?.some((xs) => xs?.length)) return "";
  const clean = cleanPoints(pts);
  let d = "";
  hops.forEach((xs, seg) => {
    const [a, b] = [clean[seg], clean[seg + 1]];
    if (!xs?.length || !a || !b) return;
    const dir = Math.sign(b.x - a.x);
    for (const x of xs) d += `M${x - dir * h} ${a.y}A${h} ${h} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * h} ${a.y}`;
  });
  return d;
}

/**
 * Background strokes under the top of each hop arc: they cut a small gap into the crossing wire
 * so the bridge reads as passing over it. Only the middle part of the arc (``deg``..180-``deg``),
 * so the wire carrying the hop is not touched at the arc's feet.
 */
export function hopGaps(pts: XY[], hops?: number[][], h = HOP, deg = 35): string {
  if (!hops?.some((xs) => xs?.length)) return "";
  const clean = cleanPoints(pts);
  const rad = (deg * Math.PI) / 180;
  const dx = +(h * Math.cos(rad)).toFixed(2);
  const dy = +(h * Math.sin(rad)).toFixed(2);
  let d = "";
  hops.forEach((xs, seg) => {
    const [a, b] = [clean[seg], clean[seg + 1]];
    if (!xs?.length || !a || !b) return;
    for (const x of xs) d += `M${x - dx} ${a.y - dy}A${h} ${h} 0 0 1 ${x + dx} ${a.y - dy}`;
  });
  return d;
}

export function normalizeRect(x1: number, y1: number, x2: number, y2: number): Rect {
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
}

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function contains(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
