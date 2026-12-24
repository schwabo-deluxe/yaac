/**
 * Editor controller: model + history + selection + viewport + pointer gestures.
 * Works in screen coordinates relative to the canvas; no DOM access, fully testable.
 */

import type { CentralLink } from "./central";
import { t } from "../i18n";
import { copy, parseClipboard, pasteCommand, type ClipboardData } from "./clipboard";
import {
  AREA_IN,
  AREA_OUT,
  blockObstacles,
  blockRect,
  blockSize,
  FRAME,
  frameSize,
  GRID,
  nearestOnPolyline,
  normalizeRect,
  NOTE,
  ports,
  PIN_CLEAR,
  RASTER,
  wireOverlaps,
  routeNets,
  snap,
  textRects,
  type Junction,
  type Rect,
  type XY,
} from "./geometry";
import { AddBlocks, blockIdError, History, MoveBlocks, PlanModel, RemoveBlocks, RenameBlock, sameWire, type Catalog, type Command } from "./plan-model";
import { constantCommand, SetPlanSettings, UpdateBlock, type BlockPatch, type PlanSettings, inputCountCommand } from "./params";
import { approachY, commutativePorts, composeSwaps, crossings, inputSwaps, inverseSwaps, permutations, PermuteInputs, type InputSwap } from "./commute";
import { freeSpot } from "./free-spot";
import { bestFirst, fitFrame, frameAnchor, layoutMissing, lazyVariants, onRaster, posKey, problems, SetPositions, type Positions } from "./layout";
import { collapsedView, frameContents, frameOwners, isCollapsed, portKey, standIn, type CollapsedView } from "./frames";
import { Selection } from "./selection";
import { splitCrossSheetCommand } from "./cross-sheet";
import { jumpToWires, wiresToJumps } from "./jumps";
import { crossingWires, mergeRefs, MoveToSheet, newSheetId, RenameRefs, SetSheets, sheetOf, sheetOn, sheetsOf, withSheetOn, type RefRename } from "./sheets";
import type { BlockData, CatalogEntry, PlanData, PortType, RefInfo, SnippetData, Value, WireData } from "./types";
import {
  Batch,
  ChangeWires,
  checkConnection,
  driverOf,
  netKey,
  netX,
  portType,
  bundlePort,
  SetNetX,
  SetWireCoord,
  ToggleNegation,
  wireKey,
  type PortDir,
  type PortHit,
} from "./wiring";
import { Viewport, type Point } from "./viewport";
import { firstInput, placeAfter } from "./quick-add";
import { isInstance, staleEntry } from "./block-types";
import { entryOf } from "./code-block";
import { codeUpdate, type PortMap } from "./code-edit";
import { changedSignals, planSignals, SetSignals, type SignalSpec } from "./signals";
import { planScenarios, SetScenarios } from "./scenarios";
import type { Scenario } from "./types";

export type Target =
  | { kind: "block"; id: string }
  | { kind: "port"; id: string; port: string; dir: PortDir }
  | { kind: "wire"; key: string }
  | { kind: "junction"; net: string }
  /** Grip on the vertical segment of the selected wire: drag moves the net's bus. */
  | { kind: "busgrip"; net: string }
  /** Grip on the horizontal middle segment of a selected backward wire: drag moves it up/down. */
  | { kind: "lanegrip"; key: string }
  /** Grip on a vertical segment of a selected backward wire (a = source side, b = target side): drag sideways. */
  | { kind: "sidegrip"; key: string; side: "a" | "b" }
  /** Constant label at an unwired input (edited by the canvas, no gesture). */
  | { kind: "const"; id: string; port: string }
  | { kind: "refjump"; id: string }
  /** Header button of a LIGHT_SCENE_MGR: opens the scene editor window. */
  | { kind: "scenes"; id: string }
  /** Collapse/expand button of an area (FRAME). */
  | { kind: "collapse"; id: string }
  /** +/− button of a variadic block: set the input count to ``n``. */
  | { kind: "inputs"; id: string; n: number }
  /** Corner grip of a selected area (FRAME): drag resizes it. */
  | { kind: "frameresize"; id: string }
  | { kind: "canvas" };

export interface LayoutLine {
  wire: WireData;
  key: string;
  net: string;
  type: PortType | undefined;
  /** The source carries a bundle (DATA of named values): drawn in the bundle colour. */
  bundle: boolean;
  pts: XY[];
  /** Source output port (position includes a pending drag). */
  from: PortHit;
}

export interface Layout {
  lines: LayoutLine[];
  junctions: (Junction & { type: PortType | undefined; bundle: boolean })[];
}

/** Wire being drawn: fixed end, free end (snapped to a target port if valid). */
export interface WirePreview {
  a: XY;
  b: XY;
  type: PortType | undefined;
  /** The fixed end is a bundle port. */
  bundle: boolean;
  ok: boolean;
  reason?: string;
  /** Candidate ports of the opposite direction (for highlighting). */
  targets: (PortHit & { ok: boolean })[];
}

/** Screen-pixel radius for snapping a wire onto a port (mouse; touch sets ``Editor.snapPx`` larger). */
const SNAP_PX = 14;

export interface Modifiers {
  shift?: boolean;
  ctrl?: boolean;
  /** Middle button or space held: pan instead of select. */
  pan?: boolean;
  /** Alt-drag on a wire moves its bus instead of branching; while dragging: the fine grid instead of the raster. */
  alt?: boolean;
}

type Gesture =
  | { kind: "none" }
  | { kind: "pan"; last: Point }
  /** ``grab``: the block under the pointer, it snaps its ports onto the raster. */
  | { kind: "move"; start: Point; dx: number; dy: number; ids: string[]; grab: string }
  | { kind: "marquee"; start: Point; end: Point; additive: boolean }
  | { kind: "resize"; id: string; start: Point; w0: number; h0: number; w: number; h: number }
  | { kind: "wirePress"; key: string; start: Point; alt: boolean }
  | { kind: "bus"; net: string; start: Point; x0: number; x: number }
  | { kind: "lane"; key: string; start: Point; y0: number; y: number }
  | { kind: "side"; key: string; side: "a" | "b"; start: Point; x0: number; x: number }
  | WireGesture;

type WireGesture = {
  kind: "wire";
  fixed: PortHit;
  detached?: WireData;
  start: Point;
  cursor: Point;
  moved: boolean;
  /** Branch start on an existing wire (preview only). */
  anchor?: XY;
  /** The port pressed (for a driven input ``fixed`` is its driver). */
  tapped?: PortHit;
};

type DropTarget = { port: PortHit; at: XY };

const PASTE_OFFSET = 2 * GRID;

export class Editor {
  readonly model: PlanModel;
  readonly history: History;
  readonly selection = new Selection();
  /** Selected wires by ``wireKey``. */
  readonly wireSelection = new Selection();
  /** Last rejected connection reason, shown by the panel. */
  hint = "";
  /** Output clicked without dragging: the canvas shows the quick-add search there. */
  quickAdd: { id: string; port: string; /** offered after adding a block (not asked for by a tap on the port) */ auto?: boolean } | null = null;
  /**
   * Wiring by taps (touch): the port tapped first. A tap on a port of the other direction connects
   * the two, a second tap on the same output opens the quick-add search, a tap elsewhere cancels.
   */
  armed: PortHit | null = null;
  /** Tap wiring is on (touch input): a short tap on a port arms it instead of opening quick add. */
  tapWiring = false;
  /** Screen-pixel radius for snapping a wire end onto a port. */
  snapPx = SNAP_PX;
  readonly viewport = new Viewport();
  /** Page references of all plans (server), set by the panel. */
  serverRefs: RefInfo[] = [];
  /** Central blocks that link a block of this plan (``plan/block`` -> links): the central symbol. */
  centralLinks: Record<string, CentralLink[]> = {};
  /** Sheet (page) shown in the canvas. */
  sheet: string;
  private gesture: Gesture = { kind: "none" };
  private pasteCount = 0;
  private layoutKey = "";
  private layoutCache: Layout = { lines: [], junctions: [] };
  /** Last layout without a block drag (key without the drag part) and the port ends of its lines: base of the incremental drag routing. */
  private staticKey = "";
  private staticLayout: Layout | null = null;
  private staticEnds = new Map<string, [XY, XY]>();
  /** Full routings done by ``layout()`` (tests, perf). */
  fullRoutes = 0;
  private listeners = new Set<() => void>();
  /** Listeners that also follow view-only changes (pan, zoom, gesture previews). */
  private viewListeners = new Set<() => void>();

  constructor(plan: PlanData, catalog: Catalog) {
    this.model = new PlanModel(plan, catalog);
    this.history = new History(this.model);
    this.history.fixup = splitCrossSheetCommand; // a wire across sheets is invisible: jump marks instead
    this.sheet = sheetsOf(this.model.plan)[0].id;
    this.syncStale();
    this.model.onChange(() => {
      this.syncStale();
      if (!sheetsOf(this.model.plan).some((x) => x.id === this.sheet)) this.sheet = sheetsOf(this.model.plan)[0].id;
      this.selection.prune(this.model.plan.blocks.map((b) => b.id));
      this.wireSelection.prune(this.model.plan.wires.map(wireKey));
      this.emit();
    });
  }

