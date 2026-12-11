import type { Layout, LayoutLine } from "./editor";
import { findHops, hopBridges, roundedPath, type XY } from "./geometry";

export interface WireGeometry {
  /** SVG path per line (index as in ``layout.lines``). */
  paths: string[];
  bridges: { l: LayoutLine; d: string; gap: string }[];
  /** All bridge gaps as one path. */
  gap: string;
}

interface Part {
  hops: number[][];
  sharp: string;
  d: string;
  arc: string;
  gap: string;
}

/** Vertical segments of a line, as x and y range. */
function verticals(pts: XY[], out: number[]) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (a.x === b.x) out.push(a.x, Math.min(a.y, b.y), Math.max(a.y, b.y));
  }
}

/** Does a horizontal segment of ``pts`` meet one of the verticals ``vs`` (x, y1, y2 triples, ends included)? */
function meets(pts: XY[], vs: number[]) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    if (a.y !== b.y) continue;
    const [lo, hi] = a.x < b.x ? [a.x, b.x] : [b.x, a.x];
    for (let k = 0; k < vs.length; k += 3) if (vs[k] >= lo && vs[k] <= hi && a.y >= vs[k + 1] && a.y <= vs[k + 2]) return true;
  }
  return false;
}

/**
 * Wire geometry (hops, paths, bridges) of a layout. Memoized by the layout object, so live ticks and
 * selection changes cost nothing. Across layouts a line whose points (the same array) and net stay
 * keeps its hops unless a vertical that came or went meets one of its horizontals (dragging blocks
 * keeps the points of the untouched wires); its path and bridge arcs are kept while its hops and
 * sharp corners stay the same.
 */
export class WireGeo {
  private last: { layout: Layout; geo: WireGeometry; hops: number[][][] } | null = null;
  private parts = new WeakMap<object, Part>();

  of(layout: Layout): WireGeometry {
    if (this.last?.layout === layout) return this.last.geo;
    const lines = layout.lines;
    let hops: number[][][];
    const prev = this.last;
    if (!prev) hops = findHops(lines);
    else {
      const old = new Map<XY[], { net: string; hops: number[][] }>();
      prev.layout.lines.forEach((l, i) => old.set(l.pts, { net: l.net, hops: prev.hops[i] }));
      const kept = lines.map((l) => old.get(l.pts)?.net === l.net);
      const stay = new Set<XY[]>();
      lines.forEach((l, i) => kept[i] && stay.add(l.pts));
      // the verticals that came (new lines) or went (old lines no longer there)
      const moved: number[] = [];
      lines.forEach((l, i) => kept[i] || verticals(l.pts, moved));
      for (const l of prev.layout.lines) if (!stay.has(l.pts)) verticals(l.pts, moved);
      const redo = lines.map((l, i) => !kept[i] || meets(l.pts, moved));
      hops = findHops(lines, undefined, undefined, (i) => redo[i]);
      lines.forEach((l, i) => redo[i] || (hops[i] = old.get(l.pts)!.hops));
    }
    const sharp = new Set(layout.junctions.map((j) => `${j.x},${j.y}`));
    const parts = lines.map((l, i) => {
      // junction corners are drawn sharp: part of the key only where this line has one
      const corners = l.pts.filter((p) => sharp.has(`${p.x},${p.y}`)).map((p) => `${p.x},${p.y}`).join(";");
      const c = this.parts.get(l.pts);
      if (c && c.sharp === corners && (c.hops === hops[i] || JSON.stringify(c.hops) === JSON.stringify(hops[i]))) {
        c.hops = hops[i];
        return c;
      }
      const n: Part = { hops: hops[i], sharp: corners, d: roundedPath(l.pts, undefined, hops[i], undefined, sharp), ...hopBridges(l.pts, hops[i]) };
      this.parts.set(l.pts, n);
      return n;
    });
    const paths = parts.map((c) => c.d);
    const bridges = lines.map((l, i) => ({ l, d: parts[i].arc, gap: parts[i].gap })).filter((x) => x.d);
    const geo = { paths, bridges, gap: bridges.map((x) => x.gap).join("") };
    this.last = { layout, geo, hops };
    return geo;
  }
}
