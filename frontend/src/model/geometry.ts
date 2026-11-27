/** Block layout derived from catalog metadata (pure, no DOM). */

import type { BlockData, CatalogEntry } from "./types";

export const GRID = 10;
export const HEADER = 20;
export const ROW = 20;
export const MIN_WIDTH = 80;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PortPos {
  name: string;
  x: number;
  y: number;
  dir: "in" | "out";
}

export function snap(v: number, grid = GRID): number {
  return Math.round(v / grid) * grid;
}

export function blockSize(entry: CatalogEntry | undefined): { w: number; h: number } {
  if (!entry) return { w: MIN_WIDTH, h: HEADER + ROW };
  const rows = Math.max(Object.keys(entry.inputs).length, Object.keys(entry.outputs).length, 1);
  const longest = Math.max(0, ...Object.keys(entry.inputs).map((p) => p.length)) +
    Math.max(0, ...Object.keys(entry.outputs).map((p) => p.length));
  const w = Math.max(MIN_WIDTH, snap(longest * 7 + 30, GRID * 2));
  return { w, h: HEADER + rows * ROW };
}

export function blockRect(b: BlockData, entry: CatalogEntry | undefined): Rect {
  const { w, h } = blockSize(entry);
  return { x: b.x, y: b.y, w, h };
}

/** Port anchor points in world coordinates. */
export function ports(b: BlockData, entry: CatalogEntry | undefined): PortPos[] {
  if (!entry) return [];
  const { w } = blockSize(entry);
  const out: PortPos[] = [];
  Object.keys(entry.inputs).forEach((name, i) =>
    out.push({ name, x: b.x, y: b.y + HEADER + i * ROW + ROW / 2, dir: "in" }),
  );
  Object.keys(entry.outputs).forEach((name, i) =>
    out.push({ name, x: b.x + w, y: b.y + HEADER + i * ROW + ROW / 2, dir: "out" }),
  );
  return out;
}

export interface XY {
  x: number;
  y: number;
}

/** Orthogonal wire points from an output port to an input port. */
export function wirePoints(a: XY, b: XY, stub = 15): XY[] {
  if (b.x >= a.x + 2 * stub) {
    const mx = snap((a.x + b.x) / 2);
    return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
  }
  const my = Math.round((a.y + b.y) / 2);
  return [a, { x: a.x + stub, y: a.y }, { x: a.x + stub, y: my }, { x: b.x - stub, y: my }, { x: b.x - stub, y: b.y }, b];
}

/** Drop consecutive duplicate points. */
export function cleanPoints(pts: XY[]): XY[] {
  return pts.filter((p, i) => i === 0 || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
}

export const HOP = 5;
const CORNER = 6;

/**
 * Line jumps: where a horizontal segment crosses a vertical segment of a wire from another
 * net (different source), the horizontal one hops over. Result: hops[line][segment] = x list.
 * Lines must be cleaned (see ``cleanPoints``); same-net crossings are connected, no hop.
 */
export function findHops(lines: { pts: XY[]; net: string }[], h = HOP, r = CORNER): number[][][] {
  const verts: { x: number; y1: number; y2: number; net: string }[] = [];
  for (const { pts, net } of lines) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      if (a.x === b.x) verts.push({ x: a.x, y1: Math.min(a.y, b.y), y2: Math.max(a.y, b.y), net });
    }
  }
  return lines.map(({ pts, net }) =>
    pts.slice(0, -1).map((a, i) => {
      const b = pts[i + 1];
      if (a.y !== b.y) return [];
      const lo = Math.min(a.x, b.x) + r + h;
      const hi = Math.max(a.x, b.x) - r - h;
      const xs: number[] = [];
      for (const v of verts) {
        if (v.net !== net && v.x > lo && v.x < hi && a.y > v.y1 + 1 && a.y < v.y2 - 1) xs.push(v.x);
      }
      xs.sort((p, q) => (b.x > a.x ? p - q : q - p));
      // drop hops that would overlap the previous one
      return xs.filter((x, k) => k === 0 || Math.abs(x - xs[k - 1]) > 2 * h);
    }),
  );
}

/** SVG path through ``pts`` with rounded corners (radius limited by segment lengths) and optional hops. */
export function roundedPath(pts: XY[], r = CORNER, hops?: number[][], h = HOP): string {
  const clean = cleanPoints(pts);
  if (clean.length < 2) return "";
  let d = `M${clean[0].x} ${clean[0].y}`;
  const jump = (seg: number) => {
    const xs = hops?.[seg];
    if (!xs?.length) return;
    const [a, b] = [clean[seg], clean[seg + 1]];
    const dir = Math.sign(b.x - a.x);
    for (const x of xs) d += `L${x - dir * h} ${a.y}A${h} ${h} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * h} ${a.y}`;
  };
  for (let i = 1; i < clean.length - 1; i++) {
    jump(i - 1);
    const [p, c, n] = [clean[i - 1], clean[i], clean[i + 1]];
    const lin = Math.hypot(c.x - p.x, c.y - p.y);
    const lout = Math.hypot(n.x - c.x, n.y - c.y);
    const rr = Math.min(r, lin / 2, lout / 2);
    if (rr <= 0 || (p.x === c.x && c.x === n.x) || (p.y === c.y && c.y === n.y)) {
      d += `L${c.x} ${c.y}`;
      continue;
    }
    const ax = c.x - (Math.sign(c.x - p.x) * rr), ay = c.y - (Math.sign(c.y - p.y) * rr);
    const bx = c.x + (Math.sign(n.x - c.x) * rr), by = c.y + (Math.sign(n.y - c.y) * rr);
    d += `L${ax} ${ay}Q${c.x} ${c.y} ${bx} ${by}`;
  }
  jump(clean.length - 2);
  const last = clean[clean.length - 1];
  return `${d}L${last.x} ${last.y}`;
}

export function normalizeRect(x1: number, y1: number, x2: number, y2: number): Rect {
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
}

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function contains(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