  /**
   * Change notification. With ``view`` false the listener skips view-only changes (pan, zoom and
   * the previews of a running gesture): only the canvas draws those, many times per second.
   */
  onChange(fn: () => void, view = true): () => void {
    this.listeners.add(fn);
    if (view) this.viewListeners.add(fn);
    return () => {
      this.listeners.delete(fn);
      this.viewListeners.delete(fn);
    };
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  private emitView(): void {
    for (const fn of this.viewListeners) fn();
  }

  // -- view state for rendering ------------------------------------------------

  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset(): { ids: Set<string>; dx: number; dy: number } | null {
    const g = this.gesture;
    return g.kind === "move" ? { ids: new Set(g.ids), dx: g.dx, dy: g.dy } : null;
  }

  /** Size of the area (FRAME) being resized. */
  get frameResize(): { id: string; w: number; h: number } | null {
    const g = this.gesture;
    return g.kind === "resize" ? { id: g.id, w: g.w, h: g.h } : null;
  }

  /** Marquee rectangle in world coordinates. */
  get marquee(): Rect | null {
    const g = this.gesture;
    if (g.kind !== "marquee") return null;
    const a = this.viewport.toWorld(g.start);
    const b = this.viewport.toWorld(g.end);
    return normalizeRect(a.x, a.y, b.x, b.y);
  }

  /** Wire hidden while it is being re-routed. */
  get detachedWire(): WireData | null {
    const g = this.gesture;
    return g.kind === "wire" && g.moved && g.detached ? g.detached : null;
  }

  /**
   * Routed wires and junctions for rendering and hit testing, including a pending block drag,
   * a wire being re-routed (hidden) and a bus being moved. Cached until one of them changes.
   */
  /** Blocks on the current sheet. */
  get blocks(): PlanData["blocks"] {
    const p = this.model.plan;
    return p.blocks.filter((b) => sheetOf(p, b) === this.sheet);
  }

  /** Wires between blocks of the current sheet. */
  get wires(): WireData[] {
    const ids = new Set(this.blocks.map((b) => b.id));
    return this.model.plan.wires.filter((w) => ids.has(w.from[0]) && ids.has(w.to[0]));
  }

  private viewKey = "";
  private viewCache: CollapsedView | null = null;

  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view(): CollapsedView {
    const key = `${this.model.version}|${this.sheet}`;
    if (key !== this.viewKey || !this.viewCache) {
      this.viewCache = collapsedView(this.blocks, this.model.catalog);
      this.viewKey = key;
    }
    return this.viewCache;
  }

  /** Blocks as shown: without the contents of collapsed areas, each collapsed area as its stand-in. */
  get shownBlocks(): BlockData[] {
    const v = this.view;
    if (!v.hidden.size && !v.stand.size) return this.blocks;
    return this.blocks.filter((b) => !v.hidden.has(b.id)).map((b) => v.stand.get(b.id)?.block ?? b);
  }

  /** Catalog entry of a shown block (for a collapsed area its stand-in's). */
  entryOf(b: BlockData): CatalogEntry | undefined {
    return this.view.stand.get(b.id)?.entry ?? entryOf(this.model.catalog, b);
  }

  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(id: string, port: string, dir: PortDir): { id: string; port: string } {
    return this.view.real.get(portKey(id, port, dir)) ?? { id, port };
  }

  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(id: string, port: string, dir: PortDir, drag?: { ids: Set<string>; dx: number; dy: number } | null): PortHit | null {
    const v = this.view;
    const e = v.shown.get(portKey(id, port, dir)) ?? (v.hidden.has(id) ? null : { id, port });
    if (!e) return null;
    let b = v.stand.get(e.id)?.block ?? this.model.block(e.id);
    if (!b) return null;
    if (drag?.ids.has(e.id)) b = { ...b, x: b.x + drag.dx, y: b.y + drag.dy };
    const p = ports(b, this.entryOf(b)).find((q) => q.dir === dir && q.name === e.port);
    return p ? { ...p, id, name: port } : null;
  }

  /** Shown ports (real ids and names), e.g. as wire targets. */
  private shownPorts(dir?: PortDir): PortHit[] {
    const out: PortHit[] = [];
    for (const b of this.shownBlocks)
      for (const p of ports(b, this.entryOf(b))) {
        if (dir && p.dir !== dir) continue;
        const r = this.realPort(b.id, p.name, p.dir);
        out.push({ ...p, id: r.id, name: r.port });
      }
    return out;
  }

  /** Instance entries without stale ports, by type. */
  private typeBase = new Map<string, CatalogEntry>();

  /**
   * Show the stale ports of block type instances (ports the type lost that wires still use). Call
   * after the type entries in the catalog changed.
   */
  syncStale(): void {
    const cat = this.model.catalog;
    for (const [type, e] of cat) {
      if (!isInstance(type)) continue;
      const base = e.stale ? (this.typeBase.get(type) ?? e) : e;
      this.typeBase.set(type, base);
      const next = staleEntry(base, this.model.plan, cat);
      if ((next.stale ?? []).join() !== (e.stale ?? []).join()) cat.set(type, next);
    }
  }

  /** Collapse or expand an area (FRAME). */
  toggleCollapse(id: string): void {
    const b = this.model.block(id);
    if (b?.type !== FRAME) return;
    const params = { ...b.params, collapsed: !isCollapsed(b) };
    const cmd = new UpdateBlock(id, { params });
    cmd.label = isCollapsed(b) ? t("Expand area") : t("Collapse area");
    this.history.run(cmd);
    this.emit();
  }

  /** References with this plan's unsaved state merged in. */
  get refs(): RefInfo[] {
    return mergeRefs(this.serverRefs, this.model.plan);
  }

  get sheets() {
    return sheetsOf(this.model.plan);
  }

  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing(): boolean {
    if (!layoutMissing(this.blocks)) return false;
    this.selection.clear();
    this.wireSelection.clear();
    return this.arrange() !== null;
  }

  /** Set by the panel: a sheet without layout is arranged when it is shown; called after that. */
  onLayoutMissing?: () => void;

  /** Show another sheet (selection is cleared). */
  setSheet(id: string): void {
    if (id === this.sheet || !this.sheets.some((s) => s.id === id)) return;
    this.sheet = id;
    this.selection.clear();
    this.wireSelection.clear();
    this.layoutKey = "";
    this.emit();
    if (this.onLayoutMissing && this.arrangeIfMissing()) this.onLayoutMissing();
  }

  /** ``shown``: result key -> the variant that first showed it */
  private arrangeState: {
    key: string;
    variants: Arranged[];
    i: number;
    shown: Map<string, Arranged>;
    /** The wires on interchangeable inputs that have changed places since the variants were made. */
    applied: InputSwap[];
  } | null = null;

  /** Which wire ends where: variants are made for the wires of the moment. */
  private wireSig(): string {
    return this.wires.map(wireKey).join(";");
  }

  private posKey(ids: string[]): string {
    return ids
      .map((id) => {
        const b = this.model.block(id);
        // collapsing an area changes the arrangement too
        return `${id}:${b?.x},${b?.y}` + (b?.type === FRAME ? `,${b.params.width}x${b.params.height}${isCollapsed(b) ? "c" : ""}` : "");
      })
      .join(";");
  }

  /**
   * Arrange the selection (2+ blocks), the selected areas (FRAME) or the whole sheet. An area is
   * arranged inside itself and fits itself around its blocks; around it, it is placed like one block
   * with its area connections as its ports, and takes everything inside it along. Clicking again right
   * after tries the next variant (best first); returns its name and position, or null when nothing to
   * arrange. Wires on interchangeable inputs (+ × & ≥1 …) change places where that keeps them from
   * crossing (same undo step; ``swapped`` = blocks with such a change).
   */
  arrange(): { name: string; i: number; n: number; swapped: number } | null {
    const picked = this.blocks.filter((b) => b.type !== FRAME && this.selection.has(b.id));
    const pickedFrames = this.blocks.filter((b) => b.type === FRAME && this.selection.has(b.id));
    const owners = frameOwners(this.blocks, this.model.catalog);
    let ids: string[];
    let make: () => Arranged[];
    if (picked.length >= 2) {
      // a selection keeps clear of the blocks around it
      const others = this.blocks.filter((b) => b.type !== FRAME && !this.selection.has(b.id));
      ids = picked.map((b) => b.id);
      make = () => this.groupVariants(picked, others);
    } else if (pickedFrames.length) {
      ids = [...pickedFrames.map((f) => f.id), ...frameContents(this.blocks, this.model.catalog, pickedFrames.map((f) => f.id))];
      make = () => this.areasArranged(pickedFrames, owners);
    } else {
      ids = this.blocks.map((b) => b.id);
      make = () => this.areasArranged([undefined], owners);
    }
    let st = this.arrangeState;
    if (!st || st.key !== this.posKey(ids) + this.wireSig()) {
      const variants = make();
      if (!variants.length) return null;
      st = { key: "", variants, i: -1, shown: new Map(), applied: [] };
    }
    // each variant is cleaned up when it is first shown; one that ends like another one is dropped
    // (a variant shown again in the next round is no duplicate of itself)
    const dupe = (a: Arranged, key: string) => (st.shown.get(key) ?? a) !== a;
    let next = st.variants[(st.i + 1) % st.variants.length];
    let v = next.result();
    while (st.variants.length > 1 && st.i + 1 < st.variants.length && dupe(next, v.key)) {
      st.variants.splice(st.i + 1, 1);
      next = st.variants[(st.i + 1) % st.variants.length];
      v = next.result();
    }
    st.i = (st.i + 1) % st.variants.length;
    st.shown.set(v.key, next);
    const label = t("Arrange ({name})", { name: t(v.name) });
    const resize: Command[] = [];
    for (const [id, size] of v.sizes) {
      const b = this.model.block(id);
      if (b && (b.params.width !== size.width || b.params.height !== size.height))
        resize.push(new UpdateBlock(id, { params: { ...b.params, ...size } }));
    }
    const move = new SetPositions(v.pos, label);
    // the variant's swaps count from the wires the variants were made for: take back what is applied
    const swaps = composeSwaps(inverseSwaps(st.applied), v.swaps);
    const cmds = [move, ...resize, ...(swaps.length ? [new PermuteInputs(swaps, label)] : [])];
    this.history.run(cmds.length > 1 ? new Batch(cmds, label) : move);
    if (swaps.length) this.wireSelection.clear();
    st.applied = v.swaps;
    st.key = this.posKey(ids) + this.wireSig();
    this.arrangeState = st;
    return { name: v.name, i: st.i, n: st.variants.length, swapped: v.swaps.length };
  }

  /**
   * Swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they cross less: for the
   * selected blocks, else the whole sheet. First the wires of each block go in the order of their
   * sources, top down (``inputSwaps``), then in the order they arrive at the block (the row of their
   * last vertical part: detour lanes, trunks); then any two wires of a block change places where the
   * routed sheet has fewer crossings after it (also a wire coming back from the right), and blocks with
   * 3 or 4 wired inputs try every order. Nothing moves; the
   * negation and the stored constant of an input go with its wire, the plan computes the same. A swap
   * that would leave more crossings than before is dropped. One that would bring wires closer than one
   * raster step only stays when moving everything beyond it apart (at most 3 raster steps, areas stay
   * whole) gives them room again, without new wires close to blocks or texts. Returns the number of
   * blocks changed (one undo step).
   */
  untangle(): number {
    const hidden = this.view.hidden;
    const shown = this.blocks.filter((b) => !hidden.has(b.id));
    const picked = this.selection.size ? shown.filter((b) => this.selection.has(b.id)) : shown;
    /** Wires of different nets closer than one raster step. */
    const tight = (ls: LayoutLine[]) => wireOverlaps(ls.map((l) => l.pts), ls.map((l) => l.net), RASTER).length;
    const relayout = () => {
      this.layoutKey = "";
      return this.layout().lines;
    };
    const at = (): Positions => new Map(shown.map((b) => [b.id, { x: b.x, y: b.y }] as const));
    /** Blocks and texts with wires too close to them. */
    const crowded = () => problems(at(), shown, this.wires, this.model).filter((s) => s.why.startsWith("near") || s.why.startsWith("text")).length;
    /**
     * With the swap applied: make room for wires that came too close by moving everything beyond the
     * problem one raster step right (at most ``ROOM_STEPS`` times). The new places, or nothing when
     * that does not part the wires, cuts an area in two or leaves more wires close to blocks and texts.
     */
    const room = (close: number, crowd: number): { pos: Positions; n: number } | undefined => {
      if (hidden.size) return undefined;
      const frames = shown.filter((b) => b.type === FRAME);
      const home = at();
      const restore = () => home.forEach((p, id) => Object.assign(this.model.block(id)!, p));
      try {
        for (let step = 0; step < ROOM_STEPS; step++) {
          const list = problems(at(), shown, this.wires, this.model)
            .filter((s) => s.why === "overlap")
            .sort((p, q) => Number(!!q.hard) - Number(!!p.hard) || p.at - q.at);
          const s = list[0];
          if (!s) return undefined;
          const cut = frames.some((f) => {
            const { w, h } = frameSize(f.params);
            return s.axis === "x" ? f.x <= s.from && f.x + w > s.from : f.y <= s.from && f.y + h > s.from;
          });
          if (cut) return undefined;
          for (const b of shown) if (b[s.axis] > s.from) b[s.axis] += RASTER;
          const ls = relayout();
          if (tight(ls) <= close) return crowded() <= crowd ? { pos: at(), n: crossings(ls) } : undefined;
        }
        return undefined;
      } finally {
        restore();
      }
    };
    let lines = this.layout().lines;
    let close = tight(lines);
    let best = crossings(lines);
    let crowd = 0;
    /** Crossings of the sheet as routed after ``swaps``; wires that get closer to each other: only with room made for them. */
    const count = (swaps: InputSwap[]): { n: number; pos?: Positions } => {
      const cmd = new PermuteInputs(swaps);
      cmd.do(this.model);
      const ls = relayout();
      const n = crossings(ls);
      let out: { n: number; pos?: Positions } = { n };
      if (tight(ls) > close) {
        if (n >= best) out = { n: Infinity };
        else {
          const r = room(close, crowd);
          out = r ? { n: r.n, pos: r.pos } : { n: Infinity };
        }
      }
      cmd.undo();
      relayout();
      return out;
    };
    /** Swaps and shifts that were taken over for good (done in the model until the end). */
    const done: Command[] = [];
    let keep: InputSwap[] = [];
    let spaced = new Set<string>();
    const take = (swaps: InputSwap[], pos: Positions) => {
      const cmds = [new PermuteInputs(swaps), new SetPositions(pos)];
      for (const c of cmds) c.do(this.model);
      done.push(...cmds);
      for (const s of swaps) spaced.add(s.id);
      keep = [];
      lines = relayout();
      close = tight(lines);
      best = crossings(lines);
      crowd = crowded();
    };
    crowd = crowded();
    const endsOf = () => lines.map((l) => ({ to: l.wire.to, a: l.from, b: l.pts.at(-1)!, via: approachY(l.pts) }));
    const all = inputSwaps(picked, this.model, endsOf());
    if (all.length) {
      const r = count(all);
      if (r.pos) take(all, r.pos);
      else if (r.n <= best) [keep, best] = [all, r.n];
      else
        for (const s of all) {
          const k = count([...keep, s]);
          if (k.pos) take([...keep, s], k.pos);
          else if (k.n <= best) [keep, best] = [[...keep, s], k.n];
        }
    }
    // wires that come in from below or above the block (detour lanes, trunks) are ordered by where they
    // come in, which the source heights do not tell
    const approach = inputSwaps(picked, this.model, endsOf(), "approach");
    if (approach.length && JSON.stringify(approach) !== JSON.stringify(all)) {
      const r = count(approach);
      if (r.pos) take(approach, r.pos);
      else if (r.n < best) [keep, best] = [approach, r.n];
    }
    // what the orders above do not tell (wires around other blocks, wires coming back): pairs, then all
    // orders of 3 or 4 wires on the routed sheet, a bounded number of times
    let tries = UNTANGLE_TRIES;
    for (let better = true; better && best > 0 && tries > 0; ) {
      better = false;
      const wired = new Map<string, Set<string>>();
      for (const l of lines) (wired.get(l.wire.to[0]) ?? wired.set(l.wire.to[0], new Set()).get(l.wire.to[0])!).add(l.wire.to[1]);
      for (const orders of [false, true]) {
        for (const b of picked) {
          const group = commutativePorts(entryOf(this.model.catalog, b), b.params).filter((q) => wired.get(b.id)?.has(q));
          if (group.some((q) => b.tparams && q in b.tparams)) continue;
          const maps: Record<string, string>[] = [];
          if (!orders) for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) maps.push({ [group[i]]: group[j], [group[j]]: group[i] });
          else if (group.length >= 3 && group.length <= MAX_ORDERS) maps.push(...permutations(b.id, group).map((x) => x.map).filter((x) => Object.keys(x).length > 2));
          for (const map of maps) {
            if (best <= 0 || tries <= 0) break;
            tries--;
            const next = composeSwaps(keep, [{ id: b.id, map }]);
            const r = count(next);
            if (r.pos) {
              take(next, r.pos);
              better = true;
            } else if (r.n < best) [keep, best, better] = [next, r.n, true];
          }
        }
        if (better) break;
      }
    }
    const ids = new Set([...spaced, ...keep.map((s) => s.id)]);
    if (!ids.size) return 0;
    // one undo step: take back what was done for the trials, then run it all as one
    for (const c of [...done].reverse()) c.undo(this.model);
    relayout();
    const cmds = [...done, ...(keep.length ? [new PermuteInputs(keep)] : [])];
    this.history.run(cmds.length > 1 ? new Batch(cmds, t("Untangle inputs")) : cmds[0]);
    this.wireSelection.clear();
    return ids.size;
  }

