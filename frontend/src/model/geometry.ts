/** Block layout derived from catalog metadata (pure, no DOM). */

import { glyphOf, GLYPH_H, GLYPH_W } from "./glyphs";
import { N_INPUTS, type BlockData, type CatalogEntry, type PortType, type Value } from "./types";

export const GRID = 10;
/** The visible raster (canvas dots): automatic wires prefer it, arranged blocks and wires sit on it. */
export const RASTER = 2 * GRID;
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

/** Shown name of a port (the area connection name for block types, else the port name). */
export function portLabel(entry: CatalogEntry | undefined, port: string): string {
  return entry?.labels?.[port] ?? port;
}

/** Tooltip of a port: "name (TYPE): description", without the colon when there is no description. */
export function portTip(entry: CatalogEntry | undefined, port: string, type: string): string {
  const desc = entry?.port_desc?.[port];
  return `${portLabel(entry, port)} (${type})${desc ? `: ${desc}` : ""}`;
}

/** Height of the +/− bar at the bottom of variadic blocks. */
export const VAR_BAR = 14;

export const NOTE = "NOTE";
export const FRAME = "FRAME";
/** Height of the title band of an area (FRAME): drag handle and text. */
export const FRAME_TITLE = 36;

/** Size of an area (FRAME) from its ``width`` / ``height`` params, snapped to the grid. */
export function frameSize(params: Record<string, Value>): { w: number; h: number } {
  const num = (v: Value | undefined, d: number) => (typeof v === "number" ? v : d);
  return {
    w: snap(Math.min(4000, Math.max(80, num(params.width, 400))), GRID),
    h: snap(Math.min(4000, Math.max(60, num(params.height, 240))), GRID),
  };
}
const NOTE_PAD = 10;
const NOTE_LINE = 14;
const NOTE_CHAR = 6.4;

/** Note width from its ``width`` param, snapped to the grid and clamped to 80..800. */
export function noteWidth(params: Record<string, Value>): number {
  const w = typeof params.width === "number" ? params.width : 200;
  return snap(Math.min(800, Math.max(80, w)), GRID);
}

/** Font size of a note in px from its ``font_size`` param (12 = normal), clamped to 8..48. */
export function noteFont(params: Record<string, Value> = {}): number {
  const f = typeof params.font_size === "number" ? params.font_size : 12;
  return Math.min(48, Math.max(8, f));
}

/** Line height of a note in px for its font size. */
export function noteLineHeight(font = 12): number {
  return Math.round((NOTE_LINE * font) / 12);
}

/** Baseline of the first note line (block-local y). */
export function noteBaseline(font = 12): number {
  return NOTE_PAD + Math.round(font * 0.85);
}

/** Word-wrapped lines of a note text for a box of width ``w`` at font size ``font``. */
export function noteLines(text: string | undefined, w: number, font = 12): string[] {
  return wrapText(text, Math.max(4, Math.floor((w - 2 * NOTE_PAD) / ((NOTE_CHAR * font) / 12))));
}

/** Word-wrap ``text`` at ``max`` characters per line; line breaks are kept, overlong words split. */
export function wrapText(text: string | undefined, max: number): string[] {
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
  const font = noteFont(params);
  const lines = text ? noteLines(text, w, font).length : 1;
  return { w, h: snap(lines * noteLineHeight(font) + 2 * NOTE_PAD + (noteBaseline(font) - NOTE_PAD - 10), GRID) };
}

export function blockSize(entry: CatalogEntry | undefined, params: Record<string, Value> = {}, text?: string): { w: number; h: number } {
  if (!entry) return { w: MIN_WIDTH, h: HEADER + ROW };
  if (entry.box) return { w: entry.box.w, h: entry.box.h };
  if (entry.type === NOTE) return noteSize(params, text);
  if (entry.type === FRAME) return frameSize(params);
  if (entry.category === "ref" || entry.category === "jump") return { w: 6 * GRID, h: 2 * ROW };
  const ins = inputsOf(entry, params);
  const rows = Math.max(Object.keys(ins).length, Object.keys(entry.outputs).length, 1);
  const len = (p: string) => portLabel(entry, p).length;
  const longest = Math.max(0, ...Object.keys(ins).map(len)) + Math.max(0, ...Object.keys(entry.outputs).map(len));
  // blocks with a pictogram get room for it between the port labels
  const extra = glyphOf(entry.type) ? GLYPH_W + 8 : 0;
  // block types: the name in the header must fit too
  const title = entry.labels ? entry.symbol.length * 7 + 24 : 0;
  const w = Math.max(MIN_WIDTH, snap(Math.max(longest * 7 + 30 + extra, title), GRID * 2));
  return { w, h: HEADER + rows * ROW + (entry.variadic ? VAR_BAR : 0) };
}

/** Center of the free area between input and output labels (block-local), where a pictogram goes. */
export function glyphCenter(entry: CatalogEntry): { x: number; y: number; scale: number } {
  const { w, h } = blockSize(entry);
  const len = (names: string[]) => (names.length ? Math.max(...names.map((n) => n.length)) * 6.2 + 8 : 0);
  const left = len(Object.keys(entry.inputs).map((p) => portLabel(entry, p)));
  const right = w - len(Object.keys(entry.outputs).map((p) => portLabel(entry, p)));
  // grow the pictogram in tall blocks, up to 1.6x, as far as the free area allows
  const scale = Math.max(1, Math.min(1.6, (right - left - 8) / GLYPH_W, (h - HEADER - 8) / GLYPH_H));
  return { x: (left + right) / 2, y: (HEADER + h) / 2, scale };
}

/** Area connections (inputs and outputs at the edge of an area). */
export const AREA_IN = /^AREA_IN_/;
export const AREA_OUT = /^AREA_OUT_/;

/** Short label shown under the block, e.g. the entity of IN/OUT blocks or the name of an area connection. */
export function subtitle(b: BlockData): string {
  if (AREA_IN.test(b.type) || AREA_OUT.test(b.type)) return String(b.params.name ?? "");
  // Settings block: its kind (the schema key; blind is the default)
  if (b.type === "CFG") return String(b.params.kind || "blind");
  const e = b.params.entity_id || (b.type === "OUT_DATA" ? b.params.service : "");
  if (typeof e === "string" && e) return e.length > 26 ? `…${e.slice(-25)}` : e;
  const v = b.params.value;
  if (v !== null && typeof v === "object") {
    const s = JSON.stringify(v);
    return s.length > 26 ? `${s.slice(0, 25)}…` : s;
  }
  return v === undefined || v === null ? "" : String(v);
}

/** Characters per line and maximum lines of a comment under a block. */
const COMMENT_CHARS = 34;
const COMMENT_MAX_LINES = 6;

