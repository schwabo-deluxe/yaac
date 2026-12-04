import { describe, expect, it } from "vitest";
import { BUILTIN_SNIPPETS, CATALOG } from "../src/api/mock";
import { codeAsText } from "../src/model/code-block";
import { Editor } from "../src/model/editor";
import { blockSize, labelBox, ports, RASTER, type XY } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type BlockData, type PlanData, type WireData } from "../src/model/types";
import { metrics } from "./route-metrics";

/**
 * Rules learned from sheets a user corrected by hand after "Arrange" (a blind block with its inputs, the
 * sheet of its outputs, a sheet of wall switches), reproduced on small plans.
 */

const cat = catalogMap(CATALOG);

function arranged(blocks: BlockData[], wires: WireData[]) {
  const plan: PlanData = { ...emptyPlan("p", "P"), blocks, wires };
  const ed = new Editor(plan, cat);
  expect(ed.arrange()).not.toBeNull();
  const at = (id: string) => ed.model.block(id)!;
  const size = (id: string) => blockSize(ed.entryOf(at(id)), at(id).params, at(id).comment);
  /** Bottom of a block and the texts under it. */
  const bottom = (id: string) => at(id).y + size(id).h + labelBox(at(id), size(id).w).h;
  const port = (id: string, dir: "in" | "out", name: string) => ports(at(id), ed.entryOf(at(id))).find((p) => p.dir === dir && p.name === name)!;
  const route = (from: string, to: string): XY[] => ed.layout().lines.find((l) => l.wire.from[0] === from && l.wire.to[0] === to)!.pts;
  return { ed, at, size, bottom, port, route };
}

const straight = (pts: XY[]) => pts.every((p) => p.y === pts[0].y);
const b = (id: string, type: string, x: number, y: number, params: Record<string, unknown> = {}, comment?: string): BlockData => ({ id, type, x, y, params, ...(comment ? { comment } : {}) }) as BlockData;
const w = (from: string, to: string): WireData => ({ from: from.split(".") as [string, string], to: to.split(".") as [string, string] });

/**
 * A block unpacking six values: two covers and two outputs hang on it; below, two values pass straight
 * through the sheet (jump in → output). The blocks start where a generator put them: the outputs fed by
 * the lower ports above the others.
 */
function outputsSheet() {
  return arranged(
    [
      b("in", "JUMP_IN_DATA", 0, 0, { name: "a" }, "commands and states"),
      b("pass_l_in", "JUMP_IN_REAL", 0, 360, { name: "b" }),
      b("pass_r_in", "JUMP_IN_REAL", 0, 480, { name: "c" }),
      b("un", "UNPACK", 140, -10, { keys: "pos_l, tilt_l, pos_r, tilt_r, x:BOOL, y:BOOL, move_l, move_r" }, "position and slats of each blind, indicators"),
      b("cov_l", "COVER", 340, -10, {}, "left blind (position, slats)"),
      b("cov_r", "COVER", 340, 170, {}, "right blind (position, slats)"),
      b("pass_l", "OUT_REAL", 520, 350, {}, "left blind up/down/stop"),
      b("pass_r", "OUT_REAL", 520, 470, {}, "right blind up/down/stop"),
      b("mv_l", "OUT_REAL", 520, 720, {}, "left blind up/down/stop"),
      b("mv_r", "OUT_REAL", 520, 840, {}, "right blind up/down/stop"),
    ],
    [
      w("in.OUT", "un.IN"),
      w("un.pos_l", "cov_l.POS"),
      w("un.tilt_l", "cov_l.TILT"),
      w("un.pos_r", "cov_r.POS"),
      w("un.tilt_r", "cov_r.TILT"),
      w("pass_l_in.OUT", "pass_l.IN"),
      w("pass_r_in.OUT", "pass_r.IN"),
      w("un.move_l", "mv_l.IN"),
      w("un.move_r", "mv_r.IN"),
    ],
  );
}

