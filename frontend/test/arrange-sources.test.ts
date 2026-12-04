import { describe, expect, it } from "vitest";
import { BUILTIN_SNIPPETS, CATALOG } from "../src/api/mock";
import { codeAsText } from "../src/model/code-block";
import { Editor } from "../src/model/editor";
import { blockSize, inputsOf, intersects, labelBox, RASTER, textRects, type Rect } from "../src/model/geometry";
import { constantBoxes, constantsExt } from "../src/model/params";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type BlockData, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);

/** Crossings between routed wires of different nets. */
function crossings(ed: Editor): number {
  const segs = ed.layout().lines.flatMap((l) =>
    l.pts.slice(1).map((q, i) => ({ net: l.net, a: l.pts[i], b: q })).filter((s) => s.a.x !== s.b.x || s.a.y !== s.b.y),
  );
  let n = 0;
  for (const h of segs)
    for (const v of segs) {
      if (h.net === v.net || h.a.y !== h.b.y || v.a.x !== v.b.x) continue;
      const inside = (c: number, p: number, q: number) => c > Math.min(p, q) && c < Math.max(p, q);
      if (inside(v.a.x, h.a.x, h.b.x) && inside(h.a.y, v.a.y, v.b.y)) n++;
    }
  return n;
}

/** The constant fields of ``b`` in sheet coordinates (inputs without a wire). */
function constantRects(ed: Editor, b: BlockData): Rect[] {
  const wired = new Set(ed.wires.filter((w) => w.to[0] === b.id).map((w) => w.to[1]));
  const e = ed.entryOf(b)!;
  const open = new Set(Object.keys(inputsOf(e, b.params)).filter((p) => !wired.has(p)));
  return constantBoxes(b, e, open).map((c) => ({ x: b.x + c.x, y: b.y + c.y, w: c.w, h: c.h }));
}

/** Evening dimming + morning light: five sources and a two-block chain feed the six inputs of one PY block. */
function lightPlan(): PlanData {
  const s = BUILTIN_SNIPPETS.find((x) => x.id === "builtin_light_sun_dim")!;
  const p = emptyPlan("p", "P");
  p.blocks = codeAsText(JSON.parse(JSON.stringify(s.blocks)) as BlockData[]);
  p.wires = JSON.parse(JSON.stringify(s.wires));
  return p;
}

describe("arrange: blocks feeding one block", () => {
  it("stacks them in the order of the inputs they feed, so their wires do not cross", () => {
    const ed = new Editor(lightPlan(), cat);
    // scramble the sheet: the result must not depend on where the blocks were
    ed.model.plan.blocks.forEach((b, i) => Object.assign(b, { x: (i % 3) * 200, y: ((i * 7) % 5) * 120 }));
    expect(ed.arrange()!.name).toBe("Signal flow, rows");
    const at = (id: string) => ed.model.block(id)!;
    const order = ["sun", "clock", "cfg", "bri", "colsel"]; // day+rise, hour, cfg, bri, color (through colors)
    const ys = order.map((id) => at(id).y);
    expect(ys).toEqual([...ys].sort((a, b) => a - b));
    expect(new Set(ys).size).toBe(order.length);
    expect(new Set(order.map((id) => at(id).x)).size).toBe(1);
    expect(at("colors").y).toBe(at("colsel").y);
    expect(crossings(ed)).toBe(0);
  });

  it("puts a block fed by many sources in among them, one of its wires straight", () => {
    const ed = new Editor(lightPlan(), cat);
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    const ys = ["sun", "clock", "cfg", "bri", "colsel"].map((id) => at(id).y);
    expect(at("ramp").y).toBeGreaterThan(at("sun").y);
    expect(at("ramp").y).toBeLessThan(Math.max(...ys));
    expect(at("out").y).toBe(at("ramp").y);
    const straight = ed.layout().lines.filter((l) => l.pts.every((p) => p.y === l.pts[0].y));
    expect(straight.length).toBeGreaterThanOrEqual(2); // one into the block, its output
    expect(crossings(ed)).toBe(0);
    // the buses keep clear of the widest source they pass, not only of the one they start at
    const sources = ed.blocks.filter((b) => b.type !== "NOTE" && b.id !== "ramp" && b.id !== "out" && b.id !== "colors");
    const right = Math.max(...sources.map((b) => b.x + blockSize(ed.entryOf(b), b.params).w));
    const buses = ed.layout().lines.flatMap((l) => l.pts.slice(1).filter((p, i) => p.x === l.pts[i].x && p.y !== l.pts[i].y).map((p) => p.x));
    expect(buses.length).toBeGreaterThan(0);
    expect(Math.min(...buses) - right).toBeGreaterThanOrEqual(2 * RASTER);
  });

  it("keeps the old look as a variant: the fed block level with its first source", () => {
    const ed = new Editor(lightPlan(), cat);
    let r = ed.arrange()!;
    while (r.name !== "first input straight") r = ed.arrange()!;
    const at = (id: string) => ed.model.block(id)!;
    expect(at("ramp").y).toBe(at("sun").y);
    expect(at("out").y).toBe(at("ramp").y);
  });

  it("stacks sources closely: block, its texts, the id label of the next one and a raster step (half a step below texts of several lines)", () => {
    const ed = new Editor(lightPlan(), cat);
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    const bottom = (id: string) => {
      const s = blockSize(ed.entryOf(at(id)), at(id).params);
      return at(id).y + s.h + labelBox(at(id), s.w).h;
    };
    for (const [a, b] of [["sun", "clock"], ["clock", "cfg"], ["cfg", "bri"]]) {
      const gap = at(b).y - bottom(a);
      // (learned from a hand-corrected sheet: texts of several lines set the blocks apart already)
      const lines = labelBox(at(a), blockSize(ed.entryOf(at(a)), at(a).params).w).h > 8 + 13;
      expect(gap, `${a} → ${b}`).toBeGreaterThanOrEqual(lines ? RASTER / 2 : RASTER);
      expect(gap, `${a} → ${b}`).toBeLessThan(16 + 3 * RASTER); // id label + gap, rounded up to the raster
    }
  });

  it("keeps the chain straight when only one block feeds an input above it", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "c", type: "CONST", x: 0, y: 0, params: { value: 1 } },
      { id: "in", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "lim", type: "LIMIT", x: 0, y: 0, params: {} },
      { id: "add", type: "ADD", x: 0, y: 0, params: {} },
      { id: "out", type: "OUT_REAL", x: 0, y: 0, params: {} },
    ];
    p.wires = [
      { from: ["c", "OUT"], to: ["add", "IN1"] },
      { from: ["in", "OUT"], to: ["lim", "IN"] },
      { from: ["lim", "OUT"], to: ["add", "IN2"] },
      { from: ["add", "OUT"], to: ["out", "IN"] },
    ];
    const ed = new Editor(p, cat);
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    expect(at("lim").y).toBeLessThan(at("c").y);
    expect(at("in").y).toBe(at("lim").y);
  });
});