/** Comment lines under the block: word-wrapped, at most COMMENT_MAX_LINES (the last ends with "…" if more). */
export function commentLines(c: string | undefined): string[] {
  if (!c) return [];
  const lines = wrapText(c, COMMENT_CHARS);
  if (lines.length <= COMMENT_MAX_LINES) return lines;
  const last = lines[COMMENT_MAX_LINES - 1].slice(0, COMMENT_CHARS - 2);
  return [...lines.slice(0, COMMENT_MAX_LINES - 1), `${last} …`];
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
  if (entry.box) return entry.box.ports.map((p) => ({ ...p, x: b.x + p.x, y: b.y + p.y }));
  const out: PortPos[] = [];
  if (entry.category === "ref" || entry.category === "jump") {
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
  /** Wire index of a lane that can be taken out again on its own. */
  w?: number;
}

/** Lanes indexed by rounded coordinate. */
type Lanes = Map<number, Lane[]>;

/** Coordinates of lane maps in ascending order (kept up to date by ``addLane``, built on first use). */
const sortedKeys = new WeakMap<Lanes, number[]>();

/** First index in ascending ``ks`` whose value is greater than ``v``. */
function above(ks: number[], v: number): number {
  let [lo, hi] = [0, ks.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ks[mid] <= v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** First index in ascending ``ks`` whose value is at least ``v``. */
function atLeast(ks: number[], v: number): number {
  let [lo, hi] = [0, ks.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ks[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function keysOf(lanes: Lanes): number[] {
  let ks = sortedKeys.get(lanes);
  if (!ks) sortedKeys.set(lanes, (ks = [...lanes.keys()].sort((p, q) => p - q)));
  return ks;
}

function addLane(lanes: Lanes, l: Lane): void {
  const k = Math.round(l.c);
  let list = lanes.get(k);
  if (!list) {
    lanes.set(k, (list = []));
    const ks = sortedKeys.get(lanes);
    if (ks) ks.splice(above(ks, k), 0, k);
  }
  list.push(l);
}

/** Lanes of other nets closer than half a grid step count as running on top of each other. */
const NEAR = Math.ceil(GRID / 2) - 1;

function blocked(lanes: Lanes, c: number, lo: number, hi: number, net: string): boolean {
  const k = Math.round(c);
  for (let d = -NEAR; d <= NEAR; d++) {
    const list = lanes.get(k + d);
    if (list) for (const l of list) if (l.net !== net && l.lo < hi - 0.5 && lo < l.hi - 0.5) return true;
  }
  return false;
}

/** Cost of other nets' lanes overlapping ``lo..hi`` at (or near) coordinate ``c``: OVERLAP_HIT plus length each. */
function overlap(lanes: Lanes, c: number, lo: number, hi: number, net: string): number {
  const k = Math.round(c);
  let sum = 0;
  for (let d = -NEAR; d <= NEAR; d++) {
    const list = lanes.get(k + d);
    if (!list) continue;
    for (const l of list) {
      const len = Math.min(hi, l.hi) - Math.max(lo, l.lo);
      // (also end to end: two corners in one point look like a junction)
      if (l.net !== net && len > -0.5) sum += OVERLAP_HIT + Math.max(len, 0);
    }
  }
  return sum;
}

/** Cost of a vertical at ``x`` from ``y1`` to ``y2`` (VERT_HIT when another net runs there). */
function vspan(vert: Lanes, x: number, y1: number, y2: number, net: string): number {
  return blocked(vert, x, Math.min(y1, y2), Math.max(y1, y2), net) ? VERT_HIT : 0;
}

/** Area a wire should not cross: a block body (``hit`` = BLOCK_HIT) or the texts under it. */
export interface Obstacle extends Rect {
  hit: number;
}

const BLOCK_HIT = 300; // crossing a block costs more than a short detour, less than running on another wire
const LABEL_HIT = 120; // crossing the texts under a block
/** Running closer than one grid step to a block (more than a detour costs). Hand-placed wires may. */
const HALO_HIT = 60;

/** Body and label area of a block as obstacles for the router. */
export function blockObstacles(b: BlockData, entry: CatalogEntry | undefined): Obstacle[] {
  if (b.type === FRAME) return []; // areas lie behind everything, wires and blocks may cross them
  const { w, h } = blockSize(entry, b.params, b.comment);
  const [below, id] = textRects(b, entry);
  const out: Obstacle[] = [{ x: b.x, y: b.y, w, h, hit: BLOCK_HIT }];
  if (below) out.push({ ...below, hit: LABEL_HIT });
  if (id) out.push({ ...id, hit: LABEL_HIT / 2 });
  return out;
}

/** Room wires keep from the texts of a block (half a raster step). */
export const TEXT_GAP = GRID;

/**
 * Areas of the texts of a block that wires must not cross, TEXT_GAP around them: the texts under the
 * block (entity, comment; ``undefined`` when there are none) and the id label above it.
 */
export function textRects(b: BlockData, entry: CatalogEntry | undefined): [Rect | undefined, Rect | undefined] {
  if (b.type === FRAME || b.type === NOTE) return [undefined, undefined];
  const { w, h } = blockSize(entry, b.params, b.comment);
  const lb = labelBox(b, w);
  const g = TEXT_GAP;
  const below = lb.h > 8 ? { x: b.x - lb.ext - g, y: b.y + h, w: w + 2 * lb.ext + 2 * g, h: lb.h - 8 + g } : undefined;
  return [below, { x: b.x - g, y: b.y - 14 - g, w: Math.min(w, 60) + 2 * g, h: 12 + g }];
}

const CELL = 100;

/** Obstacles a row or a column runs through, sorted by their start along it. */
interface Strip {
  s: Float64Array; // start along the line
  e: Float64Array; // end along the line
  hit: Float64Array;
  halo: Uint8Array;
  /** Longest obstacle: those starting further before a span's start cannot reach into it. */
  len: number;
}

/** Obstacles, indexed by the rows and columns wires run on for fast lookups. */
class Obstacles {
  readonly list: Obstacle[];
  private halos: Set<Obstacle>;
  /** Obstacles by CELL-wide band of x (for columns) and of y (for rows). */
  private xBands = new Map<number, Obstacle[]>();
  private yBands = new Map<number, Obstacle[]>();
  constructor(list: Obstacle[]) {
    // a margin of one raster step around every block body (the distance Arrange keeps); a wire only
    // touching it over at most one raster step (the stub at its own port, a corner) does not count
    const halos = list
      .filter((o) => o.hit === BLOCK_HIT)
      .map((o) => ({ x: o.x - RASTER, y: o.y - RASTER, w: o.w + 2 * RASTER, h: o.h + 2 * RASTER, hit: HALO_HIT }));
    this.halos = new Set(halos);
    this.list = [...list, ...halos];
    const band = (m: Map<number, Obstacle[]>, k: number, o: Obstacle) => (m.get(k) ?? m.set(k, []).get(k)!).push(o);
    for (const o of this.list) {
      for (let i = Math.floor(o.x / CELL); i <= Math.floor((o.x + o.w) / CELL); i++) band(this.xBands, i, o);
      for (let k = Math.floor(o.y / CELL); k <= Math.floor((o.y + o.h) / CELL); k++) band(this.yBands, k, o);
    }
  }
  private rows = new Map<number, Strip>();
  private cols = new Map<number, Strip>();
  private strip(os: Obstacle[], h: boolean): Strip {
    os.sort(h ? (p, q) => p.x - q.x : (p, q) => p.y - q.y);
    const st: Strip = { s: new Float64Array(os.length), e: new Float64Array(os.length), hit: new Float64Array(os.length), halo: new Uint8Array(os.length), len: 0 };
    os.forEach((o, i) => {
      [st.s[i], st.e[i], st.hit[i], st.halo[i]] = h ? [o.x, o.x + o.w, o.hit, +this.halos.has(o)] : [o.y, o.y + o.h, o.hit, +this.halos.has(o)];
      st.len = Math.max(st.len, st.e[i] - st.s[i]);
    });
    return st;
  }
  private row(y: number): Strip {
    let r = this.rows.get(y);
    if (!r) this.rows.set(y, (r = this.strip((this.yBands.get(Math.floor(y / CELL)) ?? []).filter((o) => o.y + 0.5 < y && y < o.y + o.h - 0.5), true)));
    return r;
  }
  private col(x: number): Strip {
    let c = this.cols.get(x);
    if (!c) this.cols.set(x, (c = this.strip((this.xBands.get(Math.floor(x / CELL)) ?? []).filter((o) => o.x + 0.5 < x && x < o.x + o.w - 0.5), false)));
    return c;
  }
  /** Sum of the hits of the obstacles of ``st`` overlapping ``lo..hi`` (halos only over more than a raster step). */
  private sum(st: Strip, lo: number, hi: number): number {
    const { s, e } = st;
    // skip the obstacles that end before lo: they start more than ``len`` before it
    let [i, j] = [0, s.length];
    const from = lo - st.len - 1;
    while (i < j) {
      const mid = (i + j) >> 1;
      if (s[mid] < from) i = mid + 1;
      else j = mid;
    }
    let sum = 0;
    for (; i < s.length; i++) {
      if (s[i] + 0.5 >= hi) break;
      if (lo < e[i] - 0.5 && (!st.halo[i] || Math.min(hi, e[i]) - Math.max(lo, s[i]) > RASTER + 0.5)) sum += st.hit[i];
    }
    return sum;
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(y: number, x1: number, x2: number): number {
    if (!this.list.length) return 0;
    return x1 < x2 ? this.sum(this.row(y), x1, x2) : this.sum(this.row(y), x2, x1);
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(x: number, y1: number, y2: number): number {
    if (!this.list.length) return 0;
    return y1 < y2 ? this.sum(this.col(x), y1, y2) : this.sum(this.col(x), y2, y1);
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(x1: number, x2: number, y1: number, y2: number): number[] {
    const out = new Set<number>();
    const [lo, hi] = [Math.min(y1, y2) - 200, Math.max(y1, y2) + 200];
    for (const o of this.list)
      if (!this.halos.has(o) && o.x < x2 && x1 < o.x + o.w && o.y < hi && lo < o.y + o.h) {
        out.add(Math.floor(o.y / RASTER) * RASTER - RASTER);
        out.add(Math.ceil((o.y + o.h) / RASTER) * RASTER + RASTER);
      }
    return [...out].sort((p, q) => Math.abs(p - (y1 + y2) / 2) - Math.abs(q - (y1 + y2) / 2)).slice(0, 12);
  }
}

/** Raster lanes, near ones first. */
const LANE_OFFSETS = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((k) => k * RASTER);
const VERT_HIT = 1000; // a vertical on top of another net weighs like a long horizontal overlap
/** Lane offsets for detours: the near ones first, then further out. */
const WIDE_OFFSETS = [...LANE_OFFSETS, ...[1, -1, 3, -3, 5, -5, 7, -7].map((k) => k * GRID)];
const OVERLAP_HIT = 100; // any shared horizontal costs more than a detour
const DOGLEG = 30; // extra cost of a wire with a detour lane
/** Running on a port row another net still has to use (its wire runs there later): a detour is cheaper. */
const RESERVED_HIT = 50;
const TIGHT = 25; // a crossing right next to a corner (its bridge has to merge with the corner): avoid if free, but no detour for it
/** A detour lane or column between the raster lines (always next to port rows on an arranged sheet). */
const OFF_RASTER_HIT = 80;
/** A backward wire crossing another net: more than a crossing next to a corner, less than any unclean lane. */
const CROSS_HIT = 40;
/** A backward wire leaving its output on a vertical of its own although the net already has one. */
const OWN_TRUNK = 10;
/** A backward wire landing on the column right in front of its input: the column one raster further left is preferred at equal crossings (room for the next wire, user hand routing). */
const NEAR_LANDING = 1;
/** A bus on a column backward wires will come in on (see ``landing``), in units of ``pick``: a crossing and a half. */
const LANDING_HIT = 1500;
const LANDING_MAX = 4;
/** A vertical lane closer than this to the input pin it runs to sits on the pin's stub: ranked after crossings, before nearness. */
export const PIN_CLEAR = 2 * RASTER;
const PIN_NEAR = 20;
/** Backward wires that may look for a lane with fewer crossings on every row (per routing; keeps dragging in big, messy plans fast). */
const WIDE_SCANS = 12;
/** Detours that may choose again once all nets are routed (per routing). */
const DOGLEG_REDO = 40;
/** Rows next to obstacles a detour or a backward lane tries during a quick routing (dragging). */
const QUICK_AROUND = 4;

/** 1 for a coordinate between the raster lines. */
const offRaster = (v: number) => (Math.abs(v % RASTER) > 0.5 ? 1 : 0);

/** Grid x positions in ``lo..hi``: those on the raster first, each nearest to ``pref`` first. */
function columnsNear(lo: number, hi: number, pref: number): number[] {
  const out: number[] = [];
  for (let x = Math.ceil(lo / GRID) * GRID; x <= hi; x += GRID) out.push(x);
  return out.sort((p, q) => offRaster(p) - offRaster(q) || Math.abs(p - pref) - Math.abs(q - pref) || q - p);
}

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
 * Preferred bus columns of automatic nets that share a gap with other buses. Nets whose column
 * ranges and vertical spans overlap form a group; the group gets an order without crossings and
 * its buses sit side by side, one raster step apart, centred in the gap. Manual buses keep their
 * column and the automatic ones of the group stay on their side of them, so dragging one bus does
 * not move the others. A net alone keeps the middle (no entry).
 */
function busPrefs(wires: RouteIn[], nets: Map<string, number[]>, stub: number, obstacles: Obstacle[] = []): Map<string, number> {
  interface G {
    net: string;
    lo: number; // vertical span
    hi: number;
    minX: number;
    maxX: number;
    src: number; // output row
    dst: number[]; // input rows
    manual?: number;
  }
  const gs: G[] = [];
  for (const [net, all] of nets) {
    const idx = all.filter((i) => wires[i].y === undefined && wires[i].xa === undefined && wires[i].xb === undefined);
    if (!idx.length) continue;
    const a = wires[idx[0]].a;
    const dst = idx.map((i) => wires[i].b.y);
    const [lo, hi] = [Math.min(a.y, ...dst), Math.max(a.y, ...dst)];
    if (hi - lo < 0.5) continue; // a straight wire needs no column
    const manual = idx.map((i) => wires[i].x).find((x) => x !== undefined);
    const farX = Math.max(...idx.map((i) => wires[i].b.x)) - stub / 2;
    const maxX = Math.min(...idx.map((i) => wires[i].b.x)) - stub / 2;
    // a bus runs right of the blocks and texts its net passes on the way to the target (sources in
    // several columns: the buses of the far ones share the gap behind the nearest column, not the
    // gaps further left)
    const out = a.x + stub / 2;
    const wall = Math.max(out, ...obstacles.filter((o) => o.hit >= LABEL_HIT && o.y < hi && lo < o.y + o.h && o.x + o.w > out && o.x + o.w < maxX).map((o) => o.x + o.w));
    const minX = maxX - wall >= 2 * RASTER ? wall : out;
    gs.push({ net, lo, hi, minX, maxX, src: a.y, dst, manual: manual !== undefined && manual <= farX ? manual : undefined });
  }
  // groups: column ranges and vertical spans overlap
  const parent = gs.map((_, i) => i);
  const root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i])));
  for (let i = 0; i < gs.length; i++)
    for (let j = i + 1; j < gs.length; j++) {
      const [p, q] = [gs[i], gs[j]];
      if (p.minX < q.maxX && q.minX < p.maxX && p.lo < q.hi && q.lo < p.hi) parent[root(i)] = root(j);
    }
  const groups = new Map<number, G[]>();
  gs.forEach((g, i) => (groups.get(root(i)) ?? groups.set(root(i), []).get(root(i))!).push(g));
  const inside = (y: number, g: G) => y > g.lo + 0.5 && y < g.hi - 0.5;
  // crossings when p's bus runs left of q's: q's vertical cuts p's input rows, p's vertical q's output row
  const left = (p: G, q: G) => p.dst.filter((y) => inside(y, q)).length + (inside(q.src, p) ? 1 : 0);
  const prefs = new Map<string, number>();
  for (const members of groups.values()) {
    if (members.length < 2) continue;
    // insert each bus where it adds the fewest crossings (the input order breaks ties)
    members.sort((p, q) => Math.min(...p.dst) - Math.min(...q.dst));
    const order: G[] = [];
    for (const g of members) {
      let best = 0;
      let bestCost = Infinity;
      for (let k = 0; k <= order.length; k++) {
        const cost = order.slice(0, k).reduce((s, o) => s + left(o, g), 0) + order.slice(k).reduce((s, o) => s + left(g, o), 0);
        if (cost < bestCost) [best, bestCost] = [k, cost];
      }
      order.splice(best, 0, g);
    }
    const hi = Math.min(...order.map((g) => g.maxX));
    // the free corridor starts right of the blocks and texts the buses pass (not at the narrowest source),
    // so the buses keep clear of a wider block in the stack
    let lo = Math.min(...order.map((g) => g.minX));
    const [top, bottom] = [Math.min(...order.map((g) => g.lo)), Math.max(...order.map((g) => g.hi))];
    const walls = obstacles.filter((o) => o.hit >= LABEL_HIT && o.y < bottom && top < o.y + o.h && o.x + o.w > lo && o.x + o.w < hi).map((o) => o.x + o.w);
    const wall = Math.max(lo, ...walls);
    if (hi - wall >= (order.length + 1) * RASTER) lo = wall;
    const [first, last] = [Math.ceil(lo / RASTER) * RASTER, Math.floor(hi / RASTER) * RASTER];
    const start = first;
    // the buses between two manual ones (or the gap's edges) move aside only as far as there is room;
    // without room for their order they stay where they are
    const anchors = [{ k: -1, x: first - RASTER }];
    order.forEach((g, k) => g.manual !== undefined && anchors.push({ k, x: g.manual }));
    anchors.push({ k: order.length, x: last + RASTER });
    for (let s = 0; s < anchors.length - 1; s++) {
      const [l, r] = [anchors[s], anchors[s + 1]];
      // raster columns at least one step away from both anchors
      const [from, to] = [Math.floor(l.x / RASTER + 1 + 1e-6) * RASTER, Math.ceil(r.x / RASTER - 1 - 1e-6) * RASTER];
      const fits = from + (r.k - l.k - 2) * RASTER <= to;
      for (let k = l.k + 1; k < r.k; k++) {
        const ideal = start + k * RASTER;
        prefs.set(order[k].net, fits ? Math.min(Math.max(ideal, from + (k - l.k - 1) * RASTER), to - (r.k - k - 1) * RASTER) : ideal);
      }
    }
    // a bus stands right of the blocks its own net passes (sources further right than the others of
    // the group): it and the buses after it move right, as long as all of them still fit in the gap
    if (anchors.length === 2) {
      const xs: number[] = [];
      order.forEach((g, k) => xs.push(Math.max(prefs.get(g.net)!, g.minX > lo ? (Math.floor(g.minX / RASTER + 1e-6) + 1) * RASTER : -Infinity, k ? xs[k - 1] + RASTER : -Infinity)));
      if (xs[xs.length - 1] <= last) order.forEach((g, k) => prefs.set(g.net, xs[k]));
    }
  }
  return prefs;
}

/**
 * Route all wires. Forward wires of one net share a vertical bus (manual ``x`` or an automatic
 * free lane); backward wires loop around with a free horizontal lane. Wires of different nets never
 * run on top of each other. Junction dots mark where a net splits.
 */
export function routeNets(
  wires: RouteIn[],
  stub = 15,
  obstacles: Obstacle[] = [],
  /** Routes taken over unchanged (whole nets only): they only occupy lanes, the others route around them. */
  fixed?: (XY[] | undefined)[],
  /** While dragging (with ``fixed``): skip the second passes and wide searches; the drop routes in full. */
  quick = false,
): { routes: XY[][]; junctions: Junction[] } {
  const obs = new Obstacles(obstacles);
  const vert: Lanes = new Map();
  const horiz: Lanes = new Map();
  const routes: XY[][] = new Array(wires.length);
  const nets = new Map<string, number[]>();
  wires.forEach((w, i) => {
    if (!fixed?.[i] && isForward(w.a, w.b, stub)) (nets.get(w.net) ?? nets.set(w.net, []).get(w.net)!).push(i);
  });
  // corners of routed wires by rounded x, with the direction of their horizontal (s = ±1)
  const corners = new Map<number, { x: number; y: number; s: number; net: string; w?: number }[]>();
  const tightReach = CORNER + HOP - 1;
  const crosses = (y: number, lo: number, hi: number) => y > lo + 1 && y < hi - 1;
  /** Crossings of ``pts`` with other nets right next to a corner (either wire's), times TIGHT. */
  const tight = (net: string, pts: XY[]) => {
    let n = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const c = pts[i];
      for (const o of [pts[i - 1], pts[i + 1]]) {
        if (o.y !== c.y || o.x === c.x) continue;
        const sg = Math.sign(o.x - c.x);
        for (let d = 1; d <= tightReach; d++)
          for (const l of vert.get(Math.round(c.x) + sg * d) ?? []) if (l.net !== net && crosses(c.y, l.lo, l.hi)) n++;
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p.x !== q.x) continue;
      const [lo, hi] = [Math.min(p.y, q.y), Math.max(p.y, q.y)];
      for (let d = -tightReach; d <= tightReach; d++)
        for (const c of corners.get(Math.round(p.x) + d) ?? [])
          if (c.net !== net && c.s === Math.sign(p.x - c.x) && crosses(c.y, lo, hi)) n++;
    }
    return n * TIGHT;
  };
  /** Crossings of ``pts`` with the routed wires of other nets. */
  const crossCount = (net: string, pts: XY[]) => {
    let n = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const h = p.y === q.y;
      const [c, lo, hi] = h ? [p.y, Math.min(p.x, q.x), Math.max(p.x, q.x)] : [p.x, Math.min(p.y, q.y), Math.max(p.y, q.y)];
      const m = h ? vert : horiz;
      const ks = keysOf(m);
      // the lanes strictly inside lo..hi (see ``crosses``)
      for (let j = above(ks, lo + 1); j < ks.length && ks[j] < hi - 1; j++) {
        const ls = m.get(ks[j])!;
        // the wires of a net share its bus and its output row: one crossing, not one per wire
        let seen: string | undefined;
        let more: Set<string> | undefined;
        for (const l of ls) {
          if (l.net === net || l.net === seen || !crosses(c, l.lo, l.hi) || more?.has(l.net)) continue;
          if (seen === undefined) seen = l.net;
          else (more ??= new Set()).add(l.net);
          n++;
        }
      }
    }
    return n;
  };
  /** Enter a routed wire (``w``: its index, for wires that may be taken out again one by one). */
  const lane = (pts: XY[], net: string, w?: number) => {
    for (let i = 1; i < pts.length - 1; i++) {
      const c = pts[i];
      for (const o of [pts[i - 1], pts[i + 1]])
        if (o.y === c.y && o.x !== c.x) {
          const k = Math.round(c.x);
          (corners.get(k) ?? corners.set(k, []).get(k)!).push({ x: c.x, y: c.y, s: Math.sign(o.x - c.x), net, w });
        }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p.x === q.x) addLane(vert, { c: p.x, lo: Math.min(p.y, q.y), hi: Math.max(p.y, q.y), net, w });
      else addLane(horiz, { c: p.y, lo: Math.min(p.x, q.x), hi: Math.max(p.x, q.x), net, w });
    }
  };
  /** Take one wire entered with its index out again. */
  const unlaneWire = (w: number) => {
    for (const m of [vert, horiz]) for (const [k, ls] of m) if (ls.some((l) => l.w === w)) m.set(k, ls.filter((l) => l.w !== w));
    for (const [k, cs] of corners) if (cs.some((c) => c.w === w)) corners.set(k, cs.filter((c) => c.w !== w));
  };
  // the short stubs at every port are fixed, other nets must not run over them
  const stubs = (net?: string) => {
    for (const w of wires) {
      if (net !== undefined && w.net !== net) continue;
      addLane(horiz, { c: w.a.y, lo: w.a.x, hi: w.a.x + stub / 2, net: w.net });
      addLane(horiz, { c: w.b.y, lo: w.b.x - stub / 2, hi: w.b.x, net: w.net });
    }
  };
  stubs();
  fixed?.forEach((pts, i) => {
    if (!pts) return;
    routes[i] = pts;
    lane(pts, wires[i].net);
  });
  /** Take a net's lanes and corners out again (its stubs stay). */
  const unlane = (net: string) => {
    for (const m of [vert, horiz]) for (const [k, ls] of m) m.set(k, ls.filter((l) => l.net !== net));
    for (const [k, cs] of corners) corners.set(k, cs.filter((c) => c.net !== net));
    stubs(net);
  };
  /** Auto buses that can be placed again once all nets are routed. */
  interface Auto {
    net: string;
    x: number;
    lo: number;
    hi: number;
    crossings: () => number;
    fits: (x: number) => boolean;
    place: (x: number) => void;
    again: () => boolean;
  }
  const autos: Auto[] = [];
  /** Wires with a detour that can choose it again (see below). */
  const dogs: (() => boolean)[] = [];
  /** Two crossing buses exchange their columns when that leaves fewer crossings (undone otherwise). */
  const swap = (p: Auto, q: Auto) => {
    const [xp, xq] = [p.x, q.x];
    if (xq < p.lo || xq > p.hi || xp < q.lo || xp > q.hi) return false;
    const before = p.crossings() + q.crossings();
    unlane(q.net);
    let ok = false;
    if (p.fits(xq)) {
      p.place(xq);
      if (q.fits(xp)) {
        q.place(xp);
        ok = p.crossings() + q.crossings() < before;
      }
    }
    if (!ok) {
      p.place(xp);
      q.place(xq);
    }
    return ok;
  };
  // the rows the nets not routed yet will run on: the output row up to the first target, each input
  // row from the output on (where exactly is open, so it only costs a little)
  const reserved: Lanes = new Map();
  const done = new Set<string>();
  for (const [net, idx] of nets) {
    const a = wires[idx[0]].a;
    addLane(reserved, { c: a.y, lo: a.x, hi: Math.min(...idx.map((i) => wires[i].b.x)), net });
    for (const i of idx) addLane(reserved, { c: wires[i].b.y, lo: a.x, hi: wires[i].b.x, net });
  }
  const pending = (net: string, y: number, x1: number, x2: number) => {
    const [lo, hi] = x1 < x2 ? [x1, x2] : [x2, x1];
    let n = 0;
    for (const l of reserved.get(Math.round(y)) ?? []) if (l.net !== net && !done.has(l.net) && l.lo < hi - 0.5 && lo < l.hi - 0.5) n++;
    return n * RESERVED_HIT;
  };
  // nets with the least room between output and first target choose their bus first
  const room = (idx: number[]) => Math.min(...idx.map((i) => wires[i].b.x)) - wires[idx[0]].a.x;
  // with the same room: the ones with the fewest raster columns clear of blocks and texts first (a bus
  // that has to pass a gap between blocks further down, before the others take the columns of that gap)
  const clear = new Map<string, number>();
  for (const [net, idx] of nets) {
    const a = wires[idx[0]].a;
    const ys = idx.map((i) => wires[i].b.y);
    const [lo, hi] = [Math.min(a.y, ...ys), Math.max(a.y, ...ys)];
    let n = 0;
    if (hi - lo > 0.5)
      for (let x = Math.ceil((a.x + stub / 2 + 0.5) / RASTER) * RASTER; x <= room(idx) + a.x - stub / 2 - 0.5; x += RASTER)
        if (obs.v(x, lo, hi) + obs.h(a.y, a.x, x) + idx.reduce((s, i) => s + obs.h(wires[i].b.y, x, wires[i].b.x), 0) === 0) n++;
    clear.set(net, hi - lo > 0.5 ? n : Infinity);
  }
  const order = [...nets].sort(([n1, p], [n2, q]) => room(p) - room(q) || clear.get(n1)! - clear.get(n2)!);
  const prefs = busPrefs(wires, nets, stub, obstacles);
  // the columns right in front of the inputs that backward wires come in on (routed last): one per
  // wire, over the rows these wires pass; buses stay left of them when another column is as good
  const arriving = new Map<number, { n: number; lo: number; hi: number }>();
  for (const [i, w] of wires.entries()) {
    if (isForward(w.a, w.b, stub) || w.xb !== undefined || fixed?.[i]) continue;
    const t = arriving.get(w.b.x) ?? arriving.set(w.b.x, { n: 0, lo: Infinity, hi: -Infinity }).get(w.b.x)!;
    [t.n, t.lo, t.hi] = [t.n + 1, Math.min(t.lo, w.a.y, w.b.y), Math.max(t.hi, w.a.y, w.b.y)];
  }
  const landing = (x: number, lo: number, hi: number) =>
    [...arriving].some(([bx, t]) => x < bx && x > (Math.floor((bx - stub) / RASTER) - Math.min(t.n, LANDING_MAX)) * RASTER + GRID / 2 && t.lo < hi && lo < t.hi);
  const ySpan = (net: string, x: number, y1: number, y2: number) => vspan(vert, x, y1, y2, net) + obs.v(x, y1, y2);
  const xSpan = (net: string, y: number, x1: number, x2: number) =>
    overlap(horiz, y, Math.min(x1, x2), Math.max(x1, x2), net) + obs.h(y, x1, x2) + pending(net, y, x1, x2);
  /** Cheapest forward detour a → (x1, a.y) → (x1, y) → (x2, y) → (x2, b.y) → b. */
  const dogleg = (a: XY, b: XY, net: string, x1s: number[], x2s: number[], ys: number[], best: { cost: number; pts: XY[] }, extra?: (pts: XY[]) => number) => {
    const head = x1s.map((x1) => xSpan(net, a.y, a.x, x1));
    const tail = x2s.map((x2) => xSpan(net, b.y, x2, b.x));
    // lower bounds skip candidates (and their spans) that cannot beat the best one; the order in which
    // the candidates are tried, and so the result, stays the same
    const minHead = Math.min(...head);
    const minTail = Math.min(...tail);
    const down: number[] = new Array(x2s.length);
    for (const y of ys) {
      if (DOGLEG + minHead + minTail >= best.cost) break;
      let minDown = Infinity;
      for (let j = 0; j < x2s.length; j++) minDown = Math.min(minDown, (down[j] = tail[j] + ySpan(net, x2s[j], y, b.y)));
      for (let j1 = 0; j1 < x1s.length; j1++) {
        if (DOGLEG + head[j1] + minDown >= best.cost) continue;
        const x1 = x1s[j1];
        const up = DOGLEG + head[j1] + ySpan(net, x1, a.y, y);
        if (up + minDown >= best.cost) continue;
        for (let j2 = 0; j2 < x2s.length; j2++) {
          const x2 = x2s[j2];
          if (x2 <= x1 || up + down[j2] >= best.cost) continue;
          let cost = up + down[j2] + (b.x - x2 < PIN_CLEAR ? PIN_NEAR : 0) + xSpan(net, y, x1, x2) + OFF_RASTER_HIT * (offRaster(y) + offRaster(x1) + offRaster(x2));
          if (cost >= best.cost) continue;
          const pts = [a, { x: x1, y: a.y }, { x: x1, y }, { x: x2, y }, { x: x2, y: b.y }, b];
          cost += tight(net, pts);
          if (extra && cost < best.cost) cost += extra(pts);
          if (cost < best.cost) best = { cost, pts };
        }
      }
    }
    return best;
  };
  /** Columns for the two verticals of a detour: next to the output and next to the input, raster first. */
  const ends = (cols: number[]): [number[], number[]] => {
    const by = (d: number) => cols.slice().sort((p, q) => offRaster(p) - offRaster(q) || d * (p - q)).slice(0, 6);
    return [by(1), by(-1)];
  };
  const detourYs = (a: XY, b: XY) => {
    const mid = Math.round((a.y + b.y) / 2 / RASTER) * RASTER;
    return quick ? [...LANE_OFFSETS.map((o) => mid + o), ...obs.around(a.x, b.x, a.y, b.y).slice(0, QUICK_AROUND)] : [...WIDE_OFFSETS.map((o) => mid + o), ...obs.around(a.x, b.x, a.y, b.y)];
  };
  for (const [net, all] of order) {
    done.add(net);
    const a = wires[all[0]].a;
    const minX = a.x + stub / 2;
    // wires with a dragged detour segment (y, xa, xb) keep it
    const pinned = all.filter((i) => wires[i].y !== undefined || wires[i].xa !== undefined || wires[i].xb !== undefined);
    for (const i of pinned) {
      const { b, y, xa, xb } = wires[i];
      const [near, far] = ends(columnsNear(minX + 0.5, b.x - stub / 2 - 0.5, a.x));
      const x1s = xa !== undefined ? [Math.max(xa, minX)] : near;
      const x2s = xb !== undefined ? [Math.min(xb, b.x - stub / 2)] : far;
      const xi = snap((a.x + b.x) / 2);
      const fallback = { cost: Infinity, pts: [a, { x: xi, y: a.y }, { x: xi, y: b.y }, b] };
      routes[i] = cleanPoints(dogleg(a, b, net, x1s, x2s, y !== undefined ? [y] : detourYs(a, b), fallback).pts);
      lane(routes[i], net);
    }
    const idx = all.filter((i) => !pinned.includes(i));
    if (!idx.length) continue;
    const minB = Math.min(...idx.map((i) => wires[i].b.x));
    const ys = idx.map((i) => wires[i].b.y);
    const lo = Math.min(a.y, ...ys);
    const hi = Math.max(a.y, ...ys);
    const maxX = minB - stub / 2;
    const manual = idx.map((i) => wires[i].x).find((x) => x !== undefined);
    // each wire's vertical stays left of its own input: past a nearer target the net runs on
    // horizontally along the output row and that target branches off at a junction
    const busPts = (bx: number) =>
      idx.map((i) => {
        const lim = (g: number) => Math.floor((wires[i].b.x - stub / 2) / g) * g;
        const x = bx <= wires[i].b.x - stub / 2 ? bx : Math.max(minX, lim(RASTER) >= minX ? lim(RASTER) : lim(GRID));
        return cleanPoints([a, { x, y: a.y }, { x, y: wires[i].b.y }, wires[i].b]);
      });
    const bus = (bx: number) => {
      busPts(bx).forEach((pts, k) => {
        routes[idx[k]] = pts;
        lane(pts, net);
      });
    };
    // a manual bus stays (it may pass nearer targets); one every target has moved past is placed again
    const farX = Math.max(...idx.map((i) => wires[i].b.x)) - stub / 2;
    if (manual !== undefined && manual <= farX) {
      bus(Math.max(manual, minX));
      continue;
    }
    // one shared bus whose horizontals do not run on top of other nets
    const x0 = snap((a.x + minB) / 2);
    const busCost = (x: number) =>
      (blocked(vert, x, lo, hi, net) ? VERT_HIT : 0) +
      overlap(horiz, a.y, a.x, x, net) +
      obs.h(a.y, a.x, x) +
      obs.v(x, lo, hi) +
      idx.reduce((s, i) => s + overlap(horiz, wires[i].b.y, x, wires[i].b.x, net) + obs.h(wires[i].b.y, x, wires[i].b.x), 0);
    const pick = () => {
      // near the moved manual bus, else at its place among the neighbouring buses, else the middle
      const pref = manual !== undefined ? maxX : (prefs.get(net) ?? x0);
      const frees = columnsNear(minX + 0.5, maxX - 0.5, pref).filter((x) => busCost(x) === 0);
      // of the good columns the one with the fewest crossings (raster and nearness break ties)
      const good = frees.filter((x) => busPts(x).every((pts) => tight(net, pts) === 0));
      const costs = new Map<number, number>();
      const cross = (x: number) => {
        let v = costs.get(x);
        if (v === undefined) costs.set(x, (v = crossAt(x)));
        return v;
      };
      const crossAt = (x: number) =>
        busPts(x).reduce((n, pts) => n + 1000 * crossCount(net, pts), 0) +
        idx.reduce((r, i) => r + pending(net, wires[i].b.y, x, wires[i].b.x), 0) +
        pending(net, a.y, a.x, x) +
        (landing(x, lo, hi) ? LANDING_HIT : 0) +
        idx.reduce((r, i) => r + (wires[i].b.x - x < PIN_CLEAR ? PIN_NEAR : 0), 0);
      return good.length ? good.reduce((b, x) => (cross(x) < cross(b) ? x : b)) : frees[0];
    };
    const free = pick();
    if (free !== undefined) {
      bus(free);
      // crossing buses are placed again once all nets are routed (move before bridging)
      const auto: Auto = {
        net,
        x: free,
        lo: minX,
        hi: maxX,
        crossings: () => idx.reduce((n, i) => n + crossCount(net, routes[i]), 0),
        fits: (x) => busCost(x) === 0 && busPts(x).every((pts) => tight(net, pts) === 0),
        place: (x) => {
          unlane(net);
          bus(x);
          auto.x = x;
        },
        again: () => {
          const before = auto.crossings();
          if (!before) return false;
          const x = pick(); // own lanes do not count against it
          if (x === undefined || busPts(x).reduce((n, pts) => n + crossCount(net, pts), 0) >= before) return false;
          auto.place(x);
          return true;
        },
      };
      autos.push(auto);
      continue;
    }
    // otherwise each wire on its own: trunk along the output row, drop near the target,
    // or a detour lane when both rows are taken
    for (const i of idx) {
      const b = wires[i].b;
      const xi = snap((a.x + b.x) / 2);
      const cols = columnsNear(minX + 0.5, b.x - stub / 2 - 0.5, xi);
      let best: { cost: number; pts: XY[] } = { cost: Infinity, pts: [a, { x: xi, y: a.y }, { x: xi, y: b.y }, b] };
      for (const x of cols) {
        let cost = xSpan(net, a.y, a.x, x) + ySpan(net, x, a.y, b.y) + xSpan(net, b.y, x, b.x);
        const pts = [a, { x, y: a.y }, { x, y: b.y }, b];
        if (cost < best.cost) cost += tight(net, pts);
        if (cost < best.cost) best = { cost, pts };
        if (cost === 0) break;
      }
      if (best.cost > 0) {
        const [near, far] = ends(cols);
        best = dogleg(a, b, net, near, far, detourYs(a, b), best);
        // still on top of another net: try every column and every raster row in between (rare, so the
        // wider search stays cheap)
        if (best.cost >= OVERLAP_HIT && !quick) {
          const rows: number[] = [];
          for (let y = Math.ceil(Math.min(a.y, b.y) / RASTER) * RASTER; y <= Math.max(a.y, b.y); y += RASTER) rows.push(y);
          const raster = cols.filter((x) => !offRaster(x));
          best = dogleg(a, b, net, raster, raster, rows, best);
        }
      }
      routes[i] = cleanPoints(best.pts);
      lane(routes[i], net, i);
      if (best.pts.length === 6) {
        // detours are chosen one after the other without knowing the later ones: once everything is routed they
        // choose again with the crossings counted (the order of the columns in front of a block, for instance)
        const [near, far] = ends(cols);
        dogs.push(() => {
          const old = routes[i];
          const before = crossCount(net, old);
          if (!before) return false;
          unlaneWire(i);
          // the candidates share their segments: each one is counted once (crossCount adds up per segment)
          const memo = new Map<string, number>();
          // the middle lanes differ for every candidate: per row the verticals of other nets it would cut,
          // as running sums by x (same count as crossCount)
          const [L, R] = [Math.min(...near), Math.max(...far)];
          const rows = new Map<number, { ks: number[]; pre: number[] }>();
          const hCount = (y: number, lo: number, hi: number) => {
            let r = rows.get(y);
            if (!r) {
              r = { ks: [], pre: [0] };
              const all = keysOf(vert);
              for (let j = above(all, L); j < all.length && all[j] < R; j++) {
                const nets = new Set<string>();
                for (const l of vert.get(all[j])!) if (l.net !== net && crosses(y, l.lo, l.hi)) nets.add(l.net);
                if (nets.size) {
                  r.ks.push(all[j]);
                  r.pre.push(r.pre[r.pre.length - 1] + nets.size);
                }
              }
              rows.set(y, r);
            }
            const [i0, i1] = [above(r.ks, lo + 1), atLeast(r.ks, hi - 1)];
            return i1 > i0 ? r.pre[i1] - r.pre[i0] : 0;
          };
          const n = (pts: XY[]) => {
            let sum = 0;
            for (let s = 0; s < pts.length - 1; s++) {
              const [p, q] = [pts[s], pts[s + 1]];
              if (p.y === q.y && p.x !== q.x && Math.min(p.x, q.x) >= L && Math.max(p.x, q.x) <= R) {
                sum += hCount(p.y, Math.min(p.x, q.x), Math.max(p.x, q.x));
                continue;
              }
              const k = `${p.x}|${p.y}|${q.x}|${q.y}`;
              let v = memo.get(k);
              if (v === undefined) memo.set(k, (v = crossCount(net, [p, q])));
              sum += v;
            }
            return sum;
          };
          const r = dogleg(a, b, net, near, far, detourYs(a, b), { cost: Infinity, pts: old }, (pts) => CROSS_HIT * n(pts));
          const now = r.cost < Infinity ? n(r.pts) : before;
          if (now < before && r.cost - CROSS_HIT * now < OVERLAP_HIT) {
            routes[i] = cleanPoints(r.pts);
            lane(routes[i], net, i);
            return true;
          }
          lane(old, net, i);
          return false;
        });
      }
    }
  }
  for (let budget = DOGLEG_REDO, round = 0, moved = true; !quick && round < 2 && moved; round++) {
    moved = false;
    for (const redo of dogs) if (budget > 0) (budget--, (moved = redo() || moved));
  }
  // move crossing buses to a column with fewer crossings now that every net is known; bridges stay
  // only where no move helps
  let budget = 300; // swap tries, keeps dragging in big plans fast
  for (let round = 0; !quick && round < 3; round++) {
    let moved = false;
    for (const t of autos) moved = t.again() || moved;
    for (const p of autos)
      for (const q of autos)
        if (p !== q && budget > 0 && p.crossings() > 0 && q.crossings() > 0) {
          budget--;
          if (swap(p, q)) moved = true;
        }
    if (!moved) break;
  }
  // backward wires loop around: of the clean lanes the one with the fewest crossings; the wires of one
  // net share the vertical at their output
  const shifts = [0, 1, 2, 3];
  const placed: { n: number; cost: number }[] = [];
  let wide = quick ? 0 : WIDE_SCANS;
  const backward = (i: number): { n: number; cost: number } => {
    const { a, b, net, y: manualY, xa, xb } = wires[i];
    const pts = wirePoints(a, b, stub);
    // automatic lanes stay on the raster, so neighbouring wires keep at least one raster step apart
    const x1 = Math.ceil(pts[1].x / RASTER) * RASTER;
    const x2near = Math.floor(pts[3].x / RASTER) * RASTER;
    const mid = Math.round(pts[2].y / RASTER) * RASTER;
    // the verticals the net already has at its output (its bus, an earlier backward wire)
    const trunks = new Set<number>();
    wires.forEach((w, j) => {
      const r = routes[j];
      if (j !== i && r && w.net === net && r.length > 3 && r[1].y === a.y && r[2].x === r[1].x && r[1].x >= a.x + stub / 2) trunks.add(r[1].x);
    });
    // manual verticals: source side stays right of the output, target side left of the input
    // automatic ones move a little outwards when another net already runs there
    const x1s = xa !== undefined ? [Math.max(xa, a.x + stub / 2)] : [...new Set([...shifts.map((k) => x1 + k * RASTER), ...trunks])];
    const x2s = xb !== undefined ? [Math.min(xb, b.x - stub / 2)] : shifts.map((k) => x2near - k * RASTER);
    const ys =
      manualY !== undefined
        ? [manualY]
        : quick
          ? [...LANE_OFFSETS.map((o) => mid + o), ...obs.around(Math.min(a.x, b.x) - stub, Math.max(a.x, b.x) + stub, a.y, b.y).slice(0, QUICK_AROUND)]
          : [...WIDE_OFFSETS.map((o) => mid + o), ...obs.around(Math.min(a.x, b.x) - stub, Math.max(a.x, b.x) + stub, a.y, b.y)];
    const path = (x1: number, x2: number, y: number) => [a, { x: x1, y: a.y }, { x: x1, y }, { x: x2, y }, { x: x2, y: b.y }, b];
    let best = { cost: Infinity, rank: Infinity, n: 0, x1: x1s[0], x2: x2s[0], y: ys[0] };
    // the parts of the candidates repeat (4 x 4 columns per row): each one is worked out once
    const head = x1s.map((x1) => overlap(horiz, a.y, a.x, x1, net) + obs.h(a.y, a.x, x1));
    const tail = x2s.map((x2) => overlap(horiz, b.y, x2, b.x, net) + obs.h(b.y, x2, b.x));
    const cutA = x1s.map((x1) => crossCount(net, [a, { x: x1, y: a.y }]));
    const cutB = x2s.map((x2) => crossCount(net, [{ x: x2, y: b.y }, b]));
    /** Per row: the verticals' costs and crossings (crossings worked out when first asked for, NaN before). */
    const perRow = new Map<number, { up: number[]; down: number[]; cu: Float64Array; cd: Float64Array }>();
    const rowOf = (y: number) => {
      let r = perRow.get(y);
      if (!r)
        perRow.set(y, (r = {
          up: x1s.map((x1) => vspan(vert, x1, a.y, y, net) + obs.v(x1, a.y, y)),
          down: x2s.map((x2) => vspan(vert, x2, y, b.y, net) + obs.v(x2, y, b.y)),
          cu: new Float64Array(x1s.length).fill(NaN),
          cd: new Float64Array(x2s.length).fill(NaN),
        }));
      return r;
    };
    // the verticals of other nets a lane on row y would cross, by x (a net's bus once)
    const [left, right] = [Math.min(...x1s, ...x2s), Math.max(...x1s, ...x2s)];
    const rowCuts = new Map<number, number[]>();
    const laneCuts = (y: number, x1: number, x2: number) => {
      let xs = rowCuts.get(y);
      if (!xs) {
        rowCuts.set(y, (xs = []));
        const ks = keysOf(vert);
        for (let j = above(ks, left + 1); j < ks.length && ks[j] < right - 1; j++) {
          const k = ks[j];
          const ls = vert.get(k)!;
          const seen = new Set<string>();
          for (const l of ls)
            if (l.net !== net && !seen.has(l.net) && crosses(y, l.lo, l.hi)) {
              seen.add(l.net);
              xs.push(k);
            }
        }
      }
      const [lo, hi] = [Math.min(x1, x2), Math.max(x1, x2)];
      let n = 0;
      for (const x of xs) if (crosses(x, lo, hi)) n++;
      return n;
    };
    const scan = (rows: number[]) => {
      for (const y of rows) {
        const r = rowOf(y);
        for (let j1 = 0; j1 < x1s.length; j1++) {
          const x1 = x1s[j1];
          for (let j2 = 0; j2 < x2s.length; j2++) {
            const x2 = x2s[j2];
            const cost =
              head[j1] + r.up[j1] + overlap(horiz, y, Math.min(x1, x2), Math.max(x1, x2), net) + obs.h(y, x1, x2) + r.down[j2] + tail[j2] + OFF_RASTER_HIT * offRaster(y);
            if (cost > best.cost) continue;
            // of the clean lanes: few crossings, none right next to a corner, no second vertical at the output
            if (Number.isNaN(r.cu[j1])) r.cu[j1] = crossCount(net, [{ x: x1, y: a.y }, { x: x1, y }]);
            if (Number.isNaN(r.cd[j2])) r.cd[j2] = crossCount(net, [{ x: x2, y }, { x: x2, y: b.y }]);
            const n = cutA[j1] + r.cu[j1] + laneCuts(y, x1, x2) + r.cd[j2] + cutB[j2];
            if (cost === best.cost && CROSS_HIT * n >= best.rank) continue;
            const rank = CROSS_HIT * n + tight(net, path(x1, x2, y)) + (trunks.size && !trunks.has(x1) ? OWN_TRUNK : 0) + (x2 === x2near ? NEAR_LANDING : 0) + (b.x - x2 < PIN_CLEAR ? PIN_NEAR : 0);
            if (cost < best.cost || rank < best.rank) best = { cost, rank, n, x1, x2, y };
            if (cost === 0 && rank === 0) return true;
          }
        }
      }
      return false;
    };
    if (!scan(ys) && manualY === undefined && best.n > 0 && wide-- > 0) {
      // crossings left: every raster row between the two ports (same length), the near ones first
      const rows: number[] = [];
      for (let y = Math.ceil((Math.min(a.y, b.y) + RASTER) / RASTER) * RASTER; y <= Math.max(a.y, b.y) - RASTER; y += RASTER) if (!ys.includes(y)) rows.push(y);
      scan(rows.sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid)));
    }
    routes[i] = cleanPoints(path(best.x1, best.x2, best.y));
    lane(routes[i], net, i);
    return (placed[i] = best);
  };
  const back: number[] = [];
  wires.forEach((w, i) => {
    if (routes[i]) return;
    if (backward(i).n > 0 && w.y === undefined && w.xa === undefined && w.xb === undefined) back.push(i);
  });
  // the ones that still cross choose again now that all the others are known
  for (let round = 0, moved = back.length > 0; !quick && round < 2 && moved; round++) {
    moved = false;
    for (const i of back) {
      const before = routes[i];
      unlaneWire(i);
      backward(i);
      moved ||= before.length !== routes[i].length || before.some((p, k) => p.x !== routes[i][k].x || p.y !== routes[i][k].y);
    }
  }
  // two that cross each other choose in the other order (the one placed first could not make room
  // for the second): loops around the same blocks then lie inside each other
  const segCross = (p: XY[], q: XY[]) => {
    for (let s = 0; s < p.length - 1; s++)
      for (let t = 0; t < q.length - 1; t++) {
        const [h1, h2, v1, v2] = p[s].y === p[s + 1].y ? [p[s], p[s + 1], q[t], q[t + 1]] : [q[t], q[t + 1], p[s], p[s + 1]];
        if (h1.y !== h2.y || v1.x !== v2.x) continue;
        if (crosses(v1.x, Math.min(h1.x, h2.x), Math.max(h1.x, h2.x)) && crosses(h1.y, Math.min(v1.y, v2.y), Math.max(v1.y, v2.y))) return true;
      }
    return false;
  };
  let pairs = quick ? 0 : 6; // tries, keeps dragging fast
  for (let p = 0; p < back.length; p++)
    for (let q = p + 1; q < back.length && pairs > 0; q++) {
      const [i, j] = [back[p], back[q]];
      if (wires[i].net === wires[j].net || !segCross(routes[i], routes[j])) continue;
      pairs--;
      const count = () => crossCount(wires[i].net, routes[i]) + crossCount(wires[j].net, routes[j]);
      const [before, dirt, ri, rj, pi, pj] = [count(), placed[i].cost + placed[j].cost, routes[i], routes[j], placed[i], placed[j]];
      unlaneWire(i);
      unlaneWire(j);
      backward(j);
      backward(i);
      if (count() < before && placed[i].cost + placed[j].cost <= dirt) continue;
      [placed[i], placed[j]] = [pi, pj];
      unlaneWire(i);
      unlaneWire(j);
      routes[i] = ri;
      routes[j] = rj;
      lane(ri, wires[i].net, i);
      lane(rj, wires[j].net, j);
    }
  return { routes, junctions: findJunctions(wires.map((w) => w.net), routes) };
}

