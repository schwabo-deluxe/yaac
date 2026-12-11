import { describe, expect, it } from "vitest";
import { canRedo, canUndo, emptyHistory, HISTORY_CAP, historyKey, HistoryTracker, record, redo, undo } from "../src/model/dialog-history";

const key = (o: Partial<{ key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }>) =>
  historyKey({ key: "z", ctrlKey: false, metaKey: false, shiftKey: false, ...o });

describe("dialog history", () => {
  it("starts empty", () => {
    const h = emptyHistory();
    expect(canUndo(h)).toBe(false);
    expect(canRedo(h)).toBe(false);
    expect(undo(h, "a").value).toBeNull();
    expect(redo(h, "a").value).toBeNull();
  });

  it("undoes and redoes step by step", () => {
    let h = record(emptyHistory(), "0:0", "1:1");
    h = record(h, "1:1", "2:2");
    let r = undo(h, "2:2");
    expect(r.value).toBe("1:1");
    r = undo(r.history, "1:1");
    expect(r.value).toBe("0:0");
    expect(canUndo(r.history)).toBe(false);
    let q = redo(r.history, "0:0");
    expect(q.value).toBe("1:1");
    q = redo(q.history, "1:1");
    expect(q.value).toBe("2:2");
    expect(canRedo(q.history)).toBe(false);
  });

  it("ignores unchanged values and a new step clears redo", () => {
    const h = record(emptyHistory(), "a", "a");
    expect(canUndo(h)).toBe(false);
    const h2 = record(emptyHistory(), "a", "b");
    const u = undo(h2, "b");
    expect(canRedo(u.history)).toBe(true);
    expect(canRedo(record(u.history, "a", "c"))).toBe(false);
  });

  it("caps the stack at 100 steps, dropping the oldest", () => {
    let h = emptyHistory();
    for (let i = 0; i < 150; i++) h = record(h, String(i), String(i + 1));
    expect(h.past.length).toBe(HISTORY_CAP);
    expect(h.past[0]).toBe("50");
    let cur = "150";
    let n = 0;
    for (let r = undo(h, cur); r.value !== null; r = undo(r.history, cur)) {
      cur = r.value;
      h = r.history;
      n++;
    }
    expect(n).toBe(100);
    expect(cur).toBe("50");
  });

  it("maps keys", () => {
    expect(key({ ctrlKey: true })).toBe("undo");
    expect(key({ metaKey: true, key: "Z" })).toBe("undo");
    expect(key({ ctrlKey: true, key: "y" })).toBe("redo");
    expect(key({ ctrlKey: true, shiftKey: true })).toBe("redo");
    expect(key({})).toBeNull();
    expect(key({ ctrlKey: true, key: "a" })).toBeNull();
    expect(key({ ctrlKey: true, altKey: true })).toBeNull();
  });
});

describe("history tracker", () => {
  it("records one step per change outside an edit", () => {
    const t = new HistoryTracker("a");
    t.change("b");
    t.change("b");
    t.change("c");
    expect(t.history.past).toEqual(["a", "b"]);
  });

  it("holds an edit back until it ends and records it as one step", () => {
    const t = new HistoryTracker("a");
    t.begin();
    t.change("b");
    t.change("bc");
    expect(t.history.past).toEqual([]);
    t.end("bcd");
    expect(t.history.past).toEqual(["a"]);
  });

  it("undo closes a running edit, then goes back; redo returns", () => {
    const t = new HistoryTracker("a");
    t.change("b");
    t.begin();
    t.change("bx");
    expect(t.undo("bx")).toBe("b");
    expect(t.undo("b")).toBe("a");
    expect(t.undo("a")).toBeNull();
    expect(t.redo("a")).toBe("b");
    expect(t.redo("b")).toBe("bx");
    expect(t.redo("bx")).toBeNull();
  });

  it("a restored snapshot is not recorded again, a new change clears redo", () => {
    const t = new HistoryTracker("a");
    t.change("b");
    t.undo("b");
    t.change("a");
    expect(t.history.past).toEqual([]);
    t.change("c");
    expect(canRedo(t.history)).toBe(false);
  });

  it("adopt moves the base without a step, only when nothing is pending", () => {
    const t = new HistoryTracker("a");
    t.adopt("a", "a2");
    t.change("a2");
    expect(t.history.past).toEqual([]);
    t.change("b");
    t.adopt("b", "b2");
    t.adopt("zzz", "q");
    t.change("b2");
    expect(t.history.past).toEqual(["a2"]);
  });

  it("reset forgets everything", () => {
    const t = new HistoryTracker("a");
    t.change("b");
    t.reset("x");
    expect(canUndo(t.history)).toBe(false);
  });
});