describe("arrange: outputs hanging on one block", () => {
  it("stacks them in the order of its outputs, below each other in the output column", () => {
    const { at } = outputsSheet();
    const order = ["cov_l", "cov_r", "mv_l", "mv_r", "pass_l", "pass_r"];
    const ys = order.map((id) => at(id).y);
    expect(ys).toEqual([...ys].sort((p, q) => p - q));
    expect(new Set(ys).size).toBe(order.length);
    // the device blocks at the end of the flow (covers) stand with the outputs
    expect(new Set(order.map((id) => at(id).x)).size).toBe(1);
  });

  it("lets their wires fan out without crossing, each one downwards", () => {
    const { ed, route, port } = outputsSheet();
    const m = metrics(ed);
    expect(m.crossings).toBe(0);
    expect([m.near, m.texts, m.close, m.onTop]).toEqual([0, 0, 0, 0]);
    for (const [name, to] of [["move_l", "mv_l"], ["move_r", "mv_r"]]) {
      const pts = route("un", to);
      expect(pts.length, to).toBe(4); // out, one bus down, in
      expect(pts[pts.length - 1].y, to).toBeGreaterThan(port("un", "out", name).y);
    }
    // nested: the lower output of the block takes the bus nearer to it
    expect(route("un", "mv_r")[1].x).toBeLessThan(route("un", "mv_l")[1].x);
  });

  it("keeps a value passing through the sheet on one straight row, clear of the blocks in between", () => {
    const { at, route, bottom } = outputsSheet();
    for (const s of ["l", "r"]) {
      expect(straight(route(`pass_${s}_in`, `pass_${s}`)), s).toBe(true);
      expect(at(`pass_${s}_in`).y, s).toBeGreaterThan(bottom("un"));
    }
  });

  it("stacks an output at the end of a row closely below the outputs above it", () => {
    const { at, bottom } = outputsSheet();
    expect(at("pass_l").y - bottom("mv_r")).toBeLessThanOrEqual(2 * RASTER);
    expect(at("pass_r").y - bottom("pass_l")).toBeLessThanOrEqual(2 * RASTER);
  });

  it("keeps the straight wire of a row clear of the blocks placed before it", () => {
    // the value passing through (j → o3) fits right below o2, but there its row would run through
    // the texts of p2: the row goes below them
    const { route, at, bottom, ed } = arranged(
      [
        b("i", "JUMP_IN_DATA", 0, 0, { name: "a" }),
        b("j", "JUMP_IN_REAL", 0, 300, { name: "b" }),
        b("un", "UNPACK", 160, 0, { keys: "a, b" }),
        b("p1", "PT1", 400, 0),
        b("p2", "PT1", 400, 120, {}, "smoothed so the valve does not follow every short peak of the measured value, slow enough for the floor"),
        b("o1", "OUT_REAL", 700, 0),
        b("o2", "OUT_REAL", 700, 120),
        b("o3", "OUT_REAL", 700, 300),
      ],
      [w("i.OUT", "un.IN"), w("un.a", "p1.IN"), w("un.b", "p2.IN"), w("p1.OUT", "o1.IN"), w("p2.OUT", "o2.IN"), w("j.OUT", "o3.IN")],
    );
    expect(straight(route("j", "o3"))).toBe(true);
    expect(route("j", "o3")[0].y).toBeGreaterThan(bottom("p2"));
    expect(at("o3").y).toBeGreaterThan(at("o2").y);
    const m = metrics(ed);
    expect([m.near, m.texts, m.close, m.onTop]).toEqual([0, 0, 0, 0]);
  });

  it("does not move a block with unused outputs that is no device into the output column", () => {
    const { at } = arranged(
      [b("i", "IN_REAL", 0, 0), b("f", "PT1", 200, 0), b("side", "PT1", 200, 200), b("g", "ADD", 400, 0), b("h", "PT1", 600, 0), b("o", "OUT_REAL", 800, 0)],
      [w("i.OUT", "f.IN"), w("i.OUT", "side.IN"), w("f.OUT", "g.IN1"), w("g.OUT", "h.IN"), w("h.OUT", "o.IN")],
    );
    expect(at("side").x).toBe(at("f").x);
    expect(at("side").x).toBeLessThan(at("o").x);
  });
});

/** Twelve sources of several kinds (jumps, references and inputs, with comments of one to three lines) feeding one blind block. */
function inputsSheet(feedback: boolean) {
  const long = "slats closed (no answer to the evening question by then)"; // two lines
  const src: [string, string, string, string?][] = [
    ["env", "JUMP_IN_DATA", "env", "environment"],
    ["facade", "FACADE", "facade", "balcony geometry (m): reference corner, depth and width of the roof above"],
    ["cfg", "CFG", "cfg", "settings of both blinds"],
    ["auto", "JUMP_IN_BOOL", "auto", "back to automatic (button, gesture or question)"],
    ["now", "JUMP_IN_BOOL", "now", "shade now"],
    ["close", "JUMP_IN_BOOL", "close", long],
    ["slats", "JUMP_IN_BOOL", "slats", long],
    ["privacy", "JUMP_IN_BOOL", "privacy", long],
    ["ofs", "JUMP_IN_REAL", "tilt_ofs", long],
    ["off", "IN_BOOL", "profile_off", "TV off ends cinema"],
  ];
  const blocks = [
    ...src.map(([id, type, , comment], i) => b(id, type, 0, i * 100, type.startsWith("JUMP") ? { name: id } : {}, comment)),
    b("blinds", "BLINDS", 300, 0, {}, "both blinds"),
    b("out", "JUMP_OUT_DATA", 600, 0, { name: "o" }),
    b("latch", "RS", 600, 300),
    b("kino", "IN_BOOL", 0, 1200, {}, "cinema button"),
    b("k", "B2R", 760, 300),
    // a source with a chain of its own into the block
    b("home", "IN_BOOL", 0, 950, {}, long),
    b("away", "NOT", 150, 950),
    b("prof", "B2R", 300, 950),
  ];
  const wires = [
    ...src.map(([id, type, to]) => w(`${id}.${Object.keys(cat.get(type)!.outputs)[0]}`, `blinds.${to}`)),
    w("blinds.status", "out.IN"),
    w("home.OUT", "away.IN"),
    w("away.OUT", "prof.IN"),
    w("prof.OUT", "blinds.profile"),
    w("kino.OUT", "latch.S"),
    w("blinds.profile_end", "latch.R1"),
    w("latch.Q1", "k.IN"),
    ...(feedback ? [w("k.OUT", "blinds.profile_set")] : []),
  ];
  return { ...arranged(blocks, wires), src: src.map((s) => s[0]) };
}

