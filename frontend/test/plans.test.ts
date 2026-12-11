import { describe, expect, it } from "vitest";
import { duplicatePlan, exportFileName, exportPlan, importPlan, slug, uniqueId } from "../src/model/plans";
import type { PlanData } from "../src/model/types";

const plan: PlanData = {
  id: "heizung", name: "Heizung WZ", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 4,
  blocks: [{ id: "a", type: "CONST", x: 0, y: 0, params: { value: 1 } }],
  wires: [],
};

describe("plans", () => {
  it("builds slugs and unique ids", () => {
    expect(slug("Heizung Wohnzimmer – Süd!")).toBe("heizung_wohnzimmer_sued");
    expect(slug("??")).toBe("plan");
    expect(uniqueId("a", ["b"])).toBe("a");
    expect(uniqueId("a", ["a", "a_2"])).toBe("a_3");
  });

  it("duplicates as new disabled plan", () => {
    const d = duplicatePlan(plan, ["heizung", "heizung_copy"]);
    expect(d.id).toBe("heizung_copy_2");
    expect(d.name).toBe("Heizung WZ (copy)");
    expect([d.rev, d.enabled]).toEqual([0, false]);
    d.blocks[0].x = 99;
    expect(plan.blocks[0].x).toBe(0);
  });

  it("round-trips export and import", () => {
    const text = exportPlan(plan);
    expect(text).not.toContain('"rev"');
    expect(exportFileName(plan)).toBe("yaac_heizung.json");
    const imp = importPlan(text, ["heizung"]);
    expect(imp.id).toBe("heizung_2");
    expect([imp.rev, imp.enabled]).toEqual([0, false]);
    expect(imp.blocks).toEqual(plan.blocks);
  });

  it("keeps the template origin on duplicate, export and import", () => {
    const withOrigin: PlanData = { ...plan, origin: { template: "base_fbh_t2", rev: 3 } };
    expect(duplicatePlan(withOrigin, []).origin).toEqual({ template: "base_fbh_t2", rev: 3 });
    expect(importPlan(exportPlan(withOrigin), []).origin).toEqual({ template: "base_fbh_t2", rev: 3 });
  });

  it("imports bare plans and rejects junk", () => {
    expect(importPlan(JSON.stringify({ name: "X Y", blocks: [], wires: [] }), []).id).toBe("x_y");
    expect(() => importPlan("{", [])).toThrow("JSON");
    expect(() => importPlan('{"a":1}', [])).toThrow("no YAAC plan");
  });
});
