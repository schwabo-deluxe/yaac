import { describe, expect, it } from "vitest";
import { typedNumber } from "../src/model/typed-number";

describe("typedNumber", () => {
  it("accepts only a complete value inside the limits", () => {
    expect(typedNumber("35", 0, 100)).toBe(35);
    expect(typedNumber(" 3 ", 0, 100)).toBe(3);
    expect(typedNumber("0", 0, 100)).toBe(0);
    expect(typedNumber("125", 0, 100)).toBeNull();
    expect(typedNumber("-1", 0, 100)).toBeNull();
    expect(typedNumber("", 0, 100)).toBeNull();
    expect(typedNumber("1e", 0, 100)).toBeNull();
    expect(typedNumber("-", undefined, undefined)).toBeNull();
    expect(typedNumber("2.5", 0)).toBe(2.5);
  });
});
