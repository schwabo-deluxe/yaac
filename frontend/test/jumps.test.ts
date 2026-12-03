import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { blockSize, ports } from "../src/model/geometry";
import { counterparts, freeJumpName, hotJumps, isJump, jumpLinks, jumpMenu, jumpNames } from "../src/model/jumps";
import { catalogMap } from "../src/model/plan-model";
import { canvasMenu } from "../src/model/touch";
import { emptyPlan, type PlanData } from "../src/model/types";
import { createsCycle, wireKey } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "b", type: "OUT_REAL", x: 300, y: 0, params: {} },
    { id: "c", type: "OUT_REAL", x: 300, y: 100, params: {} },
  ];
  p.wires = [
    { from: ["a", "OUT"], to: ["b", "IN"] },
    { from: ["a", "OUT"], to: ["c", "IN"] },
  ];
  return p;
}

const signature = (p: PlanData) => JSON.stringify({ b: p.blocks, w: p.wires });

describe("jump marks", () => {
  it("are in the catalog with the ref shape and no visible input on JUMP_IN", () => {
    const ji = cat.get("JUMP_IN_REAL")!;
    const jo = cat.get("JUMP_OUT_DATA")!;
    expect(ji.category).toBe("jump");
    expect(Object.keys(ji.inputs)).toEqual([]);
    expect(Object.keys(jo.inputs)).toEqual(["IN"]);
    expect(blockSize(ji)).toEqual(blockSize(cat.get("REF_IN_REAL")!));
    const b = { id: "j", type: "JUMP_IN_REAL", x: 0, y: 0, params: { name: "x" } };
    expect(ports(b, ji).map((p) => p.name)).toEqual(["OUT"]);
  });

  it("replaces a wire by a jump mark pair and back, each one undo step", () => {
    const ed = new Editor(plan(), cat);
    const before = signature(ed.model.plan);
    ed.wireToJump(wireKey(ed.model.plan.wires[0]));
    const p = ed.model.plan;
    const jo = p.blocks.find((b) => b.type === "JUMP_OUT_REAL")!;
    const ji = p.blocks.find((b) => b.type === "JUMP_IN_REAL")!;
    expect(jo.params.name).toBe("a_out");
    expect(ji.params.name).toBe("a_out");
    expect(p.wires.map(wireKey).sort()).toEqual([`a.OUT>c.IN`, `a.OUT>${jo.id}.IN`, `${ji.id}.OUT>b.IN`].sort());
    expect(counterparts(p, jo.id).map((b) => b.id)).toEqual([ji.id]);
    // the second wire of the same net reuses the source mark
    ed.wireToJump("a.OUT>c.IN");
    expect(ed.model.plan.blocks.filter((b) => b.type === "JUMP_OUT_REAL")).toHaveLength(1);
    expect(ed.model.plan.blocks.filter((b) => b.type === "JUMP_IN_REAL")).toHaveLength(2);
    // back: the source mark rewires all its targets and goes
    expect(ed.jumpToWire(jo.id)).toBeNull();
    expect(ed.model.plan.blocks.some((b) => isJump(b.type))).toBe(false);
    expect(ed.model.plan.wires.map(wireKey).sort()).toEqual(["a.OUT>b.IN", "a.OUT>c.IN"]);
    ed.undo();
    ed.undo();
    ed.undo();
    expect(signature(ed.model.plan)).toBe(before);
  });

  it("wires a single target again and keeps the source while others remain", () => {
    const ed = new Editor(plan(), cat);
    ed.wireToJump("a.OUT>b.IN");
    ed.wireToJump("a.OUT>c.IN");
    const ins = ed.model.plan.blocks.filter((b) => b.type === "JUMP_IN_REAL");
    expect(ed.jumpToWire(ins[0].id)).toBeNull();
    expect(ed.model.plan.blocks.filter((b) => b.type === "JUMP_OUT_REAL")).toHaveLength(1);
    expect(ed.model.plan.wires.map(wireKey)).toContain("a.OUT>b.IN");
  });

  it("refuses to wire across sheets or without a wired source", () => {
    const ed = new Editor(plan(), cat);
    ed.addSheet();
    const s2 = ed.sheet;
    ed.setSheet(ed.sheets[0].id);
    ed.selection.set(["b"]);
    // moving b would cut a wire: the move turns it into a jump mark pair
    expect(ed.crossingCount(s2)).toBe(1);
    expect(ed.moveSelectionToSheet(s2, true)).toBeNull();
    const p = ed.model.plan;
    const jo = p.blocks.find((b) => b.type === "JUMP_OUT_REAL")!;
    const ji = p.blocks.find((b) => b.type === "JUMP_IN_REAL")!;
    expect(jo.sheet).not.toBe(s2);
    expect(ji.sheet).toBe(s2);
    expect(p.blocks.find((b) => b.id === "b")!.sheet).toBe(s2);
    expect(ed.jumpToWire(jo.id)).toMatch(/other sheets/);
    ed.undo();
    expect(ed.model.plan.blocks.some((b) => isJump(b.type))).toBe(false);
    const q = emptyPlan("q", "Q");
    q.blocks = [{ id: "j", type: "JUMP_IN_REAL", x: 0, y: 0, params: { name: "x" } }];
    expect(new Editor(q, cat).jumpToWire("j")).toMatch(/no wired source/);
  });

  it("links, labels, highlights and lists counterparts by name in the plan only", () => {
    const p = emptyPlan("p", "P");
    p.sheets = [
      { id: "1", name: "Main" },
      { id: "2", name: "Blinds" },
    ];
    p.blocks = [
      { id: "s", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "o", type: "JUMP_OUT_REAL", x: 100, y: 0, params: { name: "sun" } },
      { id: "i1", type: "JUMP_IN_REAL", x: 0, y: 0, params: { name: "sun" }, sheet: "2" },
      { id: "i2", type: "JUMP_IN_REAL", x: 0, y: 0, params: { name: "sun" } },
      { id: "lost", type: "JUMP_IN_BOOL", x: 0, y: 0, params: { name: "nope" } },
    ];
    p.wires = [{ from: ["s", "OUT"], to: ["o", "IN"] }];
    const l = jumpLinks(p);
    expect(l.get("o")).toMatchObject({ label: "→ 2 targets", ok: true });
    expect(l.get("i1")!.label).toBe("← Main");
    expect(l.get("i2")!.label).toBe("← s");
    expect(l.get("lost")).toMatchObject({ ok: false });
    expect([...hotJumps(p, ["o"])].sort()).toEqual(["i1", "i2"]);
    expect([...hotJumps(p, ["i1", "s"])]).toEqual(["o"]);
    expect(jumpMenu(p, "o", "1").map((e) => e.block_id)).toEqual(["i2", "i1"]);
    expect(jumpNames(p)).toEqual(["sun", "nope"]);
    expect(freeJumpName(p, "Sun")).toBe("sun_2");
  });

  it("counts a jump mark as a wire in the loop check", () => {
    const p = emptyPlan("p", "P");
    p.blocks = [
      { id: "add", type: "ADD", x: 0, y: 0, params: {} },
      { id: "o", type: "JUMP_OUT_REAL", x: 100, y: 0, params: { name: "fb" } },
      { id: "i", type: "JUMP_IN_REAL", x: 0, y: 100, params: { name: "fb" } },
    ];
    p.wires = [{ from: ["add", "OUT"], to: ["o", "IN"] }];
    const ed = new Editor(p, cat);
    expect(createsCycle(ed.model, "i", "add")).toBe(true);
  });

  it("offers the conversions in the canvas menu", () => {
    expect(canvasMenu({ kind: "wire" }, 0, false).map((i) => i.action)).toContain("toJump");
    expect(canvasMenu({ kind: "block", selected: false, jump: true }, 0, false).map((i) => i.action)).toContain("toWire");
    expect(canvasMenu({ kind: "block", selected: false }, 0, false).map((i) => i.action)).not.toContain("toWire");
  });
});
