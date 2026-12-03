import { afterEach, describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { serverText, setLang } from "../src/i18n";
import { DE } from "../src/i18n-de";
import { backtestBlockErrors, blockErrorsChip, canJump, formatElapsed, formatSimTime, isSimInput, jumpTarget, keepsAlive, parseStartChoice, pendingJump, SIM_JUMPS, simSetFor, SimState, startOf, statesOf, writesTip, type SimInfo, type SimMessage } from "../src/model/sim";
import type { PlanData } from "../src/model/types";

const info = (over: Partial<SimInfo> = {}): SimInfo => ({
  now: 1000, t0: 1000, t1: 1000 + 31 * 86400, playing: true, speed: 1, target: null, slow: false, done: false, error: null, writes: {}, ...over,
});

afterEach(() => setLang("en"));

const plan: PlanData = {
  id: "p", name: "P", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "in", type: "IN_BOOL", x: 0, y: 0, params: {} },
    { id: "t", type: "TON", x: 100, y: 0, params: { PT: 10 } },
    { id: "o", type: "OUT_BOOL", x: 200, y: 0, params: {} },
  ],
  wires: [
    { from: ["in", "OUT"], to: ["t", "IN"] },
    { from: ["t", "Q"], to: ["o", "IN"] },
  ],
};

describe("SimState", () => {
  it("applies the first snapshot, diffs and the end", () => {
    const s = new SimState();
    s.apply({ session: "abc", missing: ["in"], values: { "t.Q": false }, timers: { t: { due: 1010, pt: 10 } }, sim: info() });
    expect(s.session).toBe("abc");
    expect(s.missing).toEqual(["in"]);
    expect(s.live.value("t", "Q")).toBe(false);
    expect(s.active).toBe(true);
    // timers count against the simulated time, not the browser clock
    expect(s.live.timer("t")).toEqual({ left: 10, pt: 10 });
    const v = s.version;
    s.apply({ values: { "t.Q": true }, sim: info({ now: 1004, writes: { o: 2 } }) });
    expect(s.version).toBe(v + 1);
    expect(s.live.timer("t")?.left).toBe(6);
    expect(s.elapsed()).toBe("+4 s");
    expect(s.writes()).toBe(2);
    s.apply({ ended: "idle" } as SimMessage);
    expect(s.ended).toBe("idle");
    expect(s.active).toBe(false);
  });

  it("keeps the inputs without a value until set and notes the end of the history", () => {
    const s = new SimState();
    s.apply({ session: "a", missing: ["in", "x"], values: { "in.OUT": null, "x.OUT": null }, sim: info(), history_end: 2000 });
    expect(s.stillMissing()).toEqual(["in", "x"]);
    expect(s.pastHistory).toBe(false);
    s.apply({ values: { "in.OUT": true }, sim: info({ now: 2000 }) });
    expect(s.stillMissing()).toEqual(["x"]);
    expect(s.historyEnd).toBe(2000);
    expect(s.pastHistory).toBe(true);
    const now = new SimState();
    now.apply({ session: "b", history_end: null, sim: info({ now: 1e12 }) });
    expect(now.pastHistory).toBe(false);
  });

  it("is kept alive while shown, not ended and the page is visible", () => {
    const s = new SimState();
    expect(keepsAlive(null, true)).toBe(false);
    expect(keepsAlive(s, true)).toBe(false); // no session yet
    s.apply({ session: "a", sim: info({ done: true }) });
    expect(keepsAlive(s, true)).toBe(true); // the end of the span can still be looked at
    expect(keepsAlive(s, false)).toBe(false);
    s.apply({ ended: "idle" } as SimMessage);
    expect(keepsAlive(s, true)).toBe(false);
  });

  it("is not active at the end of the span", () => {
    const s = new SimState();
    s.setInfo(info({ done: true }));
    expect(s.active).toBe(false);
  });
});

