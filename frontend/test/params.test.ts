import { wireKey } from "../src/model/wiring";
import { GLYPHS, GLYPH_H, GLYPH_W } from "../src/model/glyphs";
import { blockSize as sizeOf, glyphCenter, inputsOf, ports, subtitle } from "../src/model/geometry";
import { describe, expect, it } from "vitest";
import { CATALOG, MockApi } from "../src/api/mock";
import { Editor } from "../src/model/editor";
import { attributeNames, entityOptions, entityRole, forecastWarning, type HassStates } from "../src/model/entities";
import {
  constantOf,
  fieldApplies,
  formatValue,
  isActionOutput,
  missingEntity,
  openInputs,
  paramFields,
  parseField,
  parseNumber,
  validateSettings,
} from "../src/model/params";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";

const cat = catalogMap(CATALOG);
const field = (type: string, key: string) => paramFields(cat.get(type)!).find((f) => f.key === key)!;

describe("param fields from catalog", () => {
  it("derives kinds: entity, text, optional, number, bool and input constants", () => {
    const out = paramFields(cat.get("OUT_BOOL")!);
    expect(out.map((f) => [f.key, f.kind, f.input])).toEqual([
      ["entity_id", "entity", false],
      ["service", "text", false],
      ["fallback", "optional", false],
      ["on_stop", "optional", false],
      ["fallback_after_s", "number", false],
      ["verify_s", "number", false],
      ["repeat_s", "number", false],
      ["IN", "bool", true],
      ["SAFE", "bool", true],
    ]);
    expect(field("OUT_BOOL", "fallback").type).toBe("BOOL");
    expect(field("OUT_BOOL", "on_stop").type).toBe("BOOL");
    expect(field("OUT_REAL", "on_stop").type).toBe("REAL");
    expect(field("OUT_REAL", "fallback").type).toBe("REAL");
    expect(field("PID", "reverse").kind).toBe("bool");
    const ti = field("PID", "TI");
    expect([ti.kind, ti.input, ti.meta.unit, ti.default]).toEqual(["number", true, "s", 0]);
    expect(field("PID", "KP").default).toBe(1);
    expect(field("PID", "MAN").default).toBe(false);
    expect(field("PID", "TI").desc).not.toBe("");
  });

  it("parses numbers with comma or dot and checks min", () => {
    expect(parseNumber("1,5")).toBe(1.5);
    expect(parseNumber(" -2.25 ")).toBe(-2.25);
    expect(parseNumber("1e3")).toBe(1000);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("1.2.3")).toBeNull();
    expect(parseNumber("")).toBeNull();
    const step = field("RAMP", "step_s");
    expect(parseField(step, "0,5")).toEqual({ ok: true, value: 0.5 });
    expect(parseField(step, "0")).toEqual({ ok: false, error: "At least 0.01" });
    expect(parseField(step, "x")).toEqual({ ok: false, error: "Not a number" });
  });

  it("drops values equal to the default (undefined = use default)", () => {
    expect(parseField(field("RAMP", "step_s"), "")).toEqual({ ok: true, value: undefined }); // empty = automatic
    expect(parseField(field("RAMP", "step_s"), "1")).toEqual({ ok: true, value: 1 });
    expect(parseField(field("RAMP", "step_s"), "0")).toMatchObject({ ok: false });
    expect(parseField(field("RAMP", "UP"), "")).toEqual({ ok: true, value: undefined });
    expect(parseField(field("PID", "reverse"), false)).toEqual({ ok: true, value: undefined });
    expect(parseField(field("PID", "reverse"), true)).toEqual({ ok: true, value: true });
    expect(parseField(field("IN_REAL", "attribute"), "  ")).toEqual({ ok: true, value: undefined });
    expect(parseField(field("IN_REAL", "entity_id"), " sensor.t ")).toEqual({ ok: true, value: "sensor.t" });
  });

  it("handles optional fallback values", () => {
    const fb = field("OUT_REAL", "fallback");
    expect(parseField(fb, "")).toEqual({ ok: true, value: undefined });
    expect(parseField(fb, "0")).toEqual({ ok: true, value: 0 });
    const fbb = field("OUT_BOOL", "fallback");
    expect(parseField(fbb, "false")).toEqual({ ok: true, value: false });
    expect(parseField(fbb, "true")).toEqual({ ok: true, value: true });
  });

  it("formats values for display", () => {
    expect(formatValue(0.1 + 0.2)).toBe("0.3");
    expect(formatValue(true)).toBe("1");
    expect(formatValue(null)).toBe("");
    expect(formatValue(12)).toBe("12");
  });

  it("validates plan settings", () => {
    expect(validateSettings({ name: "A", mode: "event", cycle_ms: 1000 })).toEqual({});
    expect(Object.keys(validateSettings({ name: " ", mode: "x", cycle_ms: 5 }))).toEqual(["name", "mode", "cycle_ms"]);
    expect(validateSettings({ name: "A", mode: "cycle", cycle_ms: 12.5 }).cycle_ms).toBeDefined();
  });
});

