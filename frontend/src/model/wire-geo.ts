import type { Layout, LayoutLine } from "./editor";
import { findHops, hopArcs, hopGaps, roundedPath } from "./geometry";

export interface WireGeometry {
  /** SVG path per line (index as in ``layout.lines``). */
  paths: string[];
  bridges: { l: LayoutLine; d: string; gap: string }[];
  /** All bridge gaps as one path. */
  gap: string;
}

/**
 * Wire geometry (hops, paths, bridges) of a layout. Memoized by the layout object, so live ticks and
 * selection changes cost nothing; the path of a line is also kept across layouts as long as its points
 * and its hops stay the same (dragging blocks keeps the points of the untouched wires).
 */
export class WireGeo {
  private last: { layout: Layout; geo: WireGeometry } | null = null;
  private paths = new WeakMap<object, { sig: string; d: string }>();

  of(layout: Layout): WireGeometry {
    if (this.last?.layout === layout) return this.last.geo;
    const hops = findHops(layout.lines);
    const bridges = layout.lines
      .map((l, i) => ({ l, d: hopArcs(l.pts, hops[i]), gap: hopGaps(l.pts, hops[i]) }))
      .filter((x) => x.d);
    const sharp = new Set(layout.junctions.map((j) => `${j.x},${j.y}`));
    const paths = layout.lines.map((l, i) => {
      // junction corners are drawn sharp: part of the key only where this line has one
      const sig = `${JSON.stringify(hops[i])}|${l.pts.filter((p) => sharp.has(`${p.x},${p.y}`)).map((p) => `${p.x},${p.y}`).join(";")}`;
      const c = this.paths.get(l.pts);
      if (c && c.sig === sig) return c.d;
      const d = roundedPath(l.pts, undefined, hops[i], undefined, sharp);
      this.paths.set(l.pts, { sig, d });
      return d;
    });
    const geo = { paths, bridges, gap: bridges.map((x) => x.gap).join("") };
    this.last = { layout, geo };
    return geo;
  }
}
