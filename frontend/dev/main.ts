/** Dev page: panel with mock backend, example plans, a random sheet and an FPS meter. */

import blindTemplate from "../../custom_components/yaac/snippets/blind_auto_blinds.json";
import realBlinds from "../test/fixtures/blinds-real-plan.json";
import { CATALOG, MockApi } from "../src/api/mock";
import { randomPlan } from "../src/model/demo";
import type { PlanData } from "../src/model/types";
import "../src/yaac-panel";
import type { YaacPanel } from "../src/yaac-panel";

/** A few entities for the entity picker. */
const st = (state: string, name: string, unit = "", extra: Record<string, unknown> = {}) => ({
  state, attributes: { friendly_name: name, ...(unit ? { unit_of_measurement: unit } : {}), ...extra },
});
const MOCK_STATES = {
  "input_number.yaac_test_in": st("10.0", "YAAC Test In", "", { min: 0, max: 100, step: 1 }),
  "input_number.yaac_test_out": st("20.0", "YAAC Test Out", "", { min: 0, max: 100, step: 1 }),
  "input_boolean.yaac_test_bool": st("off", "YAAC Test Bool"),
  "sensor.wohnzimmer_temperatur": st("21.4", "Wohnzimmer Temperatur", "°C"),
  "sensor.aussen_temperatur": st("6.2", "Außentemperatur", "°C"),
  "sensor.wetter_zustand": st("cloudy", "Wetter"),
  "binary_sensor.fenster_wz": st("off", "Fenster Wohnzimmer"),
  "switch.heizung_pumpe": st("on", "Heizungspumpe"),
  "light.kueche": st("off", "Küche"),
  "number.ventil_wz": st("35", "Ventil Wohnzimmer", "%"),
  "climate.wohnzimmer": st("heat", "Thermostat WZ", "", { current_temperature: 21.4, temperature: 22 }),
};

const params = new URLSearchParams(location.search);
const count = Number(params.get("n") ?? 50);

const ramp: PlanData = {
  id: "example_ramp", name: "Example: ramp", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "in", type: "IN_REAL", x: 40, y: 80, params: { entity_id: "input_number.yaac_test_in" } },
    { id: "ramp", type: "RAMP", x: 200, y: 80, params: {} },
    { id: "out", type: "OUT_REAL", x: 380, y: 80, params: { entity_id: "input_number.yaac_test_out" } },
  ],
  wires: [
    { from: ["in", "OUT"], to: ["ramp", "IN"] },
    { from: ["ramp", "OUT"], to: ["out", "IN"] },
  ],
};
// a new random sheet on every load; ?seed= brings one back (its seed is in the name)
const seed = Number(params.get("seed")) || 1 + Math.floor(Math.random() * 99999);
const random = { ...randomPlan(CATALOG, count, seed), rev: 1 };

const theme = params.get("theme");
const themeParam = theme === "dark" || theme === "light" || theme === "auto" ? theme : null;

