/**
 * Editor controller: model + history + selection + viewport + pointer gestures.
 * Works in screen coordinates relative to the canvas; no DOM access, fully testable.
 */

import { copy, parseClipboard, pasteCommand, type ClipboardData } from "./clipboard";
import { GRID, normalizeRect, ports, snap, type Rect, type XY } from "./geometry";
import { AddBlocks, History, MoveBlocks, PlanModel, RemoveBlocks, type Catalog } from "./plan-model";
import { Selection } from "./selection";
import type { PlanData, PortType, WireData } from "./types";
import {
  Batch,
  ChangeWires,
  checkConnection,
  driverOf,
  portAt,
  portType,
  ToggleNegation,
  wireKey,
  type PortDir,
  type PortHit,
} from "./wiring";
import { Viewport, type Point } from "./viewport";

export type Target =
  | { kind: "block"; id: string }
  | { kind: "port"; id: string; port: string; dir: PortDir }
  | { kind: "wire"; key: string }
  | { kind: "canvas" };

/** Wire being drawn: fixed end, free end (snapped to a target port if valid). */
export interface WirePreview {
  a: XY;
  b: XY;
  type: PortType | undefined;
  ok: boolean;
  reason?: string;
  /** Candidate ports of the opposite direction (for highlighting). */
  targets: (PortHit & { ok: boolean })[];
}

/** Screen-pixel radius for snapping a wire onto a port. */
const SNAP_PX = 14;

export interface Modifiers {
  shift?: boolean;
  ctrl?: boolean;
  /** Middle button or space held: pan instead of select. */
  pan?: boolean;
}

type Gesture =
  | { kind: "none" }
  | { kind: "pan"; last: Point }
  | { kind: "move"; start: Point; dx: number; dy: number; ids: string[] }
  | { kind: "marquee"; start: Point; end: Point; additive: boolean }
  | WireGesture;

type WireGesture = { kind: "wire"; fixed: PortHit; detached?: WireData; start: Point; cursor: Point; moved: boolean };

const PASTE_OFFSET = 2 * GRID;

export class Editor {
  readonly model: PlanModel;
  readonly history: History;
  readonly selection = new Selection();
  /** Selected wires by ``wireKey``. */
  readonly wireSelection = new Selection();
  /** Last rejected connection reason, shown by the panel. */
  hint = "";
  readonly viewport = new Viewport();
  private gesture: Gesture = { kind: "none" };
  private pasteCount = 0;
  private listeners = new Set<() => void>();

