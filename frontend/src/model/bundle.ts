/** Bundle block (PACK): the ``keys`` param names its inputs; same rules as blocks/bundle.py. */
import type { CatalogEntry, PortType, Value } from "./types";

export const PACK = "PACK";
const KEY = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;

/** Key of each of the first ``n`` inputs: its name from ``keys``, else the port name (IN4). */
export function packKeys(raw: Value | undefined, n: number): string[] {
  const names = typeof raw === "string" ? raw.split(",").map((k) => k.trim()) : [];
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const k = names[i] ?? "";
    out.push(KEY.test(k) && !out.includes(k) ? k : `IN${i + 1}`);
  }
  return out;
}

/**
 * Whether a port carries a bundle (a DATA dict of named values): drawn in the bundle colour, its
 * wires too (a wire takes the colour of its source). Only a display flag, the type stays DATA.
 */
export function isBundle(entry: CatalogEntry | undefined, dir: "in" | "out", name: string): boolean {
  if (!entry) return false;
  const type = dir === "in" ? entry.inputs[name] : entry.outputs[name];
  return type === "DATA" && !!entry.bundles?.[dir]?.includes(name);
}

/** CSS class of a pin or wire: ``bundle`` for bundle ports, else empty (the type class stays). */
export function bundleClass(entry: CatalogEntry | undefined, dir: "in" | "out", name: string): string {
  return isBundle(entry, dir, name) ? "bundle" : "";
}

/** The catalog entry of one Bundle block: its inputs shown with their key names. */
export function packEntry(e: CatalogEntry, params: Record<string, Value>): CatalogEntry {
  const max = e.variadic?.max ?? Object.keys(e.inputs).length;
  const keys = packKeys(params.keys, max);
  const labels: Record<string, string> = { ...(e.labels ?? {}) };
  keys.forEach((k, i) => {
    if (k !== `IN${i + 1}`) labels[`IN${i + 1}`] = k;
  });
  return Object.keys(labels).length ? { ...e, labels } : e;
}

export const UNPACK = "UNPACK";
const UNPACK_TYPES: readonly PortType[] = ["REAL", "BOOL", "INT", "TEXT"];
const UNPACK_MAX = 16;

/** The ``keys`` param of an Unbundle block as ``[key, type]`` (``a, b:BOOL``); same rules as blocks/bundle.py. */
export function unpackKeys(raw: Value | undefined): [string, PortType][] {
  if (typeof raw !== "string") return [];
  const out: [string, PortType][] = [];
  for (const part of raw.split(",")) {
    const [name, kind = ""] = part.trim().split(":", 2).map((s) => s.trim());
    const type = (kind.toUpperCase() || "REAL") as PortType;
    if (KEY.test(name) && UNPACK_TYPES.includes(type) && !out.some(([k]) => k === name)) out.push([name, type]);
  }
  return out.slice(0, UNPACK_MAX);
}

const unpackCache = new WeakMap<CatalogEntry, Map<string, CatalogEntry>>();

/** The catalog entry of one Unbundle block: one output per key, named like the key. */
export function unpackEntry(e: CatalogEntry, params: Record<string, Value>): CatalogEntry {
  const keys = unpackKeys(params.keys);
  const id = keys.map(([k, t]) => `${k}:${t}`).join(",");
  let byKeys = unpackCache.get(e);
  if (!byKeys) unpackCache.set(e, (byKeys = new Map()));
  let hit = byKeys.get(id);
  if (!hit) byKeys.set(id, (hit = { ...e, outputs: Object.fromEntries(keys) as Record<string, PortType> }));
  return hit;
}
