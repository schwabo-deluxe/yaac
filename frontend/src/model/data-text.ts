/**
 * DATA values (dicts/lists) as text: typed as JSON or YAML, shown as YAML for dicts.
 * The YAML parser is a lazily loaded chunk; until it is loaded only JSON is accepted
 * and values are shown as JSON.
 */
import type { Value } from "./types";

type Yaml = typeof import("js-yaml");
let yaml: Yaml | null = null;
let loading: Promise<void> | null = null;

/** Load the YAML parser (once). */
export function loadYaml(): Promise<void> {
  loading ??= import("js-yaml").then((m) => {
    yaml = ((m as unknown as { default?: Yaml }).default ?? m) as Yaml;
  });
  return loading;
}

/** Set the parser directly (tests). */
export function setYaml(m: Yaml | null): void {
  yaml = m;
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
 * Parse JSON, else YAML (core schema: no dates or other special types). YAML must give a
 * dict or list: a typo such as ``brightness_pct:40`` would otherwise be a plain string.
 */
export function parseData(text: string): DataParse {
  const s = text.trim();
  try {
    return { ok: true, value: JSON.parse(s) as Value };
  } catch {
    if (!yaml) return { ok: false };
  }
  try {
    const v: unknown = yaml.load(s, { schema: yaml.CORE_SCHEMA });
    return v !== null && typeof v === "object" && finite(v) ? { ok: true, value: v as Value } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** Text of a DATA value: non-empty dicts as YAML (nested values inline), else JSON. */
export function dataText(v: Value): string {
  if (yaml && v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length)
    return yaml.dump(v, { flowLevel: 1, lineWidth: -1, schema: yaml.CORE_SCHEMA }).trimEnd();
  return JSON.stringify(v);
}
