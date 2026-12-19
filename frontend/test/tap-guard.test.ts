import { describe, expect, it } from "vitest";
import { OPEN_GUARD_MS, tapIgnored } from "../src/model/tap-guard";

describe("tapIgnored", () => {
  it("ignores taps right after opening, accepts later ones", () => {
    expect(tapIgnored(1000, 1100)).toBe(true);
    expect(tapIgnored(1000, 1000 + OPEN_GUARD_MS - 1)).toBe(true);
    expect(tapIgnored(1000, 1000 + OPEN_GUARD_MS)).toBe(false);
  });
});
