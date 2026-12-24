import { afterEach, describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { CONST_TABLE, MANUAL_KEY, applyManual, loadManual, loadOpen, saveManual, saveOpen, setOpen, tableIsOpen, toggleOpen } from "../src/model/debug-tables";
import { mergeSegments, segmentBase } from "../src/model/debug-segments";
import { setLang } from "../src/i18n";
import { DE } from "../src/i18n-de";
import {
  adapterHeading, debugTicks, groupTitle, panRange, rangeClass, zoomAround, addToSubject, alignedData, allTracks, briFieldOf, chartGroups, effectiveValues, isConstantTrack, markerStyle, parseSubject, reconcileVisible, removeFromSubject, trackIndex, trackName, trackRaw, isStructural, colourBands, colourCss, DEBUG_LABELS, decodeColour, defaultVisible, eventMarkers, exportName, gapTimes,
  constantEntries, foldDuplicates, sameSignal, stateTables, handBands, laneSegments, mergeDelta, nightBands, portTree, stateAt, subjectKey, buildPickTree, filterPickTree, foldPick, pickKey, pickRows, selectedPath, valuesAt,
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
const meta = (kind: "line" | "lane" | "colour", group = "g", label = "Set") => ({ kind, group, label });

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
  it("only moves end when rows arrived or a pixel of time passed, and keeps untouched blocks", () => {
    const p = payload([block([port("p/b#OUT", { t: [0], v: [1] })])], { end: 1000, now: 1000 });
    const idle = mergeDelta(p, { delta: true, seq: 2, now: 1010, blocks: [{ plan: "p", block: "b", ports: [] }] });
    expect([idle.now, idle.end, idle.seq]).toEqual([1010, 1000, 2]);
    expect(idle.blocks[0]).toBe(p.blocks[0]);
    const later = mergeDelta(idle, { delta: true, seq: 3, now: 1100, blocks: [] });
    expect(later.end).toBe(1100); // 86.4 s = one pixel of 24 h over 1000 px
    const rows = mergeDelta(idle, delta({ now: 1020 }));
    expect(rows.end).toBe(1020);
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
    [port("p/b#~cmd", { meta: meta("line", "bri", "Set") }), port("p/b#~act", { meta: meta("line", "bri", "Read back") }),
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
    // the held value reaches the gap (a point just before it), then the line breaks
    expect(gap[0]).toEqual([0, 10, 30, 39.999, 40, 60, 100]);
    expect(gap[1]).toEqual([null, 1, 1, 1, null, 2, 2]);
  });
  it("maps NaN rows to null", () => {
    const blk = block([port("p/b#A", { t: [0], v: [NaN] })]);
    expect(alignedData(blk, chartGroups(blk, new Set(["p/b#A"])).charts[0], 0, 10)[1]).toEqual([null, null]);
  });
});

describe("defaultVisible / portTree", () => {
  it("shows outputs and inputs with data; adapters show their fields", () => {
    const b = block([port("p/b#O", { t: [0, 5], v: [1, 2] }), port("p/b#I1", { dir: "in", t: [0, 5], v: [1, 2] }), port("p/b#I2", { dir: "in" }), port("p/b#H", { dir: "hidden", t: [0], v: [1] })]);
    expect([...defaultVisible(b)].sort()).toEqual(["p/b#I1", "p/b#O"]);
    const a = block([port("p/b#O", { t: [0, 5], v: [1, 2] }), port("p/b#X")], [port("p/b#~cmd", { meta: meta("line"), t: [0, 5], v: [1, 2] }), port("p/b#~ev", { meta: { kind: "marker", group: "g", label: "x" } })]);
    expect([...defaultVisible(a)].sort()).toEqual(["p/b#O", "p/b#~cmd"]);
  });
  it("hides tracks with at most one row (constant) at first", () => {
    const b = block([port("p/b#O", { t: [0], v: [1] }), port("p/b#P", { t: [0, 9], v: [1, 0] })]);
    expect(isConstantTrack(b.ports[0])).toBe(true);
    expect(isConstantTrack(b.ports[1])).toBe(false);
    expect([...defaultVisible(b)]).toEqual(["p/b#P"]);
  });
  it("a reload keeps the user's selection and only applies the defaults to new tracks", () => {
    const b1 = block([port("p/b#A", { t: [0, 1], v: [1, 2] }), port("p/b#B", { t: [0, 1], v: [1, 2] })]);
    const first = reconcileVisible(undefined, undefined, b1);
    expect([...first.visible].sort()).toEqual(["p/b#A", "p/b#B"]);
    const user = new Set(["p/b#A"]); // the user switched B off
    const b2 = block([port("p/b#A", { t: [0, 1], v: [1, 2] }), port("p/b#B", { t: [0, 1], v: [1, 2] }), port("p/b#C", { t: [0, 1], v: [1, 2] }), port("p/b#D", { t: [0], v: [1] })]);
    const next = reconcileVisible(user, first.known, b2);
    expect([...next.visible].sort()).toEqual(["p/b#A", "p/b#C"]);
    expect([...next.known].sort()).toEqual(["p/b#A", "p/b#B", "p/b#C", "p/b#D"]);
  });
  it("indexes tracks by key, order and adapter field", () => {
    const f = port("p/b#~cmd_col", { meta: meta("colour") });
    const g = port("p/b#~cmd_bri", { meta: meta("line") });
    const b = block([port("p/b#O")], [f, g]);
    const ix = trackIndex(b);
    expect(ix.order.get("p/b#~cmd_bri")).toBe(2);
    expect(ix.byKey.get("p/b#O")).toBe(b.ports[0]);
    expect(trackIndex(b)).toBe(ix);
    expect(briFieldOf(b, f)).toBe(g);
  });
  it("negated BOOL inputs show the inverted value", () => {
    const n = port("p/b#I", { dir: "in", type: "BOOL", neg: true, t: [0, 5], v: [1, 0] });
    expect(effectiveValues(n)).toEqual([0, 1]);
    expect(effectiveValues({ ...n, neg: undefined })).toEqual([1, 0]);
    const blk = block([n]);
    const vals = valuesAt(blk, new Set([n.key]), 6, []);
    expect(vals[0].text).toBe("on");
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
  it("builds markers from plan events and adapter events (no derivation from the hand lane)", () => {
    const hand = port("p/b#~hand", { meta: meta("lane", "hand", "Hand pause"), t: [0, 40, 60], v: [0, 1, 0] });
    const b = block([], [hand]);
    b.adapter!.events = [[70, "learn", { scene: "Evening" }]];
    const p = payload([b], { events: [[10, "save", { plan: "p" }], [20, "stop", { plan: "other" }], [30, "write", { entity: "light.x", plan: "other" }], [500, "save", { plan: "p" }]] });
    const m = eventMarkers(p, b, 0, 100);
    expect(m.map((x) => [x.t, x.kind])).toEqual([[10, "save"], [30, "write"], [70, "learn"]]);
    expect(m[0].label).toBe("Plan saved");
    expect(m[2].label).toBe("Learned: Evening");
    setLang("de");
    expect(eventMarkers(p, b, 0, 100)[0].label).toBe("Plan gespeichert");
  });
  it("shows the new event kinds with style and tooltip text and falls back for unknown kinds", () => {
    const b = block([]);
    b.adapter = { kind: "lamp", v: 1, fields: [], state: { t: [], v: [] }, current: null, events: [
      [1, "write", { entity: "light.x", new: 70, trigger: "scene" }], [2, "fired", { port: "IN" }], [3, "ctx", { origin: "user" }],
      [4, "tune", { block: "pid", rev: 3 }], [5, "weird", { a: 1 }],
    ] };
    const m = eventMarkers(payload([b]), b, 0, 10);
    expect(m.map((x) => x.glyph)).toEqual(["▼", "◇", "●", "■", "◆"]);
    expect(m[0].detail).toBe("light.x → 70 (scene)");
    expect(m[1].label).toBe("Fired again");
    expect(m[2].label).toBe("Origin: User");
    expect(m[3].detail).toBe("block: pid, rev: 3");
    expect(m[4]).toMatchObject({ label: "weird", detail: "a: 1", colour: "" });
    setLang("de");
    const d = eventMarkers(payload([b]), b, 0, 10);
    expect([d[1].label, d[2].label, d[3].label]).toEqual(["Erneut ausgelöst", "Herkunft: Benutzer", "Baustein angepasst"]);
    expect(markerStyle("origin", { origin: "automation" }).colour).not.toBe(markerStyle("origin", { origin: "user" }).colour);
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
  const blk = (block: string, title: string, sheet: string | null, entity: string | null = null, type = "AND") => ({ block, type, title, sheet, entity, adapter: null, status: null });
  const big: DebugIndex = {
    plans: [
      { plan: "k", name: "Küche", running: true, blocks: [blk("a", "Regler", "Heizung", null, "PID"), blk("b", "Fenster", "Heizung"), blk("c", "Lampe", "Licht", "light.kueche_lampe", "LAMP"), blk("d", "Rest", null)] },
      { plan: "w", name: "Wohnzimmer", running: true, blocks: [blk("x", "Jalousie", "Alles", null, "BLINDS"), blk("y", "Heizung", "Alles")] },
    ],
    entities: { "light.kueche_lampe": [], "sensor.temp": [] },
    recorded_only: [{ plan: "k", block: "old", type: "OR", title: "Alt" }, { plan: "gone", block: "z", type: "OR", title: "Weg" }],
  };
  const tree = buildPickTree(big);
  const ids = (ns: ReturnType<typeof buildPickTree>): string[] => ns.flatMap((n) => [n.id, ...ids(n.children)]);
  it("builds plan > sheet > block, skips the sheet level of a single-sheet plan, keeps sheet order", () => {
    expect(tree.map((n) => n.id)).toEqual(["plan:k", "plan:w", "plan:gone", "group:entities"]);
    const k = tree[0];
    expect(k.children.map((c) => c.label)).toEqual(["Heizung", "Licht", "(no sheet)", "Deleted blocks"]);
    expect(k.children[0].children.map((c) => c.id)).toEqual(["block:k/a", "block:k/b"]);
    expect(k.count).toBe(5);
    expect(tree[1].children.map((c) => c.kind)).toEqual(["block", "block"]);
    expect(tree[2].label).toBe("gone (deleted)");
    expect(tree[3].children.map((c) => c.label)).toEqual(["light.kueche_lampe", "sensor.temp"]);
  });
  it("folds umlauts: küche = kueche = kuche, case-insensitive", () => {
    expect(foldPick("Küche")).toBe(foldPick("KUECHE"));
    expect(foldPick("Küche")).toBe(foldPick("kuche"));
    for (const q of ["küche", "kueche", "KUCHE"]) expect(filterPickTree(tree, q).nodes.map((n) => n.id)).toContain("plan:k");
  });
  it("without text nothing is open and the tree is whole", () => {
    const f = filterPickTree(tree, "  ");
    expect(f.nodes).toBe(tree);
    expect(f.open.size).toBe(0);
  });
  it("a name match (plan, sheet) stays whole and collapsed, even when blocks below match as well", () => {
    const f = filterPickTree(tree, "kuche");
    const k = f.nodes.find((n) => n.id === "plan:k")!;
    expect(k).toBe(tree[0]);
    expect(f.open.has("plan:k")).toBe(false);
    expect(f.nodes.map((n) => n.id)).toEqual(["plan:k", "group:entities"]);
    expect(f.open.has("group:entities")).toBe(true);
    expect(f.nodes[1].children.map((c) => c.id)).toEqual(["entity:light.kueche_lampe"]);
    const h = filterPickTree(tree, "heizung");
    // the plan with a block titled "Heizung" comes first, the plan that matches only by a sheet name after it
    expect(h.nodes.map((n) => n.id)).toEqual(["plan:w", "plan:k"]);
    const sheet = h.nodes[1].children[0];
    expect(sheet.id).toBe("sheet:k/Heizung");
    expect(sheet.children).toHaveLength(2);
    expect(h.open.has("plan:k")).toBe(true);
    expect(h.open.has("sheet:k/Heizung")).toBe(false);
    expect(h.nodes[0].children.map((c) => c.id)).toEqual(["block:w/y"]);
  });
  it("matching blocks expand their path and show only the matches (title, type, id, entity)", () => {
    const f = filterPickTree(tree, "lamp");
    expect(ids(f.nodes)).toEqual(["plan:k", "sheet:k/Licht", "block:k/c", "group:entities", "entity:light.kueche_lampe"]);
    expect([...f.open].sort()).toEqual(["group:entities", "plan:k", "sheet:k/Licht"]);
    expect(f.nodes[0].count).toBe(1);
    expect(ids(filterPickTree(tree, "blinds").nodes)).toEqual(["plan:w", "block:w/x"]);
    expect(ids(filterPickTree(tree, "b").nodes)).toContain("block:k/b");
    expect(filterPickTree(tree, "nothing").nodes).toEqual([]);
  });
  it("selected path is open by default", () => {
    expect([...selectedPath(tree, { kind: "block", plan: "k", block: "c" })].sort()).toEqual(["plan:k", "sheet:k/Licht"]);
    expect([...selectedPath(tree, { kind: "entity", entity: "sensor.temp" })]).toEqual(["group:entities"]);
    expect([...selectedPath(tree, { kind: "blocks", items: [{ plan: "k", block: "a" }, { plan: "w", block: "x" }] })].sort()).toEqual(["plan:k", "plan:w", "sheet:k/Heizung"]);
    expect(selectedPath(tree, null).size).toBe(0);
  });
  it("rows list open groups only, with level and parent; leaves are capped per group", () => {
    expect(pickRows(tree, () => false).map((r) => r.id)).toEqual(["plan:k", "plan:w", "plan:gone", "group:entities"]);
    const rows = pickRows(tree, (id) => id === "plan:k" || id === "sheet:k/Licht");
    expect(rows.map((r) => [r.id, r.level, r.open])).toEqual([
      ["plan:k", 1, true], ["sheet:k/Heizung", 2, false], ["sheet:k/Licht", 2, true], ["block:k/c", 3, null], ["sheet:k/", 2, false], ["gone:k", 2, false],
      ["plan:w", 1, false], ["plan:gone", 1, false], ["group:entities", 1, false],
    ]);
    expect(rows[3].parent).toBe("sheet:k/Licht");
    const capped = pickRows(tree, () => true, 1);
    const ent = capped.filter((r) => r.parent === "group:entities");
    expect(ent.map((r) => r.more ?? r.id)).toEqual(["entity:light.kueche_lampe", 1]);
  });
  it("keyboard: up/down, right/left, Enter", () => {
    const open = new Set(["plan:k"]);
    const rows = () => pickRows(tree, (id) => open.has(id));
    expect(pickKey(rows(), null, "ArrowDown").active).toBe("plan:k");
    expect(pickKey(rows(), "plan:k", "ArrowDown").active).toBe("sheet:k/Heizung");
    expect(pickKey(rows(), "plan:k", "ArrowUp").active).toBe("plan:k");
    expect(pickKey(rows(), "sheet:k/Heizung", "ArrowRight")).toEqual({ active: "sheet:k/Heizung", toggle: { id: "sheet:k/Heizung", open: true } });
    expect(pickKey(rows(), "plan:k", "ArrowRight").active).toBe("sheet:k/Heizung");
    expect(pickKey(rows(), "plan:k", "ArrowLeft").toggle).toEqual({ id: "plan:k", open: false });
    expect(pickKey(rows(), "sheet:k/Licht", "ArrowLeft").active).toBe("plan:k");
    expect(pickKey(rows(), "plan:w", "Enter").toggle).toEqual({ id: "plan:w", open: true });
    open.add("plan:w");
    expect(pickKey(rows(), "block:w/x", "Enter").pick).toEqual({ kind: "block", plan: "w", block: "x" });
    expect(pickKey(rows(), "block:w/x", "ArrowRight").toggle).toBeUndefined();
  });
  it("adds and removes blocks of a blocks subject, max 6, dedup, single block collapses", () => {
    const one = { kind: "block", plan: "p", block: "a" } as const;
    const two = addToSubject(one, [{ plan: "p", block: "a" }], { plan: "p", block: "b" });
    expect(two).toEqual({ kind: "blocks", items: [{ plan: "p", block: "a" }, { plan: "p", block: "b" }] });
    expect(addToSubject(two, [], { plan: "p", block: "b" })).toEqual(two);
    expect(addToSubject({ kind: "entity", entity: "light.x" }, [{ plan: "p", block: "l" }], { plan: "p", block: "b" })).toEqual({ kind: "blocks", items: [{ plan: "p", block: "l" }, { plan: "p", block: "b" }] });
    let s = two as ReturnType<typeof addToSubject>;
    for (const c of "cdefgh") s = addToSubject(s, [], { plan: "p", block: c });
    expect(s.kind === "blocks" && s.items.length).toBe(6);
    expect(removeFromSubject(two, { plan: "p", block: "a" })).toEqual({ kind: "block", plan: "p", block: "b" });
    expect(removeFromSubject(one, { plan: "p", block: "a" })).toEqual(one);
    expect(subjectKey(two)).toBe("blocks:p/a,p/b");
    expect(exportName(two, new Date(2026, 11, 5, 9, 7))).toBe("yaac-debug-2blocks-a-20261205-0907.json");
  });
  it("validates a stored subject", () => {
    expect(parseSubject({ kind: "blocks", items: [{ plan: "p", block: "a" }, { plan: "", block: "x" }] })).toEqual({ kind: "blocks", items: [{ plan: "p", block: "a" }] });
    expect(parseSubject({ kind: "blocks", items: [] })).toBeNull();
    expect(parseSubject({ kind: "block", plan: "p" })).toBeNull();
    expect(parseSubject(null)).toBeNull();
    expect(parseSubject({ kind: "entity", entity: "light.x" })).toEqual({ kind: "entity", entity: "light.x" });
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
    const multi = await api.debugGet({ kind: "blocks", items: [{ plan: "demo", block: "pid" }, { plan: "demo", block: "lamp" }, { plan: "demo", block: "nope" }] });
    expect(multi.blocks.map((b) => b.block)).toEqual(["pid", "lamp"]);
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
  it("keys: only the tracks of the hovered chart", () => {
    const all = valuesAt(b, vis, 5, []);
    expect(all.length).toBeGreaterThan(1);
    expect(valuesAt(b, vis, 5, [], [all[1].key])).toEqual([all[1]]);
    expect(valuesAt(b, vis, 5, [], [])).toEqual([]);
  });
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

describe("colourBands with many brightness rows", () => {
  it("cuts a colour segment at every brightness change (linear sweep) and darkens at 0", () => {
    const col = port("p/b#~cmd_col", { enc: "text", type: "TEXT", meta: meta("colour"), t: [0, 50], v: ['["ct",2700]', '["ct",4000]'] });
    const bri = port("p/b#~cmd_bri", { meta: meta("line"), t: [-5, 10, 20, 30, 60], v: [50, 0, 40, 0, 70] });
    const b = colourBands(col, bri, 0, 100, []);
    expect(b.map((x) => [x.t0, x.t1, x.value === null])).toEqual([[0, 10, false], [10, 20, true], [20, 30, false], [30, 60, true], [60, 100, false]]);
    const wide = colourBands(col, port("p/b#~b", { t: [], v: [] }), 0, 100, []);
    expect(wide).toHaveLength(2);
  });
});

describe("titles, ticks, zoom", () => {
  it("splits unit-less lines by value range and titles the groups", () => {
    const b = block([
      port("p/b#R", { t: [0, 1], v: [0, 255] }), port("p/b#BRI", { t: [0, 1], v: [0, 80] }), port("p/b#PRIO", { t: [0, 1], v: [1, 3] }), port("p/b#I", { dir: "in", t: [0, 1], v: [1, 2] }),
    ]);
    expect(rangeClass(b.ports[0])).toBe("col");
    const g = chartGroups(b, new Set(b.ports.map((p) => p.key)));
    expect(g.charts.map((c) => c.id)).toEqual(["u::col", "u::pct", "u::cnt"]);
    expect(g.charts.map((c) => groupTitle(c, b.ports, "chart", "lamp"))).toEqual(["Colour channels (RGB / HS)", "BRI (brightness output)", "PRIO / I"]);
    // a chart is titled by what it shows, never by "Inputs" / "Outputs"
    expect(groupTitle(g.charts[2], b.ports, "chart", null)).toBe("PRIO / I");
    expect(groupTitle(g.charts[0], b.ports, "chart", null)).toBe("R");
    expect(groupTitle(null, [], "lanes")).toBe("States over time");
  });
  it("titles adapter groups and units", () => {
    const b = block([port("p/b#T", { unit: "°C", t: [0], v: [1] }), port("p/b#H", { dir: "hidden", unit: "°C", t: [0], v: [1] })], [
      port("p/b#~cmd", { meta: meta("line", "bri", "Set") }), port("p/b#~act", { meta: meta("line", "bri", "Read back") })]);
    const g = chartGroups(b, new Set(allTracks(b).map((p) => p.key)));
    const tr = allTracks(b);
    expect(groupTitle(g.charts[0], tr, "chart")).toBe("T / H (°C)");
    expect(groupTitle(g.charts[1], tr, "chart")).toBe("Brightness: set vs. read back (%)");
    setLang("de");
    expect(groupTitle(g.charts[1], tr, "chart")).toBe("Helligkeit: gesetzt vs. Rückmeldung (%)");
  });
  it("shows seconds in the ticks below a minute spacing", () => {
    const t0 = new Date(2026, 0, 5, 5, 54, 0).getTime() / 1000;
    const sec = debugTicks([t0, t0 + 10, t0 + 20], 30, "en");
    expect(sec[1]).toMatch(/05:54:10/);
    expect(sec[0]).toContain("\n");
    expect(debugTicks([t0, t0 + 120], 240, "en")[1]).not.toMatch(/:\d\d:\d\d/);
  });
  it("labels the adapter state by moment", () => {
    expect(adapterHeading(null, true, "en")).toBe("Current state · now");
    expect(adapterHeading(null, false, "en")).toBe("State at end of range");
    expect(adapterHeading(new Date(2026, 0, 5, 7, 8, 9).getTime() / 1000, true, "en")).toBe("State at cursor · 07:08:09");
  });
  it("zooms around a point and pans with clamping", () => {
    const win: [number, number] = [0, 1000];
    const z = zoomAround(null, win, 500, 0.5)!;
    expect(z).toEqual([250, 750]);
    expect(zoomAround(null, win, 0, 0.5)).toEqual([0, 500]);
    expect(zoomAround(z, win, 500, 4)).toBeNull();
    const tiny = zoomAround([100, 110], win, 105, 0.01)!;
    expect(tiny[1] - tiny[0]).toBe(5);
    expect(panRange([100, 200], win, -500)).toEqual([0, 100]);
    expect(panRange([800, 900], win, 500)).toEqual([900, 1000]);
    expect(panRange(null, win, 5)).toBeNull();
  });
});

describe("trackName / empty series / colour chart", () => {
  const d = (portName: string, path: string | null, over: Partial<PortTrace> = {}) => port(`p/b#${portName}${path ? `.${path}` : ""}`, { port: portName, path, ...over });
  it("names light keys, status keys and structural leaves", () => {
    expect(trackName(d("OUT", "hs_color.0"))).toBe("OUT · Hue");
    expect(trackName(d("OUT", "hs_color.1"))).toBe("OUT · Saturation");
    expect(trackName(d("OUT", "rgb_color.2"))).toBe("OUT · Blue");
    expect(trackName(d("OUT", "rgbww_color.3"))).toBe("OUT · Cold white");
    expect(trackName(d("OUT", "rgbw_color.3"))).toBe("OUT · White");
    expect(trackName(d("OUT", "brightness_pct"))).toBe("OUT · Brightness");
    expect(trackName(d("OUT", "color_temp_kelvin"))).toBe("OUT · Colour temperature");
    expect(trackName(d("STATE", "hs.0"))).toBe("STATE · Hue");
    expect(trackName(d("STATUS", "prio"))).toBe("STATUS · Priority");
    expect(trackName(d("STATUS", "base.hs.0"))).toBe("STATUS · Base · Hue");
    expect(trackName(d("OUT", "hs_color.#len"))).toBe("OUT · hs_color (number of values)");
    expect(trackName(d("STATUS", "claims.#len"))).toBe("STATUS · Requests (number of values)");
    expect(trackName(d("BRI", null))).toBe("BRI (brightness output)");
    expect(trackName(d("PV", null))).toBe("PV");
    expect(trackName(d("OUT", "foo.bar"))).toBe("OUT · foo.bar");
    expect(trackRaw(d("OUT", "hs_color.0"))).toBe("OUT.hs_color.0");
    expect(isStructural(d("OUT", "hs_color.#len"))).toBe(true);
    setLang("de");
    expect(trackName(d("OUT", "hs_color.0"))).toBe("OUT · Farbton");
    expect(trackName(d("STATUS", "base.hs.1"))).toBe("STATUS · Grundzustand · Sättigung");
    expect(trackName(d("STATUS", "claims.#len"))).toBe("STATUS · Anforderungen (Anzahl Werte)");
    expect(trackName(port("p/b#~cmd_bri", { meta: meta("line", "bri", "Set") }))).toBe("Helligkeit gesetzt");
  });
  it("hides empty, constant and structural tracks at first", () => {
    const b = block([
      d("OUT", "rgb_color.0", { t: [0, 5], v: [1, 2] }), d("OUT", "rgb_color.1", { t: [0, 5], v: [null, null] }), d("OUT", "hs_color.#len", { t: [0, 5], v: [2, 3] }),
      d("OUT", "hs_color.0", { t: [0, 5], v: [30, 40] }),
    ]);
    expect([...defaultVisible(b)].sort()).toEqual(["p/b#OUT.hs_color.0", "p/b#OUT.rgb_color.0"]);
  });
  it("puts hue and saturation into the colour chart on the right axis", () => {
    const b = block([
      d("OUT", "rgb_color.0", { t: [0, 5], v: [10, 200] }), d("OUT", "hs_color.0", { t: [0, 5], v: [30, 40] }), d("OUT", "hs_color.1", { t: [0, 5], v: [50, 60] }), d("OUT", "brightness_pct", { t: [0, 5], v: [10, 80] }),
    ]);
    const g = chartGroups(b, new Set(b.ports.map((p) => p.key)));
    expect(g.charts.map((c) => c.id)).toEqual(["u::col", "u::pct"]);
    expect(g.charts[0].series.map((s) => [s.label, s.scale])).toEqual([["Red", undefined], ["Hue", "y2"], ["Saturation", "y2"]]);
    expect(g.charts[0].series[1].raw).toBe("OUT.hs_color.0");
    const only = chartGroups(b, new Set(["p/b#OUT.hs_color.0"]));
    expect(only.charts[0].series[0].scale).toBeUndefined();
  });
  it("valuesAt carries the raw name", () => {
    const b = block([d("OUT", "hs_color.0", { t: [0], v: [30] })]);
    expect(valuesAt(b, new Set([b.ports[0].key]), 5, [])[0]).toMatchObject({ label: "Hue", raw: "OUT.hs_color.0" });
  });
});

describe("constant and duplicate tracks", () => {
  const f = (key: string, t: number[], v: (number | string | null)[], over: Partial<PortTrace> = {}) => port(key, { t, v: v as PortTrace["v"], meta: meta("lane"), ...over });
  it("a track with at most one distinct non-null value is constant, however many rows it has", () => {
    expect(isConstantTrack(port("p/b#A", { t: [0, 100, 200], v: [0, 0, 0] }))).toBe(true);
    expect(isConstantTrack(port("p/b#A", { t: [0, 100, 200], v: [0, null, 0] }))).toBe(true);
    expect(isConstantTrack(port("p/b#A", { t: [0, 100], v: [null, null] }))).toBe(true);
    expect(isConstantTrack(port("p/b#A", { t: [], v: [] }))).toBe(true);
    expect(isConstantTrack(port("p/b#A", { t: [0, 100, 200], v: [0, 1, 0] }))).toBe(false);
    expect(isConstantTrack(port("p/b#A", { t: [0, 100], v: ["a", "b"], enc: "text" }))).toBe(false);
  });
  it("a negated bool is judged after the inversion and keeps being constant", () => {
    expect(isConstantTrack(port("p/b#N", { type: "BOOL", neg: true, t: [0, 50], v: [1, 1] }))).toBe(true);
  });
  it("same signal ignores repeated rows, null rows and timing differences up to 2 s", () => {
    const a = f("p/b#~a", [0, 100, 500], [0, 1, 0]);
    expect(sameSignal(a, f("p/b#~b", [0, 50, 101.5, 499, 600], [0, 0, 1, 0, 0]))).toBe(true);
    expect(sameSignal(a, f("p/b#~b", [0, 100, 500], [0, null, 0]))).toBe(false);
    expect(sameSignal(a, f("p/b#~b", [0, 105, 500], [0, 1, 0]))).toBe(false);
    expect(sameSignal(a, f("p/b#~b", [0, 100], [0, 1]))).toBe(false);
    expect(sameSignal(a, f("p/b#~b", [20, 100, 500], [0, 1, 0]))).toBe(true); // the first row is the window start, not a change
    expect(sameSignal(f("p/b#~e", [], []), f("p/b#~f", [], []))).toBe(false);
  });
  const hand = (k: string, over: Partial<PortTrace> = {}) => port(`p/b#${k}`, { type: "BOOL", t: [0, 100, 500], v: [0, 1, 0], ...over });
  it("folds the same field of several units and the plain output and status leaf, adapter field first", () => {
    const b = block(
      [hand("hand"), hand("status.hand", { port: "status", path: "hand" }), hand("status.hand_rechts", { port: "status", path: "hand_rechts" })],
      [hand("~links.hand", { meta: meta("lane", "h", "Hand") }), hand("~rechts.hand", { meta: { ...meta("lane", "h", "Hand") }, t: [0, 101, 500] })],
    );
    const folds = foldDuplicates(b, allTracks(b));
    expect(folds).toHaveLength(1);
    expect(folds[0].rep.key).toBe("p/b#~links.hand");
    expect(folds[0].others.map((x) => x.key)).toEqual(["p/b#hand", "p/b#status.hand", "p/b#status.hand_rechts", "p/b#~rechts.hand"]);
    expect(folds[0].units).toEqual(["links", "rechts"]);
  });
  it("does not merge different names that happen to carry the same signal", () => {
    const b = block([hand("dark"), hand("privacy")]);
    expect(foldDuplicates(b, b.ports)).toHaveLength(2);
  });
  it("prefers a plain output over a data leaf", () => {
    const b = block([hand("status.why", { port: "status", path: "why" }), hand("why")]);
    expect(foldDuplicates(b, b.ports)[0].rep.key).toBe("p/b#why");
  });
  it("shows duplicates once and leaves constant rows out at first", () => {
    const b = block(
      [hand("hand"), hand("status.hand", { port: "status", path: "hand" }), port("p/b#wind", { type: "BOOL", t: [0, 100], v: [0, 0] }), port("p/b#shade", { type: "BOOL", t: [0, 100, 200], v: [null, 0, 0] })],
      [hand("~links.hand", { meta: meta("lane") })],
    );
    expect([...defaultVisible(b)]).toEqual(["p/b#~links.hand"]);
  });
  it("a hidden track that starts to change appears by itself; a choice made by hand stays", () => {
    const quiet = () => port("p/b#Q", { type: "BOOL", t: [0, 100], v: [0, 0] });
    const busy = () => port("p/b#B", { type: "BOOL", t: [0, 100, 200], v: [0, 1, 0] });
    const b1 = block([quiet(), busy(), port("p/b#M", { type: "BOOL", t: [0, 100], v: [0, 0] })]);
    const first = reconcileVisible(undefined, undefined, b1);
    expect([...first.visible]).toEqual(["p/b#B"]);
    const manual = new Set(["p/b#B", "p/b#M"]);
    const prev = new Set(["p/b#M"]); // B switched off by hand, the constant M shown by hand
    const b2 = block([port("p/b#Q", { type: "BOOL", t: [0, 100, 300], v: [0, 0, 1] }), busy(), port("p/b#M", { type: "BOOL", t: [0, 100], v: [0, 0] })]);
    const live = reconcileVisible(prev, first.known, b2, manual);
    expect([...live.visible].sort()).toEqual(["p/b#M", "p/b#Q"]);
    expect(reconcileVisible(live.visible, live.known, b2, manual).visible).toBe(live.visible); // nothing changed: same object
  });
  it("splits the visible rows into small tables: units, fields, outputs, status details, inputs", () => {
    const b = block(
      [hand("hand"), hand("status.dark", { port: "status", path: "dark" }), hand("status.hand_links", { port: "status", path: "hand_links" }), hand("I", { dir: "in" }), hand("status.why_rechts", { port: "status", path: "why_rechts", type: "TEXT", enc: "text", t: [0, 50], v: ["a", "b"] })],
      [hand("~links.hand", { meta: meta("lane", "h", "Hand") }), hand("~rechts.hand", { meta: meta("lane", "h", "Hand"), v: [0, 0, 1] }), hand("~mode", { meta: meta("lane", "m", "Mode"), v: [0, 1, 1] })],
    );
    const vis = new Set(allTracks(b).map((p) => p.key));
    const tabs = stateTables(b, vis);
    expect(tabs.map((x) => x.id)).toEqual(["u:links", "u:rechts", "fields", "outputs", "details", "inputs"]);
    expect(tabs.map((x) => x.title)).toEqual(["links", "rechts", "Block states", "Outputs", "Status details", "Inputs"]);
    expect(tabs[0].rows.map((r) => r.label)).toEqual(["Hand pause"]);
    expect(tabs[4].rows.map((r) => r.label)).toEqual(["Dark", "Hand pause (links)", "Reason (rechts)"]); // no "status ·" prefix, known names translated
    expect(tabs[4].rows[2].raw).toBe("status.why_rechts");
  });
  it("a row that stands for others says which, and merges unit names into its label", () => {
    const b = block(
      [hand("hand"), hand("status.hand_links", { port: "status", path: "hand_links" })],
      [hand("~links.hand", { meta: meta("lane", "h", "Hand") }), hand("~rechts.hand", { meta: meta("lane", "h", "Hand") })],
    );
    const vis = new Set(["p/b#~links.hand"]);
    const row = stateTables(b, vis)[0].rows[0];
    expect(row.label).toBe("Hand pause (links, rechts)");
    expect(row.stands.map((x) => x.raw)).toEqual(["rechts.hand", "hand", "status.hand_links"]);
    // a duplicate shown by hand is its own row and no longer stands for the first one
    const both = stateTables(b, new Set(["p/b#~links.hand", "p/b#hand"]));
    expect(both.flatMap((x) => x.rows).find((r) => r.key === "p/b#~links.hand")!.stands.map((x) => x.raw)).toEqual(["rechts.hand", "status.hand_links"]);
  });
  it("translates known names, keeps the raw name", () => {
    const b = block([hand("why", { type: "TEXT", enc: "text", t: [0, 5], v: ["a", "b"] })]);
    const row = stateTables(b, new Set(["p/b#why"]))[0].rows[0];
    expect(row.label).toBe("Reason");
    expect(row.raw).toBe("why");
    setLang("de");
    expect(stateTables(b, new Set(["p/b#why"]))[0].rows[0].label).toBe("Grund");
  });
  it("lists the rows without change with their value, duplicates folded, shown rows left out", () => {
    const off = (k: string, over: Partial<PortTrace> = {}) => port(`p/b#${k}`, { type: "BOOL", t: [0, 9], v: [0, 0], ...over });
    const b = block([off("wind"), off("status.wind", { port: "status", path: "wind" }), off("frost", { v: [1, 1] }), port("p/b#txt", { type: "TEXT", enc: "text", t: [0], v: ["Abwesend"] }), port("p/b#none", { t: [0], v: [null] }), off("shown")]);
    const list = constantEntries(b, new Set(["p/b#shown"]));
    expect(list.map((x) => [x.label, x.value])).toEqual([["Wind", "off"], ["Frost", "on"], ["txt", "Abwesend"]]);
    expect(list[0].stands.map((x) => x.raw)).toEqual(["status.wind"]);
  });
  it("the mock BLINDS block shows far fewer rows than tracks", async () => {
    const api = new MockApi();
    const p = await api.debugGet({ kind: "block", plan: "demo", block: "blinds" });
    const b = p.blocks[0];
    const vis = defaultVisible(b);
    const rows = stateTables(b, vis).reduce((n, x) => n + x.rows.length, 0);
    expect(rows).toBeLessThanOrEqual(10);
    expect(constantEntries(b, vis).length).toBeGreaterThan(2);
    expect(isConstantTrack(b.ports.find((x) => x.key.endsWith("#wind"))!)).toBe(true); // repeated restart rows
  });
});

describe("remembered table state", () => {
  const mem = (init?: string) => {
    let v = init ?? null;
    return { getItem: () => v, setItem: (_k: string, x: string) => { v = x; }, get v() { return v; } };
  };
  it("tables are open and the constant list is closed until toggled; the map survives a round trip", () => {
    expect(tableIsOpen({}, "outputs")).toBe(true);
    expect(tableIsOpen({}, CONST_TABLE)).toBe(false);
    const m = toggleOpen(toggleOpen({}, "outputs"), CONST_TABLE);
    expect(m).toEqual({ outputs: false, [CONST_TABLE]: true });
    const s = mem();
    saveOpen(m, s);
    expect(loadOpen(s)).toEqual(m);
  });
  it("ignores unusable storage", () => {
    expect(loadOpen(mem("{nope"))).toEqual({});
    expect(loadOpen(mem("[1]"))).toEqual({});
    expect(loadOpen(mem('{"a":true,"b":3}'))).toEqual({ a: true });
    expect(loadOpen({ getItem: () => { throw new Error("denied"); } })).toEqual({});
    expect(() => saveOpen({ a: true }, { setItem: () => { throw new Error("quota"); } })).not.toThrow();
    expect(loadOpen(null)).toEqual({});
  });
});

describe("chart series that stand for others, constant set members, structural leaves", () => {
  const pos = (key: string, over: Partial<PortTrace> = {}) => port(key, { t: [0, 100, 500], v: [1, 2, 3], meta: meta("line", "pos", "Position"), ...over });
  it("a folded chart series says what it stands for in label, raw name and tooltip", () => {
    const b = block([], [pos("p/b#~links.pos"), pos("p/b#~rechts.pos", { t: [0, 101, 500] })]);
    const vis = new Set(["p/b#~links.pos"]);
    const s = chartGroups(b, vis).charts[0].series[0];
    expect(s.label).toBe("Position (links, rechts)");
    expect(s.raw).toBe("links.pos = rechts.pos");
    const v = valuesAt(b, vis, 200, [])[0];
    expect([v.label, v.raw]).toEqual(["Position (links, rechts)", "links.pos = rechts.pos"]);
    expect(groupTitle(chartGroups(b, vis).charts[0], allTracks(b), "chart", "blinds")).toContain("Position (links, rechts)");
    // shown separately: each keeps its own name
    expect(chartGroups(b, new Set(allTracks(b).map((x) => x.key))).charts[0].series.map((x) => x.label)).toEqual(["Position (links)", "Position (rechts)"]);
  });
  it("a constant colour part stays visible next to a changing part of the same leaf", () => {
    const leaf = (n: number, v: number[]) => port(`p/b#OUT.rgb_color.${n}`, { port: "OUT", path: `rgb_color.${n}`, t: [0, 50, 90], v });
    const b = block([leaf(0, [0, 0, 0]), leaf(1, [1, 2, 3]), leaf(2, [4, 5, 6]), port("p/b#K", { t: [0, 9], v: [7, 7] })]);
    expect([...defaultVisible(b)].sort()).toEqual(["p/b#OUT.rgb_color.0", "p/b#OUT.rgb_color.1", "p/b#OUT.rgb_color.2"]);
  });
  it("a constant line of an adapter group stays visible next to a changing one; other constants stay folded", () => {
    const b = block([port("p/b#C", { t: [0, 9], v: [7, 7] })], [pos("p/b#~a_set", { meta: meta("line", "bri", "Set") }), pos("p/b#~a_read", { meta: meta("line", "bri", "Read back"), v: [5, 5, 5] }), pos("p/b#~z", { meta: meta("line", "other", "Other"), v: [5, 5, 5] })]);
    expect([...defaultVisible(b)].sort()).toEqual(["p/b#~a_read", "p/b#~a_set"]);
  });
  it("#len, #hash and #size leaves are structural: never shown, not in the without-change list", () => {
    const leaf = (n: string) => port(`p/b#S.${n}`, { port: "S", path: n, t: [0, 5], v: [1, 2] });
    const b = block([leaf("#len"), leaf("x.#hash"), leaf("#size"), leaf("y")]);
    expect([...defaultVisible(b)]).toEqual(["p/b#S.y"]);
    expect(constantEntries(block([port("p/b#S.#hash", { port: "S", path: "#hash", t: [0], v: [3] })]), new Set())).toEqual([]);
  });
});

describe("pinned rows, merged segments, owner fold, stored choices", () => {
  const off = (k: string, over: Partial<PortTrace> = {}) => port(`p/b#${k}`, { type: "BOOL", t: [0, 9], v: [0, 0], ...over });
  it("an empty text and null are the same for folding: OWNER and the adapter owner fold", () => {
    const own = port("p/b#OWNER", { type: "TEXT", enc: "text", t: [0, 10, 20], v: ["", "a:1", ""] });
    const fld = port("p/b#~owner", { type: "TEXT", enc: "text", meta: meta("lane", "o", "Owner"), t: [0, 10, 20], v: [null, "a:1", null] });
    const b = block([own], [fld]);
    expect(foldDuplicates(b, allTracks(b))).toHaveLength(1);
    expect(isConstantTrack(port("p/b#T", { enc: "text", type: "TEXT", t: [0, 1], v: ["", "x"] }))).toBe(false); // only the folding ignores empty texts
  });
  it("translates ON / OWNER / WHY and keeps the raw name", () => {
    setLang("de");
    const b = block([port("p/b#ON", { type: "BOOL", t: [0, 5], v: [0, 1] }), port("p/b#WHY", { type: "TEXT", enc: "text", t: [0, 5], v: ["a", "b"] })]);
    const rows = stateTables(b, new Set(allTracks(b).map((x) => x.key)))[0].rows;
    expect(rows.map((r) => [r.label, r.raw])).toEqual([["An", "ON"], ["Grund", "WHY"]]);
  });
  it("a chip stays listed while pinned, marked, and the other members of its fold are not offered again", () => {
    const b = block([off("wind"), off("status.wind", { port: "status", path: "wind" }), off("frost")]);
    const none = constantEntries(b, new Set());
    expect(none.map((x) => [x.label, x.pinned])).toEqual([["Wind", false], ["Frost", false]]);
    const vis = new Set(["p/b#wind"]);
    const pinned = constantEntries(b, vis, new Set(["p/b#wind"]));
    expect(pinned.map((x) => [x.key, x.pinned])).toEqual([["p/b#wind", true], ["p/b#frost", false]]);
    // shown for another reason (not by hand): not an entry
    expect(constantEntries(b, vis).map((x) => x.key)).toEqual(["p/b#frost"]);
    expect(stateTables(b, vis, new Set(["p/b#wind"]))[0].rows[0].pinned).toBe(true);
    expect(stateTables(b, vis)[0].rows[0].pinned).toBe(false);
  });
  it("a row that stands for several units names them", () => {
    const h = (k: string) => port(`p/b#${k}`, { type: "BOOL", t: [0, 5], v: [0, 1], meta: meta("lane", "h", "Hand") });
    const b = block([], [h("~links.hand"), h("~rechts.hand")]);
    expect(stateTables(b, new Set(["p/b#~links.hand"]))[0].rows[0].units).toEqual(["links", "rechts"]);
  });
  it("rewired input segments are one track with one key, rows in time order, the newest fields", () => {
    const seg = (key: string, t: number[], v: number[], over: Partial<PortTrace> = {}) => port(key, { dir: "in", t, v, ...over });
    const b = block([seg("p/b#T@100", [100, 200], [1, 2]), seg("p/b#T@300", [300, 400], [3, 4]), seg("p/b#T", [500], [5], { unit: "°C" }), seg("p/b#U", [0, 1], [1, 2])]);
    expect(segmentBase("p/b#T@300")).toBe("p/b#T");
    const m = mergeSegments(b);
    expect(m.ports.map((x) => x.key)).toEqual(["p/b#T", "p/b#U"]);
    expect(m.ports[0].t).toEqual([100, 200, 300, 400, 500]);
    expect(m.ports[0].v).toEqual([1, 2, 3, 4, 5]);
    expect(m.ports[0].unit).toBe("°C");
    expect(b.ports).toHaveLength(4); // the payload is untouched
    expect(mergeSegments(b)).toBe(m);
    expect(chartGroups(m, new Set(["p/b#T"])).charts[0].series).toHaveLength(1);
    const plain = block([seg("p/b#U", [0], [1])]);
    expect(mergeSegments(plain)).toBe(plain);
  });
  it("a newer segment replaces a stale tail of the older one", () => {
    const m = mergeSegments(block([port("p/b#T@100", { dir: "in", t: [100, 200, 300], v: [1, 2, 3] }), port("p/b#T", { dir: "in", t: [250], v: [9] })]));
    expect(m.ports[0].t).toEqual([100, 200, 250]);
    expect(m.ports[0].v).toEqual([1, 2, 9]);
  });
  const mem = () => {
    const d: Record<string, string> = {};
    return { getItem: (k: string) => d[k] ?? null, setItem: (k: string, v: string) => { d[k] = v; }, d };
  };
  it("setOpen merges into what is stored", () => {
    const s = mem();
    setOpen("a", false, s);
    setOpen("b", true, s);
    expect(loadOpen(s)).toEqual({ a: false, b: true });
  });
  it("stored manual choices per block: round trip, bounded, robust, applied to the defaults", () => {
    const s = mem();
    saveManual("p/b", { on: ["x", "y"], off: ["z"] }, s);
    expect(loadManual("p/b", s)).toEqual({ on: ["x", "y"], off: ["z"] });
    expect(loadManual("p/other", s)).toEqual({ on: [], off: [] });
    saveManual("p/b", { on: [], off: [] }, s);
    expect(JSON.parse(s.d[MANUAL_KEY])).toEqual({});
    for (let i = 0; i < 60; i++) saveManual(`p/b${i}`, { on: Array.from({ length: 500 }, (_, k) => `k${k}`), off: [] }, s);
    const st = JSON.parse(s.d[MANUAL_KEY]) as Record<string, { on: string[] }>;
    expect(Object.keys(st)).toHaveLength(40);
    expect(st["p/b59"].on).toHaveLength(200);
    s.d[MANUAL_KEY] = "{broken";
    expect(loadManual("p/b", s)).toEqual({ on: [], off: [] });
    expect(() => saveManual("p/b", { on: ["a"], off: [] }, { getItem: () => null, setItem: () => { throw new Error("quota"); } })).not.toThrow();
    const a = applyManual(new Set(["d", "e"]), { on: ["x", "gone"], off: ["e"] }, new Set(["d", "e", "x"]));
    expect([...a.visible].sort()).toEqual(["d", "x"]);
    expect([...a.manual].sort()).toEqual(["e", "x"]);
  });
  it("a level without brightness shows no NaN", async () => {
    const { levelText } = await import("../src/model/debug-adapters");
    expect(levelText({ rgb: [255, 146, 60] } as never)).toBe("rgb(255, 146, 60)");
    expect(levelText({} as never)).toBe("–");
    expect(levelText({ bri: 40, ct: 2700 } as never)).toBe("40 % · 2700 K");
  });
});
