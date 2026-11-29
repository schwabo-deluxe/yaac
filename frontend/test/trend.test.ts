import { describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { align, chartable, timeTicks, defaultKeys, indexAt, isBoolSeries, liveAt, parseLimit, pickKey, toggleKey, valueAt, writeCount, type Point, type ReplayResult } from "../src/model/trend";
import type { PlanData } from "../src/model/types";

const plan: PlanData = {
  id: "p",
  name: "P",
  version: 1,
  mode: "event",
  enabled: false,
  blocks: [
    { id: "t", type: "IN_REAL", x: 0, y: 0, params: { entity_id: "sensor.t" } },
    { id: "c", type: "GT", x: 100, y: 0, params: {} },
    { id: "o", type: "OUT_BOOL", x: 200, y: 0, params: { entity_id: "input_boolean.yaac_test_b" } },
    { id: "s", type: "IN_TEXT", x: 0, y: 100, params: {} },
  ],
  wires: [
    { from: ["t", "OUT"], to: ["c", "IN1"] },
    { from: ["c", "OUT"], to: ["o", "IN"] },
  ],
} as unknown as PlanData;

const res: ReplayResult = {
  t0: 0,
  t1: 100,
  series: {
    "t.OUT": [[0, 20], [30, 22.5], [60, null], [80, 19]],
    "c.OUT": [[0, false], [30, true], [80, false]],
    "o.IN": [[0, false], [30, true], [80, false]],
    "s.OUT": [[0, "a"]],
  },
  writes: { o: [[0, false], [30, true], [80, false]] },
  status: { t: "ok", c: "ok", o: "ok", s: "ok" },
  error: "boom",
  error_t: 90,
  missing: [],
  assumed: {},
};

describe("backtest trend model", () => {
  it("finds values at a time (step series)", () => {
    const pts = res.series["t.OUT"] as Point[];
    expect([indexAt(pts, -1), indexAt(pts, 0), indexAt(pts, 29.9), indexAt(pts, 30), indexAt(pts, 1000)]).toEqual([-1, 0, 0, 1, 3]);
    expect(valueAt(pts, 45)).toBe(22.5);
    expect(valueAt(pts, 70)).toBeNull();
    expect(valueAt(undefined, 1)).toBeUndefined();
  });

  it("gives the live state at the cursor, with the error once it happened", () => {
    const at40 = liveAt(res, 40);
    expect([at40.value("t", "OUT"), at40.value("c", "OUT"), at40.status, at40.error]).toEqual([22.5, true, "running", null]);
    expect(at40.blockStatus("c")).toBe("ok");
    const at95 = liveAt(res, 95);
    expect([at95.value("o", "IN"), at95.status, at95.error]).toEqual([false, "error", "boom"]);
  });

  it("charts inputs and written values first, never TEXT", () => {
    expect(chartable(res.series["s.OUT"])).toBe(false);
    expect([isBoolSeries(res.series["c.OUT"]), isBoolSeries(res.series["t.OUT"])]).toEqual([true, false]);
    expect(defaultKeys(plan, res)).toEqual(["t.OUT", "o.IN"]);
  });

  it("picks the feeding output for an input port and toggles keys", () => {
    expect(pickKey(plan, "c", "IN1", "in")).toBe("t.OUT");
    expect(pickKey(plan, "c", "IN2", "in")).toBe("c.IN2");
    expect(pickKey(plan, "c", "OUT", "out")).toBe("c.OUT");
    expect(toggleKey(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleKey(["a", "b"], "a")).toEqual(["b"]);
  });

  it("aligns series on one time axis (BOOL as 0/1, gaps as null)", () => {
    const a = align(res, ["t.OUT", "c.OUT"]);
    expect(a.x).toEqual([0, 30, 60, 80, 100]);
    expect(a.ys).toEqual([
      [20, 22.5, null, 19, 19],
      [0, 1, 1, 0, 0],
    ]);
    expect(a.bool).toEqual([false, true]);
  });

  it("mock backtest delivers series for numeric and BOOL outputs and the written values", async () => {
    const api = new MockApi([plan]);
    const r = await api.replay({ plan, t0: 0, t1: 86400, points: 100 });
    expect(Object.keys(r.series).sort()).toEqual(["c.OUT", "o.IN", "t.OUT"]);
    expect(r.writes.o).toBe(r.series["o.IN"]);
    expect(r.series["t.OUT"][0][0]).toBe(0);
    await expect(api.replay({ plan, t0: 5, t1: 5 })).rejects.toThrow();
  });
});

describe("time axis", () => {
  it("shows times of day with the date at the start and at midnight, dates for long spans", () => {
    const base = new Date(2026, 10, 28, 22, 0).getTime() / 1000;
    const ticks = [base, base + 3600, base + 7200];
    expect(timeTicks(ticks, 86400, "de")).toEqual(["22:00\n28.11.", "23:00", "00:00\n29.11."]);
    expect(timeTicks([base], 7 * 86400, "de")).toEqual(["28.11."]);
  });

  it("counts writes exactly even when the points were thinned", () => {
    expect(writeCount(res, "o")).toBe(3);
    expect(writeCount({ ...res, write_counts: { o: 5000 } }, "o")).toBe(5000);
    expect(writeCount(res, "x")).toBe(0);
  });
});

describe("parseLimit", () => {
  it("keeps a known limit and falls back to 20 s", () => {
    expect(parseLimit("60")).toBe(60);
    expect(parseLimit(null)).toBe(20);
    expect(parseLimit("7")).toBe(20);
  });
});
