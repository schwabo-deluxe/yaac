/** Applying edited ports of a Python code block: wires, negations, exposed and manual outputs follow. */

import { codeEntry, type Side } from "./code-block";
import type { BlockPatch } from "./params";
import type { PlanModel } from "./plan-model";
import type { PortType, WireData } from "./types";
import { compatible, portType } from "./wiring";

/** Old port name -> new name (null = removed), per side. */
export type PortMap = Record<Side, Record<string, string | null>>;

/** Only BOOL/REAL/INT outputs can be exposed or controlled from Home Assistant. */
export function scalar(type: PortType | undefined): boolean {
  return type === "BOOL" || type === "REAL" || type === "INT";
}

/**
 * The patch and wire changes for new ports of code block ``id``: renamed ports keep their wires,
 * removed ports and ports whose new type no longer fits lose them; negations, exposed outputs and
 * manual values move with the renames (TEXT/DATA outputs are neither exposed nor HA-controlled).
 */
export function codeUpdate(
  m: PlanModel,
  id: string,
  patch: BlockPatch,
  map: PortMap,
): { patch: BlockPatch; remove: WireData[]; add: WireData[] } {
  const b = m.block(id);
  const base = b && m.catalog.get(b.type);
  if (!b || !base?.code || !patch.params) return { patch, remove: [], add: [] };
  const next = codeEntry(base, patch.params);
  const rename = (side: Side, port: string): string | null => (port in map[side] ? map[side][port] : port);
  const remove: WireData[] = [];
  const add: WireData[] = [];
  for (const w of m.plan.wires) {
    if (w.to[0] !== id && w.from[0] !== id) continue;
    const to = w.to[0] === id ? rename("in", w.to[1]) : w.to[1];
    const from = w.from[0] === id ? rename("out", w.from[1]) : w.from[1];
    const src = w.from[0] === id ? (from === null ? undefined : next.outputs[from]) : portType(m, w.from[0], w.from[1], "out");
    const dst = w.to[0] === id ? (to === null ? undefined : next.inputs[to]) : portType(m, w.to[0], w.to[1], "in");
    if (to === null || from === null || !src || !dst || !compatible(src, dst)) {
      remove.push(w);
    } else if (to !== w.to[1] || from !== w.from[1]) {
      remove.push(w);
      add.push({ ...structuredClone(w), from: [w.from[0], from], to: [w.to[0], to] });
    }
  }
  const out: BlockPatch = { ...patch };
  const neg = (patch.neg ?? b.neg ?? []).flatMap((p) => {
    const n = rename("in", p);
    return n !== null && next.inputs[n] === "BOOL" ? [n] : [];
  });
  if (neg.length || b.neg?.length) out.neg = neg;
  const moveOut = <T>(rec: Record<string, T> | undefined, keep: (type: PortType, v: T) => T | null): Record<string, T> | undefined => {
    if (!rec) return undefined;
    const res: Record<string, T> = {};
    for (const [port, v] of Object.entries(rec)) {
      const n = rename("out", port);
      const type = n === null ? undefined : next.outputs[n];
      const kept = type && keep(type, v);
      if (n !== null && kept) res[n] = kept;
    }
    return res;
  };
  const expose = moveOut(patch.expose ?? b.expose, (type, v) => (scalar(type) ? v : null));
  if (expose) out.expose = expose;
  const hand = moveOut(patch.hand ?? b.hand, (type, h) => (scalar(type) ? h : h.on ? { ...h, ha: false } : null));
  if (hand) out.hand = hand;
  return { patch: out, remove, add };
}
