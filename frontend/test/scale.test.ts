import { describe, expect, it } from "vitest";
import { niceTicks, scaleView, scaleY } from "../src/model/scale";

const c = { x0: 6, x1: 26, y0: 23, y1: 19, clamp: true };

describe("scale curve", () => {
  it("maps like the engine", () => {
    expect(scaleY(c, 16)).toBe(21);
    expect(scaleY(c, 0)).toBe(23);
    expect(scaleY({ ...c, clamp: false }, 0)).toBeCloseTo(24.2);
    expect(scaleY({ ...c, x1: 6 }, 3)).toBeNull();
  });
  it("view covers range and live value", () => {
    const v = scaleView(c, 40);
    expect(v.xmin).toBeLessThan(6);
    expect(v.xmax).toBeGreaterThan(40);
    expect(v.ymin).toBeLessThan(19);
    expect(v.ymax).toBeGreaterThan(23);
  });
  it("nice ticks", () => {
    expect(niceTicks(0, 100)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(niceTicks(18.6, 23.4, 4)).toEqual([20, 22]);
  });
});
