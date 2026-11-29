import { describe, expect, it } from "vitest";
import { codeAsLines, codeAsText, codeNames, codeWithNewPort, portHeader, renameInCode, withHeader } from "../src/model/code-block";
import { exportPlan, importPlan } from "../src/model/plans";
import { parseClipboard } from "../src/model/clipboard";
import { emptyPlan, type BlockData } from "../src/model/types";

describe("renameInCode", () => {
  it("renames the variable, not comments, strings or attributes", () => {
    const code = "# x is the input\ny = x * 2  # x again\ns = 'x' + \"x\"\nz = obj.x + x\n";
    expect(renameInCode(code, "x", "temp")).toBe("# x is the input\ny = temp * 2  # x again\ns = 'x' + \"x\"\nz = obj.x + temp\n");
  });
  it("renames inside f-string expressions only", () => {
    expect(renameInCode('log(f"x={x} {{x}}")', "x", "a")).toBe('log(f"x={a} {{x}}")');
  });
  it("leaves longer names and triple-quoted strings alone", () => {
    expect(renameInCode('xx = x\n"""x\nx"""\n', "x", "b")).toBe('xx = b\n"""x\nx"""\n');
  });
  it("does nothing when the new name is already used", () => {
    expect(renameInCode("y = x + a", "x", "a")).toBe("y = x + a");
  });
  it("codeNames ignores comments and strings", () => {
    expect([...codeNames("a = b # c\nd = 'e'")].sort()).toEqual(["a", "b", "d"]);
  });
});

describe("port header", () => {
  const ports = { in: [{ name: "x", type: "REAL" as const }], out: [{ name: "y", type: "BOOL" as const }] };
  it("is one line when short", () => {
    expect(portHeader(ports)).toEqual(["# inputs: x (REAL)   outputs: y (BOOL)"]);
  });
  it("replaces an existing header, leaves code without one alone", () => {
    expect(withHeader("# inputs: x   outputs: y\ny = x\n", ports)).toBe("# inputs: x (REAL)   outputs: y (BOOL)\ny = x\n");
    expect(withHeader("y = x\n", ports)).toBe("y = x\n");
    expect(withHeader("y = x\n", ports, true)).toBe("# inputs: x (REAL)   outputs: y (BOOL)\ny = x\n");
  });
  it("new output gets a default assignment below the header", () => {
    const next = { ...ports, out: [...ports.out, { name: "y2", type: "REAL" as const }] };
    expect(codeWithNewPort("# inputs: x\ny = x > 0\n", next, "out", "y2")).toBe(
      "# inputs: x (REAL)   outputs: y (BOOL), y2 (REAL)\ny2 = 0.0\ny = x > 0\n",
    );
  });
  it("splits long headers into two lines", () => {
    const many = { in: Array.from({ length: 8 }, (_, i) => ({ name: `input${i}`, type: "REAL" as const })), out: ports.out };
    const h = portHeader(many);
    expect(h).toHaveLength(2);
    expect(withHeader(h.join("\n") + "\nbody", ports)).toBe("# inputs: x (REAL)   outputs: y (BOOL)\nbody");
  });
});

describe("code as lines in JSON files", () => {
  const block: BlockData = { id: "py", type: "PY", x: 0, y: 0, params: { code: "a = 1\nb = 2\n" } } as BlockData;
  it("export writes lines, import joins them back", () => {
    const plan = { ...emptyPlan("p", "P"), blocks: [block] };
    const text = exportPlan(plan);
    expect(JSON.parse(text).plan.blocks[0].params.code).toEqual(["a = 1", "b = 2", ""]);
    expect(importPlan(text, []).blocks[0].params?.code).toBe("a = 1\nb = 2\n");
    expect(plan.blocks[0].params?.code).toBe("a = 1\nb = 2\n");
  });
  it("paste accepts lines", () => {
    const snip = JSON.stringify({ yaac: 1, blocks: codeAsLines([block]), wires: [] });
    expect(parseClipboard(snip)?.blocks[0].params?.code).toBe("a = 1\nb = 2\n");
  });
  it("one-line code and non-string lists stay as they are", () => {
    const one = { ...block, params: { code: "a = 1" } };
    expect(codeAsLines([one])[0]).toBe(one);
    const other = { ...block, params: { code: [1, 2] } } as unknown as BlockData;
    expect(codeAsText([other])[0]).toBe(other);
  });
});
