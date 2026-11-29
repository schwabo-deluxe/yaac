/**
 * DATA values (dicts/lists) as text: typed as JSON or YAML, shown as YAML for dicts.
 * The YAML parser is a lazily loaded chunk; until it is loaded only JSON is accepted
 * and values are shown as JSON. Booleans follow Home Assistant (YAML 1.1): yes/no/on/off
 * are true/false too.
 */
import type { Value } from "./types";

type Yaml = typeof import("js-yaml");
let yaml: Yaml | null = null;
let schema: import("js-yaml").Schema | null = null;
let loading: Promise<void> | null = null;

const BOOL = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/;
const TRUE = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;

/** Core schema with the booleans of Home Assistant's YAML loader (PyYAML, YAML 1.1). */
function haSchema(y: Yaml): import("js-yaml").Schema {
  const bool = new y.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (d: string | null) => d !== null && BOOL.test(d),
    construct: (d: string) => TRUE.test(d),
    predicate: (o: unknown) => typeof o === "boolean",
    represent: { lowercase: (o: object) => (o ? "true" : "false") },
    defaultStyle: "lowercase",
  });
  return y.CORE_SCHEMA.extend({ implicit: [bool] }); // replaces the core bool type
}

/** Load the YAML parser (once). */
export function loadYaml(): Promise<void> {
  loading ??= import("js-yaml").then((m) => setYaml(((m as unknown as { default?: Yaml }).default ?? m) as Yaml));
  return loading;
}

/** Set the parser directly (tests). */
export function setYaml(m: Yaml | null): void {
  yaml = m;
  schema = m && haSchema(m);
}

export type DataParse = { ok: true; value: Value } | { ok: false };

/** Only finite numbers (YAML .inf/.nan would be saved as null). */
function finite(v: unknown): boolean {
  if (typeof v === "number") return Number.isFinite(v);
  if (Array.isArray(v)) return v.every(finite);
  if (v && typeof v === "object") return Object.values(v).every(finite);
  return true;
}

/**
 * Parse JSON, else YAML (core schema with HA booleans: no dates or other special types). YAML must give a
 * dict or list: a typo such as ``brightness_pct:40`` would otherwise be a plain string.
 */
export function parseData(text: string): DataParse {
  const s = text.trim();
  try {
    return { ok: true, value: JSON.parse(s) as Value };
  } catch {
    if (!yaml || !schema) return { ok: false };
  }
  try {
    const v: unknown = yaml.load(s, { schema });
    return v !== null && typeof v === "object" && finite(v) ? { ok: true, value: v as Value } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** Text of a DATA value: non-empty dicts as YAML (nested values inline), else JSON. */
export function dataText(v: Value): string {
  if (yaml && schema && v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length)
    return yaml.dump(v, { flowLevel: 1, lineWidth: -1, schema }).trimEnd();
  return JSON.stringify(v);
}
