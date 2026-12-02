/** Entity choices for IN/OUT blocks from ``hass.states`` (pure). Domain rules mirror ha_io.py / engine/io.py. */

import { t } from "../i18n";
import type { CatalogEntry, PortType } from "./types";

export interface HassState {
  entity_id?: string;
  state: string;
  attributes?: Record<string, unknown>;
}

export type HassStates = Record<string, HassState>;

export interface EntityOption {
  id: string;
  name: string;
  state: string;
  unit: string;
}

/** Same domains ha_io.py writes to. */
export const SET_VALUE_DOMAINS = ["number", "input_number"];
/** Targets of a REAL output: set_value domains, climate (set_temperature), light (brightness in %) and cover (position/tilt in %). */
export const OUT_REAL_DOMAINS = [...SET_VALUE_DOMAINS, "climate", "light", "cover"];
export const ON_OFF_DOMAINS = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"];
/** Targets of a BOOL output: turn_on/turn_off domains and cover (open_cover/close_cover). */
export const OUT_BOOL_DOMAINS = [...ON_OFF_DOMAINS, "cover"];
const BOOL_STATES = new Set(["on", "off", "true", "false", "home", "not_home", "open", "closed", "locked", "unlocked",
  "detected", "clear", "active", "inactive"]);
const BOOL_DOMAINS = ["binary_sensor", "input_boolean", "switch", "light", "fan", "lock", "cover", "person",
  "device_tracker", "automation", "siren", "input_button", "button", "event"];
const REAL_DOMAINS = ["sensor", "number", "input_number", "counter"];

export type EntityRole = { dir: "in" | "out"; type: PortType; domains?: string[]; forecast?: boolean };

/** Sensor attributes with a forecast series (DWD, Solcast, Open-Meteo Solar Forecast), as in the backend. */
export const SERIES_ATTRIBUTES = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];

/** A forecast series: list of dicts with a time key, or a dict keyed by ISO time. */
function isSeries(raw: unknown): boolean {
  if (Array.isArray(raw)) {
    const e = raw[0] as Record<string, unknown> | undefined;
    return typeof e === "object" && e !== null && ("datetime" in e || "period_start" in e);
  }
  if (typeof raw === "object" && raw !== null) {
    const keys = Object.keys(raw);
    return keys.length > 0 && !Number.isNaN(Date.parse(keys[0]));
  }
  return false;
}

/** Weather entity or sensor carrying a forecast series (``attribute`` or any known one). */
export function isForecastSource(id: string, st: HassState | undefined, attribute = ""): boolean {
  if (id.startsWith("weather.")) return true;
  const attrs = st?.attributes ?? {};
  return (attribute ? [attribute] : SERIES_ATTRIBUTES).some((a) => isSeries(attrs[a]));
}

/**
 * Hint for a FORECAST block whose history source lacks the field: weather entity,
 * hours_back > 0, no history_entity and the attribute ``field`` missing on the entity.
 */
export function forecastWarning(states: HassStates, params: Record<string, unknown>): string | null {
  const id = String(params.entity_id ?? "");
  const st = states[id];
  if (!id) return null;
  if (st && !isForecastSource(id, st, String(params.attribute ?? ""))) return t("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id });
  const rb = params.hours_back;
  const back = rb === undefined || rb === "" ? 24 : Number(rb);
  const field = String(params.field || "temperature");
  if (!id.startsWith("weather.") || !st || !(back > 0) || params.history_entity) return null;
  if (field in (st.attributes ?? {})) return null;
  return t("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id, field });
}

/**
 * Direction and value type for an entity param (default ``entity_id``), else null.
 * ``meta.domains`` restricts the domains; other entity params read numbers.
 */
export function entityRole(entry: CatalogEntry, key = "entity_id"): EntityRole | null {
  if (!(key in entry.params)) return null;
  if (entry.meta[key]?.filter === "forecast") return { dir: "in", type: "REAL", forecast: true };
  const domains = entry.meta[key]?.domains;
  if (domains?.length) return { dir: "in", type: "REAL", domains };
  if (key !== "entity_id") return { dir: "in", type: "REAL" };
  const outs = Object.values(entry.outputs);
  const ins = Object.values(entry.inputs);
  if (!ins.length && outs.length) return { dir: "in", type: outs[0] };
  if (ins.length) return { dir: "out", type: ins[0] };
  return null;
}

/** True if the entity is a plausible source/target for the role (ignoring attributes and service overrides). */
export function matches(id: string, st: HassState, role: EntityRole): boolean {
  const domain = id.split(".")[0];
  if (role.forecast) return isForecastSource(id, st);
  if (role.domains) return role.domains.includes(domain);
  if (role.dir === "out" && role.type === "DATA") return true; // OUT_DATA: target of any action
  if (role.dir === "out") return (role.type === "BOOL" ? OUT_BOOL_DOMAINS : OUT_REAL_DOMAINS).includes(domain);
  const s = st.state;
  const unknown = s === "unavailable" || s === "unknown";
  if (role.type === "BOOL") return BOOL_DOMAINS.includes(domain) || BOOL_STATES.has(s);
  if (domain === "cover") return "current_position" in (st.attributes ?? {}) || unknown; // reads the position in %
  return (REAL_DOMAINS.includes(domain) && unknown) || (s.trim() !== "" && Number.isFinite(Number(s)));
}

/**
 * Entities for a picker: filtered by role (unless ``all``) and query (id or friendly name, all words),
 * sorted by id, at most ``limit``.
 */
export function entityOptions(
  states: HassStates,
  role: EntityRole | null,
  query = "",
  all = false,
  limit = 100,
): EntityOption[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const res: EntityOption[] = [];
  for (const id of Object.keys(states).sort()) {
    const st = states[id];
    if (role && !all && !matches(id, st, role)) continue;
    const name = String(st.attributes?.friendly_name ?? "");
    const hay = `${id} ${name}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) continue;
    res.push({ id, name, state: st.state, unit: String(st.attributes?.unit_of_measurement ?? "") });
    if (res.length >= limit) break;
  }
  return res;
}

/** Attribute names of an entity (for IN blocks reading an attribute). */
export function attributeNames(states: HassStates, id: string): string[] {
  return Object.keys(states[id]?.attributes ?? {})
    .filter((a) => a !== "friendly_name")
    .sort();
}