  /** Variants of a selection, kept clear of ``others``. */
  private groupVariants(blocks: BlockData[], others: BlockData[]): Arranged[] {
    return bestFirst(lazyVariants(blocks, this.wires, this.model, others), blocks.length).map((v) => {
      let done: ArrangedResult | undefined;
      return {
        result: () => {
          if (!done) {
            const { pos, swaps } = v.result();
            done = { name: v.name, pos, sizes: new Map(), swaps, key: resultKey(pos, new Map(), swaps) };
          }
          return done;
        },
      };
    });
  }

  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  private areasArranged(roots: (BlockData | undefined)[], owners: Map<string, string>): Arranged[] {
    const lists = roots.map((r) => this.areaVariants(r, owners)).filter((l) => l.length);
    if (!lists.length) return [];
    const n = Math.max(...lists.map((l) => l.length));
    return Array.from({ length: n }, (_, i) => {
      let done: ArrangedResult | undefined;
      return {
        result: () => {
          if (!done) {
            const pos: Positions = new Map();
            const sizes: AreaSizes = new Map();
            const swaps: InputSwap[] = [];
            for (const l of lists) {
              const r = l[i % l.length].result();
              r.pos.forEach((p, id) => pos.set(id, p));
              r.sizes.forEach((z, id) => sizes.set(id, z));
              swaps.push(...r.swaps);
            }
            done = { name: lists[0][i % lists[0].length].name, pos, sizes, swaps, key: resultKey(pos, sizes, swaps) };
          }
          return done;
        },
      };
    });
  }

