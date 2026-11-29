import { describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { boolClass, formatDuration, formatLive, LiveState, parseForce, scopeLive, type LiveMessage } from "../src/model/live";
import type { PlanData } from "../src/model/types";

const plan: PlanData = {
  id: "p", name: "P", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  blocks: [
    { id: "in", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "c", type: "GT", x: 100, y: 0, params: {} },
  ],
  wires: [{ from: ["in", "OUT"], to: ["c", "IN1"] }],
};

describe("LiveState", () => {
  it("applies snapshot, diffs and removals", () => {
    const s = new LiveState();
    s.apply({ status: "running", values: { "a.OUT": 1, "b.Q": true }, blocks: { a: "ok", b: "invalid" }, forces: { "b.Q": true } });
    expect(s.value("a", "OUT")).toBe(1);
    expect(s.forced("b", "Q")).toBe(true);
    expect(s.blockStatus("b")).toBe("invalid");
    const v = s.version;
    s.apply({ values: { "a.OUT": 2 }, removed: { forces: ["b.Q"], values: ["b.Q"] } });
    expect(s.value("a", "OUT")).toBe(2);
    expect(s.value("b", "Q")).toBeUndefined();
    expect(s.forced("b", "Q")).toBe(false);
    expect(s.status).toBe("running");
    expect(s.version).toBe(v + 1);
    s.apply({ deleted: true });
    expect(s.deleted).toBe(true);
  });

  it("ignores unknown block status", () => {
    const s = new LiveState();
    s.apply({ blocks: { a: "weird" } });
    expect(s.blockStatus("a")).toBeUndefined();
  });
});

describe("formatting and parsing", () => {
  it("formats values", () => {
    expect(formatLive(true)).toBe("1");
    expect(formatLive(false)).toBe("0");
    expect(formatLive(null)).toBe("?");
    expect(formatLive(undefined)).toBe("?");
    expect(formatLive(21.456)).toBe("21.46");
    expect(formatLive(0.12345)).toBe("0.123");
    expect(formatLive(1234.56)).toBe("1234.6");
    expect(formatLive(7, "INT")).toBe("7");
  });

  it("classifies BOOL wires", () => {
    expect(boolClass(true)).toBe("on");
    expect(boolClass(false)).toBe("off");
    expect(boolClass(null)).toBe("");
  });

  it("parses force input", () => {
    expect(parseForce("1", "BOOL")).toBe(true);
    expect(parseForce("aus", "BOOL")).toBe(false);
    expect(parseForce("x", "BOOL")).toBeNull();
    expect(parseForce("2,5", "REAL")).toBe(2.5);
    expect(parseForce("2.6", "INT")).toBe(3);
    expect(parseForce("", "REAL")).toBeNull();
    expect(parseForce("abc", "REAL")).toBeNull();
  });
});

describe("MockApi live", () => {
  it("sends a snapshot and applies forces", async () => {
    const api = new MockApi([plan]);
    api.liveInterval = 0;
    const msgs: LiveMessage[] = [];
    const unsub = await api.subscribeLive("p", (m) => msgs.push(m));
    expect(Object.keys(msgs[0].values!)).toEqual(["in.OUT", "c.OUT"]);
    expect(await api.force("p", "c", "OUT", true)).toEqual({ "c.OUT": true });
    expect(api.snapshot("p").values!["c.OUT"]).toBe(true);
    expect(await api.force("p", "c", "OUT", null)).toEqual({});
    await expect(api.force("p", "c", "IN1", 1)).rejects.toThrow();
    await api.enablePlan("p", false);
    expect(api.snapshot("p").values).toEqual({});
    await expect(api.force("p", "c", "OUT", true)).rejects.toThrow("not running");
    unsub();
  });
});

describe("hand mode", () => {
  it("LiveState tracks hands, force wins", () => {
    const s = new LiveState();
    s.apply({ hands: { "c.Q": true } });
    expect(s.hand("c", "Q")).toBe(true);
    s.apply({ forces: { "c.Q": false } });
    expect(s.hand("c", "Q")).toBe(false);
    s.apply({ removed: { forces: ["c.Q"], hands: ["c.Q"] } });
    expect(s.hand("c", "Q")).toBe(false);
  });

  it("mock persists hand, bumps rev and overrides value", async () => {
    const api = new MockApi([structuredClone(plan)]);
    const res = await api.hand("p", "c", "OUT", { on: true });
    expect(res).toEqual({ rev: 2, hand: { on: true, value: false, ha: false } });
    let snap = api.snapshot("p");
    expect(snap.values!["c.OUT"]).toBe(false);
    expect(snap.hands).toEqual({ "c.OUT": false });
    await api.hand("p", "c", "OUT", { value: true, ha: true });
    expect(api.snapshot("p").values!["c.OUT"]).toBe(true);
    const off = await api.hand("p", "c", "OUT", { on: false, ha: false });
    expect(off.hand).toBeNull();
    snap = api.snapshot("p");
    expect(snap.hands).toEqual({});
    await expect(api.hand("p", "c", "NOPE", { on: true })).rejects.toThrow();
  });
});

describe("tune", () => {
  it("mock tunes params with rev check", async () => {
    const api = new MockApi([structuredClone(plan)]);
    const res = await api.tune("p", "c", { params: { IN2: 5 }, comment: "x", expose: {}, hand: {} }, 1);
    expect(res).toEqual({ rev: 2, live: true });
    expect((await api.getPlan("p")).blocks[1].params).toEqual({ IN2: 5 });
    await expect(api.tune("p", "c", { params: {}, comment: "", expose: {}, hand: {} }, 1)).rejects.toThrow();
  });
});

describe("running timers", () => {
  it("formats durations", () => {
    expect(formatDuration(0)).toBe("0 s");
    expect(formatDuration(41.2)).toBe("42 s");
    expect(formatDuration(872)).toBe("14:32");
    expect(formatDuration(3723)).toBe("1:02:03");
    expect(formatDuration(-5)).toBe("0 s");
  });

  it("counts down against the server clock", () => {
    const live = new LiveState();
    const now = Date.now();
    live.apply({ now: now / 1000 + 100, timers: { t: { due: now / 1000 + 130, pt: 60 } } });
    expect(live.timer("t", now)?.left).toBeCloseTo(30, 1);
    expect(live.timer("t", now + 40_000)?.left).toBe(0);
    expect(live.timer("x", now)).toBeUndefined();
    live.apply({ removed: { timers: ["t"] } });
    expect(live.timer("t", now)).toBeUndefined();
  });
});

describe("scopeLive", () => {
  it("shows the inner blocks of an instance under their type ids, nested outputs aliased", () => {
    const live = new LiveState();
    live.apply({
      status: "running",
      values: { "s1/k.OUT": 3, "s1/n/x.OUT": 7, "s1/n/out.OUT": 7, "s2/k.OUT": 9, "s1.out": 3 },
      blocks: { "s1/k": "ok", "s1/n/x": "invalid", s1: "invalid" },
      timers: { "s1/t": { due: 10, pt: 5 } },
    });
    const s = scopeLive(live, "s1", [{ id: "n", outputs: ["out"] }]);
    expect(s.value("k", "OUT")).toBe(3);
    expect(s.value("n", "out")).toBe(7);
    expect(s.values.has("s2/k.OUT")).toBe(false);
    expect(s.blockStatus("n")).toBe("invalid");
    expect(s.timers.has("t")).toBe(true);
    expect(s.status).toBe("running");
    expect(scopeLive(live, "s1/n").value("x", "OUT")).toBe(7);
  });
});
