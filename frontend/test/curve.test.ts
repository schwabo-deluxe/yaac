import { describe, expect, it } from "vitest";
import {
  liveSegment,
  pullAlong,
  addRow,
  checkRows,
  curveGlyph,
  curveView,
  dragPoint,
  evaluate,
  fromPx,
  insertAt,
  MAX_POINTS,
  parsePoints,
  parseRows,
  removeRow,
  roundTo,
  rowsToText,
  setRow,
  snapSteps,
  sortRows,
  toPx,
  type Frame,
} from "../src/model/curve";

const HEAT = "-10:55; 0:45; 10:35; 20:25";
const twenty = Array.from({ length: 20 }, (_, i) => `${i}:${i * i}`).join("; ");

describe("curve text", () => {
  it("parses and formats rows (round trip, decimal comma, line breaks)", () => {
    expect(parseRows("-10:55;0:45\n10 : 35")).toEqual([
      { x: "-10", y: "55" },
      { x: "0", y: "45" },
      { x: "10", y: "35" },
    ]);
    expect(rowsToText(parseRows(HEAT))).toBe(HEAT);
    expect(parseRows("5")).toEqual([{ x: "5", y: "" }]);
    expect(checkRows(parseRows("0:1,5; 1:2")).points).toEqual([{ x: 0, y: 1.5 }, { x: 1, y: 2 }]);
  });

  it("validates like the engine: 2 to 20 points, numbers, unique x", () => {
    expect(checkRows(parseRows(twenty)).error).toBeNull();
    expect(checkRows(parseRows(twenty + "; 20:400")).error).toBe(`At most ${MAX_POINTS} points`);
    expect(checkRows(parseRows("1:2")).error).toBe("At least 2 points");
    const bad = checkRows(parseRows("0:1; a:2; 3:b"));
    expect(bad.points).toBeNull();
    expect([...bad.problems]).toEqual([[1, "x"], [2, "y"]]);
    const dup = checkRows(parseRows("0:1; 2:2; 0:3"));
    expect(dup.error).toBe("Each x value only once");
    expect([...dup.problems.keys()].sort()).toEqual([0, 2]);
  });

  it("sorts by x, invalid rows last; unsorted valid text is stored sorted", () => {
    expect(rowsToText(sortRows(parseRows("10:1; x:2; -5:3; 0:4")))).toBe("-5:3; 0:4; 10:1; x:2");
    expect(checkRows(parseRows("10:1; 0:2")).unsorted).toBe(true);
    expect(parsePoints("10:1; 0:2", HEAT)).toEqual({ ok: true, value: "0:2; 10:1" });
    expect(parsePoints(` ${HEAT} `, HEAT)).toEqual({ ok: true, value: undefined });
    expect(parsePoints("1:2", HEAT).ok).toBe(false);
  });
});

describe("curve math", () => {
  const pts = checkRows(parseRows(HEAT)).points!;

  it("evaluates like the engine (hold or extrapolate)", () => {
    expect(evaluate(pts, 5)).toBe(40);
    expect(evaluate(pts, -20)).toBe(55);
    expect(evaluate(pts, 30)).toBe(25);
    expect(evaluate(pts, -20, true)).toBe(65);
    expect(evaluate(pts, 30, true)).toBe(15);
    const sq = checkRows(parseRows(twenty)).points!;
    expect(evaluate(sq, 18.25)).toBeCloseTo(18 * 18 + 0.25 * 37);
  });

  it("view covers points, live value and the extrapolated ends", () => {
    const v = curveView(pts, false, 40);
    expect(v.xmin).toBeLessThan(-10);
    expect(v.xmax).toBeGreaterThan(40);
    expect(v.ymin).toBeLessThan(25);
    expect(v.ymax).toBeGreaterThan(55);
    expect(curveView(pts, true, 40).ymin).toBeLessThan(5);
  });

  it("maps between data and pixels both ways", () => {
    const f: Frame = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 };
    const v = { xmin: 0, xmax: 10, ymin: 0, ymax: 100 };
    expect(toPx(v, f, { x: 0, y: 0 })).toEqual({ x: 40, y: 206 });
    const p = toPx(v, f, { x: 2.5, y: 75 });
    const back = fromPx(v, f, p.x, p.y);
    expect(back.x).toBeCloseTo(2.5);
    expect(back.y).toBeCloseTo(75);
  });

  it("rounds without float noise and snaps to a fifth of the tick step", () => {
    expect(roundTo(0.1 + 0.2, 0.1)).toBe(0.3);
    expect(roundTo(12.34, 0.5)).toBe(12.5);
    expect(snapSteps({ xmin: -12, xmax: 22, ymin: 22, ymax: 58 })).toEqual({ x: 2, y: 2 });
  });

  it("drags a point without passing its neighbours", () => {
    const s = { x: 1, y: 2 };
    expect(dragPoint(pts, 1, { x: 3.4, y: 40.9 }, s, true)).toEqual({ x: 3, y: 40 });
    expect(dragPoint(pts, 1, { x: 3.4, y: 40.9 }, s, false)).toEqual({ x: 3.4, y: 40.9 });
    expect(dragPoint(pts, 1, { x: 15, y: 40 }, s, true).x).toBe(9);
    expect(dragPoint(pts, 1, { x: -30, y: 40 }, s, true).x).toBe(-9);
    expect(dragPoint(pts, 0, { x: -30, y: 40 }, s, true).x).toBe(-30);
    // no free raster position between the neighbours: x stays
    const tight = [{ x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 1, y: 0 }];
    expect(dragPoint(tight, 1, { x: 3, y: 0 }, s, true).x).toBe(0.5);
  });
});

