/** Bundle block (PACK): the ``keys`` param names its inputs; same rules as blocks/bundle.py. */
import type { CatalogEntry, Value } from "./types";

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
