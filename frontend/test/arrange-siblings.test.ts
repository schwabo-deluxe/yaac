import { describe, expect, it } from "vitest";
import blindExample from "../../examples/blind_automation.json";
import { CATALOG } from "../src/api/mock";
import { codeAsText, entryOf } from "../src/model/code-block";
import { blockRect, ports, RASTER, textRects, type Rect } from "../src/model/geometry";
import { arrangeVariants, extent } from "../src/model/layout";
import { catalogMap, PlanModel } from "../src/model/plan-model";
import type { BlockData, WireData } from "../src/model/types";

const cat = catalogMap(CATALOG);

/** The blind example: two Python blocks side by side that share most of their sources. */
function arranged() {
  const blocks = codeAsText(structuredClone(blindExample.plan.blocks) as BlockData[]);
  const wires = blindExample.plan.wires as WireData[];
  const m = new PlanModel({ ...(blindExample.plan as object), blocks, wires } as never, cat);
  const [v] = arrangeVariants(blocks, wires, m);
  const at = (id: string) => ({ ...blocks.find((b) => b.id === id)!, ...v.pos.get(id)! });
  const rect = (id: string) => blockRect(at(id), entryOf(m.catalog, at(id)));
  /** Bottom of a block and its texts. */
  const bottom = (id: string) => Math.max(...[rect(id), ...textRects(at(id), entryOf(m.catalog, at(id)))].filter((r): r is Rect => !!r).map((r) => r.y + r.h));
  const port = (id: string, dir: "in" | "out", name: string) => ports(at(id), entryOf(m.catalog, at(id))).find((p) => p.dir === dir && p.name === name)!;
  const sources = blocks.filter((b) => b.type !== "NOTE" && !wires.some((w) => w.to[0] === b.id)).map((b) => b.id);
  return { v, m, blocks, wires, at, rect, bottom, port, sources };
}

describe("arrange: siblings (blocks side by side sharing their sources)", () => {
  it("puts the shared sources in one column and stacks the siblings tightly on the right", () => {
    const { v, at, rect, bottom, sources } = arranged();
    expect(v.left).toBe(0);
    // one column of sources, no folded stacks
    expect(new Set(sources.map((id) => at(id).x)).size).toBe(1);
    for (const id of sources) expect(rect(id).x + rect(id).w).toBeLessThan(at("blind_l").x);
    // the right blind right below the left one (not below all the sources of the left one)
    expect(at("blind_r").x).toBe(at("blind_l").x);
    expect(at("blind_r").y - bottom("blind_l")).toBeLessThanOrEqual(80);
    expect(at("blind_r").y).toBeLessThan(Math.max(...sources.map(bottom)));
  });

  it("puts the sources only one sibling uses within its height (one raster step of slack)", () => {
    const { at, rect, port, wires } = arranged();
    for (const [src, to] of [["now_l", "blind_l"], ["now_r", "blind_r"]]) {
      const w = wires.find((x) => x.from[0] === src)!;
      const y = port(src, "out", w.from[1]).y;
      expect(y, src).toBeGreaterThanOrEqual(rect(to).y);
      expect(y, src).toBeLessThanOrEqual(rect(to).y + rect(to).h + RASTER);
    }
  });

  it("keeps the outputs next to the block feeding them, the first one level with its output", () => {
    const { at, rect, port } = arranged();
    for (const s of ["l", "r"]) {
      const b = `blind_${s}`;
      expect(port(`pos_${s}`, "in", "IN").y).toBe(port(b, "out", "pos").y);
      for (const o of [`tilt_${s}`, `push_${s}`]) {
        expect(at(o).y, o).toBeGreaterThanOrEqual(rect(b).y);
        expect(at(o).y, o).toBeLessThan(rect(b).y + rect(b).h);
      }
    }
  });

  it("is compact: narrow, and only as high as the two stacked blocks and the note", () => {
    const { v, m, blocks, rect, bottom } = arranged();
    const { w, h } = extent(v.pos, blocks, m);
    expect(w).toBeLessThan(1000);
    // the two Python blocks (51 inputs each) stacked set the height, the sources fit beside them;
    // the rest is the note above them
    expect(h - (bottom("blind_r") - rect("blind_l").y)).toBeLessThan(500);
  });
});
