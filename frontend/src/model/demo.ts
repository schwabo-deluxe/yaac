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
  // area connections belong into areas, not on a random sheet; network blocks need a device
  const usable = catalog.filter((e) => (Object.keys(e.inputs).length || Object.keys(e.outputs).length) && !/^(AREA|NET)_/.test(e.type));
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

const WORDS = "setpoint window open heating valve offset night day comfort eco limit boost delay summer winter sensor".split(" ");

/**
 * A random sheet like real ones: ``demoPlan`` with seed ``seed``, comments on about a third of the
 * blocks and entity ids on most inputs and outputs. The same seed gives the same sheet.
 */
export function randomPlan(catalog: CatalogEntry[], count = 50, seed = 1): PlanData {
  const plan = demoPlan(catalog, count, 1.6, seed);
  plan.id = "random";
  plan.name = t("Random ({n} blocks, seed {seed})", { n: count, seed });
  let s = (seed * 7919) % 2147483647 || 1;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pick = () => WORDS[Math.floor(rand() * WORDS.length)];
  for (const b of plan.blocks) {
    if (rand() < 0.3) b.comment = Array.from({ length: 2 + Math.floor(rand() * 6) }, pick).join(" ");
    if (/^(IN_|OUT_)/.test(b.type) && rand() < 0.7)
      b.params = { entity_id: `${b.type.endsWith("BOOL") ? "input_boolean" : "input_number"}.yaac_test_${pick()}_${b.id}` };
  }
  return plan;
}
