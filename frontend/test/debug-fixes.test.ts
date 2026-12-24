import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { DE } from "../src/i18n-de";
import {
  LANE_PALETTE, buildPickTree, filterPickTree, laneSpan, pickRows, pinchRange, spanText, statusLines, statusNote, zoomAround,
  type BlockTrace, type DebugIndex, type PortTrace,
} from "../src/model/debug";
import { glossaryFor, GLOSSARY } from "../src/model/debug-glossary";
import { ratchet } from "../src/model/debug-stable";
import { centreOffset, cursorInRange, stripFade, subjectLabel } from "../src/model/debug-header";

afterEach(() => setLang("en"));

const blk = (block: string, title: string, sheet: string | null, type = "AND", entity: string | null = null) => ({ block, type, title, sheet, entity, adapter: null, status: null });
const idx = (): DebugIndex => ({
  plans: [
    {
      plan: "wz", name: "Wohnzimmer", running: true,
      blocks: [
        blk("bl", "Wohnzimmer: Jalousien", "Jalousien", "BLINDS"),
        blk("a1", "Wohnzimmer: Jalousien", "Jalousien", "ASK"),
        ...Array.from({ length: 30 }, (_, i) => blk(`s${i}`, `Taster ${i}`, "Jalousien", "IN_REAL")),
        blk("h", "Heizung", "Eingänge", "PID"),
        blk("o", "Ausgang Jalousie links", "Ausgänge", "OUT_REAL"),
      ],
    },
    { plan: "k", name: "Küche", running: true, blocks: [blk("r", "Küche Regler", "Heizung", "PID"), blk("f", "Küche Fenster", "Heizung"), blk("l", "Küche Licht", "Licht", "LAMP")] },
  ],
  entities: {},
  recorded_only: [],
});
const names = { BLINDS: "Blinds", ASK: "Question", IN_REAL: "Input", PID: "Controller" };

describe("search tree: real blocks first", () => {
  const tree = buildPickTree(idx(), names);
  it("expands a sheet with a few direct title hits even though its name matches too, the rest stays behind Show all", () => {
    const f = filterPickTree(tree, "jalousie");
    const plan = f.nodes.find((n) => n.id === "plan:wz")!;
    expect(f.open.has("plan:wz")).toBe(true);
    const sheet = plan.children.find((c) => c.label === "Jalousien")!;
    expect(f.open.has(sheet.id)).toBe(true);
    const direct = sheet.children.filter((c) => c.kind === "block").map((c) => c.id);
    expect(direct).toEqual(["block:wz/bl", "block:wz/a1"]);
    const all = sheet.children.find((c) => c.id.startsWith("all:"))!;
    expect(all.label).toBe("Show all 30");
    expect(all.children).toHaveLength(30);
    expect(f.open.has(all.id)).toBe(false);
    // real block hits come before groups that match only by a name
    const rows = pickRows(f.nodes, (id) => f.open.has(id)).map((r) => r.id);
    expect(rows).toContain("block:wz/bl");
    expect(rows).not.toContain("block:wz/s0");
    expect(rows.indexOf("block:wz/bl")).toBeLessThan(rows.indexOf("block:wz/o") === -1 ? 1e9 : rows.indexOf("block:wz/o") + 1e9);
  });
  it("Show all lists the rest once opened", () => {
    const f = filterPickTree(tree, "jalousie");
    const rows = pickRows(f.nodes, (id) => f.open.has(id) || id.startsWith("all:")).map((r) => r.id);
    expect(rows).toContain("block:wz/s29");
  });
  it("more than 5 direct title hits: the sheet stays whole and collapsed; a plan name query stays collapsed", () => {
    const many: DebugIndex = { plans: [{ plan: "p", name: "Jalousien", running: true, blocks: Array.from({ length: 7 }, (_, i) => blk(`b${i}`, `Jalousie ${i}`, null)) }], entities: {}, recorded_only: [] };
    const f = filterPickTree(buildPickTree(many), "jalousie");
    expect(f.open.has("plan:p")).toBe(false);
    expect(f.nodes[0].children).toHaveLength(7);
    const k = filterPickTree(tree, "küche");
    expect(k.nodes[0].id).toBe("plan:k");
    expect(k.open.has("plan:k")).toBe(false);
  });
  it("plan name query with sheets: plan stays collapsed", () => {
    const f = filterPickTree(tree, "wohnzimmer");
    const plan = f.nodes.find((n) => n.id === "plan:wz")!;
    expect(plan.children.some((c) => c.id.startsWith("all:"))).toBe(false);
  });
  it("a block whose own title matches ranks before a group that matches only by its name", () => {
    const i = idx();
    i.plans.push({ plan: "j", name: "Jalousien Haus", running: true, blocks: [blk("x", "Regler", null)] });
    const f = filterPickTree(buildPickTree(i), "jalousie");
    expect(f.nodes.map((n) => n.id)).toEqual(["plan:wz", "plan:j"]);
    const z = filterPickTree(buildPickTree({ ...i, plans: [i.plans[2], i.plans[0]] }), "jalousie");
    expect(z.nodes.map((n) => n.id)).toEqual(["plan:wz", "plan:j"]);
  });
  it("shows the readable type name, the raw type stays on the node", () => {
    const sheet = tree[0].children.find((c) => c.label === "Jalousien")!;
    const b = sheet.children.find((c) => c.id === "block:wz/bl")!;
    expect(b.detail).toBe("Blinds");
    expect(b.raw).toBe("BLINDS");
    expect(sheet.children.find((c) => c.id === "block:wz/a1")!.detail).toBe("Question");
    expect(buildPickTree(idx())[0].children[0].children[0].detail).toBe("BLINDS"); // no catalog yet: the raw type
  });
  it("the readable type name is searchable too", () => {
    const f = filterPickTree(tree, "controller");
    expect(f.nodes.length).toBeGreaterThan(0);
  });
});

