/**
 * Editor controller: model + history + selection + viewport + pointer gestures.
 * Works in screen coordinates relative to the canvas; no DOM access, fully testable.
 */

import { copy, parseClipboard, pasteCommand, type ClipboardData } from "./clipboard";
import { GRID, normalizeRect, snap, type Rect } from "./geometry";
import { AddBlocks, History, MoveBlocks, PlanModel, RemoveBlocks, type Catalog } from "./plan-model";
import { Selection } from "./selection";
import type { PlanData } from "./types";
import { Viewport, type Point } from "./viewport";

export type Target = { kind: "block"; id: string } | { kind: "canvas" };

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
  | { kind: "marquee"; start: Point; end: Point; additive: boolean };

const PASTE_OFFSET = 2 * GRID;

export class Editor {
  readonly model: PlanModel;
  readonly history: History;
  readonly selection = new Selection();
  readonly viewport = new Viewport();
  private gesture: Gesture = { kind: "none" };
  private pasteCount = 0;
  private listeners = new Set<() => void>();

  constructor(plan: PlanData, catalog: Catalog) {
    this.model = new PlanModel(plan, catalog);
    this.history = new History(this.model);
    this.model.onChange(() => {
      this.selection.prune(this.model.plan.blocks.map((b) => b.id));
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

  get busy(): boolean {
    return this.gesture.kind !== "none";
  }

  // -- pointer -------------------------------------------------------------------

  pointerDown(target: Target, p: Point, mod: Modifiers = {}): void {
    if (mod.pan) {
      this.gesture = { kind: "pan", last: p };
      return;
    }
    if (target.kind === "block") {
      this.selection.click(target.id, !!(mod.shift || mod.ctrl));
      if (this.selection.has(target.id)) {
        this.gesture = { kind: "move", start: p, dx: 0, dy: 0, ids: this.selection.list() };
      }
    } else {
      const additive = !!(mod.shift || mod.ctrl);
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
    } else {
      return;
    }
    this.emit();
  }

  pointerUp(): void {
    const g = this.gesture;
    this.gesture = { kind: "none" };
    if (g.kind === "move" && (g.dx || g.dy)) {
      this.history.run(new MoveBlocks(g.ids, g.dx, g.dy));
    } else if (g.kind === "marquee") {
      const a = this.viewport.toWorld(g.start);
      const b = this.viewport.toWorld(g.end);
      const rect = normalizeRect(a.x, a.y, b.x, b.y);
      if (rect.w > 0 || rect.h > 0) this.selection.set(this.model.blocksIn(rect), g.additive);
    }
    this.emit();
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
    if (!this.selection.size) return;
    this.history.run(new RemoveBlocks(this.selection.list()));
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
