/** Synthetic plans for the dev page and performance checks. */

import { t } from "../i18n";
import { blockSize, inputsOf } from "./geometry";
import type { CatalogEntry, PlanData } from "./types";
import { emptyPlan } from "./types";

/** ``count`` blocks in a grid with roughly ``wireRatio`` wires per block, only type-compatible. */
export function demoPlan(catalog: CatalogEntry[], count = 50, wireRatio = 1.6, seed = 1): PlanData {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const plan = emptyPlan("demo", t("Demo ({n} blocks)", { n: count }));
  const usable = catalog.filter((e) => Object.keys(e.inputs).length || Object.keys(e.outputs).length);
  const cols = Math.ceil(Math.sqrt(count * 1.5));
  let y = 0;
  let rowHeight = 0;
  for (let i = 0; i < count; i++) {
    if (i && i % cols === 0) {
      y += rowHeight + 60;
      rowHeight = 0;
    }
    const e = usable[i % usable.length];
    rowHeight = Math.max(rowHeight, blockSize(e).h);
    plan.blocks.push({ id: `b${i}`, type: e.type, x: (i % cols) * 160, y, params: {} });
  }
  const byType = new Map(catalog.map((e) => [e.type, e]));
  const driven = new Set<string>();
  const want = Math.round(count * wireRatio);
  for (let tries = 0; plan.wires.length < want && tries < want * 50; tries++) {
    const a = plan.blocks[Math.floor(rand() * count)];
    const b = plan.blocks[Math.floor(rand() * count)];
    if (plan.blocks.indexOf(a) >= plan.blocks.indexOf(b)) continue;
    const outs = Object.entries(byType.get(a.type)!.outputs);
    const ins = Object.entries(inputsOf(byType.get(b.type), b.params));
    if (!outs.length || !ins.length) continue;
    const [op, ot] = outs[Math.floor(rand() * outs.length)];
    const [ip, it] = ins[Math.floor(rand() * ins.length)];
    if (ot !== it || driven.has(`${b.id}.${ip}`)) continue;
    driven.add(`${b.id}.${ip}`);
    plan.wires.push({ from: [a.id, op], to: [b.id, ip] });
  }
  return plan;
}
