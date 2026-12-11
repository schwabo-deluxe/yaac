import { describe, expect, it, vi } from "vitest";

vi.mock("../src/model/geometry", async (orig) => {
  const m = await orig<typeof import("../src/model/geometry")>();
  return { ...m, findHops: vi.fn(m.findHops), roundedPath: vi.fn(m.roundedPath), hopArcs: vi.fn(m.hopArcs), hopBridges: vi.fn(m.hopBridges) };
});

import { CATALOG } from "../src/api/mock";
import { demoPlan, randomPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import * as geo from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { WireGeo } from "../src/model/wire-geo";

const cat = catalogMap(CATALOG);

/** A block with wires, so some nets are affected and some are not. */
function moved(ed: Editor): string {
  return ed.model.plan.wires[0].from[0];
}

function start(ed: Editor, id: string) {
  const b = ed.model.block(id)!;
  const at = ed.viewport.toScreen({ x: b.x + 5, y: b.y + 5 });
  ed.pointerDown({ kind: "block", id }, at);
  return at;
}

describe("drag reroute", () => {
  it("untouched wires keep their line objects while dragging; the others move", () => {
    const ed = new Editor(demoPlan(CATALOG, 60), cat);
    const base = ed.layout();
    const id = moved(ed);
    const at = start(ed, id);
    const full = ed.fullRoutes;
    ed.pointerMove({ x: at.x + 60, y: at.y + 40 });
    const during = ed.layout();
    expect(ed.fullRoutes).toBe(full); // incremental
    const baseBy = new Map(base.lines.map((l) => [l.key, l]));
    const same = during.lines.filter((l) => baseBy.get(l.key) === l);
    const touched = during.lines.filter((l) => l.wire.from[0] === id || l.wire.to[0] === id);
    expect(same.length).toBeGreaterThan(0);
    expect(touched.length).toBeGreaterThan(0);
    for (const l of touched) expect(baseBy.get(l.key)).not.toBe(l);
    for (const l of same) expect(l.pts).toBe(baseBy.get(l.key)!.pts);
    ed.pointerUp();
  });

  it("after the drop the routes equal a full reroute", () => {
    const ed = new Editor(demoPlan(CATALOG, 60), cat);
    ed.layout();
    const id = moved(ed);
    const at = start(ed, id);
    ed.pointerMove({ x: at.x + 60, y: at.y + 40 });
    ed.layout();
    ed.pointerMove({ x: at.x + 100, y: at.y + 80 });
    ed.layout();
    ed.pointerUp();
    const after = ed.layout();
    const fresh = new Editor(structuredClone(ed.model.plan), cat).layout();
    expect(after.lines.map((l) => [l.key, l.pts])).toEqual(fresh.lines.map((l) => [l.key, l.pts]));
    expect(after.junctions).toEqual(fresh.junctions);
  });

  it("a live tick does not recompute the geometry", () => {
    const ed = new Editor(demoPlan(CATALOG, 60), cat);
    const g = new WireGeo();
    const first = g.of(ed.layout());
    vi.mocked(geo.findHops).mockClear();
    vi.mocked(geo.roundedPath).mockClear();
    vi.mocked(geo.hopArcs).mockClear();
    vi.mocked(geo.hopBridges).mockClear();
    for (let i = 0; i < 5; i++) expect(g.of(ed.layout())).toBe(first);
    expect(geo.findHops).not.toHaveBeenCalled();
    expect(geo.roundedPath).not.toHaveBeenCalled();
    expect(geo.hopArcs).not.toHaveBeenCalled();
    expect(geo.hopBridges).not.toHaveBeenCalled();
  });

  it("paths of unchanged lines are reused across drag frames", () => {
    const ed = new Editor(demoPlan(CATALOG, 60), cat);
    const g = new WireGeo();
    g.of(ed.layout());
    const at = start(ed, moved(ed));
    ed.pointerMove({ x: at.x + 60, y: at.y + 40 });
    vi.mocked(geo.roundedPath).mockClear();
    const during = ed.layout();
    g.of(during);
    expect(vi.mocked(geo.roundedPath).mock.calls.length).toBeLessThan(during.lines.length);
    ed.pointerUp();
  });

  it("the geometry kept across drag frames equals the geometry worked out afresh", () => {
    for (const [plan, n] of [[demoPlan(CATALOG, 60), 1], [randomPlan(CATALOG, 50, 1), 10]] as const) {
      const ed = new Editor(plan, cat);
      const g = new WireGeo();
      g.of(ed.layout());
      const ids = ed.model.plan.blocks.slice(0, n).map((b) => b.id);
      ed.selection.set(ids);
      const at = start(ed, ids[0]);
      const check = () => {
        const l = ed.layout();
        const [a, b] = [g.of(l), new WireGeo().of(l)];
        expect(a.paths).toEqual(b.paths);
        expect(a.bridges.map((x) => [x.l.key, x.d, x.gap])).toEqual(b.bridges.map((x) => [x.l.key, x.d, x.gap]));
        expect(a.gap).toBe(b.gap);
      };
      for (let i = 1; i <= 8; i++) {
        ed.pointerMove({ x: at.x + i * 21, y: at.y + ((i % 3) - 1) * i * 20 });
        check();
      }
      ed.pointerUp();
      check();
    }
  });
});