describe("subject label", () => {
  it("uses display names, from the index while the payload is not loaded", () => {
    const i = idx();
    expect(subjectLabel({ kind: "block", plan: "k", block: "r" }, null, i)).toBe("Küche · Küche Regler");
    expect(subjectLabel({ kind: "block", plan: "gone", block: "zz" }, null, i)).toBe("gone · zz");
    expect(subjectLabel({ kind: "entity", entity: "light.x" }, null, i)).toBe("light.x");
  });
});

describe("pinch zoom", () => {
  const win: [number, number] = [0, 86400];
  it("keeps the time under the fingers while spreading", () => {
    const r = pinchRange(win, 43200, 0.5, 86400, 4)!;
    expect(r[1] - r[0]).toBeCloseTo(21600);
    expect((r[0] + r[1]) / 2).toBeCloseTo(43200);
    const left = pinchRange(win, 10000, 0.1, 86400, 4)!;
    expect(left[0] + 0.1 * (left[1] - left[0])).toBeCloseTo(10000);
  });
  it("two fingers moving together pan", () => {
    const a = pinchRange(win, 43200, 0.5, 21600, 1)!;
    const b = pinchRange(win, 43200, 0.6, 21600, 1)!;
    expect(b[0]).toBeLessThan(a[0]);
  });
  it("pinching back out reaches the whole range, clamps at the window and at the minimum", () => {
    expect(pinchRange(win, 43200, 0.5, 21600, 0.2)).toBeNull();
    const edge = pinchRange(win, 100, 0.9, 86400, 10)!;
    expect(edge[0]).toBe(0);
    const tiny = pinchRange(win, 43200, 0.5, 86400, 1e9)!;
    expect(tiny[1] - tiny[0]).toBe(5);
    expect(zoomAround(null, win, 1, 0.5)).not.toBeNull();
  });
});

describe("lane span", () => {
  const gaps: number[] = [];
  it("gives start, end and duration of the on segment", () => {
    const tt = [0, 1000, 2200, 3000];
    const v = [0, 1, 0, 1];
    const sp = laneSpan(tt, v, 1500, 0, 5000, gaps)!;
    expect(sp).toMatchObject({ t0: 1000, t1: 2200, ongoing: false });
    expect(spanText(sp)).toMatch(/^since .+, until .+, 20 min$/);
    expect(laneSpan(tt, v, 4000, 0, 5000, gaps)!.ongoing).toBe(true);
    expect(spanText(laneSpan(tt, v, 4000, 0, 5000, gaps)!)).toContain("still going");
    setLang("de");
    expect(spanText(sp)).toMatch(/^seit .+, bis .+, 20 min$/);
  });
  it("marks a segment that starts at the window start", () => {
    const sp = laneSpan([-500], [1], 10, 0, 100, gaps)!;
    expect(sp.clipped).toBe(true);
    expect(spanText(sp)).toContain("start of the range");
  });
  it("a restart or a hole under 2 minutes does not split the stretch, a short real off value is named", () => {
    // on 0..600, restart at 600 (hole until 660), on 660..1000, off 1000..1060, on 1060..2000, off 2000..3000
    const tt = [0, 660, 1000, 1060, 2000];
    const v = [1, 1, 0, 1, 0];
    const sp = laneSpan(tt, v, 100, 0, 5000, [600])!;
    expect(sp).toMatchObject({ t0: 0, t1: 2000, interrupted: true });
    expect(spanText(sp)).toContain("interrupted briefly");
    const plain = laneSpan([0, 660, 2000], [1, 1, 0], 100, 0, 5000, [600])!;
    expect(plain).toMatchObject({ t0: 0, t1: 2000 });
    expect(plain.interrupted).toBeUndefined();
    expect(spanText(plain)).not.toContain("interrupted");
    // a hole or an off value of 5 minutes keeps the pieces apart
    expect(laneSpan([0, 900], [1, 1], 100, 0, 5000, [600])).toMatchObject({ t0: 0, t1: 600 });
    expect(laneSpan([0, 600, 900], [1, 0, 1], 100, 0, 5000, [])).toMatchObject({ t0: 0, t1: 600 });
    setLang("de");
    expect(spanText(sp)).toContain("kurz unterbrochen");
  });
  it("nothing before the first row", () => {
    expect(laneSpan([100], [1], 50, 0, 200, gaps)).toBeNull();
  });
});

