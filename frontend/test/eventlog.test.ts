import { afterEach, describe, expect, it } from "vitest";
import {
  EventTail, eventMessage, eventTarget, filterChoices, filterEvents, kindText, mergeEvents, NO_FILTER, severity, triggerText, valueText,
  type EventEntry,
} from "../src/model/eventlog";
import { setLang } from "../src/i18n";
import { MockApi } from "../src/api/mock";
import { emptyPlan } from "../src/model/types";

function ev(seq: number, extra: Partial<EventEntry> = {}): EventEntry {
  return { seq, ts: 1000 + seq, kind: "write", plan: "p", block: "o", port: "", entity: "input_number.yaac_test_out",
    old: null, new: seq, trigger: "", text: "", ...extra };
}

afterEach(() => setLang("en"));

describe("event log merge and filter", () => {
  it("merges without duplicates, ordered and capped", () => {
    const a = [ev(1), ev(2), ev(3)];
    expect(mergeEvents(a, [])).toBe(a);
    const merged = mergeEvents(a, [ev(3, { new: 99 }), ev(5), ev(4)]);
    expect(merged.map((e) => e.seq)).toEqual([1, 2, 3, 4, 5]);
    expect(merged[2].new).toBe(99);
    expect(mergeEvents(a, [ev(4), ev(5)], 3).map((e) => e.seq)).toEqual([3, 4, 5]);
  });

  it("filters by plan, entity and kind, newest first", () => {
    const all = [ev(1), ev(2, { plan: "q", entity: "light.x" }), ev(3, { kind: "hand", entity: "" }), ev(4, { kind: "plan", entity: "" })];
    expect(filterEvents(all, NO_FILTER).map((e) => e.seq)).toEqual([4, 3, 2, 1]);
    expect(filterEvents(all, { ...NO_FILTER, plan: "p" }).map((e) => e.seq)).toEqual([4, 3, 1]);
    expect(filterEvents(all, { ...NO_FILTER, entity: "light.x" }).map((e) => e.seq)).toEqual([2]);
    expect(filterEvents(all, { ...NO_FILTER, kinds: ["hand", "plan"] }).map((e) => e.seq)).toEqual([4, 3]);
    expect(filterChoices(all)).toEqual({ plans: ["p", "q"], entities: ["input_number.yaac_test_out", "light.x"] });
  });
});

describe("live tail", () => {
  it("holds new entries while paused and adds them on resume", () => {
    const tail = new EventTail(4);
    tail.push({ entries: [ev(1), ev(2)], seq: 2, backlog: true });
    tail.push({ entries: [ev(3)] });
    expect(tail.entries.map((e) => e.seq)).toEqual([1, 2, 3]);
    tail.pause();
    tail.push({ entries: [ev(4)] });
    tail.push({ entries: [ev(5)] });
    expect(tail.entries.map((e) => e.seq)).toEqual([1, 2, 3]);
    expect(tail.pending).toBe(2);
    tail.resume();
    expect(tail.entries.map((e) => e.seq)).toEqual([2, 3, 4, 5]);
    expect(tail.pending).toBe(0);
  });

  it("a new backlog replaces everything; clear empties", () => {
    const tail = new EventTail();
    tail.push({ entries: [ev(1)], backlog: true });
    tail.pause();
    tail.push({ entries: [ev(2)] });
    tail.push({ entries: [ev(7)], backlog: true });
    expect(tail.entries.map((e) => e.seq)).toEqual([7]);
    expect(tail.pending).toBe(0);
    tail.push({ entries: [ev(8)] });
    tail.clear();
    expect([tail.entries, tail.held]).toEqual([[], []]);
  });
});