function editor() {
  const p = emptyPlan("p", "P");
  p.blocks = [
    { id: "ton", type: "TON", x: 0, y: 0, params: {} },
    { id: "and", type: "AND", x: 200, y: 0, params: {} },
  ];
  p.wires = [{ from: ["ton", "Q"], to: ["and", "IN1"] }];
  return new Editor(p, cat);
}

describe("block properties and constants", () => {
  it("updates params and comment in one undo step", () => {
    const ed = editor();
    expect(ed.updateBlock("ton", { params: { PT: 5 }, comment: "Nachlauf" })).toBe(true);
    expect(ed.model.block("ton")).toMatchObject({ params: { PT: 5 }, comment: "Nachlauf" });
    ed.undo();
    expect(ed.model.block("ton")!.params).toEqual({});
    expect(ed.model.block("ton")!.comment).toBeUndefined();
    ed.redo();
    expect(ed.model.block("ton")!.comment).toBe("Nachlauf");
    // empty comment removes the field
    ed.updateBlock("ton", { comment: "" });
    expect("comment" in ed.model.block("ton")!).toBe(false);
  });

  it("sets and undoes sensor exposure", () => {
    const ed = editor();
    expect(ed.updateBlock("ton", { expose: { Q: { name: "Nachlauf aktiv" } } })).toBe(true);
    expect(ed.model.block("ton")!.expose).toEqual({ Q: { name: "Nachlauf aktiv" } });
    expect(ed.updateBlock("ton", { expose: { Q: { name: "Nachlauf aktiv" } } })).toBe(false);
    ed.updateBlock("ton", { expose: {} });
    expect("expose" in ed.model.block("ton")!).toBe(false);
    ed.undo();
    expect(ed.model.block("ton")!.expose).toEqual({ Q: { name: "Nachlauf aktiv" } });
    ed.undo();
    expect(ed.model.block("ton")!.expose).toBeUndefined();
  });

  it("switches retain off and on (stored only when off)", () => {
    const ed = editor();
    expect(ed.model.catalog.get("TON")!.retain).toBe(true);
    expect(ed.updateBlock("ton", { retain: true })).toBe(false);
    expect(ed.updateBlock("ton", { retain: false })).toBe(true);
    expect(ed.model.block("ton")!.retain).toBe(false);
    ed.undo();
    expect("retain" in ed.model.block("ton")!).toBe(false);
  });

  it("ignores updates that change nothing", () => {
    const ed = editor();
    expect(ed.updateBlock("ton", { params: {}, comment: "", expose: {} })).toBe(false);
    expect(ed.history.canUndo).toBe(false);
  });

  it("reports constants of unwired inputs and their defaults", () => {
    const ed = editor();
    expect(openInputs(ed.model, ed.model.block("and")!)).toEqual(["IN2"]);
    expect(constantOf(ed.model, "ton", "PT")).toEqual({ value: 1, explicit: false, type: "REAL" });
    expect(constantOf(ed.model, "and", "IN2")).toEqual({ value: true, explicit: false, type: "BOOL" });
    expect(constantOf(ed.model, "and", "nope")).toBeNull();
  });

  it("sets and resets a constant at a port with undo", () => {
    const ed = editor();
    expect(ed.setConstant("ton", "PT", 2.5)).toBe(true);
    expect(constantOf(ed.model, "ton", "PT")).toMatchObject({ value: 2.5, explicit: true });
    expect(ed.setConstant("ton", "PT", 2.5)).toBe(false);
    expect(ed.setConstant("ton", "PT", undefined)).toBe(true);
    expect(ed.model.block("ton")!.params).toEqual({});
    expect(ed.setConstant("ton", "PT", undefined)).toBe(false);
    ed.undo();
    expect(ed.model.block("ton")!.params).toEqual({ PT: 2.5 });
    ed.undo();
    expect(ed.model.block("ton")!.params).toEqual({});
  });

  it("selects the block when its constant is clicked", () => {
    const ed = editor();
    ed.pointerDown({ kind: "const", id: "and", port: "IN2" }, { x: 0, y: 0 });
    expect(ed.singleBlock).toBe("and");
    expect(ed.busy).toBe(false);
  });
});

