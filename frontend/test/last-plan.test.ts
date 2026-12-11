import { describe, expect, it } from "vitest";
import { lastPlanText, startPlan } from "../src/model/last-plan";

describe("startPlan", () => {
  it("opens the stored plan and sheet", () => expect(startPlan(lastPlanText("b", "s2"), ["a", "b"])).toEqual({ plan: "b", sheet: "s2" }));
  it("falls back to the first plan when the stored one is gone", () => expect(startPlan(lastPlanText("x", "s"), ["a", "b"])).toEqual({ plan: "a", sheet: "" }));
  it("falls back on nothing stored or broken text", () => {
    expect(startPlan(null, ["a"])).toEqual({ plan: "a", sheet: "" });
    expect(startPlan("{oops", ["a"])).toEqual({ plan: "a", sheet: "" });
    expect(startPlan('{"plan":5}', ["a"])).toEqual({ plan: "a", sheet: "" });
  });
  it("is null without plans", () => expect(startPlan(lastPlanText("a", "s"), [])).toBeNull());
});