describe("sim helpers", () => {
  it("routes the popup to set_input, force or release", () => {
    expect(isSimInput("IN_REAL")).toBe(true);
    expect(isSimInput("FORECAST")).toBe(true);
    expect(isSimInput("REF_IN_BOOL")).toBe(true);
    expect(isSimInput("TON")).toBe(false);
    expect(simSetFor("IN_REAL", "a", "OUT", 3)).toEqual({ action: "set_input", block_id: "a", value: 3 });
    expect(simSetFor("IN_REAL", "a", "OUT", null)).toEqual({ action: "release", block_id: "a", port: "OUT" });
    expect(simSetFor("TON", "t", "Q", true)).toEqual({ action: "force", block_id: "t", port: "Q", value: true });
    expect(simSetFor("FORECAST", "f", "VALID", false)).toEqual({ action: "force", block_id: "f", port: "VALID", value: false });
  });

  it("remembers the chosen start and uses it for the first start too", () => {
    const fresh = { from: "now", at: "", states: "fresh", scenario: "" };
    expect(parseStartChoice(null)).toEqual(fresh);
    expect(parseStartChoice("{bad")).toEqual(fresh);
    expect(parseStartChoice('{"from":"later"}')).toEqual(fresh);
    const choice = parseStartChoice('{"from":"history","at":"2026-11-29T14:05","states":"live","scenario":"door"}');
    expect(choice).toEqual({ from: "history", at: "2026-11-29T14:05", states: "live", scenario: "door" });
    // the states of the running plan only from now and while it runs
    expect(statesOf(choice, true)).toBe("fresh");
    expect(statesOf({ ...choice, from: "now" }, true)).toBe("live");
    expect(statesOf({ ...choice, from: "now" }, false)).toBe("fresh");
    const at = new Date(2026, 10, 29, 14, 5).getTime() / 1000;
    expect(startOf(choice, at + 3600)).toEqual({ start: { at } });
    expect(startOf(choice, at)).toEqual({ error: "The start must be in the past" });
    expect(startOf({ ...choice, at: "" }, at)).toEqual({ error: "Choose a date and time" });
    expect(startOf({ ...choice, from: "now" }, at)).toEqual({ start: "now" });
  });

  it("has German labels for the jumps and the server texts", () => {
    for (const j of SIM_JUMPS) expect(DE[j.label], j.label).toBeTruthy();
    setLang("de");
    for (const text of [
      "the simulation has ended",
      "at most 2 simulations at a time",
      "the start must be in the past",
      "the start can be at most 31 days back",
      "unknown simulation session",
      "speed must be one of 1, 10, 60, 600",
      "jump must be between 0 and 604800 s",
      "t is not an input block",
      "unknown block nope",
      "r.NOPE is not an output",
      "r: ports change, restart needed",
      "a signal must be an object or null",
      "bad value 'x' for REAL: could not convert",
      "write-back loop on input_number.x",
      "block 'r': step_s must be at least 0.01 s (empty = automatic)",
      "r: step_s must be at least 0.01 s (empty = automatic)",
    ])
      expect(serverText(text), text).not.toBe(text);
    expect(serverText("at most 2 simulations at a time")).toBe("höchstens 2 Simulationen gleichzeitig");
  });

  it("shows block errors of the simulation and the backtest", () => {
    expect(blockErrorsChip(info())).toBeNull();
    const at = new Date(2026, 10, 29, 14, 5, 9).getTime() / 1000;
    const e = { t: at, block: "py1", text: "ZeroDivisionError: division by zero" };
    const chip = blockErrorsChip(info({ block_errors: 3, last_block_error: e }));
    expect(chip).toEqual({ label: "Block errors: 3", title: "Block py1 failed at 2026-11-29 14:05:09: ZeroDivisionError: division by zero" });
    const result = { t0: 0, t1: 1, series: {}, writes: {}, status: {}, error: null, error_t: null, missing: [], assumed: {} };
    expect(backtestBlockErrors(result)).toBeNull();
    expect(backtestBlockErrors({ ...result, block_errors: [e], block_error_count: 120 })).toBe(
      "Block errors in the backtest: 120. Block py1 failed at 2026-11-29 14:05:09: ZeroDivisionError: division by zero",
    );
    setLang("de");
    expect(blockErrorsChip(info({ block_errors: 1, last_block_error: e }))?.label).toBe("Bausteinfehler: 1");
    expect(backtestBlockErrors({ ...result, block_errors: [e] })).toContain("Baustein py1 fehlgeschlagen um");
  });

  it("formats the simulated clock", () => {
    expect(formatElapsed(42)).toBe("42 s");
    expect(formatElapsed(3723)).toBe("1:02:03");
    expect(formatElapsed(2 * 86400 + 3 * 3600 + 4 * 60 + 5)).toBe("2 d 3:04:05");
    const t = new Date(2026, 10, 29, 14, 5, 9).getTime() / 1000;
    expect(formatSimTime(t)).toBe("2026-11-29 14:05:09");
  });
});

