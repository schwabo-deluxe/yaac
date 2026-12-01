import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { crossingWires, planTree, sheetOf, sheetTabActions } from "../src/model/sheets";
import { emptyPlan, type PlanData, type PlanSummary } from "../src/model/types";

const cat = catalogMap(CATALOG);

function plan(): PlanData {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "b", type: "OUT_REAL", x: 200, y: 0, params: {} },
    { id: "c", type: "REF_IN_REAL", x: 0, y: 100, params: { name: "x" } },
  ];
  p.wires = [{ from: ["a", "OUT"], to: ["b", "IN"] }];
  return p;
}

describe("sheets", () => {
  it("defaults to one sheet holding all blocks", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.sheets).toHaveLength(1);
    expect(ed.blocks).toHaveLength(3);
    expect(ed.wires).toHaveLength(1);
  });

  it("adds sheets, places new blocks there, undo restores", () => {
    const ed = new Editor(plan(), cat);
    const id = ed.addSheet();
    expect(ed.sheet).toBe(id);
    expect(ed.blocks).toHaveLength(0);
    const nb = ed.addBlock("AND", { x: 0, y: 0 });
    expect(ed.model.block(nb)?.sheet).toBe(id);
    ed.setSheet(ed.sheets[0].id);
    expect(ed.blocks.map((b) => b.id)).toEqual(["a", "b", "c"]);
    while (ed.history.canUndo) ed.undo();
    expect(ed.model.plan.blocks.every((b) => !b.sheet)).toBe(true);
    expect(ed.model.plan.sheets).toBeUndefined();
  });

  it("fits the view to the blocks of the open sheet only", () => {
    const ed = new Editor(plan(), cat);
    const id = ed.addSheet();
    ed.addBlock("AND", { x: 5000, y: 3000 });
    ed.setSheet(ed.sheets[0].id);
    ed.fit(1000, 600);
    const s = ed.viewport.scale;
    expect(s).toBeGreaterThan(1); // three small blocks near 0,0, not stretched to 5000,3000
    ed.setSheet(id);
    ed.fit(1000, 600);
    expect(ed.viewport.x + 5000 * ed.viewport.scale).toBeGreaterThan(0);
    expect(ed.viewport.x + 5000 * ed.viewport.scale).toBeLessThan(1000);
  });

  it("moves blocks only when no wire would cross sheets", () => {
    const ed = new Editor(plan(), cat);
    const s2 = ed.addSheet();
    ed.setSheet("1");
    ed.selection.set(["a"]);
    expect(ed.moveSelectionToSheet(s2)).toMatch(/1 wire/);
    ed.selection.set(["c"]);
    expect(ed.moveSelectionToSheet(s2)).toBeNull();
    expect(sheetOf(ed.model.plan, ed.model.block("c")!)).toBe(s2);
    expect(ed.sheet).toBe(s2);
    expect(crossingWires(ed.model.plan, new Set(["a", "b"]), s2)).toHaveLength(0);
  });

  it("renames, reorders, removes only empty sheets", () => {
    const ed = new Editor(plan(), cat);
    const s2 = ed.addSheet();
    expect(ed.renameSheet(s2, "Jalousie")).toBe(true);
    ed.moveSheet(s2, -1);
    expect(ed.sheets.map((s) => s.name)).toEqual(["Jalousie", "Sheet 1"]);
    expect(ed.removeSheet("1")).toBe("Sheet is not empty");
    expect(ed.removeSheet(s2)).toBeNull();
    expect(ed.removeSheet("1")).toMatch(/last sheet/);
  });

  it("offers tab controls only in edit mode, delete only for an empty shown sheet", () => {
    const ed = new Editor(plan(), cat);
    const p = () => ed.model.plan;
    expect(sheetTabActions(p(), "1", true, true)).toEqual({ move: false, remove: false }); // the only sheet
    const s2 = ed.addSheet();
    expect(sheetTabActions(p(), "1", true, true)).toEqual({ move: true, remove: false }); // not empty
    expect(sheetTabActions(p(), s2, true, true)).toEqual({ move: true, remove: true });
    expect(sheetTabActions(p(), s2, false, true)).toEqual({ move: false, remove: false }); // not shown
    // online, backtest, simulation or while one is starting: nothing but switching sheets
    expect(sheetTabActions(p(), s2, true, false)).toEqual({ move: false, remove: false });
  });

  it("groups plans for the navigator", () => {
    const s = (id: string, name: string, group?: string) =>
      ({ id, name, group, enabled: true, rev: 1, status: "running", error: null, warnings: [] }) as PlanSummary;
    const t = planTree([s("1", "Wohnzimmer", "Raumregelung"), s("2", "Sollwert AT", "Globale Regelungen"), s("3", "Test"), s("4", "Bad", "Raumregelung")]);
    expect(t.map((g) => g.group)).toEqual(["General", "Globale Regelungen", "Raumregelung"]);
    expect(t[2].plans.map((p) => p.name)).toEqual(["Bad", "Wohnzimmer"]);
  });
});

