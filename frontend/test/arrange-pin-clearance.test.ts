import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import snippet from "../../custom_components/yaac/snippets/house_mode.json";
import blindAutoBlinds from "../../custom_components/yaac/snippets/blind_auto_blinds.json";
import preheatTrv from "../../custom_components/yaac/snippets/preheat_trv.json";
import { Editor } from "../src/model/editor";
import { ports, RASTER, type XY } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan, type PlanData } from "../src/model/types";

const cat = catalogMap(CATALOG);
const CLEAR = 2 * RASTER;

/** Loads a snippet like the library does and runs the toolbar's Arrange (first variant). */
function arrangedSnippet(s: { blocks: unknown[]; wires: unknown[] }) {
  const plan = { ...emptyPlan("p", "P"), blocks: JSON.parse(JSON.stringify(s.blocks)), wires: JSON.parse(JSON.stringify(s.wires)) } as PlanData;
  const ed = new Editor(plan, cat);
  expect(ed.arrange()).not.toBeNull();
  return ed;
}

/** Violations: last vertical lane closer than CLEAR to its pin, or a foreign wire running on a pin row near the pin. */
export function pinProblems(ed: Editor): string[] {
  const out: string[] = [];
  const lines = ed.layout().lines;
  const pins: { id: string; name: string; x: number; y: number }[] = [];
  for (const b of ed.model.plan.blocks)
    for (const p of ports(b, ed.entryOf(b))) if (p.dir === "in") pins.push({ id: b.id, name: p.name, x: p.x, y: p.y });
  for (const l of lines) {
    const pts: XY[] = l.pts;
    const end = pts[pts.length - 1];
    for (let i = pts.length - 2; i >= 0; i--) {
      if (pts[i].x !== pts[i + 1].x || pts[i].y === pts[i + 1].y) continue;
      if (end.x - pts[i].x < CLEAR) out.push(`lane ${l.wire.from.join(".")}->${l.wire.to.join(".")} at x=${pts[i].x}, pin x=${end.x}`);
      break;
    }
    for (const pin of pins) {
      const own = l.wire.to[0] === pin.id && l.wire.to[1] === pin.name;
      for (let i = 0; i < pts.length - 1; i++) {
        const [p, q] = [pts[i], pts[i + 1]];
        if (p.y !== q.y || p.y !== pin.y || own) continue;
        if (Math.max(p.x, q.x) > pin.x - CLEAR && Math.min(p.x, q.x) < pin.x) out.push(`wire ${l.wire.from.join(".")}->${l.wire.to.join(".")} runs on pin ${pin.id}.${pin.name}`);
      }
    }
  }
  return out;
}

describe("arrange: clearance in front of input pins", () => {
  it("house_mode snippet", () => {
    const ed = arrangedSnippet(snippet as never);
    expect(pinProblems(ed)).toEqual([]);
  });

  it.each([["blind_auto_blinds", blindAutoBlinds], ["preheat_trv (backward landing)", preheatTrv]])("%s snippet", (_n, s) => {
    expect(pinProblems(arrangedSnippet(s as never))).toEqual([]);
  });
});
