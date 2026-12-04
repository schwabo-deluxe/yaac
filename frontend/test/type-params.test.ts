import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { TP_PREFIX, typeEntry, typeParams, withTypes } from "../src/model/block-types";
import { portLabel } from "../src/model/geometry";
import { paramFields, UpdateBlock } from "../src/model/params";
import { catalogMap, History, PlanModel } from "../src/model/plan-model";
import { sheetAsType, typePlan } from "../src/model/type-edit";
import { emptyPlan, type BlockTypeData } from "../src/model/types";

/** Type "learn": SETPOINT_LEARN with its step (own value 1) and max offset offered as type parameters. */
function learn(): BlockTypeData {
  return {
    id: "learn",
    name: "Learn",
    rev: 1,
    inputs: ["act"],
    outputs: ["ofs"],
    blocks: [
      { id: "act", type: "AREA_IN_REAL", x: 0, y: 0, params: { name: "act" } },
      { id: "sl", type: "SETPOINT_LEARN", x: 200, y: 0, params: { step: 1 }, tparams: { step: "Learning step", max_ofs: "" } },
      { id: "ofs", type: "AREA_OUT_REAL", x: 400, y: 0, params: { name: "ofs" } },
    ],
    wires: [
      { from: ["act", "OUT"], to: ["sl", "ACT"] },
      { from: ["sl", "OFS"], to: ["ofs", "IN"] },
    ],
  };
}

describe("type parameters", () => {
  it("lists the marked params with instance keys and labels", () => {
    expect(typeParams(learn())).toEqual([
      { id: "@sl.step", block: "sl", param: "step", label: "Learning step" },
      { id: "@sl.max_ofs", block: "sl", param: "max_ofs", label: "max_ofs" },
    ]);
    expect(TP_PREFIX).toBe("@");
  });

  it("gives the instance entry the params with the inner block's default, meta and the label", () => {
    const e = typeEntry(learn(), catalogMap(CATALOG));
    const inner = CATALOG.find((c) => c.type === "SETPOINT_LEARN")!;
    expect(e.params["@sl.step"]).toBe(1); // the type's own value
    expect(e.params["@sl.max_ofs"]).toBe(inner.params.max_ofs); // the block's default
    expect(portLabel(e, "@sl.step")).toBe("Learning step");
    expect(portLabel(e, "@sl.max_ofs")).toBe("max_ofs");
    const fields = paramFields(e).filter((f) => !f.input);
    expect(fields.map((f) => [f.key, f.kind, f.default])).toEqual([
      ["@sl.step", "number", 1],
      ["@sl.max_ofs", "number", inner.params.max_ofs],
    ]);
  });

  it("an instance without params and an instance with an override edit the same fields", () => {
    const cat = catalogMap(withTypes(CATALOG, [learn()]));
    const p = emptyPlan("p", "P");
    p.blocks = [{ id: "u", type: "USER:learn", x: 0, y: 0, params: {} }];
    const m = new PlanModel(p, cat);
    new History(m).run(new UpdateBlock("u", { params: { "@sl.step": 0.25 } }));
    expect(m.block("u")!.params).toEqual({ "@sl.step": 0.25 });
    expect(paramFields(cat.get("USER:learn")!, m.block("u")!.params).some((f) => f.key === "@sl.step")).toBe(true);
  });

  it("stores the marks through the block patch and undo, and through the type sheet", () => {
    const t = learn();
    const m = new PlanModel(typePlan(t), catalogMap(CATALOG));
    const h = new History(m);
    h.run(new UpdateBlock("sl", { tparams: { step: "Step", n_days: "Days" } }));
    expect(m.block("sl")!.tparams).toEqual({ step: "Step", n_days: "Days" });
    const back = sheetAsType(m.plan, catalogMap(CATALOG), t);
    expect(back.problems).toEqual([]);
    expect(back.type.blocks.find((b) => b.id === "sl")!.tparams).toEqual({ step: "Step", n_days: "Days" });
    h.undo();
    expect(m.block("sl")!.tparams).toEqual({ step: "Learning step", max_ofs: "" });
    h.run(new UpdateBlock("sl", { tparams: {} }));
    expect(m.block("sl")!.tparams).toBeUndefined();
    expect(typeParams(sheetAsType(m.plan, catalogMap(CATALOG), t).type)).toEqual([]);
  });

  it("an outer type offers the param of an inner instance", () => {
    const outer: BlockTypeData = {
      id: "outer",
      name: "Outer",
      rev: 1,
      inputs: [],
      outputs: [],
      blocks: [{ id: "l", type: "USER:learn", x: 0, y: 0, params: { "@sl.step": 2 }, tparams: { "@sl.step": "Step" } }],
      wires: [],
    };
    const cat = catalogMap(withTypes(CATALOG, [learn(), outer]));
    const e = cat.get("USER:outer")!;
    expect(e.params["@l.@sl.step"]).toBe(2);
    expect(portLabel(e, "@l.@sl.step")).toBe("Step");
  });
});
