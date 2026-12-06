/**
 * Central blocks (CENTRAL_SHADE, CENTRAL_HEAT): the logic of the target selection dialog (rows, filter, sort,
 * feature coverage, diff) and of the central symbol on linked blocks. Pure, no rendering; the
 * widget `yaac-central-targets` and the canvas use it.
 */

import { t } from "../i18n";

/** A link as stored in the central block's `targets` param. */
export interface TargetRef {
  plan: string;
  block: string;
}

/** What `yaac/central/candidates` returns for one block of any plan. */
export interface CentralCandidate {
  plan: string;
  plan_name: string;
  group: string;
  sheet: string;
  sheet_name: string;
  block: string;
  type: string;
  name: string;
  room: string;
  features: string[];
  /** ok = runs, off = plan or sheet off, error = plan failed. */
  state: "ok" | "off" | "error" | "missing";
  also_in: { plan: string; block: string; name: string }[];
}

/** A central block that links a block (`yaac/central/links`): the central symbol and its tooltip. */
export interface CentralLink {
  plan: string;
  block: string;
  /** Sheet of the central block (the jump target). */
  sheet: string;
  name: string;
  running: boolean;
  states: Record<string, boolean>;
}

/** One row of the dialog: a candidate, or a stored link whose block does not exist any more. */
export interface CentralRow extends CentralCandidate {
  key: string;
  missing: boolean;
}

export type SortKey = "name" | "room" | "plan" | "sheet" | "type" | "state";

export interface CentralFilter {
  text: string;
  group: string;
  feature: string;
  onlyFree: boolean;
  onlyRunning: boolean;
}

export const NO_FILTER: CentralFilter = { text: "", group: "", feature: "", onlyFree: false, onlyRunning: false };

/** The central functions per domain, in the order of the coverage line. */
export const FEATURES: Record<string, string[]> = {
  shading: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"],
  heating: ["offset", "force", "reset"],
};

/** The domain of the central bus a central block type belongs to (the catalog's `bus_domain`, else shading). */
export const centralDomain = (busDomain: string | undefined): string => busDomain || "shading";

/** Label of a feature (the coverage line, the feature column). */
export function featureLabel(feature: string): string {
  switch (feature) {
    case "move": return t("All up / down");
    case "position": return t("Position");
    case "auto": return t("Automatic");
    case "shade_now": return t("Shade now");
    case "shade_off": return t("Sun protection off");
    case "lock": return t("Lock");
    case "wind": return t("Wind protection");
    case "frost": return t("Frost protection");
    case "rain": return t("Rain protection");
    case "offset": return t("Central offset");
    case "force": return t("Central mode");
    case "reset": return t("End manual pauses");
    default: return feature;
  }
}

/** Label of a run state. */
export function stateLabel(state: string): string {
  switch (state) {
    case "ok": return t("running");
    case "off": return t("off");
    case "error": return t("error");
    default: return t("missing");
  }
}

export const keyOf = (r: TargetRef): string => `${r.plan}/${r.block}`;

/** The targets of the `targets` param text (JSON), invalid entries dropped; null if it is no list. */
export function parseTargets(text: string): TargetRef[] | null {
  const s = text.trim();
  if (!s) return [];
  let v: unknown;
  try {
    v = JSON.parse(s);
  } catch {
    return null;
  }
  if (!Array.isArray(v)) return null;
  const out: TargetRef[] = [];
  const seen = new Set<string>();
  for (const x of v) {
    const o = x as Partial<TargetRef> | null;
    if (!o || typeof o.plan !== "string" || typeof o.block !== "string" || !o.plan || !o.block) continue;
    const k = keyOf(o as TargetRef);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ plan: o.plan, block: o.block });
  }
  return out;
}

/** The param text of a list of targets. */
export function targetsText(list: TargetRef[]): string {
  return JSON.stringify(list.map((x) => ({ plan: x.plan, block: x.block })));
}

/** All rows: the candidates plus the stored links that no candidate matches (missing blocks). */
export function buildRows(cands: CentralCandidate[], targets: TargetRef[]): CentralRow[] {
  const rows: CentralRow[] = cands.map((c) => ({ ...c, key: keyOf(c), missing: false }));
  const have = new Set(rows.map((r) => r.key));
  for (const tg of targets) {
    const key = keyOf(tg);
    if (have.has(key)) continue;
    rows.push({
      key,
      missing: true,
      plan: tg.plan,
      block: tg.block,
      plan_name: tg.plan,
      group: "",
      sheet: "",
      sheet_name: "",
      type: "",
      name: tg.block,
      room: "",
      features: [],
      state: "missing",
      also_in: [],
    });
  }
  return rows;
}

/** The room shown for a row: its room, else the plan name. */
export const roomOf = (r: CentralRow): string => r.room || r.plan_name;

/** Rows that match the filter (text: name, room, plan, sheet, type, block id). */
export function filterRows(rows: CentralRow[], f: CentralFilter): CentralRow[] {
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    if (r.missing) return true; // missing links always show: the user has to remove them
    const hay = [r.name, roomOf(r), r.plan_name, r.sheet_name, r.type, r.block].join(" ").toLowerCase();
    if (!words.every((w) => hay.includes(w))) return false;
    if (f.group && r.group !== f.group) return false;
    if (f.feature && !r.features.includes(f.feature)) return false;
    if (f.onlyFree && r.also_in.length) return false;
    if (f.onlyRunning && r.state !== "ok") return false;
    return true;
  });
}

