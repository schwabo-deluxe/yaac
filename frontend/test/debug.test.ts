import { afterEach, describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { setLang } from "../src/i18n";
import { DE } from "../src/i18n-de";
import {
  alignedData, allTracks, chartGroups, colourBands, colourCss, DEBUG_LABELS, decodeColour, defaultVisible, eventMarkers, exportName, gapTimes,
  handBands, laneSegments, mergeDelta, nightBands, portTree, stateAt, subjectChoices, subjectKey, valuesAt,
  type BlockTrace, type DebugDelta, type DebugIndex, type DebugPayload, type PortTrace,
} from "../src/model/debug";

const port = (key: string, over: Partial<PortTrace> = {}): PortTrace =>
  ({ key, port: key.split("#")[1] ?? key, path: null, dir: "out", type: "REAL", enc: "num", t: [], v: [], ...over }) as PortTrace;

function block(ports: PortTrace[], fields: PortTrace[] = [], adapter = fields.length > 0): BlockTrace {
  return {
    plan: "p", plan_name: "Plan", block: "b", type: "T", title: "B", sheet: null, running: true, ports,
    status: { t: [0], v: ["ok"] }, errors: { t: [], v: [] },
    neighbours: { in: [], out: [], links: [], refs: [] },
    adapter: adapter ? { kind: "lamp", v: 1, fields, state: { t: [], v: [] }, events: [], current: null } : null,
  };
}
const payload = (blocks: BlockTrace[], over: Partial<DebugPayload> = {}): DebugPayload => ({
  format: "yaac-debug/1", now: 1000, start: 0, end: 1000, seq: 1, subject: { kind: "block", plan: "p", block: "b" }, blocks, events: [], sun: [], ...over,
});
const meta = (kind: "line" | "lane" | "colour", group = "g", label = "Commanded") => ({ kind, group, label });

afterEach(() => setLang("en"));

describe("mergeDelta", () => {
  const base = () => payload([block([port("p/b#OUT", { t: [0, 100], v: [1, 2] })])]);
  const delta = (over: Partial<DebugDelta> = {}): DebugDelta => ({
    delta: true, seq: 2, now: 1010, blocks: [{ plan: "p", block: "b", ports: [{ key: "p/b#OUT", t: [1010], v: [3] }] }], ...over,
  });
  it("appends rows and advances now / end / seq without touching the old payload", () => {
    const p = base();
    const m = mergeDelta(p, delta());
    expect(m.blocks[0].ports[0].t).toEqual([0, 100, 1010]);
    expect(m.blocks[0].ports[0].v).toEqual([1, 2, 3]);
    expect([m.now, m.end, m.seq]).toEqual([1010, 1010, 2]);
    expect(p.blocks[0].ports[0].t).toEqual([0, 100]);
  });
  it("replaces a tail row with the same time (pending coalesced value)", () => {
    const m1 = mergeDelta(base(), delta());
    const m2 = mergeDelta(m1, delta({ seq: 3, blocks: [{ plan: "p", block: "b", ports: [{ key: "p/b#OUT", t: [1010], v: [4] }] }] }));
    expect(m2.blocks[0].ports[0].t).toEqual([0, 100, 1010]);
    expect(m2.blocks[0].ports[0].v).toEqual([1, 2, 4]);
  });
  it("prunes beyond the horizon but keeps one carry-in row", () => {
    const p = payload([block([port("p/b#OUT", { t: [0, 100, 5000], v: [1, 2, 3] })])]);
    const m = mergeDelta(p, { delta: true, seq: 2, now: 5100, blocks: [{ plan: "p", block: "b", ports: [{ key: "p/b#OUT", t: [5100], v: [4] }] }] }, 1000);
    expect(m.blocks[0].ports[0].t).toEqual([100, 5000, 5100]);
  });
  it("merges status, adapter fields, state, events and current", () => {
    const f = port("p/b#~cmd", { meta: meta("line"), t: [0], v: [1] });
    const p = payload([block([], [f])]);
    const m = mergeDelta(p, {
      delta: true, seq: 2, now: 20,
      blocks: [{ plan: "p", block: "b", status: { t: [20], v: ["error"] }, adapter: { fields: [{ key: "p/b#~cmd", t: [20], v: [5] }], state: { t: [20], v: [{ a: 1 }] }, events: [[20, "learn", { scene: "x" }]], current: { a: 1 } } }],
      events: [[20, "save", { plan: "p" }]],
    });
    const b = m.blocks[0];
    expect(b.status.v).toEqual(["ok", "error"]);
    expect(b.adapter!.fields[0].v).toEqual([1, 5]);
    expect(b.adapter!.state.v).toEqual([{ a: 1 }]);
    expect(b.adapter!.events).toHaveLength(1);
    expect(b.adapter!.current).toEqual({ a: 1 });
    expect(m.events).toHaveLength(1);
    // the same event again is not duplicated
    const again = mergeDelta(m, { delta: true, seq: 3, now: 21, blocks: [], events: [[20, "save", { plan: "p" }]] });
    expect(again.events).toHaveLength(1);
  });
  it("flags a deleted recording and ignores unknown blocks", () => {
    expect(mergeDelta(base(), { delta: true, seq: 2, now: 1, blocks: [], deleted: true }).deleted).toBe(true);
    const m = mergeDelta(base(), delta({ blocks: [{ plan: "p", block: "zzz", ports: [] }] }));
    expect(m.blocks[0].ports[0].t).toEqual([0, 100]);
  });
});

describe("colours", () => {
  it("decodes colour JSON and rejects junk", () => {
    expect(decodeColour('["ct",2700]')).toEqual(["ct", 2700]);
    expect(decodeColour('["rgb",1,2,3]')).toEqual(["rgb", 1, 2, 3]);
    expect(decodeColour('["rgb",1,2]')).toBeNull();
    expect(decodeColour("nope")).toBeNull();
    expect(decodeColour(null)).toBeNull();
  });
  it("turns colours and levels into CSS", () => {
    expect(colourCss(["rgb", 255, 0, 0])).toBe("#ff0000");
    expect(colourCss(["hs", 120, 50])).toBe("hsl(120 50% 50%)");
    expect(colourCss(["ct", 2700])).toMatch(/^#[0-9a-f]{6}$/);
    expect(colourCss(["rgbww", 0, 0, 0, 255, 0])).toMatch(/^#[0-9a-f]{6}$/);
    expect(colourCss({ bri: 50, rgb: [0, 255, 0] })).toBe("rgb(0,255,0)");
    expect(colourCss({ bri: 50 })).toBeNull();
    expect(colourCss(null)).toBeNull();
  });
  it("colour bands go dark while the brightness is 0", () => {
    const col = port("p/b#~cmd_col", { enc: "text", meta: meta("colour"), t: [0, 50], v: ['["rgb",255,0,0]', '["rgb",0,255,0]'] });
    const bri = port("p/b#~cmd_bri", { meta: meta("line"), t: [0, 20, 40], v: [50, 0, 50] });
    const bands = colourBands(col, bri, 0, 100, []);
    expect(bands.map((b) => [b.t0, b.t1, b.value])).toEqual([
      [0, 20, "#ff0000"], [20, 40, null], [40, 50, "#ff0000"], [50, 100, "#00ff00"],
    ]);
    expect(colourBands(col, null, 0, 100, [])).toHaveLength(2);
  });
});

describe("laneSegments / gaps", () => {
  it("clips to the window and uses the carry-in row", () => {
    expect(laneSegments([0, 50, 80], ["a", "b", "c"], 20, 100, [])).toEqual([
      { t0: 20, t1: 50, value: "a" }, { t0: 50, t1: 80, value: "b" }, { t0: 80, t1: 100, value: "c" },
    ]);
  });
  it("merges equal neighbours and drops rows after the window", () => {
    expect(laneSegments([0, 10, 200], [1, 1, 2], 0, 100, [])).toEqual([{ t0: 0, t1: 100, value: 1 }]);
  });
  it("ends a segment at a gap; the next row starts a new one", () => {
    expect(laneSegments([0, 90], [1, 2], 0, 100, [40])).toEqual([{ t0: 0, t1: 40, value: 1 }, { t0: 90, t1: 100, value: 2 }]);
  });
  it("collects stop / restart times of the plan", () => {
    const p = payload([], { events: [[30, "stop", { plan: "p" }], [10, "restart", null], [20, "stop", { plan: "other" }], [5, "save", null]] });
    expect(gapTimes(p, "p")).toEqual([10, 30]);
  });
});

describe("chartGroups / alignedData", () => {
  const b = block(
    [port("p/b#A", { unit: "%", t: [0], v: [1] }), port("p/b#B", { unit: "%" }), port("p/b#C", { unit: "°C" }), port("p/b#D", { type: "BOOL" }),
      port("p/b#E", { type: "TEXT", enc: "text" }), port("p/b#F", { dir: "in", type: "BOOL" })],
    [port("p/b#~cmd", { meta: meta("line", "bri", "Commanded") }), port("p/b#~act", { meta: meta("line", "bri", "Read back") }),
      port("p/b#~col", { enc: "text", meta: meta("colour", "col") }), port("p/b#~hand", { meta: meta("lane", "hand", "Hand pause") })],
  );
  it("groups lines by unit / adapter group and sorts out lanes and colours", () => {
    const all = new Set(allTracks(b).map((p) => p.key));
    const g = chartGroups(b, all);
    expect(g.charts.map((c) => [c.id, c.series.length])).toEqual([["u:%", 2], ["u:°C", 1], ["g:bri", 2]]);
    expect(g.charts[2].series[1].dashed).toBe(true); // read back
    expect(g.lanes).toEqual(["p/b#D", "p/b#E", "p/b#F", "p/b#~hand"]);
    expect(g.colours).toEqual(["p/b#~col"]);
    expect(chartGroups(b, new Set(["p/b#C"])).charts).toHaveLength(1);
    expect(chartGroups(b, new Set()).charts).toEqual([]);
  });
  it("aligns step-hold values and breaks lines at gaps and before the first row", () => {
    const blk = block([port("p/b#A", { t: [10, 60], v: [1, 2] }), port("p/b#B", { t: [30], v: [9] })]);
    const g = chartGroups(blk, new Set(["p/b#A", "p/b#B"])).charts[0];
    const d = alignedData(blk, g, 0, 100);
    expect(d[0]).toEqual([0, 10, 30, 60, 100]);
    expect(d[1]).toEqual([null, 1, 1, 2, 2]);
    expect(d[2]).toEqual([null, null, 9, 9, 9]);
    const gap = alignedData(blk, g, 0, 100, [40]);
    expect(gap[0]).toEqual([0, 10, 30, 40, 60, 100]);
    expect(gap[1]).toEqual([null, 1, 1, null, 2, 2]);
  });
  it("maps NaN rows to null", () => {
    const blk = block([port("p/b#A", { t: [0], v: [NaN] })]);
    expect(alignedData(blk, chartGroups(blk, new Set(["p/b#A"])).charts[0], 0, 10)[1]).toEqual([null, null]);
  });
});

describe("defaultVisible / portTree", () => {
  it("shows outputs and inputs with data; adapters show their fields", () => {
    const b = block([port("p/b#O"), port("p/b#I1", { dir: "in", t: [0], v: [1] }), port("p/b#I2", { dir: "in" }), port("p/b#H", { dir: "hidden", t: [0], v: [1] })]);
    expect([...defaultVisible(b)].sort()).toEqual(["p/b#I1", "p/b#O"]);
    const a = block([port("p/b#O", { t: [0], v: [1] }), port("p/b#X")], [port("p/b#~cmd", { meta: meta("line") }), port("p/b#~ev", { meta: { kind: "marker", group: "g", label: "x" } })]);
    expect([...defaultVisible(a)].sort()).toEqual(["p/b#O", "p/b#~cmd"]);
  });
  it("orders the port tree in, out, hidden and groups flattened paths", () => {
    const b = block([port("p/b#O"), port("p/b#H", { dir: "hidden" }), port("p/b#I", { dir: "in" }),
      port("p/b#D.a", { port: "D", path: "a", type: "DATA" }), port("p/b#D.b", { port: "D", path: "b", type: "DATA" })]);
    expect(portTree(b).map((x) => [x.dir, x.port, x.keys.length])).toEqual([["in", "I", 1], ["out", "O", 1], ["out", "D", 2], ["hidden", "H", 1]]);
  });
});

describe("stateAt", () => {
  const st = { t: [10, 20], v: ["a", "b"] };
  it("returns the snapshot valid at the cursor, or the fresh sample / last for now", () => {
    expect(stateAt(st, 5, null)).toBeNull();
    expect(stateAt(st, 10, null)).toBe("a");
    expect(stateAt(st, 15, "x")).toBe("a");
    expect(stateAt(st, 99, null)).toBe("b");
    expect(stateAt(st, null, "cur")).toBe("cur");
    expect(stateAt(st, null, null)).toBe("b");
    expect(stateAt({ t: [], v: [] }, null, null)).toBeNull();
  });
});

describe("events, night, hand bands", () => {
  it("builds markers from plan events, adapter events and the hand lane", () => {
    const hand = port("p/b#~hand", { meta: meta("lane", "hand", "Hand pause"), t: [0, 40, 60], v: [0, 1, 0] });
    const b = block([], [hand]);
    b.adapter!.events = [[70, "learn", { scene: "Evening" }]];
    const p = payload([b], { events: [[10, "save", { plan: "p" }], [20, "stop", { plan: "other" }], [30, "write", { entity: "light.x", plan: "other" }], [500, "save", { plan: "p" }]] });
    const m = eventMarkers(p, b, 0, 100);
    expect(m.map((x) => [x.t, x.kind])).toEqual([[10, "save"], [30, "write"], [40, "hand_on"], [60, "hand_off"], [70, "learn"]]);
    expect(m[0].label).toBe("Plan saved");
    expect(m[4].label).toBe("Learned: Evening");
    setLang("de");
    expect(eventMarkers(p, b, 0, 100)[0].label).toBe("Plan gespeichert");
  });
  it("hand bands are the intervals of the hand lane being on", () => {
    const b = block([], [port("p/b#~hand", { meta: meta("lane", "hand", "Hand pause"), t: [0, 40, 60], v: [0, 1, 0] })]);
    expect(handBands(b, 0, 100, [])).toEqual([{ t0: 40, t1: 60 }]);
    expect(handBands(block([]), 0, 100, [])).toEqual([]);
  });
  it("night is between sunset and the next sunrise, clipped", () => {
    const sun: DebugPayload["sun"] = [[100, 200], [300, 400], [null, null]];
    expect(nightBands(sun, 0, 500)).toEqual([{ t0: 0, t1: 100 }, { t0: 200, t1: 300 }, { t0: 400, t1: 500 }]);
    expect(nightBands(sun, 250, 350)).toEqual([{ t0: 250, t1: 300 }]);
    expect(nightBands([], 0, 10)).toEqual([]);
  });
});

describe("subject picker and export", () => {
  const idx: DebugIndex = {
    plans: [{ plan: "p1", name: "Living", running: true, blocks: [
      { block: "lamp", type: "LAMP", title: "Ceiling", sheet: null, entity: "light.ceiling", adapter: "lamp", status: "ok" },
      { block: "and1", type: "AND", title: "", sheet: null, entity: null, adapter: null, status: null },
    ] }],
    entities: { "light.ceiling": [{ plan: "p1", block: "lamp", type: "LAMP", dir: "out" }], "sensor.temp": [{ plan: "p1", block: "x", type: "IN_REAL", dir: "in" }] },
    recorded_only: [{ plan: "gone", block: "z", type: "OR", title: "Old" }],
  };
  it("groups by plan, then deleted plans, then entities", () => {
    const g = subjectChoices(idx, "");
    expect(g.map((x) => x.group)).toEqual(["Living", "gone (deleted)", "Entity"]);
    expect(g[0].items[1].label).toBe("and1");
    expect(g[2].items.map((i) => i.label)).toEqual(["light.ceiling", "sensor.temp"]);
  });
  it("filters by title, type, entity and plan", () => {
    expect(subjectChoices(idx, "ceil").flatMap((g) => g.items.map((i) => i.key))).toEqual(["block:p1/lamp", "entity:light.ceiling"]);
    expect(subjectChoices(idx, "AND")[0].items).toHaveLength(1);
    expect(subjectChoices(idx, "old")[0].group).toBe("gone (deleted)");
    expect(subjectChoices(idx, "nothing")).toEqual([]);
  });
  it("keys and file names", () => {
    expect(subjectKey({ kind: "block", plan: "a", block: "b" })).toBe("block:a/b");
    expect(subjectKey({ kind: "entity", entity: "light.x" })).toBe("entity:light.x");
    const d = new Date(2026, 11, 5, 9, 7);
    expect(exportName({ kind: "block", plan: "my plan", block: "lamp/1" }, d)).toBe("yaac-debug-my_plan-lamp_1-20261205-0907.json");
    expect(exportName({ kind: "entity", entity: "light.x" }, d)).toBe("yaac-debug-entity-light.x-20261205-0907.json");
  });
});

describe("translations", () => {
  const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  it("every dynamic debug label has a German text with the same placeholders", () => {
    expect(DEBUG_LABELS.length).toBeGreaterThan(40);
    for (const l of DEBUG_LABELS) {
      expect(DE[l], l).toBeDefined();
      expect(vars(DE[l]), l).toEqual(vars(l));
    }
  });
});

describe("mock backend", () => {
  it("serves an index, a 24 h payload per subject and live deltas", async () => {
    const api = new MockApi();
    api.debugInterval = 0;
    const idx = await api.debugIndex();
    expect(idx.plans[0].blocks.map((b) => b.adapter).filter(Boolean).sort()).toEqual(["blinds", "hand_override", "lamp", "scene_mgr"]);
    const p = await api.debugGet({ kind: "block", plan: "demo", block: "lamp" });
    expect(p.blocks[0].adapter!.kind).toBe("lamp");
    expect(p.end - p.start).toBeCloseTo(86400, 0);
    expect(p.blocks[0].adapter!.fields.every((f) => f.t.length === f.v.length && f.t.length > 0)).toBe(true);
    const ent = await api.debugGet({ kind: "entity", entity: "sensor.temp" });
    expect(ent.blocks.map((b) => b.block)).toEqual(["in_temp"]);
    const msgs: unknown[] = [];
    const unsub = await api.subscribeDebug({ kind: "block", plan: "demo", block: "pid" }, (m) => msgs.push(m));
    expect(msgs).toHaveLength(1);
    unsub();
  });
});

describe("valuesAt", () => {
  const b = block(
    [port("p/b#Y", { unit: "°C", t: [10, 20], v: [1.5, 2.5] }), port("p/b#B", { type: "BOOL", t: [10, 20], v: [1, 0] })],
    [
      port("p/b#~owner", { enc: "text", type: "TEXT", t: [10], v: ["sollwert_kuche/kl_sev:1 (Priority 10)"], meta: meta("lane", "g", "Owner") }),
      port("p/b#~col", { enc: "text", type: "TEXT", t: [10], v: ['["rgb",255,160,70]'], meta: meta("colour", "g", "Colour (commanded)") }),
    ],
  );
  const vis = new Set(allTracks(b).map((x) => x.key));
  const by = (tm: number, gaps: number[] = []) => Object.fromEntries(valuesAt(b, vis, tm, gaps).map((v) => [v.key, v]));
  it("step-holds numbers with unit, bool as on/off, text in full, colour with swatch", () => {
    const v = by(25);
    expect(v["p/b#Y"].text).toBe("2.5 °C");
    expect(v["p/b#B"].text).toBe("off");
    expect(v["p/b#~owner"].text).toBe("sollwert_kuche/kl_sev:1 (Priority 10)");
    expect(v["p/b#~col"].text).toBe("rgb 255,160,70");
    expect(v["p/b#~col"].css).toBeTruthy();
  });
  it("shows a dash before the first row and after a gap", () => {
    expect(by(5)["p/b#Y"].text).toBe("–");
    expect(by(25, [15])["p/b#Y"].text).toBe("2.5 °C");
    expect(by(18, [15])["p/b#Y"].text).toBe("–");
    expect(by(5)["p/b#~col"].css).toBeNull();
  });
});