const global: PlanData = {
  id: "global_sw", name: "Setpoint from outdoor temp", group: "Global control", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  sheets: [{ id: "1", name: "Setpoint" }],
  blocks: [
    { id: "at", type: "IN_REAL", x: 40, y: 80, params: { entity_id: "input_number.yaac_test_in" }, sheet: "1" },
    { id: "sw", type: "REF_OUT_REAL", x: 240, y: 80, params: { name: "setpoint" }, sheet: "1" },
  ],
  wires: [{ from: ["at", "OUT"], to: ["sw", "IN"] }],
};
const room: PlanData = {
  id: "room_wz", name: "Living room", group: "Room control", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  sheets: [{ id: "1", name: "Temperature" }, { id: "2", name: "Blinds" }, { id: "3", name: "Lighting" }],
  blocks: [
    { id: "ref", type: "REF_IN_REAL", x: 40, y: 80, params: { name: "setpoint" }, sheet: "1" },
    { id: "sel", type: "SEL", x: 240, y: 60, params: { K: 1 }, sheet: "1" },
    { id: "out", type: "OUT_REAL", x: 420, y: 60, params: { entity_id: "input_number.yaac_test_out" }, sheet: "1" },
    { id: "nix", type: "REF_IN_BOOL", x: 40, y: 200, params: { name: "missing" }, sheet: "1" },
  ],
  wires: [{ from: ["ref", "OUT"], to: ["sel", "IN1"] }, { from: ["sel", "OUT"], to: ["out", "IN"] }],
};
// the shipped blind template with a balcony and cover entities: for the blinds demo (the dev page's BLINDS is a stand-in)
const blinds: PlanData = {
  id: "blinds_room", name: "Blinds (template)", group: "Room control", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: (blindTemplate.blocks as unknown as PlanData["blocks"]).map((b) =>
    b.id === "out_pos" || b.id === "out_tilt" ? { ...b, params: { ...b.params, entity_id: "cover.yaac_demo_blind" } }
    : b.id === "facade" ? { ...b, params: { facade_az: 215, ovh_depth: 1.2, ovh_height: 2.5, wall_l_depth: 1.5, wall_l_height: 1.1,
        windows: [{ name: "Terrace door", win_x: 0.2, win_w: 1.4, win_bottom: 0, win_top: 2.1 }] } }
    : b),
  wires: blindTemplate.wires as unknown as PlanData["wires"],
};
// a real room plan (sanitized) with the blinds behind jump marks on several sheets: for the blinds demo
const blindsReal = { ...(realBlinds as unknown as PlanData), id: "blinds_real", name: "Blinds (jump marks, 7 sheets)", group: "Room control", enabled: false, rev: 1 } as PlanData;
// a blinds room with three blinds (own settings on two of them): for the blinds dialog
const blindsRoom: PlanData = {
  id: "blinds_wz", name: "Blinds living room (3 blinds)", group: "Room control", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "jal", type: "BLINDS", x: 240, y: 80, params: { blinds: [
      { name: "Links", window: 1, door: false, override: { pos_shade: 20, elev_min: 20, hold_closed: true } },
      { name: "Rechts", window: 2, door: false },
      { name: "Terrassentuer", window: 3, door: true, override: { facade_az: 200, t_max_min: 18, wind_present_by: "home", zz_custom: 7 } },
    ] } },
  ],
  wires: [],
};
// the own calendar (DATE_PLAN): events relative to today so the list always has upcoming, past and repeating ones
const de = (params.get("lang") ?? navigator.language).toLowerCase().startsWith("de");
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const evt = (title: string, date: string, from: string, to: string, extra: Record<string, unknown> = {}) =>
  ({ title, date, from, to, all_day: false, repeat: "none", enabled: true, ...extra });
const datePlan: PlanData = {
  id: "date_plan_demo", name: de ? "Kalender (YAAC) Demo" : "Calendar (YAAC) demo", group: "Room control", version: 3, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "cal", type: "DATE_PLAN", x: 40, y: 80, comment: de ? "Eigene Termine, z. B. der Sprungtest" : "Own events, e.g. the step test", params: { EVENTS: [
      evt(de ? "Sprungtest Arbeitszimmer" : "Step test office", day(2), "00:00", "03:00"),
      evt(de ? "Nachtabsenkung" : "Night setback", day(-30), "22:00", "06:00", { repeat: "daily", until: "2027-03-31" }),
      evt(de ? "Müllabfuhr" : "Bin collection", day(1), "06:30", "07:30", { repeat: "weekly" }),
      evt(de ? "Zählerstand ablesen" : "Read the meter", "2026-01-31", "00:00", "00:00", { all_day: true, repeat: "monthly" }),
      evt(de ? "Heiligabend" : "Christmas Eve", "2020-12-24", "00:00", "00:00", { all_day: true, repeat: "yearly" }),
      evt(de ? "Gäste über Nacht" : "Overnight guests", day(9), "18:00", "11:00", { enabled: false }),
      evt(de ? "Heizungswartung (erledigt)" : "Boiler service (done)", day(-21), "09:00", "11:00"),
    ] } },
    { id: "tid", type: "THERMAL_ID", x: 340, y: 60, params: {} },
    { id: "out", type: "OUT_BOOL", x: 340, y: 360, params: { entity_id: "input_boolean.yaac_test_bool" } },
  ],
  wires: [
    { from: ["cal", "Q"], to: ["tid", "STEP"] },
    { from: ["cal", "Q"], to: ["tid", "WINDOW"] },
    { from: ["cal", "Q"], to: ["out", "IN"] },
  ],
};
const api = new MockApi([room, global, random, ramp, blinds, blindsReal, blindsRoom, datePlan]);
// event log samples for the console
api.record({ kind: "plan", plan: "room_wz", new: 1, text: "started" });
api.record({ kind: "write", plan: "room_wz", block: "out", entity: "input_number.yaac_test_out", old: 20.5, new: 21, trigger: "ref:setpoint" });
api.record({ kind: "hand", plan: "room_wz", block: "sel", port: "OUT", old: null, new: 19, text: "on" });
api.record({ kind: "write_failed", plan: "room_wz", block: "out", entity: "input_number.yaac_test_out", new: 19, trigger: "hand",
  text: "input_number.set_value: value out of range" });
