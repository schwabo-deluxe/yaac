import { describe, expect, it } from "vitest";
import hand from "./fixtures/blinds_hand_routed.json";
import { CATALOG } from "../src/api/mock";
import { withTypes } from "../src/model/block-types";
import { Editor } from "../src/model/editor";
import { RASTER, routeNets, type RouteIn, type XY } from "../src/model/geometry";
import { catalogMap } from "../src/model/plan-model";
import type { BlockTypeData, PlanData } from "../src/model/types";
import { metrics } from "./route-metrics";

const cat = catalogMap(withTypes(CATALOG, hand.types as unknown as BlockTypeData[]));
const COORDS = ["x", "y", "xa", "xb"] as const;

/** The sheet a user wired by hand: as it is, or with every wire left to the router. */
function sheet(auto: boolean): Editor {
  const plan = structuredClone(hand.plan) as unknown as PlanData;
  if (auto) for (const w of plan.wires) for (const k of COORDS) delete w[k];
  return new Editor(plan, cat);
}

const route = (ed: Editor, from: string, to: string): XY[] => ed.layout().lines.find((l) => l.key === `${from}>${to}`)!.pts;

/** True when two routes cross. */
function cross(p: XY[], q: XY[]): boolean {
  const inside = (v: number, a: number, b: number) => v > Math.min(a, b) + 1 && v < Math.max(a, b) - 1;
  for (let i = 0; i < p.length - 1; i++)
    for (let k = 0; k < q.length - 1; k++) {
      const [h, v] = p[i].y === p[i + 1].y ? [[p[i], p[i + 1]], [q[k], q[k + 1]]] : [[q[k], q[k + 1]], [p[i], p[i + 1]]];
      if (h[0].y !== h[1].y || v[0].x !== v[1].x) continue;
      if (inside(v[0].x, h[0].x, h[1].x) && inside(h[0].y, v[0].y, v[1].y)) return true;
    }
  return false;
}

describe("routing learned from a hand-wired sheet (two blinds, backward wires from the logic below)", () => {
  it("routes the hand-placed blocks about as well as the hand routing, and clean", () => {
    const [byHand, auto] = [metrics(sheet(false)), metrics(sheet(true))];
    expect(byHand.crossings).toBe(49);
    // the router is not as good as the hand routing yet (55; the hand routing runs two buses through
    // texts to keep them in one gap), but better than before the backward wires chose their lanes by
    // crossings (58, with buses between the raster lines)
    expect(auto.crossings).toBeLessThanOrEqual(55);
    expect(auto.bends).toBeLessThanOrEqual(byHand.bends);
    expect(auto.length).toBeLessThanOrEqual(byHand.length);
    // the hand routing squeezes wires past texts; the router keeps its distance
    expect([auto.near, auto.texts, auto.notes, auto.close, auto.onTop]).toEqual([0, 0, 0, 0, 0]);
  });

  it("lets the backward wires of one net share the vertical at their output", () => {
    const ed = sheet(true);
    const [l, r] = [route(ed, "prv_los.OUT", "jal_links.close"), route(ed, "prv_los.OUT", "jal_rechts.close")];
    expect(l.length).toBe(6);
    expect(r[1].x).toBe(l[1].x);
  });

  it("lets a backward wire branch off the bus of its net", () => {
    const ed = sheet(true);
    const [bus, back] = [route(ed, "prv_dunkel.OUT", "prv_los.IN3"), route(ed, "prv_dunkel.OUT", "jal_env.IN10")];
    expect(back[1].x).toBe(bus[1].x);
    // on the row where the bus turns to its input: a T, no second corner
    expect(back[2].y).toBe(bus[2].y);
  });

  it("nests the loops of two backward wires around the same blocks (no crossing between them)", () => {
    const ed = sheet(true);
    const [l, r] = [route(ed, "tap_bst_l.a_automatik", "jal_links.auto"), route(ed, "tap_bst_r.a_automatik", "jal_rechts.auto")];
    expect(cross(l, r)).toBe(false);
    // the wire from the upper block to the upper target is the outer loop on the target side
    expect(l[1].x).toBeLessThan(r[1].x);
    expect(l[4].x).toBeLessThan(r[4].x);
    for (const pts of [l, r]) for (const p of pts.slice(1, -1)) expect(p.x % RASTER).toBe(0);
  });

  it("keeps the buses off the columns the backward wires come in on", () => {
    const ed = sheet(true);
    const target = ed.blocks.find((b) => b.id === "jal_links")!.x;
    const landing = new Set(["prv_los.OUT", "tap_bst_l.a_automatik", "tap_bst_r.a_automatik"]);
    // four backward wires end at this column of blocks: the four raster columns in front of it are theirs
    for (const l of ed.layout().lines) {
      if (landing.has(l.net)) continue;
      for (let i = 0; i < l.pts.length - 1; i++) {
        const [p, q] = [l.pts[i], l.pts[i + 1]];
        if (p.x === q.x && p.y !== q.y && p.x < target) expect(p.x, l.key).toBeLessThanOrEqual(target - 5 * RASTER);
      }
    }
  });
});

