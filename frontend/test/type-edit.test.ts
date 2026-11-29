import { describe, expect, it } from "vitest";
import { ApiError } from "../src/api/api";
import { CATALOG, MockApi } from "../src/api/mock";
import { withTypes } from "../src/model/block-types";
import { AddBlocks, catalogMap, History, PlanModel } from "../src/model/plan-model";
import { exportPlan, importedTypes, renameTypes, sameTypeBody } from "../src/model/plans";
import { emptyPlan, type BlockData, type BlockTypeData, type PlanData } from "../src/model/types";
import { areaAsType, impactText, instanceSheet, replaceAreaCommand, sheetAsType, typeIdFor, typePlan } from "../src/model/type-edit";

/**
 * Outside: r (IN_REAL) -> area input "value"; area output "scaled" -> o (OUT_REAL).
 * Inside the area f: a_in -> k (MUL) -> a_out; a_out is exposed and hand-operated.
 */
function plan(): PlanData {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "r", type: "IN_REAL", x: -300, y: 110, params: {} },
    { id: "f", type: "FRAME", x: 100, y: 50, params: { width: 700, height: 300 }, comment: "Scale" },
    { id: "a_in", type: "AREA_IN_REAL", x: 140, y: 110, params: { name: "value", IN: 5 }, neg: [] },
    { id: "k", type: "MUL", x: 360, y: 110, params: {} },
    { id: "a_out", type: "AREA_OUT_REAL", x: 580, y: 110, params: { name: "scaled" }, expose: { OUT: { name: "Scaled" } }, hand: { OUT: { on: false, value: 1 } } },
    { id: "o", type: "OUT_REAL", x: 1000, y: 110, params: {} },
  ];
  p.wires = [
    { from: ["r", "OUT"], to: ["a_in", "IN"] },
    { from: ["a_in", "OUT"], to: ["k", "IN1"] },
    { from: ["k", "OUT"], to: ["a_out", "IN"], x: 500 },
    { from: ["a_out", "OUT"], to: ["o", "IN"] },
  ];
  return p;
}

const model = (p = plan()) => new PlanModel(p, catalogMap(CATALOG));
const meta = { id: "scale", name: "Scale", desc: "times k" };

describe("area as block type", () => {
  it("takes the area with its contents, ports from its connections, moved to the sheet origin", () => {
    const { type, problems } = areaAsType(model(), "f", meta);
    expect(problems).toEqual([]);
    expect(type.inputs).toEqual(["a_in"]);
    expect(type.outputs).toEqual(["a_out"]);
    expect(type.blocks.map((b) => b.id)).toEqual(["f", "a_in", "k", "a_out"]);
    expect(type.blocks[0]).toMatchObject({ x: 40, y: 30 });
    expect(type.blocks[1]).toMatchObject({ x: 80, y: 90, params: { name: "value", IN: 5 } });
    // sensors and hand values stay with the instance
    expect(type.blocks[3].expose).toBeUndefined();
    expect(type.blocks[3].hand).toBeUndefined();
    expect(type.wires).toHaveLength(2);
    expect(type.wires[1].x).toBe(440);
  });

  it("names what keeps an area from becoming a type", () => {
    const p = plan();
    p.blocks.push({ id: "i", type: "IN_BOOL", x: 360, y: 230, params: {} });
    p.blocks.find((b) => b.id === "a_in")!.params.name = "";
    p.wires.push({ from: ["r", "OUT"], to: ["k", "IN2"] });
    const { problems } = areaAsType(model(p), "f", { id: "bad id", name: "" });
    expect(problems.join("\n")).toMatch(/i: blocks with entities/);
    expect(problems.join("\n")).toMatch(/needs a name/);
    expect(problems.join("\n")).toMatch(/r\.OUT → k\.IN2 enters the area/);
    expect(problems.join("\n")).toMatch(/Name missing/);
    expect(problems.join("\n")).toMatch(/only letters/);
  });

  it("replaces the area with an instance in one undo step", () => {
    const m = model();
    const { type } = areaAsType(m, "f", meta);
    for (const e of withTypes([], [type])) m.catalog.set(e.type, e);
    const h = new History(m);
    const { cmd, id } = replaceAreaCommand(m, "f", type);
    h.run(cmd);
    expect(id).toBe("scale1");
    expect(m.plan.blocks.map((b) => b.id)).toEqual(["r", "o", "scale1"]);
    const inst = m.block("scale1")!;
    expect(inst).toMatchObject({ type: "USER:scale", x: 100, y: 50 });
    expect(inst.expose).toEqual({ a_out: { name: "Scaled" } });
    expect(inst.hand).toEqual({ a_out: { on: false, value: 1 } });
    expect(m.plan.wires).toEqual([
      { from: ["r", "OUT"], to: ["scale1", "a_in"] },
      { from: ["scale1", "a_out"], to: ["o", "IN"] },
    ]);
    h.undo();
    expect(m.plan).toEqual(plan());
  });
});