describe("plan settings", () => {
  it("changes only differing settings, undoable", () => {
    const ed = editor();
    expect(ed.setPlanSettings({ name: "P", mode: "event" })).toBe(false);
    expect(ed.setPlanSettings({ name: "Heizung", mode: "cycle", cycle_ms: 500 })).toBe(true);
    expect(ed.model.plan).toMatchObject({ name: "Heizung", mode: "cycle", cycle_ms: 500 });
    ed.undo();
    expect(ed.model.plan).toMatchObject({ name: "P", mode: "event", cycle_ms: 1000 });
    expect(ed.history.dirty).toBe(false);
  });
});

const STATES: HassStates = {
  "sensor.temp": { state: "21.5", attributes: { friendly_name: "Wohnzimmer Temperatur", unit_of_measurement: "°C" } },
  "sensor.wetter": { state: "cloudy", attributes: { friendly_name: "Wetter" } },
  "sensor.offline": { state: "unavailable", attributes: {} },
  "binary_sensor.fenster": { state: "off", attributes: { friendly_name: "Fenster" } },
  "input_number.yaac_test_out": { state: "20.0", attributes: { min: 0 } },
  "number.ventil": { state: "35", attributes: {} },
  "switch.pumpe": { state: "on", attributes: {} },
  "light.kueche": { state: "off", attributes: { brightness: 0 } },
  "climate.wz": { state: "heat", attributes: { current_temperature: 21, friendly_name: "WZ" } },
};
const ids = (o: { id: string }[]) => o.map((x) => x.id);

