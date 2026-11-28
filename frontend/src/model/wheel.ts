/** What a wheel event should do on the canvas: zoom (mouse wheel, pinch) or pan (touchpad scroll). */
export type WheelAction = { kind: "zoom"; dy: number } | { kind: "pan"; dx: number; dy: number };

export interface WheelLike {
  deltaX: number;
  deltaY: number;
  deltaMode: number;
  ctrlKey: boolean;
  metaKey?: boolean;
  shiftKey: boolean;
  /** Non-standard (Chrome, Safari, Firefox): ±120 per notch of a mouse wheel. */
  wheelDeltaY?: number;
  timeStamp: number;
}

/** Events closer than this belong to one gesture and keep its classification. */
const GESTURE_GAP_MS = 250;
const LINE_PX = 30;

/**
 * Tells a mouse wheel from two-finger scrolling on a touchpad:
 * - Ctrl (also a touchpad pinch, which browsers send as Ctrl+wheel) → zoom
 * - Shift → pan sideways
 * - line-based deltas or whole notches of 120 → mouse wheel → zoom
 * - pixel deltas (with a sideways part or not a full notch) → touchpad → pan
 * A gesture keeps the kind of its first event, so a touchpad fling with a large delta still pans.
 */
export class WheelRouter {
  private last = -Infinity;
  private mouse = false;

  route(e: WheelLike): WheelAction {
    const px = (v: number) => (e.deltaMode === 1 ? v * LINE_PX : e.deltaMode === 2 ? v * 400 : v);
    const dx = px(e.deltaX);
    const dy = px(e.deltaY);
    const fresh = e.timeStamp - this.last > GESTURE_GAP_MS;
    this.last = e.timeStamp;
    if (e.ctrlKey || e.metaKey) return { kind: "zoom", dy };
    if (e.shiftKey) return { kind: "pan", dx: -(dx || dy), dy: 0 };
    if (fresh) this.mouse = isMouseWheel(e);
    return this.mouse ? { kind: "zoom", dy } : { kind: "pan", dx: -dx, dy: -dy };
  }
}

export function isMouseWheel(e: WheelLike): boolean {
  if (e.deltaMode !== 0) return true;
  if (e.deltaX !== 0) return false;
  const w = e.wheelDeltaY;
  if (w) return Math.abs(w) % 120 === 0;
  return Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50;
}
