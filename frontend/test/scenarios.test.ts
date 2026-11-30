import { afterEach, describe, expect, it } from "vitest";
import { CATALOG, MockApi } from "../src/api/mock";
import { serverText, setLang } from "../src/i18n";
import { Editor } from "../src/model/editor";
import { catalogMap, History, PlanModel } from "../src/model/plan-model";
import {
  MAX_SCENARIOS,
  nextScenarioName,
  planScenarios,
  scenarioIn,
  scenarioLines,
  scenarioNameError,
  scenarioSummary,
  SetScenarios,
  withoutScenario,
  withScenario,
} from "../src/model/scenarios";
import type { SimMessage } from "../src/model/sim";
import type { PlanData, Scenario } from "../src/model/types";

const cat = catalogMap(CATALOG);

const plan = (): PlanData => ({
  id: "p", name: "P", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "x", type: "IN_REAL", x: 0, y: 0, params: {} },
    { id: "b", type: "IN_BOOL", x: 0, y: 100, params: {} },
    { id: "g", type: "GT", x: 100, y: 0, params: {} },
    { id: "o", type: "OUT_BOOL", x: 200, y: 0, params: {} },
  ],
  wires: [
    { from: ["x", "OUT"], to: ["g", "IN1"] },
    { from: ["g", "OUT"], to: ["o", "IN"] },
  ],
});

const door: Scenario = {
  name: "door",
  overrides: [
    { dt: 5, kind: "input", key: "b", value: true },
    { dt: 3900, kind: "force", key: "g.OUT", value: false },
    { dt: 4000, kind: "release", key: "g", value: null },
  ],
};

afterEach(() => setLang("en"));

describe("scenarios", () => {
  it("adds, replaces and removes scenarios by name", () => {
    const one = withScenario([], "door", door.overrides);
    expect(one).toEqual([door]);
    const two = withScenario(one, "night", []);
    expect(two.map((s) => s.name)).toEqual(["door", "night"]);
    expect(withScenario(two, "door", []).map((s) => [s.name, s.overrides.length])).toEqual([["door", 0], ["night", 0]]);
    expect(withoutScenario(two, "door").map((s) => s.name)).toEqual(["night"]);
    expect(nextScenarioName(two)).toBe("Scenario 3");
    expect(nextScenarioName([{ name: "Scenario 2", overrides: [] }])).toBe("Scenario 3");
  });

  it("checks names and describes scenarios", () => {
    expect(scenarioNameError([], " ")).toBe("Enter a name");
    expect(scenarioNameError([door], "door")).toBe("");
    const full = Array.from({ length: MAX_SCENARIOS }, (_, i) => ({ name: `s${i}`, overrides: [] }));
    expect(scenarioNameError(full, "new")).toBe("At most 50 scenarios per plan");
    expect(scenarioNameError(full, "s3")).toBe(""); // replaces one
    expect(scenarioSummary(door)).toBe("3 changes within +1:06:40");
    expect(scenarioSummary({ name: "e", overrides: [] })).toBe("No changes");
    expect(scenarioLines(door)[0]).toBe("+5 s  input b = true");
    expect(scenarioLines(door)[2]).toBe("+1:06:40  release g");
    setLang("de");
    expect(scenarioSummary(door)).toBe("3 Eingriffe innerhalb von +1:06:40");
    expect(nextScenarioName([])).toBe("Szenario 1");
    expect(serverText("unknown scenario door")).toBe("unbekanntes Szenario door");
    expect(serverText("scenario 'a': name used twice")).toBe("Szenario 'a': Name doppelt vergeben");
  });

  it("SetScenarios is one undo step and keeps the signals", () => {
    const m = new PlanModel(plan(), cat);
    const h = new History(m);
    m.plan.sim = { signals: { x: { kind: "constant", value: 3 } } };
    h.run(new SetScenarios([door]));
    expect(planScenarios(m.plan)).toEqual([door]);
    expect(m.plan.sim?.signals?.x).toEqual({ kind: "constant", value: 3 });
    h.run(new SetScenarios([]));
    expect(m.plan.sim).toEqual({ signals: { x: { kind: "constant", value: 3 } } });
    h.undo();
    expect(planScenarios(m.plan)).toEqual([door]);
    delete m.plan.sim;
    h.run(new SetScenarios([]));
    expect(m.plan.sim).toBeUndefined();
    h.undo();
    expect(m.plan.sim).toBeUndefined();
  });

  it("Editor.setScenarios reports whether something changed; a gone scenario is not chosen", () => {
    const ed = new Editor(plan(), cat);
    expect(ed.setScenarios([])).toBe(false);
    expect(ed.history.dirty).toBe(false);
    expect(ed.setScenarios([door])).toBe(true);
    expect(ed.setScenarios([structuredClone(door)])).toBe(false);
    expect(scenarioIn(ed.model.plan, "door")).toBe("door");
    expect(scenarioIn(ed.model.plan, "gone")).toBe("");
    ed.undo();
    expect(scenarioIn(ed.model.plan, "door")).toBe("");
  });
});

describe("MockApi scenarios", () => {
  it("records the hand changes of a session and plays a saved scenario", async () => {
    const api = new MockApi([plan()]);
    api.liveInterval = 0;
    const msgs: SimMessage[] = [];
    const unsub = await api.subscribeSim({ plan_id: "p", start: "hand", playing: false, t0: 0 }, (m) => msgs.push(m));
    const session = msgs[0].session!;
    await api.simSet(session, { action: "set_input", block_id: "b", value: true });
    await api.simControl(session, { action: "jump", seconds: 30 });
    api.simAdvance(api.sims.get(session)!);
    await api.simSet(session, { action: "force", block_id: "g", port: "OUT", value: false });
    await api.simSet(session, { action: "release", block_id: "g" });
    const rec = await api.simScenario(session);
    expect(rec.full).toBe(false);
    expect(rec.overrides).toEqual([
      { dt: 0, kind: "input", key: "b", value: true },
      { dt: 30, kind: "force", key: "g.OUT", value: false },
      { dt: 30, kind: "release", key: "g", value: null },
    ]);
    unsub();

    const saved = { ...plan(), sim: { scenarios: [{ name: "door", overrides: rec.overrides }] } };
    await expect(api.subscribeSim({ plan: saved, start: "hand", t0: 0, scenario: "nope" }, () => undefined)).rejects.toThrow("unknown scenario");
    const got: SimMessage[] = [];
    const unsub2 = await api.subscribeSim({ plan: saved, start: "hand", playing: false, t0: 0, scenario: "door" }, (m) => got.push(m));
    expect(got[0].values?.["b.OUT"]).toBe(true); // dt 0: applied at the start
    const s2 = got[0].session!;
    expect((await api.simScenario(s2)).overrides).toEqual(rec.overrides); // the rest is still to come
    unsub2();

    await expect(api.replay({ plan: saved, t0: 0, t1: 100, scenario: "nope" })).rejects.toThrow("unknown scenario");
    const res = await api.replay({ plan: saved, t0: 0, t1: 100, scenario: "door" });
    expect(res.series["b.OUT"]).toContainEqual([0, true]);
  });
});
