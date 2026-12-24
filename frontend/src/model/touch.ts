/** Touch gestures on the canvas (pure maths and state; the canvas applies them to the editor). */

export interface Pt {
  x: number;
  y: number;
}

/** Finger travel (screen px) before a press counts as a drag. */
export const TAP_SLOP = 10;
/** Hold time of a long press. */
export const LONG_PRESS_MS = 500;
/** Two taps closer than this (time and distance) are a double tap. */
export const DOUBLE_TAP_MS = 400;
export const DOUBLE_TAP_PX = 30;
/** Snap radius (screen px) of a wire end onto a port: a finger is less exact than a mouse. */
export const SNAP_TOUCH_PX = 26;
export const SNAP_MOUSE_PX = 14;

/** Smallest hit area of a port or constant chip on a touch screen: 36 px across (radius in screen px). */
export const PIN_HIT_PX = 18;
/** A press on a block body picks a port only this close (the body itself must stay easy to hit). */
export const PIN_HIT_BLOCK_PX = 11;
/** A press within this distance of a port dot counts as aimed at it (farther out is the "soft" fringe: a drag there pans). */
export const PIN_CORE_PX = 14;

/** A port dot or constant chip on screen: a point (``w`` = ``h`` = 0) or a rectangle. */
export interface Pin {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Distance from ``p`` to the pin (0 inside a chip). */
export function pinDistance(p: Pt, pin: Pin): number {
  const dx = Math.max(pin.x - p.x, 0, p.x - (pin.x + pin.w));
  const dy = Math.max(pin.y - p.y, 0, p.y - (pin.y + pin.h));
  return Math.hypot(dx, dy);
}

/** The pin nearest to ``p`` within ``radius`` (screen px), or null: the nearest wins when several lie close together. */
export function nearestPin<T extends Pin>(p: Pt, pins: readonly T[], radius = PIN_HIT_PX): { pin: T; dist: number } | null {
  let best: { pin: T; dist: number } | null = null;
  for (const pin of pins) {
    const dist = pinDistance(p, pin);
    if (dist <= radius && (!best || dist < best.dist)) best = { pin, dist };
  }
  return best;
}

export function moved(a: Pt, b: Pt, slop = TAP_SLOP): boolean {
  return Math.hypot(b.x - a.x, b.y - a.y) > slop;
}

export interface PinchStep {
  /** Centre of the two fingers now: the zoom keeps the point under it. */
  center: Pt;
  factor: number;
  /** Movement of the centre since the last step (pans the view). */
  dx: number;
  dy: number;
}

/** One step of a two-finger gesture from the old to the new finger positions. */
export function pinchStep(a0: Pt, b0: Pt, a1: Pt, b1: Pt): PinchStep {
  const c0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
  const c1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
  const d0 = Math.hypot(b0.x - a0.x, b0.y - a0.y);
  const d1 = Math.hypot(b1.x - a1.x, b1.y - a1.y);
  return { center: c1, factor: d0 > 1 && d1 > 1 ? d1 / d0 : 1, dx: c1.x - c0.x, dy: c1.y - c0.y };
}

/**
 * Fingers on the canvas. A second finger turns the gesture into a pinch (zoom + pan); after a
 * pinch the remaining finger does nothing until all fingers are lifted (no jump into a pan).
 */
export class TouchTracker {
  private pts = new Map<number, Pt>();
  private pair: [number, number] | null = null;
  private spent = false;

  /** A finger went down; true when it starts a pinch (the single-finger gesture must be cancelled). */
  down(id: number, p: Pt): boolean {
    this.pts.set(id, p);
    if (this.pair || this.pts.size !== 2) return false;
    const [a, b] = [...this.pts.keys()];
    this.pair = [a, b];
    this.spent = true;
    return true;
  }

  /** A finger moved; the pinch step while two fingers pinch, else null. */
  move(id: number, p: Pt): PinchStep | null {
    const old = this.pts.get(id);
    if (!old) return null;
    if (!this.pair || !this.pair.includes(id)) {
      this.pts.set(id, p);
      return null;
    }
    const [ia, ib] = this.pair;
    const a0 = this.pts.get(ia)!;
    const b0 = this.pts.get(ib)!;
    this.pts.set(id, p);
    return pinchStep(a0, b0, this.pts.get(ia)!, this.pts.get(ib)!);
  }