export interface WireOverlap {
  /** "h": horizontal segments on the same y, "v": verticals on the same x. */
  dir: "h" | "v";
  /** Fixed coordinate and overlapping range. */
  c: number;
  lo: number;
  hi: number;
}

/** Segments of different nets that run on top of each other (closer than ``min``). */
export function wireOverlaps(routes: XY[][], nets: string[], min = GRID / 2): WireOverlap[] {
  const segs = routes.flatMap((pts, n) => pts.slice(1).map((q, i) => ({ net: nets[n], p: pts[i], q })));
  const out: WireOverlap[] = [];
  for (let i = 0; i < segs.length; i++)
    for (let j = i + 1; j < segs.length; j++) {
      const [s, t] = [segs[i], segs[j]];
      if (s.net === t.net) continue;
      const h = s.p.y === s.q.y && t.p.y === t.q.y && Math.abs(s.p.y - t.p.y) < min;
      const v = !h && s.p.x === s.q.x && t.p.x === t.q.x && Math.abs(s.p.x - t.p.x) < min;
      if (!h && !v) continue;
      const k = h ? "x" : "y";
      const lo = Math.max(Math.min(s.p[k], s.q[k]), Math.min(t.p[k], t.q[k]));
      const hi = Math.min(Math.max(s.p[k], s.q[k]), Math.max(t.p[k], t.q[k]));
      if (hi - lo > 0.5) out.push({ dir: h ? "h" : "v", c: h ? s.p.y : s.p.x, lo, hi });
    }
  return out;
}