describe("hand-routing rules (synthetic)", () => {
  const wire = (net: string, a: XY, b: XY): RouteIn => ({ net, a, b });

  it("bundles the buses of several nets next to their sources, one raster apart", () => {
    const { routes } = routeNets([
      wire("a.OUT", { x: 0, y: 0 }, { x: 400, y: 100 }),
      wire("b.OUT", { x: 0, y: 40 }, { x: 400, y: 140 }),
      wire("c.OUT", { x: 0, y: 80 }, { x: 400, y: 180 }),
    ]);
    const xs = routes.map((r) => r[1].x).sort((p, q) => p - q);
    expect(xs[1] - xs[0]).toBe(RASTER);
    expect(xs[2] - xs[1]).toBe(RASTER);
    expect(xs[0]).toBeLessThanOrEqual(2 * RASTER);
  });

  it("lets the wires of one net share one trunk (taps branch off it)", () => {
    const { routes } = routeNets([
      wire("a.OUT", { x: 0, y: 0 }, { x: 400, y: 60 }),
      wire("a.OUT", { x: 0, y: 0 }, { x: 400, y: 120 }),
      wire("a.OUT", { x: 0, y: 0 }, { x: 400, y: 180 }),
    ]);
    expect(new Set(routes.map((r) => r[1].x)).size).toBe(1);
  });

  it("prefers the landing column two rasters before the input for a lone backward wire", () => {
    const { routes } = routeNets([wire("s.OUT", { x: 400, y: 300 }, { x: 200, y: 100 })]);
    const r = routes[0];
    expect(r[r.length - 3].x).toBe(200 - 2 * RASTER);
  });

  it("keeps backward wires of two nets into one block nested without crossing each other", () => {
    const { routes } = routeNets([wire("s.OUT", { x: 400, y: 300 }, { x: 200, y: 100 }), wire("t.OUT", { x: 400, y: 340 }, { x: 200, y: 140 })]);
    expect(cross(routes[0], routes[1])).toBe(false);
  });
});

describe("backward wires", () => {
  const wire = (net: string, a: XY, b: XY): RouteIn => ({ net, a, b });

  it("of one net leave on one vertical", () => {
    const { routes } = routeNets([wire("s.OUT", { x: 400, y: 300 }, { x: 100, y: 100 }), wire("s.OUT", { x: 400, y: 300 }, { x: 100, y: 500 })]);
    expect(routes[0][1].x).toBe(routes[1][1].x);
  });

  it("choose the lane with the fewest crossings", () => {
    // a bus at x = 200 from y = 260 to 340, another vertical at x = 240 from y = 60 to 180
    const bus = [wire("b.OUT", { x: 100, y: 300 }, { x: 300, y: 260 }), wire("b.OUT", { x: 100, y: 300 }, { x: 300, y: 340 })].map((w) => ({ ...w, x: 200 }));
    const single = { ...wire("c.OUT", { x: 100, y: 60 }, { x: 300, y: 180 }), x: 240 };
    // half-way between its ports (y = 300) the wire would cross the bus
    const back = wire("s.OUT", { x: 400, y: 580 }, { x: 60, y: 20 });
    const { routes } = routeNets([...bus, single, back]);
    const lane = routes[3][2].y;
    // past the end of the bus instead
    expect(lane > 260 && lane < 340).toBe(false);
    expect(lane > 60 && lane < 180).toBe(false);
  });
});