describe("arrange: a column of sources", () => {
  it("keeps the room below the texts also between blocks whose ports sit half a step apart", () => {
    // (a jump has its port half a raster step higher than a block: putting both on the raster once
    // moved the lower one up into the texts of the upper one)
    const { at, bottom, src, ed } = inputsSheet(false);
    for (let i = 1; i < src.length; i++) {
      const [up, low] = [src[i - 1], src[i]];
      const lines = labelBox(at(up), 80).h > 8 + 13;
      expect(at(low).y - bottom(up), `${up} → ${low}`).toBeGreaterThanOrEqual(lines ? RASTER / 2 : RASTER);
    }
    for (const l of ed.layout().lines) for (const p of l.pts) expect(p.y % RASTER, l.key).toBe(0);
  });

  it("stacks blocks with comments of two lines four raster steps apart", () => {
    const { at } = inputsSheet(false);
    const ys = ["slats", "privacy", "ofs"].map((id) => at(id).y);
    // (unless one of them moved onto the row of its input)
    const steps = ys.slice(1).map((y, i) => y - ys[i]);
    expect(Math.min(...steps)).toBe(4 * RASTER);
    expect(Math.max(...steps)).toBeLessThanOrEqual(5 * RASTER);
  });

  it("stacks the source a chain starts with like the lone ones", () => {
    const { at, bottom } = inputsSheet(false);
    expect(at("home").y).toBeGreaterThan(at("ofs").y);
    expect(at("home").y - bottom("ofs")).toBeLessThanOrEqual(2 * RASTER);
  });

  it("leaves a column in front of the block for a wire coming back from further right", () => {
    const [plain, fed] = [inputsSheet(false), inputsSheet(true)];
    const gap = (s: typeof plain) => s.at("blinds").x - Math.max(...s.src.map((id) => s.at(id).x + s.size(id).w));
    expect(gap(fed) - gap(plain)).toBe(RASTER);
    const m = metrics(fed.ed);
    expect([m.near, m.texts, m.close, m.onTop]).toEqual([0, 0, 0, 0]);
  });
});

describe("arrange: a lone block at the end of a wire", () => {
  it("moves onto the row of its wire after the clean-up made room (no detour of two extra corners)", () => {
    const s = BUILTIN_SNIPPETS.find((x) => x.id === "builtin_presence_sim")!;
    const { route } = arranged(codeAsText(structuredClone(s.blocks) as BlockData[]), structuredClone(s.wires) as WireData[]);
    expect(route("cfg_lamp", "sim_lamp").length).toBeLessThanOrEqual(4);
  });

  it("stands on the row its wire comes along when a block is in the way of the straight one", () => {
    // un.q feeds an output far right; the taller block t in between stands across its row
    const { route, ed } = arranged(
      [
        b("i", "JUMP_IN_DATA", 0, 0, { name: "a" }),
        b("un", "UNPACK", 160, 0, { keys: "a:BOOL, b:BOOL, c:BOOL, d:BOOL, q:BOOL" }),
        b("x", "XOR", 400, 0),
        b("t", "TAPS", 580, 0, {}, "gesture: four changes within two seconds"),
        b("o1", "JUMP_OUT_BOOL", 900, 0, { name: "o1" }),
        b("o2", "JUMP_OUT_BOOL", 900, 200, { name: "o2" }),
      ],
      [w("i.OUT", "un.IN"), w("un.a", "x.IN1"), w("un.b", "x.IN2"), w("x.OUT", "t.IN"), w("t.Q", "o1.IN"), w("un.q", "o2.IN")],
    );
    const pts = route("un", "o2");
    // no jog in front of the output: the last stretch is the long one
    expect(pts[pts.length - 1].y).toBe(pts[pts.length - 2].y);
    expect(Math.abs(pts[pts.length - 1].x - pts[pts.length - 2].x)).toBeGreaterThan(4 * RASTER);
    expect(pts.length).toBeLessThanOrEqual(4);
    const m = metrics(ed);
    expect([m.near, m.texts, m.close, m.onTop]).toEqual([0, 0, 0, 0]);
  });
});
