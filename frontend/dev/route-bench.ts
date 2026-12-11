/**
 * Router timing in node: full layout and drag frames (1 and 10 blocks) on a random sheet.
 * Run: npx vite-node dev/route-bench.ts [n=200] [seed=1]
 */
import { CATALOG } from "../src/api/mock";
import { randomPlan } from "../src/model/demo";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";

const n = Number(process.argv[2] ?? 200);
const seed = Number(process.argv[3] ?? 1);
const cat = catalogMap(CATALOG);
const ed = new Editor(randomPlan(CATALOG, n, seed), cat);
const t = (f: () => void) => {
  const s = performance.now();
  f();
  return performance.now() - s;
};
const med = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
ed.layout();
const full: number[] = [];
for (let i = 0; i < 3; i++) {
  ed.model.version++;
  full.push(t(() => ed.layout()));
}
const out: Record<string, string> = { blocks: String(ed.model.plan.blocks.length), wires: String(ed.model.plan.wires.length), full: med(full).toFixed(0) };
for (const k of [1, 10]) {
  const ids = ed.model.plan.blocks.slice(0, k).map((b) => b.id);
  ed.selection.set(ids);
  ed.layout();
  const b = ed.model.block(ids[0])!;
  const at = ed.viewport.toScreen({ x: b.x + 5, y: b.y + 5 });
  ed.pointerDown({ kind: "block", id: ids[0] }, at);
  const f0 = ed.fullRoutes;
  const ts: number[] = [];
  for (let i = 1; i <= 20; i++) {
    ed.pointerMove({ x: at.x + i * 21, y: at.y + i * 20 });
    ts.push(t(() => ed.layout()));
  }
  ed.pointerUp();
  out[`drag${k}`] = `${med(ts).toFixed(0)} ms (full ${ed.fullRoutes - f0})`;
  ed.undo();
  ed.layout();
}
console.log(JSON.stringify(out));
