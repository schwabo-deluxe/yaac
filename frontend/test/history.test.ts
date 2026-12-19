import { afterEach, describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { setLang } from "../src/i18n";
import { changeSentence, changeText, formatSize, kindLabel, planChanges } from "../src/model/history";
import type { PlanData } from "../src/model/types";

const plan = (): PlanData => ({
  id: "p", name: "P", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 3,
  blocks: [
    { id: "a", type: "CONST", x: 0, y: 0, params: { value: 1 } },
    { id: "b", type: "NOT", x: 100, y: 0, params: {} },
  ],
  wires: [{ from: ["a", "OUT"], to: ["b", "IN"] }],
});

afterEach(() => setLang("en"));

describe("planChanges", () => {
  it("finds no differences in equal plans (rev and enabled do not count)", () => {
    const c = planChanges(plan(), { ...plan(), rev: 9, enabled: true });
    expect(c.same).toBe(true);
    expect(c.layoutOnly).toBe(false);
    expect(changeText(c)).toBe("No differences");
  });

  it("counts added, removed and changed blocks and wires", () => {
    const cur = plan();
    cur.blocks[0].params = { value: 2 };
    cur.blocks.splice(1, 1);
    cur.blocks.push({ id: "c", type: "AND", x: 0, y: 0, params: {} }, { id: "d", type: "OR", x: 0, y: 0, params: {} });
    cur.wires = [{ from: ["a", "OUT"], to: ["c", "IN1"] }, { from: ["a", "OUT"], to: ["d", "IN1"] }];
    const c = planChanges(plan(), cur);
    expect(c.blocksAdded).toEqual(["c", "d"]);
    expect(c.blocksRemoved).toEqual(["b"]);
    expect(c.blocksChanged).toEqual(["a"]);
    expect([c.wiresAdded, c.wiresRemoved]).toEqual([2, 1]);
    expect(c.layoutOnly || c.same).toBe(false);
    expect(changeText(c)).toBe("Blocks: +2 −1 1 changed · Wires: +2 −1");
  });

  it("writes the changes as a plain sentence", () => {
    const cur = plan();
    cur.blocks.push({ id: "c", type: "AND", x: 0, y: 0, params: {} });
    cur.wires.push({ from: ["a", "OUT"], to: ["c", "IN1"] });
    const c = planChanges(plan(), cur);
    expect(changeSentence(c)).toBe("1 block and 1 wire added");
    setLang("de");
    expect(changeSentence(c)).toBe("1 Baustein und 1 Draht hinzugefügt");
  });

  it("flags layout-only changes: moved blocks and rerouted wires", () => {
    const cur = plan();
    cur.blocks[1].x = 300;
    cur.blocks[0].sheet = "s2";
    cur.wires[0].x = 50;
    const c = planChanges(plan(), cur);
    expect(c.blocksMoved).toEqual(["a", "b"]);
    expect(c.wiresRerouted).toBe(1);
    expect(c.blocksChanged).toEqual([]);
    expect(c.layoutOnly).toBe(true);
    expect(changeText(c)).toBe("Only the layout differs");
  });

  it("reports plan settings and mixed changes, also in German", () => {
    const cur = { ...plan(), name: "Q", group: "", sheets: [{ id: "s1", name: "Main" }] };
    cur.blocks[1].x = 1;
    cur.blocks[0].comment = "note";
    const c = planChanges(plan(), cur);
    expect(c.settings).toEqual(["name", "sheets"]); // missing group = ""
    expect(c.blocksChanged).toEqual(["a"]);
    expect(c.layoutOnly).toBe(false);
    expect(changeText(c)).toBe("Blocks: 1 changed · Plan settings · layout");
    setLang("de");
    expect(changeText(c)).toBe("Bausteine: 1 geändert · Planeinstellungen · Layout");
    expect(kindLabel("restore")).toBe("Wiederhergestellt");
  });

  it("delay makes a different wire", () => {
    const cur = plan();
    cur.wires[0].delay = true;
    const c = planChanges(plan(), cur);
    expect([c.wiresAdded, c.wiresRemoved]).toEqual([1, 1]);
  });
});

describe("helpers", () => {
  it("formats sizes and kinds", () => {
    expect(formatSize(512)).toBe("512 B");
    expect(formatSize(2345)).toBe("2.3 kB");
    expect(formatSize(123_456)).toBe("123 kB");
    expect(formatSize(8_000_000)).toBe("8.0 MB");
    expect(kindLabel("tune")).toBe("Changed online");
    expect(kindLabel(null)).toBe("");
  });
});

describe("mock history", () => {
  it("archives saves, restores undoably with a rev check and brings back deleted plans", async () => {
    const api = new MockApi();
    const p = plan();
    await api.savePlan({ ...p, rev: 0 }, 0);
    await api.savePlan({ ...p, rev: 1, name: "P2" }, 1);
    await api.savePlan({ ...p, rev: 2, name: "P2" }, 2); // same content: not archived
    let h = await api.planHistory("p");
    expect(h.revisions.map((r) => r.rev)).toEqual([1]);
    expect(h.current?.rev).toBe(3);
    expect((await api.planRevision("p", 1)).plan.name).toBe("P");
    await expect(api.restorePlan("p", 1, 2)).rejects.toMatchObject({ code: "conflict" });
    await api.enablePlan("p", true);
    const r = await api.restorePlan("p", 1, 3);
    expect([r.rev, r.enabled, r.plan.name]).toEqual([4, true, "P"]);
    h = await api.planHistory("p");
    expect(h.revisions.map((x) => x.rev)).toEqual([3, 1]);
    expect(h.current).toMatchObject({ kind: "restore", restored_from: 1 });
    await api.deletePlan("p");
    const del = await api.deletedPlans();
    expect(del.map((d) => [d.id, d.rev, d.revisions])).toEqual([["p", 4, 3]]);
    const back = await api.restorePlan("p");
    expect([back.rev, back.enabled]).toEqual([5, false]);
    expect(await api.deletedPlans()).toEqual([]);
  });

  it("refuses saving an empty plan over one with blocks, but allows new empty plans", async () => {
    const api = new MockApi();
    await api.savePlan({ ...plan(), rev: 0, id: "n", blocks: [], wires: [] }, 0);
    await api.savePlan({ ...plan(), rev: 0 }, 0);
    await expect(api.savePlan({ ...plan(), rev: 1, blocks: [], wires: [] }, 1)).rejects.toMatchObject({
      code: "empty_plan",
    });
  });
});