export interface WireHit {
  dir: "h" | "v";
  /** Fixed coordinate of the segment. */
  c: number;
  r: Rect;
  id: string;
  /** Index of the route. */
  n: number;
}

/**
 * Wire segments that run closer than ``margin`` to (or through) a block they do not connect, over more
 * than ``margin``. ``ends`` = source and target block id of each route. Another target of the same net
 * (``nets``) only counts as connected where the segment is shared with the route to that target.
 */
export function wiresNearBlocks(
  routes: XY[][],
  nets: string[],
  ends: [string, string][],
  blocks: { id: string; r: Rect }[],
  margin = GRID,
): WireHit[] {
  // routes of each net by target block
  const toBlock = new Map<string, number[]>();
  nets.forEach((net, n) => {
    const k = `${net}|${ends[n][1]}`;
    (toBlock.get(k) ?? toBlock.set(k, []).get(k)!).push(n);
  });
  /** A route of ``net`` to block ``id`` runs along the whole of ``lo..hi`` on line ``c``. */
  const shared = (net: string, id: string, h: boolean, c: number, lo: number, hi: number) =>
    (toBlock.get(`${net}|${id}`) ?? []).some((m) => {
      const pts = routes[m];
      for (let i = 0; i < pts.length - 1; i++) {
        const [p, q] = [pts[i], pts[i + 1]];
        if (h ? p.y !== q.y || Math.abs(p.y - c) > 0.5 : p.x !== q.x || Math.abs(p.x - c) > 0.5) continue;
        const [a, b] = h ? [Math.min(p.x, q.x), Math.max(p.x, q.x)] : [Math.min(p.y, q.y), Math.max(p.y, q.y)];
        if (a <= lo + 0.5 && hi - 0.5 <= b) return true;
      }
      return false;
    });
  const out: WireHit[] = [];
  for (let n = 0; n < routes.length; n++) {
    const pts = routes[n];
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const h = p.y === q.y;
      for (const { id, r } of blocks) {
        if (id === ends[n][0] || id === ends[n][1]) continue;
        const [x0, x1, y0, y1] = [r.x - margin, r.x + r.w + margin, r.y - margin, r.y + r.h + margin];
        const [lo, hi] = h
          ? [Math.max(Math.min(p.x, q.x), x0), Math.min(Math.max(p.x, q.x), x1)]
          : [Math.max(Math.min(p.y, q.y), y0), Math.min(Math.max(p.y, q.y), y1)];
        const near = (h ? y0 + 0.5 < p.y && p.y < y1 - 0.5 : x0 + 0.5 < p.x && p.x < x1 - 0.5) && hi - lo > margin + 0.5;
        if (near && !shared(nets[n], id, h, h ? p.y : p.x, lo, hi)) out.push({ dir: h ? "h" : "v", c: h ? p.y : p.x, r, id, n });
      }
    }
  }
  return out;
}