describe("curve rows", () => {
  const rows = parseRows(HEAT);

  it("adds a point in the widest gap on the curve, up to 20", () => {
    expect(rowsToText(addRow(parseRows("0:0; 10:10; 40:40"))!)).toBe("0:0; 10:10; 25:25; 40:40");
    expect(addRow(parseRows(twenty))).toBeNull();
    expect(rowsToText(addRow(parseRows("0:5; a:1"))!)).toBe("0:5; a:1; 1:1");
  });

  it("inserts, removes (not below 2) and sets rows", () => {
    expect(rowsToText(insertAt(rows, { x: 5, y: 1 })!)).toBe("-10:55; 0:45; 5:1; 10:35; 20:25");
    expect(insertAt(rows, { x: 0, y: 1 })).toBeNull();
    expect(removeRow(rows, 0)).toHaveLength(3);
    expect(removeRow(parseRows("0:0; 1:1"), 0)).toHaveLength(2);
    expect(rowsToText(setRow(rows, 1, { x: 1.5, y: 44.25 }))).toBe("-10:55; 1.5:44.25; 10:35; 20:25");
  });

  it("draws a sparkline in the pictogram box", () => {
    expect(curveGlyph("0:0; 10:10")).toBe("M4 13L22 3");
    expect(curveGlyph("0:5; 10:5")).toBe("M4 8L22 8");
    expect(curveGlyph("bad")).toBeNull();
    expect(curveGlyph(twenty)!.split("L")).toHaveLength(20);
  });
});

describe("liveSegment", () => {
  const pts = [{ x: -10, y: 0 }, { x: 0, y: 1 }, { x: 10, y: 2 }];
  it("gives the two points around the input", () => expect(liveSegment(pts, 3)).toEqual([1, 2]));
  it("gives one point on a point or outside", () => {
    expect(liveSegment(pts, 0)).toEqual([1]);
    expect(liveSegment(pts, -40)).toEqual([0]);
    expect(liveSegment(pts, 25)).toEqual([2]);
  });
  it("is empty without input or points", () => {
    expect(liveSegment(pts, undefined)).toEqual([]);
    expect(liveSegment(pts, NaN)).toEqual([]);
    expect(liveSegment([], 1)).toEqual([]);
  });
});

describe("learn curve editing", () => {
  const pts = [{ x: -10, y: 0 }, { x: 0, y: 0.5 }, { x: 10, y: 0 }, { x: 20, y: 0 }];
  it("raising pulls the left points up, lowering the right points down", () => {
    expect(pullAlong(pts, 2, { x: 10, y: 1 }, "left").map((p) => p.y)).toEqual([1, 1, 1, 0]);
    expect(pullAlong(pts, 1, { x: 0, y: -0.2 }, "left").map((p) => p.y)).toEqual([0, -0.2, -0.2, -0.2]);
    expect(pullAlong(pts, 2, { x: 10, y: 1 }, "right").map((p) => p.y)).toEqual([0, 0.5, 1, 1]);
  });
  it("shows the y range and widens it for points beyond", () => {
    expect(curveView(pts, false, undefined, [-3, 3])).toMatchObject({ ymin: -3, ymax: 3 });
    const v = curveView([{ x: 0, y: 4 }, { x: 1, y: 0 }], false, undefined, [-3, 3]);
    expect(v.ymin).toBe(-3);
    expect(v.ymax).toBeGreaterThan(4);
  });
  it("uses a fixed y snap step", () => expect(snapSteps({ xmin: 0, xmax: 10, ymin: -3, ymax: 3 }, 0.1).y).toBe(0.1));
});