describe("entity picker filter", () => {
  it("derives direction and type from the catalog", () => {
    expect(entityRole(cat.get("IN_REAL")!)).toEqual({ dir: "in", type: "REAL" });
    expect(entityRole(cat.get("OUT_BOOL")!)).toEqual({ dir: "out", type: "BOOL" });
    expect(entityRole(cat.get("AND")!)).toBeNull();
    expect(entityRole(cat.get("COVER")!)).toEqual({ dir: "in", type: "REAL", domains: ["cover"] });
    expect(cat.get("COVER_STATE")).toBeUndefined();
  });

  it("filters by domain and state type", () => {
    const opts = (t: string) => ids(entityOptions(STATES, entityRole(cat.get(t)!)));
    expect(opts("IN_REAL")).toEqual(["input_number.yaac_test_out", "number.ventil", "sensor.offline", "sensor.temp"]);
    expect(opts("IN_BOOL")).toEqual(["binary_sensor.fenster", "light.kueche", "switch.pumpe"]);
    expect(opts("OUT_REAL")).toEqual(["climate.wz", "input_number.yaac_test_out", "light.kueche", "number.ventil"]);
    expect(opts("OUT_BOOL")).toEqual(["light.kueche", "switch.pumpe"]);
  });

  it("offers covers to number and binary inputs and outputs", () => {
    const covers: HassStates = {
      "cover.blind": { state: "open", attributes: { current_position: 40, current_tilt_position: 70 } },
      "cover.garage": { state: "closed", attributes: {} }, // open/close only, no position
      "cover.gone": { state: "unavailable", attributes: {} },
    };
    const opts = (t: string) => ids(entityOptions(covers, entityRole(cat.get(t)!)));
    expect(opts("IN_REAL")).toEqual(["cover.blind", "cover.gone"]);
    expect(opts("IN_BOOL")).toEqual(["cover.blind", "cover.garage", "cover.gone"]);
    expect(opts("OUT_REAL")).toEqual(["cover.blind", "cover.garage", "cover.gone"]);
    expect(opts("OUT_BOOL")).toEqual(["cover.blind", "cover.garage", "cover.gone"]);
  });

  it("shows the cover param of a number output only for covers", () => {
    const f = field("OUT_REAL", "cover");
    expect([f.kind, f.default, f.meta.options]).toEqual(["choice", "position", ["position", "tilt", "move"]]);
    expect(fieldApplies(f, { entity_id: "cover.blind" })).toBe(true);
    expect(fieldApplies(f, { entity_id: " cover.blind " })).toBe(true);
    expect(fieldApplies(f, { entity_id: "input_number.x" })).toBe(false);
    expect(fieldApplies(f, {})).toBe(false);
    expect(fieldApplies(field("OUT_REAL", "deadband"), {})).toBe(true);
  });

  it("offers every entity as target of an action output", () => {
    expect(entityRole(cat.get("OUT_DATA")!)).toEqual({ dir: "out", type: "DATA" });
    expect(ids(entityOptions(STATES, entityRole(cat.get("OUT_DATA")!)))).toEqual(Object.keys(STATES).sort());
  });

  it("an action output needs an action, not an entity", () => {
    const e = cat.get("OUT_DATA")!;
    const b = (params: Record<string, string>) => ({ id: "o", type: "OUT_DATA", x: 0, y: 0, params });
    expect(isActionOutput(e)).toBe(true);
    expect(isActionOutput(cat.get("OUT_REAL"))).toBe(false);
    expect(missingEntity(b({ entity_id: "", service: "" }), e)).toBe(true);
    expect(missingEntity(b({ entity_id: "", service: "notify.notify" }), e)).toBe(false);
    expect(subtitle(b({ entity_id: "", service: "notify.notify" }))).toBe("notify.notify");
    expect(subtitle(b({ entity_id: "light.x", service: "light.turn_on" }))).toBe("light.x");
  });

  it("searches id and friendly name with all words, optionally unfiltered", () => {
    const role = entityRole(cat.get("IN_REAL")!);
    expect(ids(entityOptions(STATES, role, "wohnzimmer temp"))).toEqual(["sensor.temp"]);
    expect(ids(entityOptions(STATES, role, "wz"))).toEqual([]);
    expect(ids(entityOptions(STATES, role, "wz", true))).toEqual(["climate.wz"]);
    expect(entityOptions(STATES, null, "", false, 2)).toHaveLength(2);
    expect(entityOptions(STATES, role, "temp")[0]).toEqual({
      id: "sensor.temp", name: "Wohnzimmer Temperatur", state: "21.5", unit: "°C",
    });
  });

  it("lists attributes without friendly_name", () => {
    expect(attributeNames(STATES, "climate.wz")).toEqual(["current_temperature"]);
    expect(attributeNames(STATES, "nope")).toEqual([]);
  });
});