  /**
   * Variants for the blocks directly inside ``frame`` (undefined: the sheet). Each area in it is first
   * arranged inside itself (its best variant) and fitted, then stands in as one block (``standIn``)
   * with its area connections as its ports, and takes everything inside it along. An area fits itself
   * around the result. Each variant gives the places of everything inside and the new area sizes.
   */
  private areaVariants(frame: BlockData | undefined, owners: Map<string, string>): { name: string; result: () => { pos: Positions; sizes: AreaSizes; swaps: InputSwap[] } }[] {
    const cat = this.model.catalog;
    const own = (b: BlockData) => owners.get(b.id) === frame?.id;
    const direct = this.blocks.filter((b) => b.type !== FRAME && own(b));
    const children = this.blocks.filter((b) => b.type === FRAME && own(b));
    const inner: Positions = new Map();
    const sizes: AreaSizes = new Map();
    /** Swaps inside the areas in it (each block is arranged with the area it is directly in). */
    const below: InputSwap[] = [];
    // a collapsed area keeps its insides as they are
    for (const c of children) {
      if (isCollapsed(c)) {
        const { w, h } = frameSize(c.params);
        sizes.set(c.id, { width: w, height: h });
        continue;
      }
      const r = this.areaVariants(c, owners)[0].result();
      r.pos.forEach((p, id) => inner.set(id, p));
      r.sizes.forEach((z, id) => sizes.set(id, z));
      below.push(...r.swaps);
    }
    const memberOf = new Map<string, string>();
    for (const c of children) for (const id of frameContents(this.blocks, cat, [c.id])) memberOf.set(id, c.id);
    const catalog = new Map(cat);
    const stand = children.map((c) => {
      const conns = this.blocks
        .filter((b) => owners.get(b.id) === c.id && (AREA_IN.test(b.type) || AREA_OUT.test(b.type)))
        .map((b) => ({ ...b, ...inner.get(b.id) }));
      const shown = this.view.stand.get(c.id);
      const s = shown
        ? { ...shown, entry: { ...shown.entry, box: { ...shown.entry.box!, h: Math.max(shown.entry.box!.h, sizes.get(c.id)!.height) } } }
        : standIn(c, sizes.get(c.id)!, conns, cat);
      catalog.set(s.entry.type, s.entry);
      return s.block;
    });
    // wires into and out of an inner area end at its stand-in: at the port of an area connection, else at none
    const port = (id: string, re: RegExp) =>
      re.test(this.model.block(id)?.type ?? "") && owners.get(id) === memberOf.get(id) ? id : "";
    const wires: WireData[] = [];
    for (const w of this.wires) {
      const a = memberOf.get(w.from[0]);
      const b = memberOf.get(w.to[0]);
      if (a && a === b) continue;
      wires.push({ ...w, from: a ? [a, port(w.from[0], AREA_OUT)] : w.from, to: b ? [b, port(w.to[0], AREA_IN)] : w.to });
    }
    const place = (pos?: Positions, swaps: InputSwap[] = []) => {
      const out: Positions = new Map();
      for (const b of direct) {
        const p = pos?.get(b.id) ?? b;
        out.set(b.id, { x: p.x, y: p.y });
      }
      for (const c of children) {
        // the stand-in's position puts its ports on the raster: move by exactly that much
        const p = pos?.get(c.id) ?? c;
        const dx = p.x - c.x;
        const dy = p.y - c.y;
        out.set(c.id, { x: c.x + dx, y: c.y + dy });
        for (const [id, owner] of memberOf) {
          if (owner !== c.id) continue;
          const q = inner.get(id) ?? this.model.block(id)!;
          out.set(id, { x: q.x + dx, y: q.y + dy });
        }
      }
      const sz: AreaSizes = new Map(sizes);
      if (frame) {
        const resized = children.map((c) => ({ ...c, params: { ...c.params, ...sizes.get(c.id) } }));
        sz.set(frame.id, fitFrame(frame, [...direct, ...resized], out, this.model));
      }
      return { pos: out, sizes: sz, swaps: [...below, ...swaps] };
    };
    const all = [...direct, ...stand];
    const vs = bestFirst(lazyVariants(all, wires, { catalog }, [], frame && frameAnchor(frame)), all.length);
    if (!vs.length) return [{ name: "Signal flow", result: () => place() }];
    return vs.map((v) => {
      let done: { pos: Positions; sizes: AreaSizes; swaps: InputSwap[] } | undefined;
      return { name: v.name, result: () => (done ??= place(v.result().pos, v.result().swaps)) };
    });
  }

  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  private pinSheets(): void {
    const p = this.model.plan;
    const loose = p.blocks.filter((b) => b.sheet !== sheetOf(p, b));
    if (!p.sheets?.length) this.history.run(new SetSheets(this.sheets));
    if (loose.length) this.history.run(new MoveToSheet(loose.map((b) => b.id), this.sheets[0].id));
  }

  addSheet(name?: string): string {
    this.pinSheets();
    const id = newSheetId(this.model.plan);
    const sheets = [...this.sheets, { id, name: name || t("Sheet {n}", { n: this.sheets.length + 1 }) }];
    this.history.run(new SetSheets(sheets, t("Add sheet")));
    this.setSheet(id);
    return id;
  }