describe("type sheet", () => {
  const stored = () => ({ ...areaAsType(model(), "f", meta).type, rev: 3 });

  it("round-trips a type through the editor plan", () => {
    const t = stored();
    const p = typePlan(t);
    expect(p.id).toBe("USER:scale");
    expect(p.rev).toBe(3);
    const back = sheetAsType(p, catalogMap(CATALOG), t);
    expect(back.problems).toEqual([]);
    expect(back.type).toEqual(t);
  });

  it("keeps the port order and adds new connections after them", () => {
    const t = { ...stored(), inputs: ["a_in"] };
    const p = typePlan(t);
    const extra: BlockData[] = [
      { id: "a_k", type: "AREA_IN_REAL", x: 80, y: 40 + 180, params: { name: "factor" } },
      { id: "a_z", type: "AREA_IN_BOOL", x: 80, y: 40 + 20, params: { name: "zero" } },
    ];
    p.blocks.push(...extra);
    const { type, problems } = sheetAsType(p, catalogMap(CATALOG), t);
    expect(problems).toEqual([]);
    expect(type.inputs).toEqual(["a_in", "a_z", "a_k"]);
  });

  it("refuses a type that contains itself", () => {
    const t = stored();
    const p = typePlan(t);
    p.blocks.push({ id: "me", type: "USER:scale", x: 1000, y: 1000, params: {} });
    const cat = catalogMap(withTypes(CATALOG, [t]));
    expect(sheetAsType(p, cat, t).problems).toContain("A block type cannot contain itself");
  });
});

describe("helpers", () => {
  it("derives a free id from the name", () => {
    expect(typeIdFor("Smooth + limit", [])).toBe("smooth_limit");
    expect(typeIdFor("Glättung", ["glattung"])).toBe("glattung_2");
    expect(typeIdFor("++", [])).toBe("block");
  });

  it("lists what a change breaks", () => {
    const text = impactText({ plans: { p: ["wire to unknown port x.a"] }, types: {} }, () => "Living room");
    expect(text).toBe("• Plan Living room: wire to unknown port x.a");
  });
});

describe("mock api: breaking type change", () => {
  it("is refused with the impact and saved when forced", async () => {
    const api = new MockApi();
    const t = areaAsType(model(), "f", meta).type;
    const saved = await api.saveType(t, null);
    const p = emptyPlan("p", "P");
    p.blocks = [{ id: "s", type: "USER:scale", x: 0, y: 0, params: {} }, { id: "o", type: "OUT_REAL", x: 300, y: 0, params: {} }];
    p.wires = [{ from: ["s", "a_out"], to: ["o", "IN"] }];
    api.plans.set("p", p);
    const smaller = { ...t, outputs: [], blocks: t.blocks.filter((b) => b.id !== "a_out"), wires: t.wires.slice(0, 1) };
    const err = await api.saveType(smaller, saved.rev).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).code).toBe("type_impact");
    expect((err as ApiError).impact?.plans.p).toEqual(["wire from unknown port s.a_out"]);
    expect((await api.saveType(smaller, saved.rev, true)).rev).toBe(2);
    await expect(api.saveType(t, null)).rejects.toMatchObject({ code: "conflict" });
  });
});

describe("export and import with block types", () => {
  const inner = (): BlockTypeData => ({ ...areaAsType(model(), "f", meta).type, rev: 2 });
  const outer = (): BlockTypeData => ({
    id: "outer", name: "Outer", desc: "", rev: 1, inputs: ["i"], outputs: [],
    blocks: [{ id: "i", type: "AREA_IN_REAL", x: 0, y: 0, params: { name: "i" } }, { id: "s", type: "USER:scale", x: 200, y: 0, params: {} }],
    wires: [{ from: ["i", "OUT"], to: ["s", "a_in"] }],
  });
  const usingPlan = () => {
    const p = emptyPlan("p", "P");
    p.blocks = [{ id: "o1", type: "USER:outer", x: 0, y: 0, params: {} }];
    return p;
  };

  it("exports the types a plan uses, nested ones first, without rev", () => {
    const text = exportPlan(usingPlan(), [outer(), inner(), { ...inner(), id: "unused" }]);
    const types = importedTypes(text);
    expect(types.map((bt) => bt.id)).toEqual(["scale", "outer"]);
    expect(types[0].rev).toBe(0);
    expect(importedTypes(exportPlan(emptyPlan("x", "X")))).toEqual([]);
  });

  it("renames clashing types in the plan and inside other types", () => {
    const p = usingPlan();
    const types = [inner(), outer()];
    renameTypes(p, types, new Map([["scale", "scale_2"], ["outer", "outer_2"]]));
    expect(p.blocks[0].type).toBe("USER:outer_2");
    expect(types.map((bt) => bt.id)).toEqual(["scale_2", "outer_2"]);
    expect(types[1].blocks[1].type).toBe("USER:scale_2");
    expect(sameTypeBody(inner(), { ...inner(), name: "Other", rev: 9 })).toBe(true);
    expect(sameTypeBody(inner(), { ...inner(), outputs: [] })).toBe(false);
  });
});

describe("instance sheet (online view)", () => {
  const bt: BlockTypeData = {
    id: "t", name: "T", rev: 1, inputs: ["a", "b", "c"], outputs: [],
    blocks: ["a", "b", "c"].map((id, i) => ({ id, type: "AREA_IN_REAL", x: 0, y: i * 80, params: { name: id, IN: 5 } })),
    wires: [],
  };
  it("shows the instance constants and no constant at inputs wired outside", () => {
    const inst = { id: "s", type: "USER:t", x: 0, y: 0, params: { a: 600, b: 7 } };
    const { plan, fed } = instanceSheet(bt, inst, new Set(["b"]));
    expect(plan.blocks.map((b) => b.params.IN)).toEqual([600, 5, 5]);
    expect([...fed]).toEqual(["b.IN"]);
    expect(bt.blocks[0].params.IN).toBe(5);
  });
});
