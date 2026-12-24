/** Remembered open / closed state of the debug state tables (pure apart from localStorage, which is always guarded). */
export type OpenMap = Record<string, boolean>;

export const OPEN_KEY = "yaac-debug-tables";
/** The collapsed "without change" list; every other table is open until the user closes it. */
export const CONST_TABLE = "~const";

/** The stored map (anything unusable gives an empty one). */
export function loadOpen(storage: Pick<Storage, "getItem"> | null = safeStorage()): OpenMap {
  try {
    const raw = JSON.parse(storage?.getItem(OPEN_KEY) ?? "null") as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out: OpenMap = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) if (typeof v === "boolean") out[k] = v;
    return out;
  } catch {
    return {};
  }
}

export function saveOpen(map: OpenMap, storage: Pick<Storage, "setItem"> | null = safeStorage()): void {
  try {
    storage?.setItem(OPEN_KEY, JSON.stringify(map));
  } catch {
    /* private mode / quota: the state just is not remembered */
  }
}

export const tableIsOpen = (map: OpenMap, id: string): boolean => map[id] ?? id !== CONST_TABLE;

/** The map with one table toggled (new object). */
export const toggleOpen = (map: OpenMap, id: string): OpenMap => ({ ...map, [id]: !tableIsOpen(map, id) });

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Set one table open / closed and store it, merged into what is stored (several widgets share the map). */
export function setOpen(id: string, open: boolean, storage: (Pick<Storage, "getItem" | "setItem">) | null = safeStorage()): OpenMap {
  const map = { ...loadOpen(storage), [id]: open };
  saveOpen(map, storage);
  return map;
}

/* ---- rows shown / hidden by hand, per block ---- */

export const MANUAL_KEY = "yaac-debug-manual";
const MAX_BLOCKS = 40;
const MAX_KEYS = 200;
export interface Manual {
  /** Keys shown by hand. */
  on: string[];
  /** Keys hidden by hand. */
  off: string[];
}
type ManualStore = Record<string, Manual>;

function loadStore(storage: Pick<Storage, "getItem"> | null): ManualStore {
  try {
    const raw = JSON.parse(storage?.getItem(MANUAL_KEY) ?? "null") as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out: ManualStore = {};
    const strs = (x: unknown): string[] => (Array.isArray(x) ? x.filter((k): k is string => typeof k === "string").slice(0, MAX_KEYS) : []);
    for (const [k, v] of Object.entries(raw as Record<string, Manual>)) if (v && typeof v === "object") out[k] = { on: strs(v.on), off: strs(v.off) };
    return out;
  } catch {
    return {};
  }
}

/** The choices stored for ``plan/block`` (empty without any). */
export function loadManual(block: string, storage: Pick<Storage, "getItem"> | null = safeStorage()): Manual {
  return loadStore(storage)[block] ?? { on: [], off: [] };
}

/** Store the choices of a block; the newest blocks are kept (bounded in size), an empty choice removes the entry. */
export function saveManual(block: string, m: Manual, storage: Pick<Storage, "getItem" | "setItem"> | null = safeStorage()): void {
  try {
    const store = loadStore(storage);
    delete store[block];
    if (m.on.length || m.off.length) store[block] = { on: m.on.slice(0, MAX_KEYS), off: m.off.slice(0, MAX_KEYS) };
    const keep = Object.keys(store).slice(-MAX_BLOCKS);
    storage?.setItem(MANUAL_KEY, JSON.stringify(Object.fromEntries(keep.map((k) => [k, store[k]]))));
  } catch {
    /* not remembered */
  }
}

/** Defaults with the stored choices applied; only tracks that exist count. */
export function applyManual(def: Set<string>, m: Manual, keys: Set<string>): { visible: Set<string>; manual: Set<string> } {
  const visible = new Set(def);
  const manual = new Set<string>();
  for (const k of m.on) if (keys.has(k)) { visible.add(k); manual.add(k); }
  for (const k of m.off) if (keys.has(k)) { visible.delete(k); manual.add(k); }
  return { visible, manual };
}