describe("entry texts", () => {
  it("describes every kind", () => {
    expect(eventMessage(ev(1, { old: 2.5, new: 3.12345 }))).toBe("input_number.yaac_test_out: 2.5 → 3.123");
    expect(eventMessage(ev(1, { kind: "write_blocked", new: true }))).toBe("input_number.yaac_test_out: on not written (write protection)");
    expect(eventMessage(ev(1, { kind: "write_failed", new: false, text: "boom" }))).toBe("input_number.yaac_test_out: off refused: boom");
    expect(eventMessage(ev(1, { kind: "hand", block: "r", port: "OUT", new: 20 }))).toBe("r.OUT: manual 20");
    expect(eventMessage(ev(1, { kind: "hand", block: "r", port: "OUT", new: null }))).toBe("r.OUT: manual mode off");
    expect(eventMessage(ev(1, { kind: "force", block: "r", port: "OUT", new: 5 }))).toBe("r.OUT: forced to 5");
    expect(eventMessage(ev(1, { kind: "force", block: "r", port: "OUT", new: null }))).toBe("r.OUT: released");
    expect(eventMessage(ev(1, { kind: "tune", block: "r", new: 4, text: "params" }))).toBe("r: params changed (rev 4)");
    expect(eventMessage(ev(1, { kind: "plan", new: 3, text: "started" }))).toBe("started (rev 3)");
    expect(eventMessage(ev(1, { kind: "plan", new: null, text: "error: loop" }))).toBe("stopped with an error: loop");
    expect(eventMessage(ev(1, { kind: "plan", new: null, text: "odd" }))).toBe("odd");
    expect(eventMessage(ev(1, { kind: "save", new: 2, text: "plan" }))).toBe("saved (rev 2)");
    expect(eventMessage(ev(1, { kind: "save", block: "t1", new: 1, text: "type" }))).toBe("block type t1 saved (rev 1)");
    expect(eventMessage(ev(1, { kind: "block_error", block: "r", text: "RuntimeError: bad" }))).toBe("r: RuntimeError: bad");
    expect(eventMessage(ev(1, { kind: "future", text: "x" }))).toBe("x");
  });

  it("names triggers, kinds and values", () => {
    expect(triggerText("entity:sensor.t")).toBe("sensor.t changed");
    expect(triggerText("timer:r")).toBe("timer of r");
    expect(["cycle", "start", "hand", "force", "tune", ""].map(triggerText)).toEqual(["cycle", "plan start", "manual mode", "force", "online change", ""]);
    expect(triggerText("ref:Temp")).toBe("page reference Temp");
    expect(triggerText("ask:q")).toBe("answer to question q");
    expect(triggerText("forecast:f")).toBe("forecast of f");
    expect(triggerText("odd:x")).toBe("odd:x");
    expect(kindText("write_failed")).toBe("Failed write");
    expect(kindText("odd")).toBe("odd");
    expect([valueText(null), valueText(undefined), valueText("a"), valueText(1 / 3)]).toEqual(["–", "–", "a", "0.333"]);
    setLang("de");
    expect(triggerText("entity:sensor.t")).toBe("sensor.t geändert");
    expect(valueText(true)).toBe("an");
  });

  it("severity and click target", () => {
    expect(severity(ev(1, { kind: "write_failed" }))).toBe("error");
    expect(severity(ev(1, { kind: "block_error" }))).toBe("error");
    expect(severity(ev(1, { kind: "plan", text: "error: x" }))).toBe("error");
    expect(severity(ev(1, { kind: "plan", text: "fallback: x" }))).toBe("warning");
    expect(severity(ev(1, { kind: "write_blocked" }))).toBe("warning");
    expect(severity(ev(1))).toBe("");
    expect(eventTarget(ev(1, { block: "inst/inner" }))).toEqual({ plan: "p", block: "inst" });
    expect(eventTarget(ev(1, { block: "" }))).toEqual({ plan: "p", block: "" });
    expect(eventTarget(ev(1, { plan: "" }))).toBeNull();
  });
});

describe("mock event log", () => {
  it("records saves and plan state, sends batches and counts writes", async () => {
    const api = new MockApi([{ ...emptyPlan("p", "P"), rev: 1 }]);
    const batches: number[][] = [];
    const unsub = await api.subscribeEvents((b) => batches.push(b.entries.map((e) => e.seq)));
    const before = (await api.eventLog()).seq;
    const plan = (await api.listPlans())[0];
    await api.enablePlan(plan.id, !plan.enabled);
    api.record({ kind: "write", plan: plan.id, entity: "input_number.yaac_test_out", new: 1 });
    unsub();
    api.record({ kind: "write", plan: plan.id, entity: "input_number.yaac_test_out", new: 2 });
    expect(batches.length).toBe(3); // backlog + 2 live
    const log = await api.eventLog();
    expect(log.seq).toBe(before + 3);
    expect(log.counts.plans[plan.id]).toEqual({ total: 2, hour: 2 });
    expect((await api.listPlans()).find((p) => p.id === plan.id)?.writes).toEqual({ total: 2, hour: 2 });
    await api.clearEvents();
    expect((await api.eventLog()).entries).toEqual([]);
  });
});