  renameSheet(id: string, name: string): boolean {
    const n = name.trim();
    if (!n || this.sheets.find((s) => s.id === id)?.name === n) return false;
    this.history.run(new SetSheets(this.sheets.map((s) => (s.id === id ? { ...s, name: n } : s)), t("Rename sheet")));
    return true;
  }

  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(id: string): string | null {
    const p = this.model.plan;
    if (this.sheets.length < 2) return t("The last sheet cannot be deleted");
    if (p.blocks.some((b) => sheetOf(p, b) === id)) return t("Sheet is not empty");
    const first = this.sheets[0].id;
    this.history.run(new SetSheets(this.sheets.filter((s) => s.id !== id), t("Delete sheet")));
    if (this.sheet === id) this.setSheet(this.sheets[0]?.id ?? first);
    return null;
  }

  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(id: string, on: boolean): boolean {
    return this.setSheetsOn({ [id]: on });
  }

  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(change: Record<string, boolean>): boolean {
    let sheets = this.sheets;
    const changed = sheets.filter((s) => s.id in change && sheetOn(s) !== change[s.id]);
    if (!changed.length) return false;
    for (const s of changed) sheets = withSheetOn(sheets, s.id, change[s.id]);
    const label = changed.length > 1 ? t("Switch sheets on/off") : change[changed[0].id] ? t("Switch sheet on") : t("Switch sheet off");
    this.history.run(new SetSheets(sheets, label));
    return true;
  }

  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(id: string, dir: -1 | 1): void {
    const s = [...this.sheets];
    const i = s.findIndex((x) => x.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= s.length) return;
    [s[i], s[j]] = [s[j], s[i]];
    this.pinSheets();
    this.history.run(new SetSheets(s, t("Move sheet")));
  }

  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(target: string): number {
    return crossingWires(this.model.plan, new Set(this.selection.list()), target).length;
  }

  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(target: string, jumps = false): string | null {
    const ids = new Set(this.selection.list());
    if (!ids.size || target === this.sheet) return null;
    const cross = crossingWires(this.model.plan, ids, target);
    if (cross.length && !jumps)
      return t("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: cross.length });
    this.pinSheets();
    const p = this.model.plan;
    const conv = wiresToJumps(this.model, cross, (id) => (ids.has(id) ? target : sheetOf(p, this.model.block(id)!)));
    const move = new MoveToSheet([...ids], target);
    this.history.run(conv ? new Batch([conv, move], t("Move to other sheet")) : move);
    this.setSheet(target);
    this.selection.set([...ids]);
    this.emit();
    return null;
  }

  private placeOnSheet(blocks: PlanData["blocks"]): void {
    if (this.model.plan.sheets?.length) for (const b of blocks) b.sheet = this.sheet;
  }

  layout(): Layout {
    const g = this.gesture;
    const drag = this.dragOffset;
    const hidden = this.detachedWire;
    const bus = g.kind === "bus" ? g : null;
    const lane = g.kind === "lane" ? g : null;
    const side = g.kind === "side" ? g : null;
    const staticKey = [
      this.model.version,
      hidden ? wireKey(hidden) : "",
      bus ? `${bus.net}:${bus.x}` : "",
      lane ? `${lane.key}:${lane.y}` : "",
      side ? `${side.key}:${side.side}:${side.x}` : "",
      this.sheet,
    ].join("|");
    const key = `${drag ? `${[...drag.ids].join(",")}:${drag.dx}:${drag.dy}` : ""}|${staticKey}`;
    if (key === this.layoutKey) return this.layoutCache;
    const at = (b: BlockData) => (drag?.ids.has(b.id) ? { ...b, x: b.x + drag.dx, y: b.y + drag.dy } : b);
    const items: (Omit<LayoutLine, "pts"> & { a: XY; b: XY; x?: number; y?: number; xa?: number; xb?: number })[] = [];
    for (const w of this.wires) {
      if (hidden && sameWire(w, hidden)) continue;
      // wires inside a collapsed area are hidden, wires to its area connections end at its ports
      const sp = this.shownPort(w.from[0], w.from[1], "out", drag);
      const dp = this.shownPort(w.to[0], w.to[1], "in", drag);
      if (!sp || !dp) continue;
      const net = netKey(w.from);
      items.push({
        wire: w,
        key: wireKey(w),
        net,
        type: portType(this.model, w.from[0], w.from[1], "out"),
        bundle: bundlePort(this.model, w.from[0], w.from[1], "out"),
        from: sp,
        a: sp,
        b: dp,
        x: bus && bus.net === net ? bus.x : w.x,
        y: lane && lane.key === wireKey(w) ? lane.y : w.y,
        xa: side && side.side === "a" && side.key === wireKey(w) ? side.x : w.xa,
        xb: side && side.side === "b" && side.key === wireKey(w) ? side.x : w.xb,
      });
    }
    const obstacles = this.shownBlocks.flatMap((b) => blockObstacles(at(b), this.entryOf(b)));
    // while dragging blocks only the nets at a moved port are routed again, the others keep their route
    // (and line object); the drop routes everything, so the result then equals a full routing
    let fixed: (XY[] | undefined)[] | undefined;
    let kept: (LayoutLine | undefined)[] | undefined;
    const base = this.staticLayout;
    if (drag && base && this.staticKey === staticKey) {
      const old = new Map(base.lines.map((l) => [l.key, l]));
      const moved = new Set<string>();
      for (const it of items) {
        const e = this.staticEnds.get(it.key);
        if (!e || e[0].x !== it.a.x || e[0].y !== it.a.y || e[1].x !== it.b.x || e[1].y !== it.b.y) moved.add(it.net);
      }
      if (moved.size < items.length) {
        kept = items.map((it) => (moved.has(it.net) ? undefined : old.get(it.key)));
        fixed = kept.map((l) => l?.pts);
      }
    }
    if (!fixed) this.fullRoutes++;
    // (a quick routing while dragging: the drop routes everything again in full)
    const { routes, junctions } = routeNets(items, undefined, obstacles, fixed, !!fixed);
    const types = new Map(items.map((it) => [it.net, it.type]));
    const bundles = new Set(items.filter((it) => it.bundle).map((it) => it.net));
    this.layoutKey = key;
    this.layoutCache = {
      lines: items.map(({ wire, key, net, type, bundle, from }, i) => {
        const k = kept?.[i];
        // an unchanged line keeps its object (rendering reuses its geometry)
        return k && k.wire === wire && k.from.x === from.x && k.from.y === from.y && k.type === type && k.bundle === bundle ? k : { wire, key, net, type, bundle, from, pts: routes[i] };
      }),
      junctions: junctions.map((j) => ({ ...j, type: types.get(j.net), bundle: bundles.has(j.net) })),
    };
    if (!drag) {
      this.staticKey = staticKey;
      this.staticLayout = this.layoutCache;
      this.staticEnds = new Map(items.map((it) => [it.key, [it.a, it.b]]));
    }
    return this.layoutCache;
  }

  get wirePreview(): WirePreview | null {
    const g = this.gesture;
    const a = this.armed;
    if (a && g.kind !== "wire") {
      // armed port: the fitting ports light up
      const type = portType(this.model, a.id, a.name, a.dir);
      return { a, b: a, type, bundle: bundlePort(this.model, a.id, a.name, a.dir), ok: false, targets: this.candidates({ kind: "wire", fixed: a, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: false }) };
    }
    if (g.kind !== "wire" || !g.moved) return null;
    const target = this.wireTarget(g);
    const res = target ? checkConnection(this.model, g.fixed, target.port, g.detached) : null;
    return {
      a: g.anchor ?? g.fixed,
      b: target?.at ?? this.viewport.toWorld(g.cursor),
      type: portType(this.model, g.fixed.id, g.fixed.name, g.fixed.dir),
      bundle: bundlePort(this.model, g.fixed.id, g.fixed.name, g.fixed.dir),
      ok: !!res?.ok,
      reason: res && !res.ok ? res.reason : undefined,
      targets: this.candidates(g),
    };
  }

  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  private wireTarget(g: WireGesture): DropTarget | null {
    const want: PortDir = g.fixed.dir === "out" ? "in" : "out";
    const p = this.viewport.toWorld(g.cursor);
    const r = this.snapPx / this.viewport.scale;
    let port: PortHit | null = null;
    let near = r;
    for (const q of this.shownPorts(want)) {
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d <= near) {
        near = d;
        port = q;
      }
    }
    if (port) return { port, at: port };
    if (want !== "out") return null;
    let best: DropTarget | null = null;
    let bestD = r / 2;
    for (const l of this.layout().lines) {
      const { d, q } = nearestOnPolyline(p, l.pts);
      if (d <= bestD) {
        bestD = d;
        best = { port: l.from, at: q };
      }
    }
    return best;
  }

  private candidates(g: WireGesture): WirePreview["targets"] {
    const want: PortDir = g.fixed.dir === "out" ? "in" : "out";
    const res: WirePreview["targets"] = [];
    for (const hit of this.shownPorts(want)) res.push({ ...hit, ok: checkConnection(this.model, g.fixed, hit, g.detached).ok });
    return res;
  }

  get busy(): boolean {
    return this.gesture.kind !== "none";
  }

  // -- pointer -------------------------------------------------------------------

  /** Online: a click on a block selects it (shift/ctrl toggles), on the canvas clears the
   *  selection; it only highlights the block's wires, nothing can be edited. */
  viewSelect(id: string | null, additive = false): void {
    if (id === null) {
      if (!this.selection.size) return;
      this.selection.clear();
    } else if (additive) this.selection.click(id, true);
    else this.selection.set([id]);
    this.emit();
  }

  /**
   * Online: a press on a block selects it like in edit mode (shift/ctrl toggles, a selected block
   * keeps the selection) and a drag moves the selection. Only positions change: no wires, ports,
   * grips or parameters are touched.
   */
  viewPress(id: string, p: Point, additive = false): void {
    this.hint = "";
    this.quickAdd = null;
    this.armed = null;
    this.wireSelection.clear();
    this.selection.click(id, additive);
    if (this.selection.has(id)) this.startMove(id, p);
    this.emit();
  }

  /** Online: undo the last step when it is a move of blocks (other steps stay for edit mode). */
  undoMove(): boolean {
    return this.history.canUndoMove && this.history.undo();
  }

  /** Online: redo the next step when it is a move of blocks. */
  redoMove(): boolean {
    return this.history.canRedoMove && this.history.redo();
  }

