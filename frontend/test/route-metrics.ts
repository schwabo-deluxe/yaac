import type { Editor } from "../src/model/editor";
import { blockRect, NOTE, RASTER, textRects, wireOverlaps, wiresNearBlocks, wiresThrough, type XY } from "../src/model/geometry";

export interface RouteMetrics {
  /** Crossings of wires of different nets. */
  crossings: number;
  /** Corners of all nets (a shared corner counts once). */
  bends: number;
  /** Wire length, shared parts of a net once. */
  length: number;
  /** Segments closer than one raster step to a block they do not connect. */
  near: number;
  /** Segments through block texts. */
  texts: number;
  /** Segments through notes. */
  notes: number;
  /** Segments of different nets closer than one raster step / on top of each other. */
  close: number;
  onTop: number;
  perNet: Record<string, number>;
}

interface Seg {
  net: string;
  h: boolean;
  c: number;
  lo: number;
  hi: number;
}

/** Segments of each net with the shared parts merged. */
function segments(lines: { net: string; pts: XY[] }[]): Seg[] {
  const by = new Map<string, [number, number][]>();
  for (const { net, pts } of lines)
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      const h = p.y === q.y;
      const [lo, hi] = h ? [Math.min(p.x, q.x), Math.max(p.x, q.x)] : [Math.min(p.y, q.y), Math.max(p.y, q.y)];
      if (hi - lo < 0.5) continue;
      const k = `${net}|${h ? "h" : "v"}|${h ? p.y : p.x}`;
      (by.get(k) ?? by.set(k, []).get(k)!).push([lo, hi]);
    }
  const out: Seg[] = [];
  for (const [k, list] of by) {
    const [net, dir, c] = k.split("|");
    list.sort((a, b) => a[0] - b[0]);
    let cur = [...list[0]];
    for (const s of list.slice(1)) {
      if (s[0] <= cur[1]) cur[1] = Math.max(cur[1], s[1]);
      else {
        out.push({ net, h: dir === "h", c: +c, lo: cur[0], hi: cur[1] });
        cur = [...s];
      }
    }
    out.push({ net, h: dir === "h", c: +c, lo: cur[0], hi: cur[1] });
  }
  return out;
}

/** Quality numbers of the wires of the sheet shown in ``ed`` (as routed by the editor). */
export function metrics(ed: Editor): RouteMetrics {
  const lines = ed.layout().lines;
  const segs = segments(lines);
  const perNet: Record<string, number> = {};
  let crossings = 0;
  const hs = segs.filter((s) => s.h);
  const vs = segs.filter((s) => !s.h);
  for (const h of hs)
    for (const v of vs)
      if (h.net !== v.net && v.c > h.lo + 1 && v.c < h.hi - 1 && h.c > v.lo + 1 && h.c < v.hi - 1) {
        crossings++;
        perNet[h.net] = (perNet[h.net] ?? 0) + 1;
        perNet[v.net] = (perNet[v.net] ?? 0) + 1;
      }
  const corners = new Set<string>();
  for (const { net, pts } of lines)
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, c, b] = [pts[i - 1], pts[i], pts[i + 1]];
      if ((a.x === c.x) !== (c.x === b.x)) corners.add(`${net}|${c.x}|${c.y}`);
    }
  const routes = lines.map((l) => l.pts);
  const nets = lines.map((l) => l.net);
  const ends = lines.map((l) => [l.wire.from[0], l.wire.to[0]] as [string, string]);
  const blocks = ed.shownBlocks.filter((b) => b.type !== "FRAME");
  const bodies = blocks.filter((b) => b.type !== NOTE).map((b) => ({ id: b.id, r: blockRect(b, ed.entryOf(b)) }));
  const texts = blocks.flatMap((b) => textRects(b, ed.entryOf(b)).flatMap((r) => (r ? [{ id: b.id, r }] : [])));
  const noteRects = blocks.filter((b) => b.type === NOTE).map((b) => ({ id: b.id, r: blockRect(b, ed.entryOf(b)) }));
  return {
    crossings,
    bends: corners.size,
    length: Math.round(segs.reduce((s, x) => s + x.hi - x.lo, 0)),
    near: wiresNearBlocks(routes, nets, ends, bodies, RASTER).length,
    texts: wiresThrough(routes, texts).length,
    notes: wiresThrough(routes, noteRects).length,
    close: wireOverlaps(routes, nets, RASTER).length,
    onTop: wireOverlaps(routes, nets).length,
    perNet,
  };
}