describe("page references", () => {
  it("labels targets across sheets and plans", async () => {
    const { planRefs, refLinks, refNames } = await import("../src/model/sheets");
    const src = emptyPlan("g", "Global");
    src.sheets = [{ id: "1", name: "Sollwert" }];
    src.blocks = [{ id: "o", type: "REF_OUT_REAL", x: 0, y: 0, params: { name: "sw" }, sheet: "1" }];
    const dst = plan();
    dst.blocks.push({ id: "d", type: "REF_IN_REAL", x: 0, y: 0, params: { name: "nope" } });
    dst.blocks[2].params.name = "sw";
    const refs = [...planRefs(src), ...planRefs(dst)];
    const links = refLinks(refs, dst);
    expect(links.get("c")).toMatchObject({ label: "← Global / Sollwert", ok: true });
    expect(links.get("d")).toMatchObject({ label: "← no source!", ok: false });
    expect(refLinks(refs, src).get("o")?.label).toBe("→ P / Sheet 1");
    expect(refNames(refs)).toEqual(["nope", "sw"]);
  });

  it("lists every counterpart of a channel for the jump menu, the open plan first", async () => {
    const { planRefs, refLinks, refMenu } = await import("../src/model/sheets");
    const sender = (id: string, name: string, sheet: string) => {
      const p = emptyPlan(id, name);
      p.sheets = [{ id: "s", name: sheet }];
      p.blocks = [{ id: "tx", type: "REF_OUT_TEXT", x: 0, y: 0, params: { name: "msg" }, sheet: "s" }];
      return p;
    };
    const dst = plan();
    dst.blocks.push(
      { id: "rx", type: "REF_IN_TEXT", x: 0, y: 0, params: { name: "msg" } },
      { id: "own", type: "REF_OUT_TEXT", x: 0, y: 0, params: { name: "msg" } },
    );
    const refs = [...planRefs(sender("z", "Zimmer", "Main")), ...planRefs(sender("a", "Bad", "Licht")), ...planRefs(dst)];
    expect(refLinks(refs, dst).get("rx")?.label).toBe("← 3 senders");
    const menu = refMenu(refs, dst, "rx");
    expect(menu.map((m) => m.label)).toEqual(["P / Sheet 1 / own", "Bad / Licht / tx", "Zimmer / Main / tx"]);
    expect(menu[0]).toMatchObject({ plan_id: "p", sheet: "1", block_id: "own", current: true });
    expect(menu[1]).toMatchObject({ plan_id: "a", sheet: "s", block_id: "tx", current: false });
    expect(refMenu(refs, dst, "own").map((m) => m.label)).toEqual(["P / Sheet 1 / rx"]);
    expect(refMenu(refs, dst, "a")).toEqual([]);
  });

  it("renaming an output renames the picked linked inputs, other plans on save", async () => {
    const { applyRefRenames, linkedRefInputs, planRefs } = await import("../src/model/sheets");
    const other = emptyPlan("o", "Other");
    other.blocks = [
      { id: "i1", type: "REF_IN_REAL", x: 0, y: 0, params: { name: "x" } },
      { id: "i2", type: "REF_IN_REAL", x: 0, y: 0, params: { name: "y" } },
    ];
    const p = plan();
    p.blocks.push(
      { id: "r", type: "REF_OUT_REAL", x: 0, y: 200, params: { name: "x" } },
      { id: "c2", type: "REF_IN_REAL", x: 0, y: 300, params: { name: "x" } },
    );
    const ed = new Editor(p, cat);
    ed.serverRefs = planRefs(other);
    const links = linkedRefInputs(ed.refs, ed.model.plan, "r", "x");
    expect(links.map((l) => `${l.plan_id}/${l.block_id}`).sort()).toEqual(["o/i1", "p/c", "p/c2"]);
    expect(linkedRefInputs(ed.refs, ed.model.plan, "c", "x")).toEqual([]); // inputs do not propagate

    const picked = links.filter((l) => l.block_id !== "c2");
    const renames = picked.map((l) => ({ plan_id: l.plan_id, block_id: l.block_id, from: "x", to: "z" }));
    expect(ed.updateBlock("r", { params: { name: "z" } }, renames)).toBe(true);
    const name = (id: string) => ed.model.block(id)?.params.name;
    expect([name("r"), name("c"), name("c2")]).toEqual(["z", "z", "x"]);
    expect(ed.model.pendingRefRenames).toEqual([{ plan_id: "o", block_id: "i1", from: "x", to: "z" }]);

    ed.undo(); // one step: output, local inputs and the queued renames
    expect([name("r"), name("c")]).toEqual(["x", "x"]);
    expect(ed.model.pendingRefRenames).toEqual([]);
    ed.redo();
    expect(ed.model.pendingRefRenames).toHaveLength(1);

    expect(applyRefRenames(other, ed.model.pendingRefRenames)).toBe(1);
    expect(other.blocks.map((b) => b.params.name)).toEqual(["z", "y"]);
    expect(applyRefRenames(other, ed.model.pendingRefRenames)).toBe(0); // already renamed
  });

  it("message channels: several senders, typed, renaming a sender keeps the receivers", async () => {
    const { isChannel, linkedRefInputs, planRefs, refLinks } = await import("../src/model/sheets");
    const a = emptyPlan("a", "Bad");
    a.blocks = [{ id: "s", type: "REF_OUT_DATA", x: 0, y: 0, params: { name: "push" } }];
    const b = emptyPlan("b", "Büro");
    b.blocks = [{ id: "s", type: "REF_OUT_DATA", x: 0, y: 0, params: { name: "push" } }];
    const n = emptyPlan("n", "Notify");
    n.blocks = [{ id: "r", type: "REF_IN_DATA", x: 0, y: 0, params: { name: "push" } }];
    const refs = [...planRefs(a), ...planRefs(b), ...planRefs(n)];
    expect(refs.map((r) => r.type)).toEqual(["DATA", "DATA", "DATA"]);
    expect(refLinks(refs, n).get("r")).toMatchObject({ label: "← 2 senders", ok: true });
    expect(linkedRefInputs(refs, a, "s", "push")).toEqual([]);
    expect([isChannel("REF_OUT_TEXT"), isChannel("REF_IN_DATA"), isChannel("REF_OUT_REAL")]).toEqual([true, true, false]);
  });
});