  /** Drag the selection, grabbed at block ``grab``; an area (FRAME) takes the blocks inside it along. */
  private startMove(grab: string, p: Point): void {
    const ids = this.selection.list();
    const inside = [...frameContents(this.blocks, this.model.catalog, ids)].filter((id) => !this.selection.has(id));
    this.gesture = { kind: "move", start: p, dx: 0, dy: 0, ids: [...ids, ...inside], grab };
  }

  pointerDown(target: Target, p: Point, mod: Modifiers = {}): void {
    this.hint = "";
    this.quickAdd = null;
    if (target.kind !== "port" && !mod.pan) this.armed = null;
    if (mod.pan) {
      this.gesture = { kind: "pan", last: p };
      return;
    }
    const additive = !!(mod.shift || mod.ctrl);
    if (target.kind === "port") {
      this.startWire(target.id, target.port, target.dir, p);
      return;
    }
    if (target.kind === "wire") {
      if (!additive) this.selection.clear();
      this.wireSelection.click(target.key, additive);
      this.gesture = { kind: "wirePress", key: target.key, start: p, alt: !!mod.alt };
      this.emit();
      return;
    }
    if (target.kind === "const" || target.kind === "inputs") {
      this.selection.set([target.id]);
      this.wireSelection.clear();
      if (target.kind === "inputs") this.setInputCount(target.id, target.n);
      this.emit();
      return;
    }
    if (target.kind === "sidegrip") {
      const h = this.sideHandles().find((s) => s.key === target.key && s.side === target.side);
      if (h) this.gesture = { kind: "side", key: h.key, side: h.side, start: p, x0: h.x, x: h.x };
      this.emit();
      return;
    }
    if (target.kind === "lanegrip") {
      const h = this.laneHandle();
      if (h && h.key === target.key) this.gesture = { kind: "lane", key: h.key, start: p, y0: h.y, y: h.y };
      this.emit();
      return;
    }
    if (target.kind === "busgrip") {
      const h = this.busHandle();
      if (h && h.net === target.net) this.gesture = { kind: "bus", net: h.net, start: p, x0: h.x, x: h.x };
      this.emit();
      return;
    }
    if (target.kind === "frameresize") {
      const b = this.model.block(target.id);
      if (b) {
        const { w, h } = frameSize(b.params);
        this.gesture = { kind: "resize", id: b.id, start: p, w0: w, h0: h, w, h };
      }
      this.emit();
      return;
    }
    if (target.kind === "junction") {
      const j = this.layout().junctions.find((x) => x.net === target.net);
      if (j) this.gesture = { kind: "bus", net: target.net, start: p, x0: j.x, x: j.x };
      this.emit();
      return;
    }
    if (!additive) this.wireSelection.clear();
    if (target.kind === "block") {
      this.selection.click(target.id, additive);
      if (this.selection.has(target.id)) this.startMove(target.id, p);
    } else {
      if (!additive) this.selection.clear();
      this.gesture = { kind: "marquee", start: p, end: p, additive };
    }
    this.emit();
  }

  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(p: Point, mod: Modifiers = {}): void {
    const g = this.gesture;
    const step = mod.alt ? GRID : RASTER;
    if (g.kind === "pan") {
      this.viewport.pan(p.x - g.last.x, p.y - g.last.y);
      g.last = p;
    } else if (g.kind === "move") {
      const dx = (p.x - g.start.x) / this.viewport.scale;
      const dy = (p.y - g.start.y) / this.viewport.scale;
      const b = this.model.block(g.grab);
      const at = b && !mod.alt ? onRaster(b, b.x + dx, b.y + dy, this.model) : null;
      g.dx = at ? at.x - b!.x : snap(dx);
      g.dy = at ? at.y - b!.y : snap(dy);
    } else if (g.kind === "marquee") {
      g.end = p;
    } else if (g.kind === "resize") {
      g.w = Math.max(80, snap(g.w0 + (p.x - g.start.x) / this.viewport.scale));
      g.h = Math.max(60, snap(g.h0 + (p.y - g.start.y) / this.viewport.scale));
    } else if (g.kind === "wire") {
      g.cursor = p;
      g.moved ||= Math.hypot(p.x - g.start.x, p.y - g.start.y) > 3;
    } else if (g.kind === "wirePress") {
      if (Math.hypot(p.x - g.start.x, p.y - g.start.y) <= 3) return;
      this.dragFromWire(g, p);
    } else if (g.kind === "bus") {
      g.x = snap(g.x0 + (p.x - g.start.x) / this.viewport.scale, step);
    } else if (g.kind === "lane") {
      g.y = snap(g.y0 + (p.y - g.start.y) / this.viewport.scale, step);
    } else if (g.kind === "side") {
      g.x = snap(g.x0 + (p.x - g.start.x) / this.viewport.scale, step);
    } else {
      return;
    }
    this.emitView();
  }

  pointerUp(): void {
    const g = this.gesture;
    this.gesture = { kind: "none" };
    if (g.kind === "wire") {
      this.finishWire(g);
    } else if (g.kind === "bus") {
      if (g.x !== g.x0) this.history.run(new SetNetX(g.net, g.x));
    } else if (g.kind === "lane") {
      if (g.y !== g.y0) this.history.run(new SetWireCoord(g.key, "y", g.y));
    } else if (g.kind === "side") {
      if (g.x !== g.x0) this.history.run(new SetWireCoord(g.key, g.side === "a" ? "xa" : "xb", g.x));
    } else if (g.kind === "resize") {
      const b = this.model.block(g.id);
      if (b && (g.w !== g.w0 || g.h !== g.h0)) this.updateBlock(g.id, { params: { ...b.params, width: g.w, height: g.h } });
    } else if (g.kind === "move" && (g.dx || g.dy)) {
      this.history.run(new MoveBlocks(g.ids, g.dx, g.dy));
    } else if (g.kind === "marquee") {
      const a = this.viewport.toWorld(g.start);
      const b = this.viewport.toWorld(g.end);
      const rect = normalizeRect(a.x, a.y, b.x, b.y);
      if (rect.w > 0 || rect.h > 0) {
        const visible = new Set(this.shownBlocks.map((b) => b.id));
        this.selection.set(this.model.blocksIn(rect).filter((id) => visible.has(id)), g.additive);
      }
    }
    this.emit();
  }

  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  private startWire(id: string, port: string, dir: PortDir, p: Point): void {
    ({ id, port } = this.realPort(id, port, dir));
    const pos = this.shownPort(id, port, dir);
    if (!pos) return;
    const driver = dir === "in" ? driverOf(this.model, id, port) : undefined;
    let fixed: PortHit = pos;
    if (driver) fixed = this.shownPort(driver.from[0], driver.from[1], "out") ?? fixed;
    this.gesture = { kind: "wire", fixed, detached: driver, start: p, cursor: p, moved: false, tapped: pos };
    this.hint = "";
    this.emit();
  }

  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  private dragFromWire(g: Extract<Gesture, { kind: "wirePress" }>, p: Point): void {
    const line = this.layout().lines.find((l) => l.key === g.key);
    if (!line) {
      this.gesture = { kind: "none" };
      return;
    }
    if (g.alt) {
      const x0 = line.pts.length === 4 ? line.pts[1].x : null;
      this.gesture = x0 === null ? { kind: "none" } : { kind: "bus", net: line.net, start: g.start, x0, x: x0 };
      if (this.gesture.kind === "bus") this.gesture.x = snap(x0! + (p.x - g.start.x) / this.viewport.scale, RASTER);
      return;
    }
    this.wireSelection.clear();
    const anchor = nearestOnPolyline(this.viewport.toWorld(g.start), line.pts).q;
    this.gesture = { kind: "wire", fixed: line.from, start: g.start, cursor: p, moved: true, anchor };
  }

  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle(): { net: string; x: number; y: number; len: number } | null {
    const keys = this.wireSelection.list();
    if (keys.length !== 1) return null;
    const line = this.layout().lines.find((l) => l.key === keys[0]);
    if (!line || line.pts.length !== 4 || line.pts[1].x !== line.pts[2].x) return null;
    const [a, b] = [line.pts[1].y, line.pts[2].y];
    return { net: line.net, x: line.pts[1].x, y: (a + b) / 2, len: Math.abs(b - a) };
  }

  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(dx: number): boolean {
    const h = this.busHandle();
    if (!h || !dx) return false;
    this.history.run(new SetNetX(h.net, snap(h.x + dx, Math.abs(dx) < RASTER ? GRID : RASTER)));
    return true;
  }

  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle(): { key: string; x: number; y: number; len: number } | null {
    const keys = this.wireSelection.list();
    if (keys.length !== 1) return null;
    const line = this.layout().lines.find((l) => l.key === keys[0]);
    if (!line || line.pts.length !== 6 || line.pts[2].y !== line.pts[3].y) return null;
    const [a, b] = [line.pts[2].x, line.pts[3].x];
    return { key: line.key, x: (a + b) / 2, y: line.pts[2].y, len: Math.abs(b - a) };
  }

  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(dy: number): boolean {
    const h = this.laneHandle();
    if (!h || !dy) return false;
    this.history.run(new SetWireCoord(h.key, "y", snap(h.y + dy, Math.abs(dy) < RASTER ? GRID : RASTER)));
    return true;
  }

  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(key: string): void {
    if (this.model.plan.wires.some((w) => wireKey(w) === key && w.y !== undefined)) {
      this.history.run(new SetWireCoord(key, "y", undefined));
    }
  }

  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles(): { key: string; side: "a" | "b"; x: number; y: number; len: number }[] {
    const keys = this.wireSelection.list();
    if (keys.length !== 1) return [];
    const line = this.layout().lines.find((l) => l.key === keys[0]);
    if (!line || line.pts.length !== 6 || line.pts[2].y !== line.pts[3].y) return [];
    const seg = (side: "a" | "b", p: XY, q: XY) => ({ key: line.key, side, x: p.x, y: (p.y + q.y) / 2, len: Math.abs(q.y - p.y) });
    return [seg("a", line.pts[1], line.pts[2]), seg("b", line.pts[3], line.pts[4])].filter((h) => h.len >= 12);
  }

  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(key: string, side: "a" | "b"): void {
    const field = side === "a" ? "xa" : "xb";
    if (this.model.plan.wires.some((w) => wireKey(w) === key && w[field] !== undefined)) {
      this.history.run(new SetWireCoord(key, field, undefined));
    }
  }

