/**
 * Routing equivalence: the routed wires of fixed plans (templates, fixtures, seeded demo/random sheets)
 * and of drag frames must not change through router speed-ups. Golden hashes were captured on main
 * before the optimisations; regenerate only for an intended routing change (UPDATE_GOLDEN=1).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import blindTwo from "./fixtures/blind_two_blinds.json";
import hand from "./fixtures/blinds_hand_routed.json";
import realPlan from "./fixtures/blinds-real-plan.json";
import untangle from "./fixtures/untangle_window_heating.json";
import { BUILTIN_SNIPPETS, CATALOG } from "../src/api/mock";
import { withTypes } from "../src/model/block-types";
import { demoPlan, randomPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type BlockTypeData, type PlanData } from "../src/model/types";

const FILE = new URL("./fixtures/route-golden.json", import.meta.url);
const UPDATE = !!process.env.UPDATE_GOLDEN;
const cat = catalogMap(CATALOG);

/** FNV-1a of the JSON of a layout's routes and junctions. */
function hash(ed: Editor): string {
  const lay = ed.layout();
  const s = JSON.stringify([lay.lines.map((l) => [l.key, l.pts.map((p) => [p.x, p.y])]), lay.junctions.map((j) => [j.net, j.x, j.y])]);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return `${lay.lines.length}:${h.toString(16)}`;
}

/** Hash of every sheet of a plan. */
function sheets(ed: Editor): string[] {
  const ids = ed.sheets.length ? ed.sheets.map((s) => s.id) : [ed.sheet];
  return ids.map((id) => (ed.setSheet(id), hash(ed)));
}

function plans(): [string, () => Editor][] {
  const out: [string, () => Editor][] = [];
  for (const s of BUILTIN_SNIPPETS) {
    out.push([`snippet:${s.id}`, () => {
      const p = emptyPlan("p", "P");
      p.blocks = structuredClone(s.blocks);
      p.wires = structuredClone(s.wires);
      return new Editor(p, cat);
    }]);
  }
  out.push(["fixture:blind_two_blinds", () => new Editor(structuredClone(blindTwo.plan) as unknown as PlanData, cat)]);
  out.push(["fixture:blinds_hand_routed", () =>
    new Editor(structuredClone(hand.plan) as unknown as PlanData, catalogMap(withTypes(CATALOG, hand.types as unknown as BlockTypeData[])))]);
  out.push(["fixture:blinds-real-plan", () => new Editor(structuredClone(realPlan) as unknown as PlanData, cat)]);
  out.push(["fixture:untangle", () => {
    const p = emptyPlan("p", "P");
    p.blocks = structuredClone(untangle.blocks) as unknown as PlanData["blocks"];
    p.wires = structuredClone(untangle.wires) as unknown as PlanData["wires"];
    return new Editor(p, cat);
  }]);
  out.push(["demo60", () => new Editor(demoPlan(CATALOG, 60), cat)]);
  for (const seed of [1, 2, 3]) out.push([`random50:${seed}`, () => new Editor(randomPlan(CATALOG, 50, seed), cat)]);
  out.push(["random200:1", () => new Editor(randomPlan(CATALOG, 200, 1), cat)]);
  return out;
}

/** Hashes while dragging ``n`` blocks over a few frames, then after the drop. */
function drag(ed: Editor, n: number): string[] {
  ed.layout();
  const ids = ed.model.plan.blocks.slice(0, n).map((b) => b.id);
  ed.selection.set(ids);
  const b = ed.model.block(ids[0])!;
  const at = ed.viewport.toScreen({ x: b.x + 5, y: b.y + 5 });
  ed.pointerDown({ kind: "block", id: ids[0] }, at);
  const out: string[] = [];
  for (const [dx, dy] of [[20, 10], [60, 40], [100, 80]]) {
    ed.pointerMove({ x: at.x + dx, y: at.y + dy });
    out.push(`frame:${hash(ed)}`);
  }
  ed.pointerUp();
  out.push(`drop:${hash(ed)}`);
  return out;
}

describe("routing golden", () => {
  const golden: Record<string, string[]> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
  const got: Record<string, string[]> = {};

  for (const [name, make] of plans())
    it(`static ${name}`, () => {
      got[name] = sheets(make());
      if (!UPDATE) expect(got[name]).toEqual(golden[name]);
    });

  for (const name of ["demo60", "random50:1", "random200:1"])
    for (const n of [1, 10])
      it(`drag ${n} ${name}`, () => {
        const make = plans().find(([k]) => k === name)![1];
        const key = `drag${n}:${name}`;
        const res = drag(make(), n);
        // the drop must equal a full routing of the dropped plan
        const ed = make();
        drag(ed, n);
        const fresh = new Editor(structuredClone(ed.model.plan), ed.model.catalog);
        expect(res[res.length - 1]).toBe(`drop:${hash(fresh)}`);
        // drag frames are a quick routing (no second passes): pinned separately from the drop, which must
        // stay equal to the full routing captured on main
        got[key] = res.slice(-1);
        got[`${key}:frames`] = res.slice(0, -1);
        if (!UPDATE) {
          expect(res.slice(-1)).toEqual(golden[key].slice(-1));
          expect(res.slice(0, -1)).toEqual(golden[`${key}:frames`]);
        }
      });

  it("writes the golden file (UPDATE_GOLDEN=1)", () => {
    if (UPDATE) writeFileSync(FILE, `${JSON.stringify({ ...golden, ...got }, null, 1)}\n`);
  });
}, 600_000);
