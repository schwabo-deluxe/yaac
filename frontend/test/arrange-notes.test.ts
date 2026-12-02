import { describe, expect, it } from "vitest";
import blindExample from "../../examples/blind_automation.json";
import { BUILTIN_SNIPPETS, CATALOG } from "../src/api/mock";
import { codeAsText, entryOf } from "../src/model/code-block";
import { blockRect, intersects, textRects, type Rect } from "../src/model/geometry";
import { arrangeVariants, extent, problems } from "../src/model/layout";
import { constantBoxes } from "../src/model/params";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import { emptyPlan, type BlockData, type WireData } from "../src/model/types";

const cat = catalogMap(CATALOG);

function arranged(blocks: BlockData[], wires: WireData[]) {
  const m = new PlanModel({ ...emptyPlan("p", "P"), blocks, wires }, cat);
  const [v] = arrangeVariants(blocks, wires, m);
  const at = (id: string) => ({ ...blocks.find((b) => b.id === id)!, ...v.pos.get(id)! });
  const rect = (id: string) => blockRect(at(id), entryOf(m.catalog, at(id)));
  const notes = blocks.filter((b) => b.type === "NOTE");
  const moved = blocks.filter((b) => b.type !== "NOTE");
  /** Bodies, texts and constant fields of the blocks that are not notes. */
  const things = moved.flatMap((b) => {
    const a = at(b.id);
    const e = entryOf(m.catalog, a);
    const open = new Set(Object.keys(e?.inputs ?? {}).filter((p) => !wires.some((w) => w.to[0] === b.id && w.to[1] === p)));
    const consts = constantBoxes(a, e, open).map((c) => ({ x: a.x + c.x, y: a.y + c.y, w: c.w, h: c.h }));
    return [rect(b.id), ...textRects(a, e), ...consts].filter((r): r is Rect => !!r);
  });
  return { v, m, at, rect, notes, moved, things };
}

/** The main consumer of a sheet: the block fed by the most inputs. */
const fanIn = (wires: WireData[], id: string) => new Set(wires.filter((w) => w.to[0] === id).map((w) => w.to[1])).size;

describe("arrange: notes above the blocks they describe", () => {
  it("puts the note of the blind example above the column of the two Python blocks, within the sheet", () => {
    const blocks = codeAsText(structuredClone(blindExample.plan.blocks) as BlockData[]);
    const wires = blindExample.plan.wires as WireData[];
    const { v, m, at, rect, moved, things } = arranged(blocks, wires);
    const note = rect("note");
    const py = rect("blind_l");
    // the note spans the column of the blind blocks (and their outputs), not just the source column
    expect(note.x).toBeGreaterThan(at("sun").x);
    expect(note.x).toBeLessThanOrEqual(py.x);
    expect(note.x + note.w).toBeGreaterThanOrEqual(py.x + py.w);
    expect(note.x + note.w).toBeGreaterThanOrEqual(at("pos_l").x);
    // above everything, clear of it, and the sheet no wider than without the note
    for (const r of things) expect(intersects(note, r)).toBe(false);
    expect(note.y + note.h).toBeLessThanOrEqual(Math.min(...things.map((r) => r.y)));
    expect(extent(v.pos, blocks, m).w).toBeLessThanOrEqual(extent(v.pos, moved, m).w);
    expect(problems(v.pos, moved, wires, m, [at("note")])).toEqual([]);
  });

  it("fits the note into the room above a consumer that stands lower than its sources", () => {
    const sn = BUILTIN_SNIPPETS.find((s) => s.id === "builtin_window_detect")!;
    const blocks = structuredClone(sn.blocks.filter((b) => b.type !== "FRAME"));
    const { v, m, at, rect, notes, moved, things } = arranged(blocks, sn.wires);
    const main = moved.filter((b) => !/^(OUT_|REF_OUT_)/.test(b.type)).sort((a, b) => fanIn(sn.wires, b.id) - fanIn(sn.wires, a.id))[0];
    const note = rect(notes[0].id);
    // left-aligned with the consumer
    expect(note.x).toBe(at(main.id).x);
    for (const r of things) expect(intersects(note, r)).toBe(false);
    // lower than the top of the sheet: the sheet grows by less than the note
    const plain = extent(v.pos, moved, m).h;
    expect(extent(v.pos, blocks, m).h).toBeLessThan(plain + note.h);
  });

  it("falls back to the top left when no block is fed (no consumer)", () => {
    const blocks: BlockData[] = [
      { id: "n", type: "NOTE", x: 400, y: 300, params: { width: 300 }, comment: "Two inputs" },
      { id: "a", type: "IN_REAL", x: 0, y: 0, params: {} },
      { id: "b", type: "IN_BOOL", x: 0, y: 200, params: {} },
    ];
    const { at, rect, things } = arranged(blocks, []);
    expect(at("n").x).toBe(0);
    expect(at("n").y).toBe(0);
    for (const r of things) expect(intersects(rect("n"), r)).toBe(false);
  });

  it("keeps the notes of every template and example clear of blocks, texts, constant fields and wires", () => {
    const examples = import.meta.glob("../../examples/*.json", { eager: true, import: "default" }) as Record<string, { plan: { blocks: BlockData[]; wires: WireData[] } }>;
    const plans = [
      ...BUILTIN_SNIPPETS.map((s) => ({ id: s.id, blocks: s.blocks, wires: s.wires })),
      ...Object.entries(examples).map(([id, d]) => ({ id, blocks: d.plan.blocks, wires: d.plan.wires })),
    ];
    for (const p of plans) {
      const blocks = codeAsText(structuredClone(p.blocks.filter((b) => b.type !== "FRAME" && !b.type.startsWith("AREA_"))));
      if (!blocks.some((b) => b.type === "NOTE") || blocks.filter((b) => b.type !== "NOTE").length < 2) continue;
      const ids = new Set(blocks.map((b) => b.id));
      const wires = p.wires.filter((w) => ids.has(w.from[0]) && ids.has(w.to[0]));
      const { v, m, at, rect, notes, moved, things } = arranged(blocks, wires);
      for (const n of notes) for (const r of things) expect(intersects(rect(n.id), r), `${p.id} ${n.id}`).toBe(false);
      if (p.id.startsWith("builtin_")) expect(problems(v.pos, moved, wires, m, notes.map((n) => at(n.id))), p.id).toEqual([]);
    }
  });

  it("arranges a second time the same way", () => {
    const blocks = codeAsText(structuredClone(blindExample.plan.blocks) as BlockData[]);
    const wires = blindExample.plan.wires as WireData[];
    const first = arranged(blocks, wires).v.pos;
    const again = blocks.map((b) => ({ ...b, ...first.get(b.id)! }));
    const second = arranged(again, wires).v.pos;
    for (const b of blocks) expect(second.get(b.id), b.id).toEqual(first.get(b.id));
  });
});