describe("acceptance: plan built without JSON", () => {
  it("creates, parameterizes and saves a plan through editor actions only", async () => {
    const api = new MockApi();
    const ed = new Editor(emptyPlan("new", "Neuer Plan"), catalogMap(await api.catalog()));
    ed.setPlanSettings({ name: "Rampe Test" });
    const inId = ed.addBlock("IN_REAL", { x: 40, y: 80 });
    const rampId = ed.addBlock("RAMP", { x: 240, y: 80 });
    const outId = ed.addBlock("OUT_REAL", { x: 440, y: 80 });
    ed.updateBlock(inId, { params: { entity_id: "input_number.yaac_test_in" }, comment: "Sollwert" });
    ed.updateBlock(outId, { params: { entity_id: "input_number.yaac_test_out", deadband: 0.1 } });
    ed.setConstant(rampId, "UP", 2);
    const m = ed.model;
    const port = (id: string, name: string, dir: "in" | "out") => {
      const b = m.block(id)!;
      const e = m.catalog.get(b.type)!;
      const idx = Object.keys(dir === "in" ? e.inputs : e.outputs).indexOf(name);
      const w = dir === "out" ? (m.bounds(new Set([id])).w) : 0;
      return ed.viewport.toScreen({ x: b.x + w, y: b.y + 20 + idx * 20 + 10 });
    };
    for (const [a, b] of [[[inId, "OUT"], [rampId, "IN"]], [[rampId, "OUT"], [outId, "IN"]]] as const) {
      ed.pointerDown({ kind: "port", id: a[0], port: a[1], dir: "out" }, port(a[0], a[1], "out"));
      ed.pointerMove(port(b[0], b[1], "in"));
      ed.pointerUp();
    }
    expect(m.plan.wires).toHaveLength(2);
    const res = await api.savePlan(m.toJSON(), 0);
    const stored = await api.getPlan(res.id);
    expect(stored).toMatchObject({ name: "Rampe Test", enabled: false, rev: 1 });
    expect(stored.blocks.find((b) => b.id === inId)).toMatchObject({ comment: "Sollwert" });
    expect(stored.blocks.find((b) => b.id === rampId)!.params).toEqual({ UP: 2 });
    expect(stored.blocks.find((b) => b.id === outId)!.params).toEqual({ entity_id: "input_number.yaac_test_out", deadband: 0.1 });
  });
});

describe("block pictograms", () => {
  it("exist only for catalog types and fit between the port labels", () => {
    for (const type of Object.keys(GLYPHS)) {
      const e = cat.get(type);
      expect(e, type).toBeDefined();
      const { w, h } = sizeOf(e);
      const c = glyphCenter(e!);
      const ins = Math.max(0, ...Object.keys(e!.inputs).map((n) => n.length)) * 6.2 + 8;
      const outs = Math.max(0, ...Object.keys(e!.outputs).map((n) => n.length)) * 6.2 + 8;
      expect(c.x - (GLYPH_W * c.scale) / 2, type).toBeGreaterThanOrEqual(ins - 2);
      expect(c.x + (GLYPH_W * c.scale) / 2, type).toBeLessThanOrEqual(w - outs + 2);
      expect(c.y + (GLYPH_H * c.scale) / 2, type).toBeLessThanOrEqual(h);
    }
  });
});

describe("variable input count", () => {
  const setup = () => {
    const ed = new Editor(emptyPlan("v", "V"), cat);
    ed.model.plan.blocks.push(
      { id: "c", type: "CONST", x: 0, y: 0, params: {} },
      { id: "m", type: "MAX", x: 200, y: 0, params: {} },
    );
    return ed;
  };

  it("starts with the minimum and grows the block", () => {
    const ed = setup();
    const m = ed.model.block("m")!;
    const e = cat.get("MAX")!;
    expect(Object.keys(inputsOf(e, m.params))).toEqual(["IN1", "IN2"]);
    const h2 = sizeOf(e, m.params).h;
    expect(ed.setInputCount("m", 3)).toBe(true);
    expect(m.params).toEqual({ n_inputs: 3 });
    expect(sizeOf(e, m.params).h).toBe(h2 + 20);
    expect(ports(m, e).filter((p) => p.dir === "in").map((p) => p.name)).toEqual(["IN1", "IN2", "IN3"]);
    expect(ed.setInputCount("m", 9)).toBe(false);
    expect(ed.setInputCount("m", 1)).toBe(false);
    expect(ed.setInputCount("m", 3)).toBe(false);
    expect(ed.setInputCount("c", 3)).toBe(false);
  });

  it("removing an input drops its wire and constant in one undo step", () => {
    const ed = setup();
    ed.setInputCount("m", 3);
    ed.model.plan.wires.push({ from: ["c", "OUT"], to: ["m", "IN3"] });
    ed.setConstant("m", "IN2", 5);
    const before = JSON.stringify(ed.model.toJSON());
    expect(ed.setInputCount("m", 2)).toBe(true);
    expect(ed.model.block("m")!.params).toEqual({ IN2: 5 });
    expect(ed.model.plan.wires).toEqual([]);
    ed.history.undo();
    expect(JSON.stringify(ed.model.toJSON())).toBe(before);
  });

  it("the +/- target selects the block and changes the count", () => {
    const ed = setup();
    ed.pointerDown({ kind: "inputs", id: "m", n: 4 }, { x: 0, y: 0 });
    expect(ed.selection.list()).toEqual(["m"]);
    expect(ed.model.block("m")!.params.n_inputs).toBe(4);
    expect(paramFields(cat.get("MAX")!, ed.model.block("m")!.params).map((f) => f.key)).toEqual(["IN1", "IN2", "IN3", "IN4"]);
  });
});

