import { describe, expect, it } from "vitest";
import { selectsOnFocus } from "../src/model/select-on-focus";

describe("selectsOnFocus", () => {
  it("selects one-line text fields, not checkboxes, ranges, readonly or opted-out fields", () => {
    expect(selectsOnFocus({ tagName: "INPUT", type: "text" })).toBe(true);
    expect(selectsOnFocus({ tagName: "INPUT", type: "number" })).toBe(true);
    expect(selectsOnFocus({ tagName: "INPUT", type: "search" })).toBe(true);
    expect(selectsOnFocus({ tagName: "INPUT", type: "checkbox" })).toBe(false);
    expect(selectsOnFocus({ tagName: "INPUT", type: "range" })).toBe(false);
    expect(selectsOnFocus({ tagName: "INPUT", type: "text", readOnly: true })).toBe(false);
    expect(selectsOnFocus({ tagName: "INPUT", type: "text", disabled: true })).toBe(false);
    expect(selectsOnFocus({ tagName: "INPUT", type: "text", dataset: { keepCaret: "" } })).toBe(false);
    expect(selectsOnFocus({ tagName: "TEXTAREA", type: "textarea" })).toBe(false);
  });
});