api.record({ kind: "write", plan: "global_sw", block: "sw", entity: "input_number.yaac_test_in", old: 3, new: 4.25, trigger: "entity:input_number.yaac_test_in" });
// block type for "My blocks": smoothing with a limit
api.blockTypes.set("smooth_limit", {
  id: "smooth_limit",
  name: "Smooth + limit",
  desc: "PT1 smoothing, then limited to min..max",
  rev: 1,
  inputs: ["a_in", "a_min", "a_max"],
  outputs: ["a_out"],
  blocks: [
    { id: "a_in", type: "AREA_IN_REAL", x: 0, y: 0, params: { name: "value" } },
    { id: "a_min", type: "AREA_IN_REAL", x: 0, y: 80, params: { name: "min", IN: 10 } },
    { id: "a_max", type: "AREA_IN_REAL", x: 0, y: 160, params: { name: "max", IN: 24 } },
    { id: "pt1", type: "PT1", x: 200, y: 0, params: {} },
    { id: "lim", type: "LIMIT", x: 400, y: 0, params: {} },
    { id: "a_out", type: "AREA_OUT_REAL", x: 600, y: 0, params: { name: "smoothed" } },
  ],
  wires: [
    { from: ["a_in", "OUT"], to: ["pt1", "IN"] },
    { from: ["pt1", "OUT"], to: ["lim", "IN"] },
    { from: ["a_min", "OUT"], to: ["lim", "MIN"] },
    { from: ["a_max", "OUT"], to: ["lim", "MAX"] },
    { from: ["lim", "OUT"], to: ["a_out", "IN"] },
  ],
});
const panel = document.querySelector("yaac-panel") as YaacPanel;
panel.api = api;
panel.hass = { callWS: () => Promise.reject(new Error("dev page uses the mock api")), states: MOCK_STATES, language: params.get("lang") ?? navigator.language, config: { latitude: 48.14, longitude: 11.58 } };
if (themeParam) panel.themeMode = themeParam;
// like HA: "narrow" below 870 px (the sidebar becomes a drawer, the panel shows the menu button)
const narrow = window.matchMedia("(max-width: 870px)");
panel.narrow = narrow.matches;
narrow.addEventListener("change", () => (panel.narrow = narrow.matches));
(window as unknown as { yaac: unknown }).yaac = { api, panel };

// FPS meter: frames rendered in the last second.
const fps = document.getElementById("fps")!;
let frames = 0;
let last = performance.now();
let worst = 0;
let prev = last;
function tick(now: number) {
  frames++;
  worst = Math.max(worst, now - prev);
  prev = now;
  if (now - last >= 1000) {
    fps.textContent = `${frames} fps · max ${worst.toFixed(0)} ms`;
    frames = 0;
    worst = 0;
    last = now;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