const sortValue = (r: CentralRow, k: SortKey): string => {
  switch (k) {
    case "room": return roomOf(r);
    case "plan": return r.plan_name;
    case "sheet": return r.sheet_name;
    case "type": return r.type;
    case "state": return r.state;
    default: return r.name;
  }
};

/** Sorted copy; missing rows first, then by the column (natural order, case-insensitive), then by name. */
export function sortRows(rows: CentralRow[], key: SortKey, desc = false): CentralRow[] {
  const cmp = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  return [...rows].sort((a, b) => {
    if (a.missing !== b.missing) return a.missing ? -1 : 1;
    const c = cmp(sortValue(a, key), sortValue(b, key)) * (desc ? -1 : 1);
    return c || cmp(a.name, b.name) || cmp(a.key, b.key);
  });
}

export interface Coverage {
  feature: string;
  /** Selected targets that support the feature. */
  have: number;
  /** Selected targets that exist (missing links do not count). */
  total: number;
}

/** How many of the selected targets support each function (the coverage line: "Lock 3 of 5"). */
export function coverage(rows: CentralRow[], selected: Set<string>, features: string[]): Coverage[] {
  const chosen = rows.filter((r) => selected.has(r.key) && !r.missing);
  return features.map((feature) => ({
    feature,
    have: chosen.filter((r) => r.features.includes(feature)).length,
    total: chosen.length,
  }));
}

/** Select / deselect the given rows (the visible ones after filtering) in the target list. */
export function setRows(targets: TargetRef[], rows: CentralRow[], on: boolean): TargetRef[] {
  const keys = new Set(rows.filter((r) => !r.missing).map((r) => r.key));
  const kept = targets.filter((x) => !keys.has(keyOf(x)));
  return on ? [...kept, ...rows.filter((r) => !r.missing).map((r) => ({ plan: r.plan, block: r.block }))] : kept;
}

/** Toggle one row. */
export function toggleRow(targets: TargetRef[], row: CentralRow): TargetRef[] {
  const on = targets.some((x) => keyOf(x) === row.key);
  return on ? targets.filter((x) => keyOf(x) !== row.key) : [...targets, { plan: row.plan, block: row.block }];
}

/** Invert the selection of the given rows. */
export function invertRows(targets: TargetRef[], rows: CentralRow[]): TargetRef[] {
  const sel = new Set(targets.map(keyOf));
  const vis = rows.filter((r) => !r.missing);
  const off = vis.filter((r) => !sel.has(r.key));
  const on = new Set(vis.filter((r) => sel.has(r.key)).map((r) => r.key));
  return [...targets.filter((x) => !on.has(keyOf(x))), ...off.map((r) => ({ plan: r.plan, block: r.block }))];
}

/** Remove the links to blocks that do not exist any more. */
export function removeMissing(targets: TargetRef[], rows: CentralRow[]): TargetRef[] {
  const gone = new Set(rows.filter((r) => r.missing).map((r) => r.key));
  return targets.filter((x) => !gone.has(keyOf(x)));
}

/** What a save changes: the targets added and removed. */
export function diffTargets(before: TargetRef[], after: TargetRef[]): { added: TargetRef[]; removed: TargetRef[] } {
  const a = new Set(before.map(keyOf));
  const b = new Set(after.map(keyOf));
  return { added: after.filter((x) => !a.has(keyOf(x))), removed: before.filter((x) => !b.has(keyOf(x))) };
}

/** The groups (plan groups) of the candidates, sorted, for the filter. */
export function groupsOf(rows: CentralRow[]): string[] {
  return [...new Set(rows.map((r) => r.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

/** Lines of the tooltip of the central symbol on a linked block. */
export function linkLines(links: CentralLink[]): string[] {
  return links.map((l) => {
    const on = Object.entries(l.states).filter(([, v]) => v).map(([k]) => stateName(k));
    const what = !l.running ? t("not running") : on.length ? on.join(", ") : t("no state active");
    return `${l.name}: ${what}`;
  });
}

/** Where a click on the central symbol goes: the central block of the first running link, else of the first one. */
export function centralJumpTarget(links: CentralLink[]): { plan: string; block: string; sheet: string; name: string } | null {
  const l = links.find((x) => x.running) ?? links[0];
  return l ? { plan: l.plan, block: l.block, sheet: l.sheet, name: l.name } : null;
}

/** A central state is active on a linked block (the symbol shows in colour). */
export const linkActive = (links: CentralLink[]): boolean =>
  links.some((l) => l.running && Object.values(l.states).some(Boolean));

function stateName(k: string): string {
  switch (k) {
    case "lock": return t("Lock");
    case "wind": return t("Wind protection");
    case "frost": return t("Frost protection");
    case "rain": return t("Rain protection");
    case "shade_off": return t("Sun protection off");
    case "ofs": return t("Central offset");
    case "force": return t("Central mode");
    default: return k;
  }
}
