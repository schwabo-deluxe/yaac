import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { snippetFrom, snippetId } from "../src/model/clipboard";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";

const cat = catalogMap(CATALOG);

function editor() {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "a", type: "TON", x: 100, y: 200, params: { PT: 5 } },
    { id: "b", type: "RS", x: 300, y: 260, params: {}, hand: { Q1: { on: true, value: true } } as never },
    { id: "c", type: "AND", x: 500, y: 200, params: {} },
  ];
  p.wires = [
    { from: ["a", "Q"], to: ["b", "S"] },
    { from: ["b", "Q1"], to: ["c", "IN1"] },
  ];
  return new Editor(p, cat);
}

describe("snippets", () => {
  it("captures selection relative to 0/0 with inner wires only", () => {
    const ed = editor();
    const s = snippetFrom(ed.model, ["a", "b"], " Manueller Eingriff ", "x");
    expect(s.name).toBe("Manueller Eingriff");
    expect(s.blocks.map((b) => [b.x, b.y])).toEqual([[0, 0], [200, 60]]);
    expect(s.wires).toHaveLength(1);
    expect(s.blocks[1].hand).toBeUndefined();
  });

  it("inserts with fresh ids on the current sheet, one undo step", () => {
    const ed = editor();
    const s = snippetFrom(ed.model, ["a", "b"], "M", "x");
    const s2 = ed.addSheet();
    const ids = ed.insertSnippet(s, { x: 0, y: 0 });
    expect(ids).toHaveLength(2);
    expect(ids).not.toContain("a");
    expect(ids.every((id) => ed.model.block(id)?.sheet === s2)).toBe(true);
    expect(ed.model.plan.wires.filter((w) => ids.includes(w.from[0]))).toHaveLength(1);
    ed.undo();
    expect(ed.model.plan.blocks).toHaveLength(3);
  });

  it("derives unique ids from names", () => {
    expect(snippetId("Manueller Eingriff", [])).toBe("snip_manueller_eingriff");
    expect(snippetId("Manueller Eingriff", ["snip_manueller_eingriff"])).toBe("snip_manueller_eingriff_2");
  });
});
