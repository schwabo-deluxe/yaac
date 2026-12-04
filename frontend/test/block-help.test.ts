import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { blockHelp, helpRows } from "../src/model/block-help";
import { codeEntry } from "../src/model/code-block";
import { catalogMap } from "../src/model/plan-model";
import type { Value } from "../src/model/types";

const cat = catalogMap(CATALOG);

describe("block help", () => {
  it("lists inputs, outputs and params with descriptions, values and defaults", () => {
    const pid = cat.get("PID")!;
    const h = blockHelp(pid, { KP: 2, reverse: true }, new Set(["SP", "PV"]));
    expect(h.inputs.map((p) => p.name)).toEqual(Object.keys(pid.inputs));
    expect(h.outputs.map((p) => [p.name, p.type])).toEqual([["OUT", "REAL"]]);
    const by = Object.fromEntries(h.inputs.map((p) => [p.name, p]));
    expect([by.SP.wired, by.SP.value, by.SP.changed]).toEqual([true, "", false]);
    expect([by.KP.value, by.KP.changed]).toEqual(["2", true]);
    expect([by.TI.value, by.TI.changed]).toEqual(["0", false]);
    expect(by.SP.desc).toBe(pid.port_desc.SP);
    expect(h.outputs[0].desc).toBe(pid.port_desc.OUT);
    expect(h.params.map((p) => [p.key, p.value, p.def, p.changed])).toEqual([
      ["reverse", "1", "0", true],
      ["cycle_s", "1", "1", false],
      ["track_ti", "0", "0", false],
      ["i_rate_pct_h", "0", "0", false],
      ["deadband_k", "0", "0", false],
    ]);
  });

  it("follows the input count of variadic blocks and pads rows", () => {
    const and = cat.get("AND")!;
    expect(blockHelp(and).inputs).toHaveLength(and.variadic!.min);
    const h = blockHelp(and, { n_inputs: 4 } as Record<string, Value>);
    expect(h.inputs.map((p) => p.name)).toEqual(["IN1", "IN2", "IN3", "IN4"]);
    const rows = helpRows(h);
    expect(rows).toHaveLength(4);
    expect(rows[0][1]?.name).toBe("OUT");
    expect(rows[3]).toEqual([h.inputs[3], null]);
  });

  it("hides params of other entity domains", () => {
    const out = cat.get("OUT_REAL")!;
    const keys = (entity: string) => blockHelp(out, { entity_id: entity }).params.map((p) => p.key);
    expect(keys("input_number.x")).not.toContain("cover");
    expect(keys("cover.x")).toContain("cover");
  });

  it("uses the ports of a code block instance", () => {
    const py = CATALOG.find((e) => e.code)!;
    const ports = { in: [{ name: "a", type: "REAL", default: 3 }], out: [{ name: "q", type: "BOOL" }] } as unknown as Value;
    const h = blockHelp(codeEntry(py, { ports }), { a: 5 });
    expect(h.inputs.map((p) => [p.name, p.type, p.value, p.changed])).toEqual([["a", "REAL", "5", true]]);
    expect(h.outputs.map((p) => [p.name, p.type])).toEqual([["q", "BOOL"]]);
    expect(h.params.some((p) => p.key === "code" || p.key === "ports")).toBe(false);
  });
});
