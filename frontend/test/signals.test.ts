import { afterEach, describe, expect, it } from "vitest";
import { CATALOG, MockApi } from "../src/api/mock";
import { setLang } from "../src/i18n";
import { Editor } from "../src/model/editor";
import { catalogMap, History, PlanModel, RenameBlock } from "../src/model/plan-model";
import {
  assumedText,
  changedSignals,
  checkStart,
  defaultSignal,
  fromLocalInput,
  parseSignal,
  previewSpan,
  rowsResult,
  rowWithKind,
  SetSignals,
  signalInputs,
  signalKinds,
  signalPreview,
  signalRows,
  signalSummary,
  signalValue,
  sparkPath,
  toLocalInput,
  validateSignal,
} from "../src/model/signals";
import { SimState, type SimMessage } from "../src/model/sim";
import type { PlanData, SignalSpec } from "../src/model/types";

const cat = catalogMap(CATALOG);

const plan = (): PlanData => ({
  id: "p", name: "P", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "x", type: "IN_REAL", x: 0, y: 0, params: { entity_id: "sensor.t" } },
    { id: "b", type: "IN_BOOL", x: 0, y: 100, params: {} },
    { id: "s", type: "IN_TEXT", x: 0, y: 200, params: {} },
    { id: "g", type: "GT", x: 100, y: 0, params: {} },
    { id: "o", type: "OUT_BOOL", x: 200, y: 0, params: {} },
  ],
  wires: [
    { from: ["x", "OUT"], to: ["g", "IN1"] },
    { from: ["g", "OUT"], to: ["o", "IN"] },
  ],
});

afterEach(() => setLang("en"));

describe("signal values (same as engine/signals.py)", () => {
  it("step, ramp, sine, pulse, constant", () => {
    expect(signalValue({ kind: "step", from: 18, to: 22, at: 600 }, 599.9)).toBe(18);
    expect(signalValue({ kind: "step", from: 18, to: 22, at: 600 }, 600)).toBe(22);
    const ramp: SignalSpec = { kind: "ramp", from: 10, to: 20, start: 100, duration: 1000 };
    expect([0, 100, 600, 1100, 5000].map((s) => signalValue(ramp, s))).toEqual([10, 10, 15, 20, 20]);
    expect(signalValue({ kind: "ramp", from: 0, to: 5, start: 60, duration: 0 }, 61)).toBe(5);
    const sine: SignalSpec = { kind: "sine", offset: 20, amplitude: 2, period: 3600, phase: 0 };
    expect(signalValue(sine, 900)).toBeCloseTo(22);
    expect(signalValue(sine, 2700)).toBeCloseTo(18);
    expect(signalValue({ ...sine, phase: 90 }, 0)).toBeCloseTo(22);
    const pulse: SignalSpec = { kind: "pulse", low: 0, high: 5, period: 600, width: 60 };
    expect([0, 59, 60, 600, 1199.5].map((s) => signalValue(pulse, s))).toEqual([5, 5, 0, 5, 0]);
    expect(signalValue({ kind: "constant", value: 21.5 }, 1e6)).toBe(21.5);
    expect(signalValue({ kind: "pulse" }, 0)).toBe(1); // missing fields take the defaults
  });

  it("BOOL and INT inputs", () => {
    const pulse: SignalSpec = { kind: "pulse", low: false, high: true, period: 60, width: 20 };
    expect(signalValue(pulse, 0, "BOOL")).toBe(true);
    expect(signalValue(pulse, 30, "BOOL")).toBe(false);
    expect(signalValue({ kind: "ramp", from: 0, to: 10, start: 0, duration: 100 }, 44, "INT")).toBe(4);
    expect(signalKinds("BOOL")).toEqual(["constant", "step", "pulse"]);
    expect(signalKinds("REAL")).toHaveLength(5);
    expect(signalKinds("TEXT")).toEqual([]);
    expect(defaultSignal("pulse", "BOOL")).toEqual({ kind: "pulse", low: false, high: true, period: 3600, width: 600 });
    expect(defaultSignal("step", "REAL", { kind: "constant", from: 18 })).toEqual({ kind: "step", from: 18, to: 1, at: 3600 });
  });

  it("validates like the server", () => {
    expect(validateSignal({ kind: "sine", period: 1 }, "REAL")).toEqual({ period: "Between 2 s and 31 days" });
    expect(validateSignal({ kind: "pulse", period: 60, width: 61 }, "REAL")).toEqual({ width: "Between 0 and the period" });
    expect(validateSignal({ kind: "ramp", duration: -1 }, "REAL")).toEqual({ duration: "Between 0 and 31 days" });
    expect(validateSignal({ kind: "step", at: 40 * 86400 }, "REAL")).toEqual({ at: "At most 31 days" });
    expect(validateSignal({ kind: "sine" }, "BOOL")).toEqual({ kind: "Not available for this input" });
    const ok = parseSignal("step", "REAL", { from: "18,5", to: "22", at: "600" });
    expect(ok).toEqual({ spec: { kind: "step", from: 18.5, to: 22, at: 600 }, errors: {} });
    expect(parseSignal("step", "REAL", { from: "x", to: "22", at: "600" }).errors).toEqual({ from: "A number is needed" });
    setLang("de");
    expect(parseSignal("sine", "REAL", { offset: "0", amplitude: "1", period: "1", phase: "0" }).errors.period).toBe("Zwischen 2 s und 31 Tagen");
  });

  it("previews and sparkline", () => {
    const pts = signalPreview({ kind: "step", from: 0, to: 1, at: 600 }, "REAL", previewSpan({ kind: "step", from: 0, to: 1, at: 600 }), 4);
    expect(pts).toEqual([[0, 0], [300, 0], [600, 1], [900, 1], [1200, 1]]);
    expect(previewSpan({ kind: "sine", period: 86400 })).toBe(2 * 86400);
    expect(previewSpan({ kind: "sine", period: 30 * 86400 })).toBe(31 * 86400);
    expect(sparkPath([[0, 0], [10, 1]], 100, 20)).toBe("M0.0,18.0L100.0,2.0");
    expect(sparkPath([[0, 5], [10, 5]], 100, 20)).toBe("M0.0,10.0L100.0,10.0"); // flat: middle
    expect(signalSummary({ kind: "step", from: 18, to: 22, at: 600 })).toBe("Step 18 → 22 at 600 s");
  });
});

