import { describe, expect, it } from "vitest";
import { COALESCE_MS, MAX_UNDO, canRedo, canUndo, newUndo, pushUndo, redo, undo } from "../src/model/undo";

describe("undo stack", () => {
  it("steps back and forward", () => {
    let u = newUndo("a");
    expect(canUndo(u)).toBe(false);
    u = pushUndo(u, "b", null, 0);
    u = pushUndo(u, "c", null, 1);
    expect(u.present).toBe("c");
    u = undo(u);
    expect(u.present).toBe("b");
    expect(canRedo(u)).toBe(true);
    u = undo(u);
    expect(u.present).toBe("a");
    expect(undo(u)).toBe(u);
    u = redo(redo(u));
    expect(u.present).toBe("c");
    expect(redo(u)).toBe(u);
  });

  it("ignores an unchanged state and drops the redo line on a new edit", () => {
    let u = pushUndo(newUndo("a"), "b", null, 0);
    expect(pushUndo(u, "b", null, 1)).toBe(u);
    u = undo(u);
    u = pushUndo(u, "x", null, 5);
    expect(canRedo(u)).toBe(false);
    expect(undo(u).present).toBe("a");
  });

  it("merges edits with the same key into one step", () => {
    let u = newUndo(0);
    u = pushUndo(u, 1, "drag", 0);
    u = pushUndo(u, 2, "drag", 100);
    u = pushUndo(u, 3, "drag", 200);
    expect(u.past).toEqual([0]);
    expect(undo(u).present).toBe(0);
    // another key, or a pause, starts a new step
    u = pushUndo(u, 4, "slider", 300);
    u = pushUndo(u, 5, "slider", 300 + COALESCE_MS + 1);
    expect(u.past).toEqual([0, 3, 4]);
  });

  it("keeps a bounded history", () => {
    let u = newUndo(0);
    for (let i = 1; i <= MAX_UNDO + 20; i++) u = pushUndo(u, i, null, i);
    expect(u.past.length).toBe(MAX_UNDO);
  });
});

import { isDirty as _isDirty, newUndo as _newUndo, pushUndo as _pushUndo, undo as _undo } from "../src/model/undo";
describe("isDirty", () => {
  it("tracks the saved state", () => {
    const a = { v: 1 }, b = { v: 2 };
    let u = _newUndo(a);
    expect(_isDirty(u, a)).toBe(false);
    u = _pushUndo(u, b);
    expect(_isDirty(u, a)).toBe(true);
    expect(_isDirty(_undo(u), a)).toBe(false);
    expect(_isDirty(u, b)).toBe(false);
    expect(_isDirty(u, null)).toBe(false);
  });
  it("compares by content: a no-op edit (a copy) is not dirty", () => {
    const a = { v: 1, list: [1, 2] };
    let u = _newUndo(a);
    u = _pushUndo(u, JSON.parse(JSON.stringify(a)));
    expect(u.present).not.toBe(a);
    expect(_isDirty(u, a)).toBe(false);
    u = _pushUndo(u, { v: 1, list: [1, 3] });
    expect(_isDirty(u, a)).toBe(true);
  });
});