describe("deleteWire", () => {
  it("removes one wire as an undoable step", () => {
    const ed = editor();
    const w = ed.model.plan.wires[0];
    const n = ed.model.plan.wires.length;
    ed.deleteWire(wireKey(w));
    expect(ed.model.plan.wires.length).toBe(n - 1);
    ed.history.undo();
    expect(ed.model.plan.wires.length).toBe(n);
  });
});

describe("FORECAST fields", () => {
  it("offers function as a choice and validates it", () => {
    const f = field("FORECAST", "function");
    expect(f.kind).toBe("choice");
    expect(parseField(f, "max")).toEqual({ ok: true, value: "max" });
    expect(parseField(f, "median")).toEqual({ ok: true, value: "median" });
    expect(parseField(f, "mode").ok).toBe(false);
  });

  const fcStates: HassStates = {
    ...STATES,
    "weather.dwd": { state: "cloudy", attributes: { temperature: 4 } },
    "sensor.dwd_strahlung": { state: "100", attributes: { data: [{ datetime: "2026-11-27T13:00:00Z", value: 100 }] } },
    "sensor.solcast_today": {
      state: "12.3",
      attributes: { detailedHourly: [{ period_start: "2026-11-27T13:00:00+01:00", pv_estimate: 1.2 }] },
    },
    "sensor.om_today": { state: "8000", attributes: { wh_period: { "2026-11-27T13:00:00+01:00": 900 } } },
  };

  it("offers weather entities and forecast sensors for entity_id, numeric ones for history_entity", () => {
    const fc = cat.get("FORECAST")!;
    expect(ids(entityOptions(fcStates, entityRole(fc)))).toEqual([
      "sensor.dwd_strahlung",
      "sensor.om_today",
      "sensor.solcast_today",
      "weather.dwd",
    ]);
    expect(ids(entityOptions(fcStates, entityRole(fc, "history_entity")))).toContain("sensor.temp");
    expect(field("FORECAST", "field").meta.suggest).toContain("dew_point");
  });

  it("warns when the history source lacks the field", () => {
    const w = (p: Record<string, unknown>) => forecastWarning(fcStates, p);
    expect(w({ entity_id: "weather.dwd" })).toBeNull();
    expect(w({ entity_id: "weather.dwd", field: "dew_point", hours_back: "" })).toContain("history_entity");
    expect(w({ entity_id: "weather.dwd", field: "dew_point", hours_back: "0" })).toBeNull();
    expect(w({ entity_id: "weather.dwd", field: "dew_point", history_entity: "sensor.temp" })).toBeNull();
    expect(w({ entity_id: "sensor.dwd_strahlung", field: "dew_point" })).toBeNull();
    expect(w({ entity_id: "sensor.temp" })).toContain("no hourly forecast");
    expect(w({ entity_id: "sensor.solcast_today" })).toBeNull();
    expect(w({ entity_id: "sensor.om_today", attribute: "watts" })).toContain("no hourly forecast");
  });
});
