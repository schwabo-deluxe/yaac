import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap, MoveBlocks } from "../src/model/plan-model";
import { applyDiff, planDiff, planHash, UndoStore } from "../src/model/undo-store";

const cat = catalogMap(CATALOG);

class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
}

describe("undo after a reload", () => {
  it("diff applies both ways", () => {
    const a = demoPlan(CATALOG, 12);
    const b = structuredClone(a);
    b.blocks[0].x += 40;
    b.blocks.splice(3, 1);
    b.wires = b.wires.filter((w) => w.from[0] !== a.blocks[3].id && w.to[0] !== a.blocks[3].id);
    b.name = "renamed";
    const d = planDiff(a, b);
    const c = structuredClone(a);
    applyDiff(c, d, 1);
    expect(planHash(c)).toBe(planHash(b));
    applyDiff(c, d, 0);
    expect(planHash(c)).toBe(planHash(a));
  });

  it("restores the steps of the plan as it was left, also after saving", () => {
    const st = new MemStorage();
    const start = demoPlan(CATALOG, 12);
    const ed = new Editor(start, cat);
    ed.history.persist(new UndoStore(start.id, st));
    const id = start.blocks[0].id;
    ed.history.run(new MoveBlocks([id], 20, 0));
    ed.arrange();
    ed.model.plan.rev = 5; // saved
    ed.history.markSaved();
    const left = ed.model.toJSON();

    // reload
    const ed2 = new Editor(left, cat);
    ed2.history.persist(new UndoStore(start.id, st));
    expect(ed2.history.dirty).toBe(false);
    expect(ed2.history.canUndo).toBe(true);
    ed2.undo();
    ed2.undo();
    expect(planHash(ed2.model.plan)).toBe(planHash(start));
    expect(ed2.history.canUndo).toBe(false);
    expect(ed2.history.dirty).toBe(true);
    ed2.redo();
    expect(ed2.model.block(id)!.x).toBe(start.blocks[0].x + 20);
  });

  it("matches by rev when the server normalized the plan, drops a plan changed elsewhere", () => {
    const st = new MemStorage();
    const start = demoPlan(CATALOG, 12);
    const ed = new Editor(start, cat);
    ed.history.persist(new UndoStore(start.id, st));
    ed.history.run(new MoveBlocks([start.blocks[0].id], 20, 0));
    ed.model.plan.rev = 3;
    ed.history.markSaved();
    const normalized = { ...ed.model.toJSON(), extra: 1 } as typeof start;
    const ed2 = new Editor(normalized, cat);
    ed2.history.persist(new UndoStore(start.id, st));
    expect(ed2.history.canUndo).toBe(true);

    const other = { ...ed.model.toJSON(), rev: 4, name: "changed on another device" };
    const ed3 = new Editor(other, cat);
    ed3.history.persist(new UndoStore(start.id, st));
    expect(ed3.history.canUndo).toBe(false);
  });
});
