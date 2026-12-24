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