/** First wire segment closer than one grid step to (or through) a block it does not connect. */
export function wireNearBlock(
  routes: XY[][],
  nets: string[],
  ends: [string, string][],
  blocks: { id: string; r: Rect }[],
): WireHit | undefined {
  return wiresNearBlocks(routes, nets, ends, blocks)[0];
}

/** Wire segments that cross one of ``areas`` (e.g. the texts of blocks, see ``textRects``). */
export function wiresThrough(routes: XY[][], areas: { id: string; r: Rect }[]): WireHit[] {
  const out: WireHit[] = [];
  routes.forEach((pts, n) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const h = p.y === q.y;
      for (const { id, r } of areas) {
        const hit = h
          ? r.y + 0.5 < p.y && p.y < r.y + r.h - 0.5 && Math.max(p.x, q.x) > r.x + 0.5 && Math.min(p.x, q.x) < r.x + r.w - 0.5
          : r.x + 0.5 < p.x && p.x < r.x + r.w - 0.5 && Math.max(p.y, q.y) > r.y + 0.5 && Math.min(p.y, q.y) < r.y + r.h - 0.5;
        if (hit) out.push({ dir: h ? "h" : "v", c: h ? p.y : p.x, r, id, n });
      }
    }
  });
  return out;
}

/** Wire segments between the raster lines (their fixed coordinate is not on the raster). */
export function offRasterSegments(routes: XY[][]): { dir: "h" | "v"; c: number }[] {
  const out: { dir: "h" | "v"; c: number }[] = [];
  for (const pts of routes)
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p.y === q.y && p.x !== q.x && offRaster(p.y)) out.push({ dir: "h", c: p.y });
      else if (p.x === q.x && p.y !== q.y && offRaster(p.x)) out.push({ dir: "v", c: p.x });
    }
  return out;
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
export function findHops(lines: { pts: XY[]; net: string }[], h = HOP, r = CORNER, only?: (i: number) => boolean): number[][][] {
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
  // (``only``: the lines to work out; the others get no hops, the caller keeps their old ones)
  return lines.map(({ pts, net }, li) => {
    const out: number[][] = pts.slice(0, -1).map(() => []);
    if (only && !only(li)) return out;
    const dir = (i: number) => (pts[i].y === pts[i + 1].y ? Math.sign(pts[i + 1].x - pts[i].x) : 0);
    // a straight run may consist of several collinear segments: its hops are found over the whole
    // run (a point without a bend is no corner) and then handed to the segment they lie on
    for (let i = 0; i < pts.length - 1; ) {
      const d = dir(i);
      let j = i;
      while (d && j + 1 < pts.length - 1 && dir(j + 1) === d) j++;
      if (!d) {
        i++;
        continue;
      }
      const [a, b] = [pts[i], pts[j + 1]];
      // next to a corner the hop merges with it (see hopPlan), so it may come closer than to a port
      const near = (k: number) => (k > 0 && k < pts.length - 1 ? MERGE_MIN : r + h);
      const [kl, kh] = d > 0 ? [i, j + 1] : [j + 1, i];
      const lo = Math.min(a.x, b.x) + near(kl);
      const hi = Math.max(a.x, b.x) - near(kh);
      const xs: number[] = [];
      for (let k = first(lo); k < verts.length && verts[k].x < hi; k++) {
        const v = verts[k];
        if (v.net !== net && a.y > v.y1 + 1 && a.y < v.y2 - 1) xs.push(v.x);
      }
      xs.sort((p, q) => d * (p - q));
      // drop hops that would overlap the previous one
      for (const [k, x] of xs.entries()) {
        if (k > 0 && Math.abs(x - xs[k - 1]) <= 2 * h) continue;
        let s = i;
        while (s < j && d * (x - pts[s + 1].x) > 0) s++;
        out[s].push(x);
      }
      i = j + 1;
    }
    return out;
  });
}