describe("SEL live", () => {
  it("rounds and clamps the selector", async () => {
    const { selIndex } = await import("../src/model/live");
    expect([selIndex(1.4, 3), selIndex(7, 3), selIndex(-2, 3), selIndex(null as never, 3), selIndex(true, 2)]).toEqual([1, 2, 0, 0, 1]);
  });
});

describe("block id", () => {
  it("renames a block with its wires and selection, one undo step", async () => {
    const { blockIdError } = await import("../src/model/plan-model");
    const ed = new Editor(plan(), cat);
    expect(blockIdError(ed.model, "a", "b")).toMatch(/already/);
    expect(blockIdError(ed.model, "a", "x y")).toMatch(/letters/);
    expect(ed.updateBlock("a", { id: "b" })).toBe(false);
    ed.selection.set(["a"]);
    expect(ed.updateBlock("a", { id: "temp_in", comment: "Room" })).toBe(true);
    expect(ed.model.block("temp_in")?.comment).toBe("Room");
    expect(ed.model.plan.wires[0].from).toEqual(["temp_in", "OUT"]);
    expect(ed.selection.list()).toEqual(["temp_in"]);
    ed.undo();
    expect(ed.model.block("a")?.comment).toBeUndefined();
    expect(ed.model.plan.wires[0].from).toEqual(["a", "OUT"]);
  });
});