  /** Reset a net's bus to automatic placement. */
  resetBus(net: string): void {
    if (this.model.plan.wires.some((w) => netKey(w.from) === net && w.x !== undefined)) {
      this.history.run(new SetNetX(net, undefined));
    }
  }

  private finishWire(g: WireGesture): void {
    if (!g.moved && this.tapWiring) return this.tapPort(g.tapped ?? g.fixed);
    this.armed = null;
    if (!g.moved) {
      // a short click on an output: search for the next block
      if (!g.detached && g.fixed.dir === "out") this.quickAdd = { id: g.fixed.id, port: g.fixed.name };
      return;
    }
    const target = this.wireTarget(g);
    if (!target) {
      // dropped on empty canvas: a picked-up wire is removed
      if (g.detached) this.history.run(new ChangeWires([g.detached], [], t("Delete wire")));
      return;
    }
    const res = checkConnection(this.model, g.fixed, target.port, g.detached);
    if (!res.ok) {
      this.hint = res.reason;
      return;
    }
    const remove = [g.detached, res.replaces].filter((w): w is WireData => !!w);
    this.history.run(new ChangeWires(remove, [res.wire], "Verbinden"));
    this.wireSelection.set([]);
  }

  /** Tap wiring: arm a port, connect it to the armed one, or open quick add on a second tap. */
  private tapPort(hit: PortHit): void {
    const a = this.armed;
    this.armed = null;
    if (a && a.id === hit.id && a.name === hit.name && a.dir === hit.dir) {
      if (hit.dir === "out") this.quickAdd = { id: hit.id, port: hit.name };
      return;
    }
    if (!a || a.dir === hit.dir) {
      this.armed = hit;
      return;
    }
    const res = checkConnection(this.model, a, hit);
    if (!res.ok) {
      this.hint = res.reason;
      return;
    }
    this.history.run(new ChangeWires(res.replaces ? [res.replaces] : [], [res.wire], "Verbinden"));
    this.wireSelection.set([]);
  }

  /** Drop the armed port of tap wiring. */
  disarm(): void {
    if (!this.armed) return;
    this.armed = null;
    this.emit();
  }

  /** Open the quick-add search at one output. */
  offerPort(id: string, port: string): void {
    this.quickAdd = { id, port };
    this.emit();
  }

  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(id: string, port: string): boolean {
    if (portType(this.model, id, port, "in") !== "BOOL") return false;
    this.history.run(new ToggleNegation(id, port));
    return true;
  }

  cancelGesture(): void {
    this.gesture = { kind: "none" };
    this.emit();
  }

  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(dx: number, dy: number): void {
    this.viewport.pan(dx, dy);
    this.emitView();
  }

  wheel(p: Point, deltaY: number): void {
    this.viewport.zoomAt(p, Math.exp(-deltaY * 0.0015));
    this.emitView();
  }

  /** Two-finger gesture: the view follows the finger centre and zooms around it (one update). */
  pinch(center: Point, factor: number, dx: number, dy: number): void {
    this.viewport.pan(dx, dy);
    this.viewport.zoomAt(center, factor);
    this.emitView();
  }

  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(factor: number, center: Point): void {
    this.viewport.zoomAt(center, factor);
    this.emitView();
  }

  // -- commands --------------------------------------------------------------------

  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(type: string): string | undefined {
    const q = this.quickAdd;
    this.quickAdd = null;
    const src = q && this.model.block(q.id);
    const entry = this.model.catalog.get(type);
    const out = src && ports(src, entryOf(this.model.catalog, src)).find((x) => x.dir === "out" && x.name === q.port);
    const st = src && portType(this.model, src.id, q.port, "out");
    const input = entry && st && firstInput(entry, {}, st);
    if (!out || !entry || !input) {
      this.emit();
      return undefined;
    }
    const block = this.model.createBlock(type, 0, 0);
    const taken = this.takenRects();
    Object.assign(block, placeAfter(block, entry, input, out, blockSize(entry, block.params), taken));
    this.placeOnSheet([block]);
    const wire: WireData = { from: [src.id, q.port], to: [block.id, input] };
    const x = netX(this.model, netKey(wire.from));
    if (x !== undefined) wire.x = x;
    this.history.run(new Batch([new AddBlocks([block]), new ChangeWires([], [wire])], t("Add block")));
    this.selection.set([block.id]);
    this.wireSelection.clear();
    this.offerNext(block.id);
    this.emit();
    return block.id;
  }

  /** Open the quick-add search at the first output of a block (Shift+Enter). */
  openQuickAdd(id: string): void {
    this.offerNext(id, false);
    this.emit();
  }

  closeQuickAdd(): void {
    if (!this.quickAdd) return;
    this.quickAdd = null;
    this.emit();
  }

  /** Rectangles of the blocks of the shown sheet and their texts (frames excluded): where a new block must not land. */
  private takenRects(pins = false): Rect[] {
    return this.blocks
      .filter((b) => b.type !== FRAME)
      .flatMap((b) => {
        const entry = entryOf(this.model.catalog, b);
        let body = blockRect(b, entry);
        // the pin area belongs to the block: the input stub (with the constant chips) on the left, the output stub on the right
        if (pins && entry) {
          const left = Object.keys(entry.inputs).length ? PIN_CLEAR : 0;
          const right = Object.keys(entry.outputs).length ? RASTER : 0;
          body = { ...body, x: body.x - left, w: body.w + left + right };
        }
        return [body, ...textRects(b, entry)];
      })
      .filter((r): r is Rect => !!r);
  }

  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(type: string, p: Point): string {
    const w = this.viewport.toWorld(p);
    const block = this.model.createBlock(type, 0, 0);
    const at = onRaster(block, w.x, w.y, this.model);
    // dropped onto other blocks: move to the nearest free spot (a block never lands on top of another)
    const size = blockSize(entryOf(this.model.catalog, block), block.params);
    Object.assign(block, freeSpot(at, size, this.takenRects(true)));
    this.placeOnSheet([block]);
    this.history.run(new AddBlocks([block]));
    this.selection.set([block.id]);
    this.offerNext(block.id);
    this.emit();
    return block.id;
  }

  /**
   * Add a block of ``type`` near the screen point ``p`` (library tap/click): at the nearest free spot,
   * inside the ``view`` (screen size) when possible, never on top of another block.
   */
  addBlockFree(type: string, p: Point, view?: { width: number; height: number }): string {
    const w = this.viewport.toWorld(p);
    const block = this.model.createBlock(type, 0, 0);
    const entry = entryOf(this.model.catalog, block);
    const size = blockSize(entry, block.params);
    const start = onRaster(block, w.x - size.w / 2, w.y - size.h / 2, this.model);
    const taken = this.takenRects(true);
    const tl = this.viewport.toWorld({ x: 0, y: 0 });
    const br = view ? this.viewport.toWorld({ x: view.width, y: view.height }) : null;
    const visible = br ? { x: tl.x + GRID, y: tl.y + GRID, w: br.x - tl.x - 2 * GRID, h: br.y - tl.y - 2 * GRID } : undefined;
    Object.assign(block, freeSpot(start, size, taken, visible));
    this.placeOnSheet([block]);
    this.history.run(new AddBlocks([block]));
    this.selection.set([block.id]);
    this.offerNext(block.id);
    this.emit();
    return block.id;
  }

  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  private offerNext(id: string, auto = true): void {
    const b = this.model.block(id);
    const out = b && Object.keys(entryOf(this.model.catalog, b)?.outputs ?? {})[0];
    this.quickAdd = out ? { id, port: out, auto } : null;
  }