  up(id: number): void {
    this.pts.delete(id);
    if (this.pair?.includes(id)) this.pair = null;
    if (!this.pts.size) this.spent = false;
  }

  get pinching(): boolean {
    return this.pair !== null;
  }

  /** A pinch happened and fingers are still down: single-finger gestures are off. */
  get blocked(): boolean {
    return this.spent;
  }

  get count(): number {
    return this.pts.size;
  }
}

/** Double tap: the second tap on the same thing, soon and close to the first. */
export class DoubleTap {
  private last: { key: string; p: Pt; t: number } | null = null;

  hit(key: string, p: Pt, t: number): boolean {
    const l = this.last;
    if (l && l.key === key && t - l.t < DOUBLE_TAP_MS && !moved(l.p, p, DOUBLE_TAP_PX)) {
      this.last = null;
      return true;
    }
    this.last = { key, p, t };
    return false;
  }

  reset(): void {
    this.last = null;
  }
}

export type CanvasAction =
  | "edit" | "toggleSelect" | "copy" | "duplicate" | "delete" | "deleteWire" | "negate" | "next"
  | "paste" | "selectAll" | "marquee" | "arrange" | "untangle" | "fit" | "toJump" | "toWire" | "blindsDemo";

export interface CanvasMenuItem {
  action: CanvasAction;
  /** English label, translated with ``t`` by the canvas. */
  label: string;
  danger?: boolean;
  disabled?: boolean;
}

export type MenuTarget =
  | { kind: "block"; selected: boolean; jump?: boolean; blinds?: boolean }
  | { kind: "wire" }
  | { kind: "port"; dir: "in" | "out"; bool: boolean }
  | { kind: "canvas" };

/**
 * Long-press menu of the canvas (touch has no right click, no keyboard): the actions a mouse user
 * reaches with double-click, Shift+click, keys and marquee. ``selection`` = selected blocks.
 */
export function canvasMenu(target: MenuTarget, selection: number, canPaste: boolean): CanvasMenuItem[] {
  switch (target.kind) {
    case "block": {
      const many = target.selected && selection > 1;
      return [
        { action: "edit", label: "Properties…" },
        ...(target.blinds ? [{ action: "blindsDemo" as const, label: "Blinds demo…" }] : []),
        { action: "toggleSelect", label: target.selected ? "Remove from selection" : "Add to selection" },
        { action: "copy", label: many ? "Copy selection" : "Copy" },
        { action: "duplicate", label: many ? "Duplicate selection" : "Duplicate" },
        ...(target.jump ? [{ action: "toWire" as const, label: "Wire jump mark again" }] : []),
        { action: "delete", label: many ? "Delete selection" : "Delete", danger: true },
      ];
    }
    case "wire":
      return [
        { action: "toJump", label: "Replace with jump mark" },
        { action: "deleteWire", label: "Delete wire", danger: true },
      ];
    case "port":
      return target.dir === "out"
        ? [{ action: "next", label: "Add next block…" }]
        : [{ action: "negate", label: "Negate input", disabled: !target.bool }];
    case "canvas":
      return [
        { action: "paste", label: "Paste", disabled: !canPaste },
        { action: "selectAll", label: "Select all" },
        { action: "marquee", label: "Select area" },
        { action: "arrange", label: "Arrange" },
        { action: "untangle", label: "Untangle inputs" },
        { action: "fit", label: "Fit" },
      ];
  }
}

/** Every label the menu can show (for the translation test). */
export const CANVAS_MENU_LABELS = [
  "Properties…", "Remove from selection", "Add to selection", "Copy selection", "Copy", "Duplicate selection", "Duplicate",
  "Delete selection", "Delete", "Delete wire", "Add next block…", "Negate input", "Paste", "Select all", "Select area", "Arrange", "Fit",
  "Wire jump mark again", "Replace with jump mark", "Untangle inputs", "Blinds demo…",
];