describe("signals in the plan", () => {
  it("lists the inputs that can take a signal", () => {
    expect(signalInputs(plan(), cat)).toEqual([
      { id: "x", type: "REAL", source: "sensor.t" },
      { id: "b", type: "BOOL", source: "" },
    ]);
  });

  it("SetSignals is one undo step and keeps other sim settings", () => {
    const m = new PlanModel(plan(), cat);
    const h = new History(m);
    h.run(new SetSignals({ x: { kind: "constant", value: 3 } }));
    expect(m.plan.sim).toEqual({ signals: { x: { kind: "constant", value: 3 } } });
    h.run(new SetSignals({}));
    expect(m.plan.sim).toBeUndefined();
    h.undo();
    expect(m.plan.sim?.signals?.x).toEqual({ kind: "constant", value: 3 });
    h.undo();
    expect(m.plan.sim).toBeUndefined();
    m.plan.sim = { other: 1 } as never;
    h.run(new SetSignals({}));
    expect(m.plan.sim).toEqual({ other: 1 });
  });

  it("Editor.setSignals reports what changed; renaming a block moves its signal", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.setSignals({})).toEqual({});
    expect(ed.history.dirty).toBe(false);
    expect(ed.setSignals({ x: { kind: "constant", value: 3 } })).toEqual({ x: { kind: "constant", value: 3 } });
    expect(ed.history.dirty).toBe(true);
    expect(changedSignals({ x: { kind: "constant", value: 3 } }, { b: { kind: "constant", value: true } })).toEqual({
      x: null,
      b: { kind: "constant", value: true },
    });
    ed.history.run(new RenameBlock("x", "temp"));
    expect(ed.model.plan.sim?.signals).toEqual({ temp: { kind: "constant", value: 3 } });
    ed.undo();
    expect(ed.model.plan.sim?.signals).toEqual({ x: { kind: "constant", value: 3 } });
  });

  it("dialog rows: kind change keeps values, results and errors", () => {
    const inputs = signalInputs(plan(), cat);
    const rows = signalRows(inputs, { x: { kind: "step", from: 18, to: 22, at: 600 }, gone: { kind: "constant", value: 1 } });
    expect(rows.x).toEqual({ kind: "step", raw: { from: "18", to: "22", at: "600" } });
    expect(rows.b).toEqual({ kind: "", raw: {} });
    rows.x = rowWithKind(rows.x, "ramp", "REAL");
    expect(rows.x.raw).toEqual({ from: "18", to: "22", start: "0", duration: "3600" });
    rows.b = rowWithKind(rows.b, "pulse", "BOOL");
    expect(rows.b.raw).toEqual({ low: false, high: true, period: "3600", width: "600" });
    expect(rowsResult(inputs, rows).signals).toEqual({
      x: { kind: "ramp", from: 18, to: 22, start: 0, duration: 3600 },
      b: { kind: "pulse", low: false, high: true, period: 3600, width: 600 },
    }); // the stale "gone" signal is dropped
    rows.b.raw.width = "4000";
    expect(rowsResult(inputs, rows).errors).toEqual({ b: { width: "Between 0 and the period" } });
    expect(rowWithKind(rows.x, "", "REAL")).toEqual({ kind: "", raw: {} });
  });

  it("explains assumed inputs", () => {
    expect(assumedText("signal:sine")).toBe("test signal (Sine)");
    expect(assumedText("ref:src")).toBe("replayed from plan src");
    setLang("de");
    expect(assumedText("perfect_forecast")).toBe("Prognose = die gemessenen Werte (perfekte Prognose)");
    expect(assumedText("signal:step")).toBe("Testsignal (Sprung)");
    expect(assumedText("forecast_frozen")).toBe("Prognose beim Start abgerufen, während der Simulation nicht aktualisiert");
  });
});

