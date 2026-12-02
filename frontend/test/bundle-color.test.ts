import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { blockHelp } from "../src/model/block-help";
import { bundleClass, isBundle } from "../src/model/bundle";
import { BUNDLE_CHOICE, choicePatch, codeEntry, entryOf, storedPorts, typeChoice } from "../src/model/code-block";
import { Editor } from "../src/model/editor";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type PlanData, type Value } from "../src/model/types";
import { bundlePort } from "../src/model/wiring";

const cat = catalogMap(CATALOG);

const pyPorts = {
  in: [
    { name: "env", type: "DATA", bundle: true },
    { name: "raw", type: "DATA" },
    { name: "x", type: "REAL", bundle: true },
  ],
  out: [{ name: "y", type: "DATA", bundle: true }],
} as unknown as Value;

/** PACK -> PY (env, bundle) and PY.y -> SEL_DATA, plus a plain DATA wire. */
function plan(): PlanData {
  const p = emptyPlan("b", "B");
  p.blocks = [
    { id: "pk", type: "PACK", x: 0, y: 0, params: { keys: "a" } },
    { id: "cfg", type: "BLIND_CFG", x: 0, y: 200, params: {} },
    { id: "py", type: "PY", x: 300, y: 0, params: { code: "y = env", ports: pyPorts } },
    { id: "sel", type: "SEL_DATA", x: 600, y: 0, params: {} },
  ];
  p.wires = [
    { from: ["pk", "OUT"], to: ["py", "env"] },
    { from: ["cfg", "OUT"], to: ["py", "raw"] },
    { from: ["py", "y"], to: ["sel", "IN0"] },
  ];
  return p;
}

describe("bundle colour", () => {
  it("marks the bundle outputs of the catalog blocks, nothing else", () => {
    expect(isBundle(cat.get("PACK"), "out", "OUT")).toBe(true);
    expect(isBundle(cat.get("BLIND_CFG"), "out", "OUT")).toBe(true);
    expect(isBundle(cat.get("FACADE"), "out", "OUT")).toBe(true);
    expect(isBundle(cat.get("FACADE"), "out", "FACADE")).toBe(true);
    expect(isBundle(cat.get("PACK"), "in", "IN1")).toBe(false);
    expect(isBundle(cat.get("SEL_DATA"), "out", "OUT")).toBe(false);
    expect(isBundle(cat.get("COLOR"), "out", "RGB")).toBe(false);
    expect(isBundle(undefined, "out", "OUT")).toBe(false);
    expect(bundleClass(cat.get("PACK"), "out", "OUT")).toBe("bundle");
    expect(bundleClass(cat.get("PACK"), "in", "IN1")).toBe("");
  });

  it("takes the bundle mark of code block ports, only on DATA", () => {
    const e = codeEntry(cat.get("PY")!, { ports: pyPorts });
    expect(e.inputs.env).toBe("DATA");
    expect(isBundle(e, "in", "env")).toBe(true);
    expect(isBundle(e, "in", "raw")).toBe(false);
    expect(isBundle(e, "in", "x")).toBe(false);
    expect(isBundle(e, "out", "y")).toBe(true);
  });

  it("colours a wire like its source, junctions and the preview too", () => {
    const m = new PlanModel(plan(), cat);
    expect(bundlePort(m, "pk", "OUT", "out")).toBe(true);
    expect(bundlePort(m, "py", "env", "in")).toBe(true);
    expect(bundlePort(m, "py", "raw", "in")).toBe(false);
    const ed = new Editor(plan(), cat);
    const lines = ed.layout().lines;
    const of = (from: string) => lines.find((l) => l.wire.from[0] === from)!;
    expect(of("pk")).toMatchObject({ type: "DATA", bundle: true });
    // BLIND_CFG is a bundle source: the wire is a bundle although the input is plain DATA
    expect(of("cfg")).toMatchObject({ type: "DATA", bundle: true });
    expect(of("py")).toMatchObject({ type: "DATA", bundle: true });
  });

  it("lists bundle pins in the block help", () => {
    const e = entryOf(cat, plan().blocks[2])!;
    const h = blockHelp(e, {}, new Set(["env"]));
    expect(h.inputs.map((p) => [p.name, p.bundle])).toEqual([["env", true], ["raw", false], ["x", false]]);
    expect(h.outputs[0].bundle).toBe(true);
    expect(blockHelp(cat.get("PACK")!).outputs[0].bundle).toBe(true);
  });

  it("offers DATA bundle in the type select and stores it as DATA with bundle", () => {
    expect(typeChoice({ type: "DATA", bundle: true })).toBe(BUNDLE_CHOICE);
    expect(typeChoice({ type: "DATA" })).toBe("DATA");
    expect(typeChoice({ type: "REAL", bundle: true })).toBe("REAL");
    expect(choicePatch(BUNDLE_CHOICE)).toEqual({ type: "DATA", bundle: true });
    expect(choicePatch("DATA")).toEqual({ type: "DATA", bundle: undefined });
    const stored = storedPorts({
      in: [{ name: "a", type: "DATA", bundle: true }, { name: "b", type: "REAL", bundle: true }, { name: "c", type: "DATA", bundle: undefined }],
      out: [],
    });
    expect(stored.in).toEqual([{ name: "a", type: "DATA", bundle: true }, { name: "b", type: "REAL" }, { name: "c", type: "DATA" }]);
  });
});
