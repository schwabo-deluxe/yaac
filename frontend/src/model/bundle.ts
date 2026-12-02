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