  deleteSelection(): void {
    const keys = this.wireSelection.ids;
    const wires = this.model.plan.wires.filter((w) => keys.has(wireKey(w)));
    if (!this.selection.size && !wires.length) return;
    const cmds = [];
    if (wires.length) cmds.push(new ChangeWires(wires, [], t("Delete wires")));
    if (this.selection.size) cmds.push(new RemoveBlocks(this.selection.list()));
    this.history.run(cmds.length === 1 ? cmds[0] : new Batch(cmds, t("Delete")));
    this.wireSelection.clear();
  }

  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(key: string): void {
    const keys = this.wireSelection.ids.has(key) ? this.wireSelection.ids : new Set([key]);
    const p = this.model.plan;
    const ws = p.wires.filter((w) => keys.has(wireKey(w)));
    const sheets = !!p.sheets?.length;
    const cmd = wiresToJumps(this.model, ws, (id) => (sheets ? sheetOf(p, this.model.block(id)!) : undefined));
    if (!cmd) return;
    this.history.run(cmd);
    this.wireSelection.clear();
  }

  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(id: string): string | null {
    const cmd = jumpToWires(this.model, id);
    if (typeof cmd === "string") return cmd;
    this.history.run(cmd);
    this.selection.clear();
    return null;
  }

  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(key: string): void {
    const w = this.model.plan.wires.filter((x) => wireKey(x) === key);
    if (!w.length) return;
    this.history.run(new ChangeWires(w, [], t("Delete wire")));
    this.wireSelection.clear();
  }

  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(id: string, patch: BlockPatch, renames: RefRename[] = [], ports?: PortMap): boolean {
    const b = this.model.block(id);
    if (!b) return false;
    // code block with edited ports: wires, negations, exposed and manual outputs follow
    const code = ports ? codeUpdate(this.model, id, patch, ports) : null;
    if (code) patch = code.patch;
    const newId = patch.id !== undefined && patch.id !== id ? patch.id : undefined;
    if (newId !== undefined && blockIdError(this.model, id, newId)) return false;
    const same =
      (patch.params === undefined || JSON.stringify(patch.params) === JSON.stringify(b.params)) &&
      (patch.comment === undefined || patch.comment === (b.comment ?? "")) &&
      (patch.expose === undefined || JSON.stringify(patch.expose) === JSON.stringify(b.expose ?? {})) &&
      (patch.hand === undefined || JSON.stringify(patch.hand) === JSON.stringify(b.hand ?? {})) &&
      (patch.retain === undefined || patch.retain === (b.retain !== false)) &&
      (patch.tparams === undefined || JSON.stringify(patch.tparams) === JSON.stringify(b.tparams ?? {})) &&
      (patch.neg === undefined || JSON.stringify(patch.neg) === JSON.stringify(b.neg ?? []));
    const cmds: Command[] = [];
    if (!same) cmds.push(new UpdateBlock(id, patch));
    if (code && (code.remove.length || code.add.length)) cmds.push(new ChangeWires(code.remove, code.add));
    if (newId !== undefined) cmds.push(new RenameBlock(id, newId));
    if (renames.length) cmds.push(new RenameRefs(renames));
    if (!cmds.length) return false;
    const reselect = newId !== undefined && this.selection.has(id);
    this.history.run(cmds.length === 1 ? cmds[0] : new Batch(cmds, renames.length ? t("Rename reference") : t("Properties")));
    if (reselect) this.selection.set([newId!], true);
    return true;
  }

  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(id: string, port: string, value: Value | undefined): boolean {
    const b = this.model.block(id);
    if (!b || (value === undefined ? !(port in b.params) : b.params[port] === value)) return false;
    const cmd = constantCommand(this.model, id, port, value);
    if (!cmd) return false;
    this.history.run(cmd);
    return true;
  }

  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(id: string, n: number): boolean {
    const cmd = inputCountCommand(this.model, id, n);
    if (!cmd) return false;
    this.history.run(cmd);
    return true;
  }

  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(scenarios: Scenario[]): boolean {
    if (JSON.stringify(planScenarios(this.model.plan)) === JSON.stringify(scenarios)) return false;
    this.history.run(new SetScenarios(scenarios));
    return true;
  }

  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(signals: Record<string, SignalSpec>): Record<string, SignalSpec | null> {
    const changed = changedSignals(planSignals(this.model.plan), signals);
    if (Object.keys(changed).length) this.history.run(new SetSignals(signals));
    return changed;
  }

  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(patch: Partial<PlanSettings>): boolean {
    const plan = this.model.plan as unknown as Record<string, unknown>;
    const changed = Object.fromEntries(Object.entries(patch).filter(([k, v]) => (k === "group" ? (plan[k] ?? "") !== v : plan[k] !== v)));
    if (!Object.keys(changed).length) return false;
    this.history.run(new SetPlanSettings(changed));
    return true;
  }

  /** The only selected block, if exactly one is selected. */
  get singleBlock(): string | null {
    return this.selection.size === 1 ? this.selection.list()[0] : null;
  }

  selectAll(): void {
    this.selection.set(this.blocks.map((b) => b.id));
    this.emit();
  }

  /** Move selection by grid steps (arrow keys). */
  nudge(dx: number, dy: number): void {
    if (!this.selection.size) return;
    this.history.run(new MoveBlocks(this.selection.list(), dx * GRID, dy * GRID));
  }

  undo(): void {
    this.history.undo();
  }

  redo(): void {
    this.history.redo();
  }

  copySelection(): ClipboardData | null {
    if (!this.selection.size) return null;
    this.pasteCount = 0;
    return copy(this.model, this.selection.ids);
  }

  cutSelection(): ClipboardData | null {
    const data = this.copySelection();
    if (data) this.deleteSelection();
    return data;
  }

  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(snip: SnippetData, p?: Point): string[] {
    const at = this.viewport.toWorld(p ?? { x: 200, y: 150 });
    const cmd = pasteCommand(this.model, { yaac: 1, blocks: snip.blocks, wires: snip.wires }, snap(at.x), snap(at.y));
    if (!cmd.blocks.length) return [];
    // the first block with ports lands with them on the raster, the others keep their offsets
    const lead = cmd.blocks.find((b) => b.type !== FRAME && b.type !== NOTE) ?? cmd.blocks[0];
    const r = onRaster(lead, lead.x, lead.y, this.model);
    for (const b of cmd.blocks) {
      b.x += r.x - lead.x;
      b.y += r.y - lead.y;
    }
    cmd.label = t("Snippet “{name}”", { name: snip.name });
    this.placeOnSheet(cmd.blocks);
    this.history.run(cmd);
    const ids = cmd.blocks.map((b) => b.id);
    this.selection.set(ids);
    this.emit();
    return ids;
  }

  paste(data: ClipboardData | string): boolean {
    const clip = typeof data === "string" ? parseClipboard(data) : data;
    if (!clip || !clip.blocks.length) return false;
    this.pasteCount++;
    const off = PASTE_OFFSET * this.pasteCount;
    const cmd = pasteCommand(this.model, clip, off, off);
    if (!cmd.blocks.length) return false;
    this.placeOnSheet(cmd.blocks);
    this.history.run(cmd);
    this.selection.set(cmd.blocks.map((b) => b.id));
    this.emit();
    return true;
  }

  /** Centre one block of this sheet in the view. */
  centerOn(id: string, width: number, height: number): void {
    this.viewport.centerOn(this.model.bounds(new Set([id])), width, height);
    this.emit();
  }

  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(width: number, height: number, minScale = 0): boolean {
    const cut = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((b) => b.id))), width, height, 40, minScale);
    this.emit();
    return cut;
  }
}

/** Untangle: at most this many trial routings of the sheet for swaps of two wires. */
const UNTANGLE_TRIES = 300;
/** Blocks with up to this many wired interchangeable inputs try every order of them. */
const MAX_ORDERS = 4;
/** Untangle: raster steps by which blocks may be moved apart to give a swapped wire room. */
const ROOM_STEPS = 3;

/** New sizes of areas (FRAME) by id. */
type AreaSizes = Map<string, { width: number; height: number }>;

const resultKey = (pos: Positions, sizes: AreaSizes, swaps: InputSwap[]) =>
  posKey(pos) + [...sizes].map(([id, z]) => `;${id}=${z.width}x${z.height}`).join("") + (swaps.length ? JSON.stringify(swaps) : "");

interface ArrangedResult {
  name: string;
  pos: Positions;
  /** New size of each arranged area (FRAME). */
  sizes: AreaSizes;
  /** Wires that change places on interchangeable inputs (see ``Variant.swaps``). */
  swaps: InputSwap[];
  key: string;
}

interface Arranged {
  result(): ArrangedResult;
}
