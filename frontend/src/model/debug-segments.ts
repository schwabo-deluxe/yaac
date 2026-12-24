/**
 * An input that was rewired during the window is recorded under several keys (``plan/block#port@<t_from>`` for the older segments,
 * the plain key for the newest). For the view they are one track: ``mergeSegments`` joins them (payload, backend and export stay as they are).
 */
import type { BlockTrace, PortTrace } from "./debug";

const SEG = /@(\d+(?:\.\d+)?)$/;

/** The key without its segment suffix. */
export const segmentBase = (key: string): string => key.replace(SEG, "");

function join(list: PortTrace[]): PortTrace {
  // oldest segment first, the plain key (newest) last
  const sorted = list
    .map((p, i) => ({ p, at: SEG.exec(p.key) ? Number(SEG.exec(p.key)![1]) : Infinity, i }))
    .sort((a, b) => a.at - b.at || a.i - b.i);
  const newest = sorted[sorted.length - 1].p;
  const t: number[] = [];
  const v: unknown[] = [];
  for (const { p } of sorted) {
    for (let i = 0; i < p.t.length; i++) {
      // a newer segment replaces rows at or after its first row (the older one may carry a stale tail)
      while (t.length && t[t.length - 1] >= p.t[i] && i === 0) {
        t.pop();
        v.pop();
      }
      t.push(p.t[i]);
      v.push((p.v as unknown[])[i]);
    }
  }
  return { ...newest, key: segmentBase(newest.key), t, v } as PortTrace;
}

function mergeList(list: PortTrace[]): PortTrace[] {
  const groups = new Map<string, PortTrace[]>();
  for (const p of list) {
    const k = segmentBase(p.key);
    const g = groups.get(k);
    if (g) g.push(p);
    else groups.set(k, [p]);
  }
  if ([...groups.values()].every((g) => g.length === 1 && !SEG.test(g[0].key))) return list;
  return [...groups.values()].map((g) => (g.length === 1 && !SEG.test(g[0].key) ? g[0] : join(g)));
}

const cache = new WeakMap<BlockTrace, BlockTrace>();

/** The block with every rewired input as one track (cached per block object, so an unchanged block keeps its identity in the view). */
export function mergeSegments(b: BlockTrace): BlockTrace {
  let out = cache.get(b);
  if (!out) {
    const ports = mergeList(b.ports);
    const fields = b.adapter ? mergeList(b.adapter.fields) : null;
    out = ports === b.ports && (!b.adapter || fields === b.adapter.fields) ? b : { ...b, ports, ...(b.adapter ? { adapter: { ...b.adapter, fields: fields! } } : {}) };
    cache.set(b, out);
  }
  return out;
}
