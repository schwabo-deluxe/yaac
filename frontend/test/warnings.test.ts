import { afterEach, describe, expect, it } from "vitest";
import { serverText, setLang } from "../src/i18n";
import { Viewport } from "../src/model/viewport";
import { parseWarnings } from "../src/model/warnings";
import { emptyPlan } from "../src/model/types";

afterEach(() => setLang("en"));

function plan() {
  const p = emptyPlan("p");
  p.sheets = [{ id: "s1", name: "One" }, { id: "s2", name: "Two" }];
  p.blocks = [
    { id: "a", type: "IN_REAL", x: 0, y: 0, params: {}, sheet: "s1" },
    { id: "b", type: "OUT_REAL", x: 0, y: 0, params: {}, sheet: "s2" },
  ] as typeof p.blocks;
  return p;
}

describe("parseWarnings", () => {
  it("assigns warnings to blocks and sheets by their id prefix", () => {
    const w = parseWarnings(plan(), ["a: no entity", "b.IN: wire from a.OUT crosses sheets", "zz: other", "no prefix at all"]);
    expect(w.map((x) => [x.block, x.sheet])).toEqual([["a", "s1"], ["b", "s2"], [null, null], [null, null]]);
    expect(w[0].text).toBe("a: no entity");
  });
});

describe("Viewport.centerOn", () => {
  it("puts the rectangle centre in the middle of the area, at least at minScale", () => {
    const v = new Viewport(0, 0, 0.3);
    v.centerOn({ x: 100, y: 50, w: 40, h: 20 }, 800, 600);
    expect(v.scale).toBe(0.6);
    expect(v.toScreen({ x: 120, y: 60 })).toEqual({ x: 400, y: 300 });
  });
});

describe("plan warning texts", () => {
  it("are translated and unknown ones stay English", () => {
    setLang("de");
    expect(serverText("lamp: no entity")).toBe("lamp: keine Entität");
    expect(serverText("hand: manual value on since 2026-12-01 10:00 UTC, ends after 4 h")).toBe(
      "hand: Handwert aktiv seit 2026-12-01 10:00 UTC, endet nach 4 h",
    );
    expect(serverText("hand: manual value on, never ends (hand_max_h 0)")).toContain("endet nie");
    expect(serverText("x: wire from a.OUT crosses sheets ('A' -> 'B') and is not drawn; use a jump mark pair (JUMP_OUT / JUMP_IN)")).toContain("Sprungmarken-Paar");
    expect(serverText("c: only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it")).toContain("Blatt");
    expect(serverText("a: something new")).toBe("a: something new");
  });
});