describe("simulation start", () => {
  it("datetime-local round trip and checks", () => {
    const at = new Date(2026, 10, 29, 14, 5).getTime() / 1000;
    expect(toLocalInput(at)).toBe("2026-11-29T14:05");
    expect(fromLocalInput("2026-11-29T14:05")).toBe(at);
    expect(fromLocalInput("")).toBeNull();
    expect(checkStart(null, at)).toBe("Choose a date and time");
    expect(checkStart(at, at)).toBe("The start must be in the past");
    expect(checkStart(at - 60, at)).toBe("");
    expect(checkStart(at - 32 * 86400, at)).toBe("The start can be at most 31 days back");
  });

  it("the mock simulation follows signals, starts at a history point and takes set_signal", async () => {
    const p = { ...plan(), sim: { signals: { x: { kind: "step", from: 1, to: 9, at: 30 } as SignalSpec } } };
    const api = new MockApi([p]);
    api.liveInterval = 0;
    const msgs: SimMessage[] = [];
    const at = Math.floor(Date.now() / 1000) - 3600;
    const stop = await api.subscribeSim({ plan: p, start: { at } }, (m) => msgs.push(m));
    const s = new SimState();
    s.apply(msgs[0]);
    expect(s.info?.t0).toBe(at);
    expect(s.assumed).toEqual({ x: "signal:step" });
    expect(s.live.value("x", "OUT")).toBe(1);
    await api.simControl(s.session, { action: "jump", seconds: 60 });
    const sim = (api as unknown as { sims: Map<string, Parameters<MockApi["simSnapshot"]>[0]> }).sims.get(s.session)!;
    api.simAdvance(sim);
    expect(api.simSnapshot(sim).values!["x.OUT"]).toBe(9);
    await api.simSet(s.session, { action: "set_signal", block_id: "x", value: { kind: "constant", value: 4 } });
    expect(api.simSnapshot(sim).values!["x.OUT"]).toBe(4);
    await expect(api.simSet(s.session, { action: "set_signal", block_id: "g", value: null })).rejects.toThrow("not an input");
    stop();
    await expect(api.subscribeSim({ plan: p, start: { at: Date.now() / 1000 + 60 } }, () => {})).rejects.toThrow("past");
  });

  it("the mock backtest uses the signals", async () => {
    const p = { ...plan(), sim: { signals: { x: { kind: "step", from: 1, to: 9, at: 50 } as SignalSpec } } };
    const res = await new MockApi([p]).replay({ plan: p, t0: 0, t1: 100, points: 10 });
    expect(res.series["x.OUT"]).toEqual([[0, 1], [50, 9]]);
    expect(res.assumed).toEqual({ x: "signal:step" });
  });
});