describe("MockApi simulation", () => {
  const setup = async () => {
    const api = new MockApi([plan]);
    api.liveInterval = 0;
    const msgs: SimMessage[] = [];
    const unsub = await api.subscribeSim({ plan_id: "p", start: "hand", playing: false, t0: 0 }, (m) => msgs.push(m));
    return { api, msgs, unsub, session: msgs[0].session! };
  };

  it("starts with a snapshot, session and missing inputs", async () => {
    const { msgs, unsub, api } = await setup();
    expect(msgs[0].missing).toEqual(["in"]);
    expect(msgs[0].sim?.now).toBe(0);
    expect(msgs[0].values?.["t.Q"]).toBeTypeOf("boolean");
    expect(api.sims.size).toBe(1);
    unsub();
    expect(api.sims.size).toBe(0);
  });

  it("controls the clock and sets inputs and forces", async () => {
    const { api, session, unsub } = await setup();
    expect((await api.simControl(session, { action: "speed", speed: 60 })).speed).toBe(60);
    await expect(api.simControl(session, { action: "speed", speed: 7 })).rejects.toThrow("speed");
    expect((await api.simControl(session, { action: "jump", seconds: 3600 })).target).toBe(3600);
    // a second click while the first jump runs adds to it
    expect((await api.simControl(session, { action: "jump", seconds: 600 })).target).toBe(4200);
    const sim = api.sims.get(session)!;
    sim.info.target = 3600;
    api.simAdvance(sim);
    expect(sim.info.now).toBe(3600);
    expect(sim.info.writes.o).toBe(60);
    await api.simSet(session, { action: "set_input", block_id: "in", value: true });
    expect(api.simSnapshot(sim).values?.["in.OUT"]).toBe(true);
    const res = await api.simSet(session, { action: "force", block_id: "t", port: "Q", value: true });
    expect(res.forces).toEqual({ "t.Q": true });
    expect((await api.simSet(session, { action: "release", block_id: "t", port: "Q" })).forces).toEqual({});
    await expect(api.simSet(session, { action: "set_input", block_id: "t", value: 1 })).rejects.toThrow("not an input");
    await expect(api.simControl("nope", { action: "play" })).rejects.toThrow("unknown");
    expect((await api.simControl(session, { action: "keepalive" })).speed).toBe(60);
    unsub();
  });

  it("takes the states of the running plan only from now and while it runs", async () => {
    const api = new MockApi([{ ...plan, enabled: true }, { ...plan, id: "q", enabled: false }]);
    api.liveInterval = 0;
    const unsub = await api.subscribeSim({ plan_id: "p", start: "now", states: "live" }, () => undefined);
    unsub();
    await expect(api.subscribeSim({ plan_id: "q", states: "live" }, () => undefined)).rejects.toThrow("not running");
    await expect(api.subscribeSim({ plan_id: "p", start: "hand", states: "live" }, () => undefined)).rejects.toThrow("start from now");
  });

  it("adds up jumps while one runs, up to the end of the span", () => {
    let i = info();
    for (let n = 0; n < 3; n++) i = { ...i, target: jumpTarget(i, 3600) };
    expect(i.target).toBe(1000 + 3 * 3600);
    expect(pendingJump(i)).toBe("+3:00:00");
    // half of it done: the next click adds to the target, not to the clock
    i = { ...i, now: 1000 + 5400 };
    expect(pendingJump(i)).toBe("+1:30:00");
    expect(jumpTarget(i, 600)).toBe(1000 + 3 * 3600 + 600);
    // no jump running: from now
    expect(jumpTarget({ ...i, target: null }, 600)).toBe(1000 + 5400 + 600);
    expect(pendingJump({ ...i, target: null })).toBe("");
    // the 31-day span is the limit
    const end = { ...i, target: jumpTarget(i, 40 * 86400) };
    expect(end.target).toBe(end.t1);
    expect(canJump(end)).toBe(false);
    expect(canJump(i)).toBe(true);
    expect(canJump(info({ done: true }))).toBe(false);
  });

  it("names the writes and whether the inputs follow them", () => {
    expect(writesTip(info())).toBe("Values the outputs would have written (nothing is written)");
    expect(writesTip(info({ writes: { o: 3 }, write_back: true, fed_back: 2 })).split("\n")).toEqual([
      "o: 3",
      "Inputs follow these writes to the entity they read; a value set by hand holds until the next write (2 updates)",
    ]);
    const history = info({ write_back: true, write_back_from: 5000 });
    expect(writesTip(history)).toContain("Until the end of the recorded history the inputs play the history");
    expect(writesTip({ ...history, now: 5000 })).not.toContain("recorded history");
    setLang("de");
    expect(writesTip(history)).toContain("Bis zum Ende der aufgezeichneten Historie");
  });

  it("allows two sessions at a time", async () => {
    const api = new MockApi([plan]);
    api.liveInterval = 0;
    const a = await api.subscribeSim({ plan }, () => undefined);
    await api.subscribeSim({ plan }, () => undefined);
    await expect(api.subscribeSim({ plan }, () => undefined)).rejects.toThrow("at most 2");
    a();
    await api.subscribeSim({ plan }, () => undefined);
  });
});

describe("question block ASK in the simulation", () => {
  it("forcing a button output true answers the open question", () => {
    expect(simSetFor("ASK", "q", "YES", true)).toEqual({ action: "answer", block_id: "q", value: "yes" });
    expect(simSetFor("ASK", "q", "ALT", true)).toEqual({ action: "answer", block_id: "q", value: "alt" });
    // other outputs and false stay forces
    expect(simSetFor("ASK", "q", "OPEN", true)).toEqual({ action: "force", block_id: "q", port: "OPEN", value: true });
    expect(simSetFor("ASK", "q", "NO", false)).toEqual({ action: "force", block_id: "q", port: "NO", value: false });
    expect(simSetFor("ASK", "q", "NO", null)).toEqual({ action: "release", block_id: "q", port: "NO" });
  });
});