describe("lane colours", () => {
  const hue = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const mx = Math.max(r, g, b);
    const d = mx - Math.min(r, g, b);
    if (!d) return -1;
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  };
  it("no on / off lane colour is close to the green, orange or red of the status lane", () => {
    for (const s of ["#59a14f", "#f28e2b", "#e15759"]) {
      for (const c of LANE_PALETTE) {
        const h = hue(c);
        if (h < 0) continue;
        const dist = Math.min(Math.abs(h - hue(s)), 360 - Math.abs(h - hue(s)));
        expect(dist, `${c} vs ${s}`).toBeGreaterThan(30);
      }
    }
  });
});

describe("status reason", () => {
  const port = (key: string, over: Partial<PortTrace>): PortTrace => ({ key, port: key, path: null, dir: "out", type: "REAL", enc: "num", t: [0], v: [1], ...over }) as PortTrace;
  const block = (ports: PortTrace[], status = "invalid"): BlockTrace => ({
    plan: "p", plan_name: "P", block: "b", type: "THERMAL_ID", title: "T", sheet: null, running: true, ports,
    status: { t: [0], v: [status] }, errors: { t: [], v: [] }, neighbours: { in: [], out: [], links: [], refs: [] }, adapter: null,
  });
  it("an optional output without value is not a fault", () => {
    const b = block([port("TAU", {}), port("SP_STEP", { optional: true, name: "Test setpoint", t: [0], v: [null] })]);
    const n = statusNote(b, 10);
    expect(n.missing).toEqual([]);
    expect(n.optional).toEqual(["Test setpoint"]);
    expect(n.soft).toBe(true);
    expect(statusLines(n)).toEqual(["Not a fault: only the optional output Test setpoint has no value"]);
  });
  it("a real missing value stays a fault, together with an optional one", () => {
    const b = block([port("TAU", { t: [0], v: [null], name: "Room time constant" }), port("SP_STEP", { optional: true, t: [0], v: [null] })]);
    const n = statusNote(b, 10);
    expect(n.soft).toBe(false);
    expect(statusLines(n)).toEqual(["No value: Room time constant"]);
  });
  it("the reason of the block wins; error shows the error text", () => {
    const b = block([port("WHY", { enc: "text", t: [0], v: ["Waiting for the sun"] })]);
    expect(statusLines(statusNote(b, 10))).toEqual(["Waiting for the sun"]);
    expect(statusLines({ state: "error", reason: "", missing: [], optional: [], soft: false }, "boom")).toEqual(["boom"]);
    expect(statusLines(statusNote(block([], "ok"), 10))).toEqual([]);
  });
});

describe("header", () => {
  it("heights only grow while a block is shown (no scroll clamp under a tap)", () => {
    expect(ratchet(0, 120.2)).toBe(121);
    expect(ratchet(300, 169)).toBe(300);
    expect(ratchet(300, 329)).toBe(329);
  });
  it("centres the selected range button and shows the fade on the open edges", () => {
    expect(centreOffset(300, 80, 300, 420)).toBe(120);
    expect(centreOffset(0, 80, 300, 420)).toBe(0);
    expect(centreOffset(10, 80, 500, 420)).toBe(0);
    expect(stripFade(0, 300, 420)).toEqual({ l: false, r: true });
    expect(stripFade(120, 300, 420)).toEqual({ l: true, r: false });
    expect(stripFade(0, 500, 420)).toEqual({ l: false, r: false });
  });
  it("a cursor outside the range does not count", () => {
    expect(cursorInRange(50, 0, 100)).toBe(true);
    expect(cursorInRange(150, 0, 100)).toBe(false);
    expect(cursorInRange(null, 0, 100)).toBe(false);
  });
});

describe("glossary", () => {
  it("explains the terms in names and reasons, each once, in both languages", () => {
    expect(glossaryFor("Geschlossen (Heimkehr im Dunkeln / Abendfrage): bis alle weg sind, Handfahrt")).toHaveLength(3);
    expect(glossaryFor("Sprungtest aktiv", "Step test active")).toHaveLength(1);
    expect(glossaryFor("Base · Red")).toHaveLength(1);
    expect(glossaryFor("Basissollwert")).toHaveLength(0);
    setLang("de");
    expect(glossaryFor("Änderungszähler")[0]).toMatch(/^Änderungszähler:/);
    for (const g of GLOSSARY) expect(DE[g.text], g.text).toBeDefined();
  });
});