describe("arrange: constant fields", () => {
  it("are as wide as their text, right of each other input by input, none for wired inputs", () => {
    const b: BlockData = { id: "s", type: "SEL_DATA", x: 0, y: 0, params: { n_inputs: 4, IN0: { color_temp_kelvin: 2700 }, IN1: { a: 1 } } };
    const e = cat.get("SEL_DATA")!;
    const boxes = constantBoxes(b, e, new Set(["IN0", "IN1", "IN2"]));
    expect(boxes.map((c) => c.name)).toEqual(["IN0", "IN1", "IN2"]);
    expect(boxes[0].text).toHaveLength(16); // cut with "…"
    expect(boxes[0].full).toBe('{"color_temp_kelvin":2700}');
    expect(boxes[0].x + boxes[0].w).toBe(-7);
    expect(boxes[0].w).toBe(16 * 6 + 6);
    expect(boxes[1].y - boxes[0].y).toBe(20);
    expect(boxes[2].explicit).toBe(false);
    expect(constantsExt(b, e, new Set(["IN0", "IN1", "IN2"]))).toBe(7 + 16 * 6 + 6);
    expect(constantsExt(b, e, new Set())).toBe(0);
    expect(constantsExt({ ...b, neg: ["IN0"] }, e, new Set(["IN0"]))).toBe(11 + 16 * 6 + 6);
  });

  it("count as part of the block: the texts of the block in front keep clear of them", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "k", type: "CONST", x: 0, y: 0, params: { value: 0 }, comment: "Which of the scenes below is sent to the light" },
      {
        id: "sel", type: "SEL_DATA", x: 0, y: 0,
        params: { n_inputs: 5, IN0: { color_temp_kelvin: 2700 }, IN1: { rgb_color: [255, 0, 0] }, IN2: { rgb_color: [255, 120, 0] }, IN3: { rgb_color: [40, 60, 255] } },
      },
      { id: "out", type: "OUT_DATA", x: 0, y: 0, params: {} },
    ];
    p.wires = [
      { from: ["k", "OUT"], to: ["sel", "K"] },
      { from: ["sel", "OUT"], to: ["out", "IN"] },
    ];
    const ed = new Editor(p, cat);
    ed.arrange();
    const at = (id: string) => ed.model.block(id)!;
    const fields = constantRects(ed, at("sel"));
    expect(fields).toHaveLength(4);
    const [below] = textRects(at("k"), ed.entryOf(at("k")));
    expect(below).toBeDefined();
    for (const f of fields) expect(intersects(f, below!)).toBe(false);
    // the fields start right of everything the block in front takes up
    const k = blockSize(ed.entryOf(at("k")), at("k").params);
    const right = at("k").x + k.w + labelBox(at("k"), k.w).ext;
    expect(Math.min(...fields.map((f) => f.x))).toBeGreaterThan(right);
  });
});
