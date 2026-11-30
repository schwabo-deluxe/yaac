import { describe, expect, it } from "vitest";
import { MockApi } from "../src/api/mock";
import { formatElapsed, formatSimTime, isSimInput, parseStartChoice, simSetFor, SimState, startOf, type SimInfo, type SimMessage } from "../src/model/sim";
import type { PlanData } from "../src/model/types";

const info = (over: Partial<SimInfo> = {}): SimInfo => ({
  now: 1000, t0: 1000, t1: 1000 + 31 * 86400, playing: true, speed: 1, target: null, slow: false, done: false, error: null, writes: {}, ...over,
});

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
    expect(parseStartChoice(null)).toEqual({ from: "now", at: "" });
    expect(parseStartChoice("{bad")).toEqual({ from: "now", at: "" });
    expect(parseStartChoice('{"from":"later"}')).toEqual({ from: "now", at: "" });
    const choice = parseStartChoice('{"from":"history","at":"2026-11-29T14:05"}');
    expect(choice).toEqual({ from: "history", at: "2026-11-29T14:05" });
    const at = new Date(2026, 10, 29, 14, 5).getTime() / 1000;
    expect(startOf(choice, at + 3600)).toEqual({ start: { at } });
    expect(startOf(choice, at)).toEqual({ error: "The start must be in the past" });
    expect(startOf({ from: "history", at: "" }, at)).toEqual({ error: "Choose a date and time" });
    expect(startOf({ from: "now", at: "2026-11-29T14:05" }, at)).toEqual({ start: "now" });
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
    const sim = api.sims.get(session)!;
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
    unsub();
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
