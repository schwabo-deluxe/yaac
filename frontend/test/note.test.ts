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
