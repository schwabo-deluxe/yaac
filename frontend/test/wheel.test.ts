import { describe, expect, it } from "vitest";
import { isMouseWheel, WheelRouter, type WheelLike } from "../src/model/wheel";

const ev = (o: Partial<WheelLike>): WheelLike => ({ deltaX: 0, deltaY: 0, deltaMode: 0, ctrlKey: false, shiftKey: false, timeStamp: 0, ...o });

describe("wheel routing", () => {
  it("mouse wheel notches zoom, touchpad scrolling pans", () => {
    expect(isMouseWheel(ev({ deltaY: 100, wheelDeltaY: -120 }))).toBe(true);
    expect(isMouseWheel(ev({ deltaY: 3, deltaMode: 1 }))).toBe(true);
    expect(isMouseWheel(ev({ deltaY: 4.5, wheelDeltaY: -5 }))).toBe(false);
    expect(isMouseWheel(ev({ deltaX: 2, deltaY: 100, wheelDeltaY: -120 }))).toBe(false);
    const r = new WheelRouter();
    expect(r.route(ev({ deltaY: 100, wheelDeltaY: -120, timeStamp: 0 }))).toEqual({ kind: "zoom", dy: 100 });
    expect(r.route(ev({ deltaX: 3, deltaY: 6, timeStamp: 1000 }))).toEqual({ kind: "pan", dx: -3, dy: -6 });
  });

  it("pinch (ctrl+wheel) zooms, shift pans sideways", () => {
    const r = new WheelRouter();
    expect(r.route(ev({ deltaY: -2.5, ctrlKey: true }))).toEqual({ kind: "zoom", dy: -2.5 });
    expect(r.route(ev({ deltaY: 100, shiftKey: true, timeStamp: 1000 }))).toEqual({ kind: "pan", dx: -100, dy: 0 });
  });

  it("a touchpad fling keeps panning even with a notch-like delta", () => {
    const r = new WheelRouter();
    expect(r.route(ev({ deltaY: 8, wheelDeltaY: -10, timeStamp: 0 })).kind).toBe("pan");
    expect(r.route(ev({ deltaY: 100, wheelDeltaY: -120, timeStamp: 16 })).kind).toBe("pan");
    expect(r.route(ev({ deltaY: 100, wheelDeltaY: -120, timeStamp: 1000 })).kind).toBe("zoom");
  });
});