/** Crossings so close to a corner that the bridge has to merge with it: corner x and crossing x. */
export function tightCrossings(routes: XY[][], nets: string[], h = HOP, r = CORNER): { corner: number; x: number }[] {
  const lines = routes.map((pts, i) => ({ pts, net: nets[i] }));
  const hops = findHops(lines, h, r);
  const out: { corner: number; x: number }[] = [];
  lines.forEach(({ pts }, i) =>
    hops[i].forEach((xs, s) => {
      const [a, b] = [pts[s], pts[s + 1]];
      for (const x of xs)
        if (s > 0 && pts[s - 1].x === a.x && Math.abs(x - a.x) < r + h) out.push({ corner: a.x, x });
        else if (s + 1 < pts.length - 1 && pts[s + 2].x === b.x && Math.abs(b.x - x) < r + h) out.push({ corner: b.x, x });
    }),
  );
  return out;
}

/**
 * SVG path through ``pts`` with rounded corners (radius limited by segment lengths) and optional hops.
 * Corners at points in ``sharp`` (``"x,y"``, e.g. junction dots) stay square so branches meet the dot exactly.
 */
export function roundedPath(pts: XY[], r = CORNER, hops?: number[][], h = HOP, sharp?: ReadonlySet<string>): string {
  const clean = cleanPoints(pts);
  if (clean.length < 2) return "";
  const plan = hopPlan(clean, hops, r, h);
  let d = `M${clean[0].x} ${clean[0].y}`;
  const jump = (seg: number) => {
    for (const hp of plan.segs[seg] ?? []) d += hp.lead + hp.arc;
  };
  for (let i = 1; i < clean.length - 1; i++) {
    jump(i - 1);
    const [p, c, n] = [clean[i - 1], clean[i], clean[i + 1]];
    const lin = Math.hypot(c.x - p.x, c.y - p.y);
    const lout = Math.hypot(n.x - c.x, n.y - c.y);
    const rr = Math.min(r, lin / 2, lout / 2);
    if ((p.x === c.x && c.x === n.x) || (p.y === c.y && c.y === n.y)) continue; // no bend: a hop may span it
    if (rr <= 0 || sharp?.has(`${c.x},${c.y}`) || plan.merged.has(i)) {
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

/** Closest a hop may come to a corner it merges with. */
const MERGE_MIN = 3;

interface HopDraw {
  /** Crossing x. */
  x: number;
  /** Line to the arc's start (``L..``), then the arc (``A..``) from there. */
  lead: string;
  arc: string;
  from: XY;
  /** Ellipse of the arc and which way it bulges (true = up). */
  rx: number;
  ry: number;
  sweep: 0 | 1;
}

/**
 * How each hop is drawn. A hop closer than ``r + h`` to a corner merges with it: the arc starts
 * (or ends) right at the corner, as a half circle that continues the vertical smoothly, bulging the
 * way the vertical runs. Such corners (``merged``, point index) are not rounded.
 */
function hopPlan(clean: XY[], hops: number[][] | undefined, r: number, h: number): { segs: HopDraw[][]; merged: Set<number> } {
  const merged = new Set<number>();
  const segs = clean.slice(0, -1).map((a, seg) => {
    const b = clean[seg + 1];
    const xs = hops?.[seg];
    if (!xs?.length || a.y !== b.y) return [];
    const dir = Math.sign(b.x - a.x);
    const sweepFor = (up: boolean): 0 | 1 => ((dir > 0) === up ? 1 : 0);
    const out: HopDraw[] = [];
    xs.forEach((x, k) => {
      const atStart = k === 0 && seg > 0 && clean[seg - 1].x === a.x && Math.abs(x - a.x) < r + h;
      const atEnd = !atStart && k === xs.length - 1 && seg + 1 < clean.length - 1 && clean[seg + 2].x === b.x && Math.abs(b.x - x) < r + h;
      if (atStart) {
        const up = clean[seg - 1].y > a.y; // the vertical comes up into the corner
        const to = x + dir * h;
        merged.add(seg);
        const rx = Math.abs(to - a.x) / 2;
        out.push({ x, lead: `L${a.x} ${a.y}`, from: a, rx, ry: rx, sweep: sweepFor(up), arc: `A${rx} ${rx} 0 0 ${sweepFor(up)} ${to} ${a.y}` });
      } else if (atEnd) {
        const up = clean[seg + 2].y < b.y; // the vertical leaves the corner upwards
        const from = { x: x - dir * h, y: a.y };
        merged.add(seg + 1);
        const rx = Math.abs(b.x - from.x) / 2;
        out.push({ x, lead: `L${from.x} ${from.y}`, from, rx, ry: rx, sweep: sweepFor(up), arc: `A${rx} ${rx} 0 0 ${sweepFor(up)} ${b.x} ${b.y}` });
      } else {
        const from = { x: x - dir * h, y: a.y };
        out.push({ x, lead: `L${from.x} ${from.y}`, from, rx: h, ry: h, sweep: sweepFor(true), arc: `A${h} ${h} 0 0 ${sweepFor(true)} ${x + dir * h} ${a.y}` });
      }
    });
    return out;
  });
  return { segs, merged };
}

/** Only the hop arcs of a wire (same geometry as in ``roundedPath``), for the bridge overlay. */
export function hopArcs(pts: XY[], hops?: number[][], h = HOP, r = CORNER): string {
  return hopBridges(pts, hops, h, r).arc;
}

/**
 * Background strokes under the top of each hop arc: they cut a small gap into the crossing wire
 * so the bridge reads as passing over it. Only the part of the arc within ``h·cos(deg)`` of the
 * crossing, so the wire carrying the hop is not touched at the arc's feet, even when highlighted (3 px).
 */
export function hopGaps(pts: XY[], hops?: number[][], h = HOP, deg = 50, r = CORNER): string {
  return hopBridges(pts, hops, h, r, deg).gap;
}

/**
 * ``+v.toFixed(2)`` without the string round trip: away from a tie the nearest hundredth is the same,
 * and m / 100 is the double nearest to it, as parsing the string gives (a tie takes toFixed itself).
 */
function fixed2(v: number): number {
  if (Number.isInteger(v)) return v;
  const c = v * 100;
  const m = Math.round(c);
  return Math.abs(Math.abs(c - Math.trunc(c)) - 0.5) > 1e-6 ? m / 100 : +v.toFixed(2);
}

/** The bridge arcs (see hopArcs) and their gaps (see hopGaps) of one line, from one hop plan. */
export function hopBridges(pts: XY[], hops?: number[][], h = HOP, r = CORNER, deg = 50): { arc: string; gap: string } {
  if (!hops?.some((xs) => xs?.length)) return { arc: "", gap: "" };
  const clean = cleanPoints(pts);
  const half = h * Math.cos((deg * Math.PI) / 180);
  const f = fixed2;
  let arc = "";
  let gap = "";
  for (const hp of hopPlan(clean, hops, r, h).segs.flat()) {
    arc += `M${hp.from.x} ${hp.from.y}${hp.arc}`;
    // the ellipse's centre lies on the wire; its x range is from.x .. from.x ± 2·rx
    const dir = hp.sweep === 1 ? 1 : -1; // (dir > 0) === up for a bulge upwards
    const sign = Math.sign(hp.x - hp.from.x) || 1;
    const cx = hp.from.x + sign * hp.rx;
    const up = (sign > 0) === (dir > 0);
    const pt = (x: number) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / hp.rx));
      return { x, y: hp.from.y + (up ? -1 : 1) * hp.ry * Math.sqrt(1 - u * u) };
    };
    const p = pt(hp.x - sign * half);
    const q = pt(hp.x + sign * half);
    gap += `M${f(p.x)} ${f(p.y)}A${hp.rx} ${hp.ry} 0 0 ${hp.sweep} ${f(q.x)} ${f(q.y)}`;
  }
  return { arc, gap };
}

export function normalizeRect(x1: number, y1: number, x2: number, y2: number): Rect {
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
}

/** ``inner`` lies completely inside ``outer``. */
export function containsRect(outer: Rect, inner: Rect): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function contains(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
