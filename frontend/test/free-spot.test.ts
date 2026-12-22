import { describe, expect, it } from "vitest";
import { freeSpot } from "../src/model/free-spot";
import { RASTER } from "../src/model/geometry";

describe("freeSpot", () => {
  const size = { w: 100, h: 60 };
  it("keeps the start when free", () => {
    expect(freeSpot({ x: 200, y: 110 }, size, [])).toEqual({ x: 200, y: 110 });
  });
  it("moves off an overlapping block, keeping the raster phase", () => {
    const taken = [{ x: 190, y: 100, w: 120, h: 80 }];
    const p = freeSpot({ x: 200, y: 110 }, size, taken);
    expect(p).not.toEqual({ x: 200, y: 110 });
    expect(Math.abs(p.x - 200) % RASTER).toBe(0);
    expect(Math.abs(p.y - 110) % RASTER).toBe(0);
    const clear = p.x >= 310 || p.x + size.w <= 190 || p.y >= 180 || p.y + size.h <= 100;
    expect(clear).toBe(true);
  });
  it("prefers a spot inside the visible area", () => {
    const taken = [{ x: 0, y: 0, w: 400, h: 400 }];
    const visible = { x: 0, y: 0, w: 600, h: 400 };
    const p = freeSpot({ x: 200, y: 100 }, size, taken, visible);
    expect(p.x).toBeGreaterThanOrEqual(400);
    expect(p.x + size.w).toBeLessThanOrEqual(600);
  });
  it("falls back outside the visible area when it is full", () => {
    const visible = { x: 0, y: 0, w: 200, h: 100 };
    const taken = [{ x: 0, y: 0, w: 200, h: 100 }];
    const p = freeSpot({ x: 20, y: 10 }, size, taken, visible);
    expect(taken.some((r) => p.x < r.x + r.w && r.x < p.x + size.w && p.y < r.y + r.h && r.y < p.y + size.h)).toBe(false);
  });
});

import { CATALOG } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";
import { touchWords } from "../src/i18n";

describe("addBlockFree", () => {
  it("never lands on an existing block, also when added twice at the same point", () => {
    const p = emptyPlan("f", "F");
    const ed = new Editor(p, catalogMap(CATALOG));
    const a = ed.addBlockFree("AND", { x: 300, y: 200 }, { width: 800, height: 600 });
    const b = ed.addBlockFree("AND", { x: 300, y: 200 }, { width: 800, height: 600 });
    const ba = ed.model.block(a)!;
    const bb = ed.model.block(b)!;
    expect(ba.x === bb.x && ba.y === bb.y).toBe(false);
    expect(Math.abs(ba.x - bb.x) >= 100 || Math.abs(ba.y - bb.y) >= 60).toBe(true);
  });
});

describe("addBlock (drop)", () => {
  it("dropped onto an existing block it moves to a free spot", () => {
    const ed = new Editor(emptyPlan("f", "F"), catalogMap(CATALOG));
    const a = ed.addBlock("AND", { x: 300, y: 200 });
    const b = ed.addBlock("AND", { x: 300, y: 200 });
    const ba = ed.model.block(a)!;
    const bb = ed.model.block(b)!;
    expect(Math.abs(ba.x - bb.x) >= 100 || Math.abs(ba.y - bb.y) >= 60).toBe(true);
  });
});

describe("touchWords", () => {
  it("uses touch wording and drops Alt shortcuts", () => {
    expect(touchWords("Click: select · drag: branch · Alt+drag: move junction")).toBe("Tap: select · drag: branch");
    expect(touchWords("Click: show · double-click: rename · right-click: menu")).toBe("Tap: show · double-tap: rename · long-press: menu");
    expect(touchWords("Klick: anzeigen · Doppelklick: umbenennen · Rechtsklick: Menü")).toBe("Tippen: anzeigen · Doppeltippen: umbenennen · Lang drücken: Menü");
  });
});

describe("pin area of a library insert", () => {
  it("keeps the input stub and the output stub of other blocks free", async () => {
    const { blockRect } = await import("../src/model/geometry");
    const ed = new Editor(emptyPlan("f", "F"), catalogMap(CATALOG));
    const a = ed.addBlock("RAMP", { x: 400, y: 200 });
    const ra = blockRect(ed.model.block(a)!, CATALOG.find((e) => e.type === "RAMP"));
    // aimed so that the new block's body would end right at the left edge of TIMERAMP, on top of its inputs' pins
    const b = ed.addBlockFree("DATE_PLAN", { x: ra.x - 30, y: ra.y + 40 }, { width: 1200, height: 800 });
    const bb = ed.model.block(b)!;
    const rb = blockRect(bb, CATALOG.find((e) => e.type === "DATE_PLAN"));
    const apart = rb.x + rb.w + 40 <= ra.x || ra.x + ra.w + 20 <= rb.x || rb.y + rb.h <= ra.y || ra.y + ra.h <= rb.y;
    expect(apart).toBe(true);
  });
});
