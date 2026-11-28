import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { blockRect, noteLines, noteSize, noteWidth, ports } from "../src/model/geometry";
import type { BlockData } from "../src/model/types";

describe("note block", () => {
  it("wraps words and long tokens", () => {
    expect(noteLines("eins zwei drei", 80)).toEqual(["eins zwei", "drei"]);
    expect(noteLines("a b\n\nc", 200)).toEqual(["a b", "", "c"]);
    expect(noteLines("x".repeat(20), 80)).toEqual(["xxxxxxxxx", "xxxxxxxxx", "xx"]);
  });

  it("sizes from width param and text", () => {
    expect(noteWidth({})).toBe(200);
    expect(noteWidth({ width: 5000 })).toBe(800);
    const one = noteSize({}, "kurz").h;
    expect(noteSize({}, "kurz\nzwei\ndrei").h).toBeGreaterThan(one);
  });

  it("has no ports and a rect following its text", () => {
    const entry = CATALOG.find((e) => e.type === "NOTE")!;
    const b: BlockData = { id: "n", type: "NOTE", x: 10, y: 20, params: { width: 240 }, comment: "Hallo" };
    expect(ports(b, entry)).toEqual([]);
    expect(blockRect(b, entry)).toMatchObject({ x: 10, y: 20, w: 240 });
  });
});

describe("block comments", () => {
  it("wrap instead of being cut off", async () => {
    const { commentLines } = await import("../src/model/geometry");
    const c = "Fenster offen → gemerkten Sollwert statt aktuellem verwenden";
    const lines = commentLines(c);
    expect(lines.length).toBe(2);
    expect(lines.join(" ")).toBe(c);
    expect(lines.every((l) => l.length <= 34)).toBe(true);
    expect(commentLines("a\nb")).toEqual(["a", "b"]);
    const many = commentLines(Array.from({ length: 10 }, (_, i) => `line ${i}`).join("\n"));
    expect(many.length).toBe(6);
    expect(many[5]).toBe("line 5 …");
  });
});