  constructor(plan: PlanData, catalog: Catalog) {
    this.model = new PlanModel(plan, catalog);
    this.history = new History(this.model);
    this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((b) => b.id));
      this.wireSelection.prune(this.model.plan.wires.map(wireKey));
      this.emit();
    });
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }

  // -- view state for rendering ------------------------------------------------

  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset(): { ids: Set<string>; dx: number; dy: number } | null {
    const g = this.gesture;
    return g.kind === "move" ? { ids: new Set(g.ids), dx: g.dx, dy: g.dy } : null;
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

  get wirePreview(): WirePreview | null {
    const g = this.gesture;
    if (g.kind !== "wire" || !g.moved) return null;
    const target = this.wireTarget(g);
    const res = target ? checkConnection(this.model, g.fixed, target, g.detached) : null;
    return {
      a: g.fixed,
      b: target ?? this.viewport.toWorld(g.cursor),
      type: portType(this.model, g.fixed.id, g.fixed.name, g.fixed.dir),
      ok: !!res?.ok,
      reason: res && !res.ok ? res.reason : undefined,
      targets: this.candidates(g),
    };
  }

  private wireTarget(g: WireGesture): PortHit | null {
    const want: PortDir = g.fixed.dir === "out" ? "in" : "out";
    return portAt(this.model, this.viewport.toWorld(g.cursor), SNAP_PX / this.viewport.scale, want);
  }

  private candidates(g: WireGesture): WirePreview["targets"] {
    const want: PortDir = g.fixed.dir === "out" ? "in" : "out";
    const res: WirePreview["targets"] = [];
    for (const b of this.model.plan.blocks) {
      for (const p of ports(b, this.model.catalog.get(b.type))) {
        if (p.dir !== want) continue;
        const hit = { ...p, id: b.id };
        res.push({ ...hit, ok: checkConnection(this.model, g.fixed, hit, g.detached).ok });
      }
    }
    return res;
  }

  get busy(): boolean {
    return this.gesture.kind !== "none";
  }

  // -- pointer -------------------------------------------------------------------

  pointerDown(target: Target, p: Point, mod: Modifiers = {}): void {
    this.hint = "";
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
      this.emit();
      return;
    }
    if (!additive) this.wireSelection.clear();
    if (target.kind === "block") {
      this.selection.click(target.id, additive);
      if (this.selection.has(target.id)) {
        this.gesture = { kind: "move", start: p, dx: 0, dy: 0, ids: this.selection.list() };
      }
    } else {
      if (!additive) this.selection.clear();
      this.gesture = { kind: "marquee", start: p, end: p, additive };
    }
    this.emit();
  }

  pointerMove(p: Point): void {
    const g = this.gesture;
    if (g.kind === "pan") {
      this.viewport.pan(p.x - g.last.x, p.y - g.last.y);
      g.last = p;
    } else if (g.kind === "move") {
      g.dx = snap((p.x - g.start.x) / this.viewport.scale);
      g.dy = snap((p.y - g.start.y) / this.viewport.scale);
    } else if (g.kind === "marquee") {
      g.end = p;
    } else if (g.kind === "wire") {
      g.cursor = p;
      g.moved ||= Math.hypot(p.x - g.start.x, p.y - g.start.y) > 3;
    } else {
      return;
    }
    this.emit();
  }

  pointerUp(): void {
    const g = this.gesture;
    this.gesture = { kind: "none" };
    if (g.kind === "wire") {
      this.finishWire(g);
    } else if (g.kind === "move" && (g.dx || g.dy)) {
      this.history.run(new MoveBlocks(g.ids, g.dx, g.dy));
    } else if (g.kind === "marquee") {
      const a = this.viewport.toWorld(g.start);
      const b = this.viewport.toWorld(g.end);
      const rect = normalizeRect(a.x, a.y, b.x, b.y);
      if (rect.w > 0 || rect.h > 0) this.selection.set(this.model.blocksIn(rect), g.additive);
    }
    this.emit();
  }

  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  private startWire(id: string, port: string, dir: PortDir, p: Point): void {
    const b = this.model.block(id);
    const pos = b && ports(b, this.model.catalog.get(b.type)).find((x) => x.name === port && x.dir === dir);
    if (!pos) return;
    const driver = dir === "in" ? driverOf(this.model, id, port) : undefined;
    let fixed: PortHit = { ...pos, id };
    if (driver) {
      const src = this.model.block(driver.from[0])!;
      const sp = ports(src, this.model.catalog.get(src.type)).find((x) => x.dir === "out" && x.name === driver.from[1]);
      if (sp) fixed = { ...sp, id: src.id };
    }
    this.gesture = { kind: "wire", fixed, detached: driver, start: p, cursor: p, moved: false };
    this.hint = "";
    this.emit();
  }

  private finishWire(g: WireGesture): void {
    if (!g.moved) return;
    const target = this.wireTarget(g);
    if (!target) {
      // dropped on empty canvas: a picked-up wire is removed
      if (g.detached) this.history.run(new ChangeWires([g.detached], [], "Draht löschen"));
      return;
    }
    const res = checkConnection(this.model, g.fixed, target, g.detached);
    if (!res.ok) {
      this.hint = res.reason;
      return;
    }
    const remove = [g.detached, res.replaces].filter((w): w is WireData => !!w);
    this.history.run(new ChangeWires(remove, [res.wire], "Verbinden"));
    this.wireSelection.set([]);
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

  wheel(p: Point, deltaY: number): void {
    this.viewport.zoomAt(p, Math.exp(-deltaY * 0.0015));
    this.emit();
  }

  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(factor: number, center: Point): void {
    this.viewport.zoomAt(center, factor);
    this.emit();
  }

  // -- commands --------------------------------------------------------------------

  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(type: string, p: Point): string {
    const w = this.viewport.toWorld(p);
    const block = this.model.createBlock(type, snap(w.x), snap(w.y));
    this.history.run(new AddBlocks([block]));
    this.selection.set([block.id]);
    this.emit();
    return block.id;
  }

  deleteSelection(): void {
    const keys = this.wireSelection.ids;
    const wires = this.model.plan.wires.filter((w) => keys.has(wireKey(w)));
    if (!this.selection.size && !wires.length) return;
    const cmds = [];
    if (wires.length) cmds.push(new ChangeWires(wires, [], "Drähte löschen"));
    if (this.selection.size) cmds.push(new RemoveBlocks(this.selection.list()));
    this.history.run(cmds.length === 1 ? cmds[0] : new Batch(cmds, "Löschen"));
    this.wireSelection.clear();
  }

  selectAll(): void {
    this.selection.set(this.model.plan.blocks.map((b) => b.id));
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

  paste(data: ClipboardData | string): boolean {
    const clip = typeof data === "string" ? parseClipboard(data) : data;
    if (!clip || !clip.blocks.length) return false;
    this.pasteCount++;
    const off = PASTE_OFFSET * this.pasteCount;
    const cmd = pasteCommand(this.model, clip, off, off);
    if (!cmd.blocks.length) return false;
    this.history.run(cmd);
    this.selection.set(cmd.blocks.map((b) => b.id));
    this.emit();
    return true;
  }

  fit(width: number, height: number): void {
    this.viewport.fit(this.model.bounds(), width, height);
    this.emit();
  }
}
