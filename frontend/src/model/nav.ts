/** Navigator operations (move between groups, rename, context menu entries). Pure, no rendering. */

import { DEFAULT_GROUP } from "./sheets";
import type { BlockTypeData, PlanSummary, SheetData } from "./types";

/** Stored group value of a navigator group: the default group is stored as "". */
export function storedGroup(group: string): string {
  const g = group.trim();
  return g === DEFAULT_GROUP ? "" : g;
}

/** Group a plan is shown in. */
export function shownGroup(p: Pick<PlanSummary, "group">): string {
  return p.group?.trim() || DEFAULT_GROUP;
}

/** New stored group when ``plan`` is dropped on ``target``, or null if nothing changes. */
export function dropTarget(plan: Pick<PlanSummary, "group">, target: string): string | null {
  return shownGroup(plan) === (target.trim() || DEFAULT_GROUP) ? null : storedGroup(target);
}

/** Ids of the plans to move when group ``from`` is renamed to ``to`` (empty if no change). */
export function groupRenameIds(plans: PlanSummary[], from: string, to: string): string[] {
  if (!to.trim() || shownGroup({ group: to }) === from) return [];
  return plans.filter((p) => shownGroup(p) === from).map((p) => p.id);
}

export type NavAction = "open" | "rename" | "settings" | "versions" | "duplicate" | "export" | "enable" | "disable" | "delete"
  | "new" | "import" | "rename-group" | "sheet-off" | "sheet-on";

export interface NavMenuItem {
  action: NavAction;
  label: string;
  disabled?: boolean;
  danger?: boolean;
}

export type NavTarget =
  | { kind: "plan"; plan: PlanSummary; current: boolean; saved: boolean; online: boolean }
  | { kind: "group"; group: string }
  | { kind: "type"; type: BlockTypeData; current: boolean }
  /** A sheet of the open plan; ``editable``: edit mode (rename/delete), ``toggle``: on/off possible now. */
  | { kind: "sheet"; sheet: SheetData; shown: boolean; editable: boolean; toggle: boolean; empty: boolean; last: boolean }
  | { kind: "empty" };

/** Context menu entries (English labels; translate with ``t``). ``null`` = separator. */
export function navMenu(target: NavTarget): (NavMenuItem | null)[] {
  if (target.kind === "plan") {
    const { plan, current, saved, online } = target;
    return [
      { action: "open", label: "Open", disabled: current },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: online && current },
      saved ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !saved && !current },
      saved ? (plan.enabled || plan.status === "running" ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" }) : null,
      null,
      { action: "delete", label: saved ? "Delete" : "Discard", danger: true, disabled: online && current },
    ].filter((x, i, a) => x !== null || (i > 0 && a[i - 1] !== null)) as (NavMenuItem | null)[];
  }
  if (target.kind === "type") {
    const used = !!(target.type.used_by?.plans.length || target.type.used_by?.types.length);
    return [
      { action: "open", label: "Open", disabled: target.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: true, disabled: used },
    ];
  }
  if (target.kind === "sheet") {
    const { sheet, shown, editable, toggle, empty, last } = target;
    return [
      { action: "open", label: "Show", disabled: shown },
      { action: "rename", label: "Rename", disabled: !editable },
      sheet.enabled === false
        ? { action: "sheet-on", label: "Switch sheet on", disabled: !toggle }
        : { action: "sheet-off", label: "Switch sheet off", disabled: !toggle },
      null,
      { action: "delete", label: "Delete empty sheet", danger: true, disabled: !editable || !empty || last },
    ];
  }
  if (target.kind === "group") {
    return [
      { action: "new", label: "New plan in this group" },
      { action: "rename-group", label: "Rename group", disabled: target.group === DEFAULT_GROUP },
    ];
  }
  return [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" },
  ];
}

/** Search text folded for comparing: lower case, no diacritics, ß = ss ("kuche" finds "Küche"). */
export function foldText(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}

export interface NavFilterResult {
  tree: { group: string; plans: PlanSummary[] }[];
  /** Per plan id: ids of the sheets to show, or null = all (the plan name or its group matched). */
  sheets: Map<string, Set<string> | null>;
}

/**
 * Filter the navigator tree by name. A plan stays when its name, its group or one of its sheets matches
 * (only the matching sheets are listed unless the plan or group name matched); groups without plans vanish.
 * An empty query returns the tree unchanged.
 */
export function filterPlanTree(
  tree: { group: string; plans: PlanSummary[] }[],
  query: string,
  sheetsOf: (p: PlanSummary) => { id: string; name: string }[],
  planName: (p: PlanSummary) => string = (p) => p.name || p.id,
): NavFilterResult {
  const q = foldText(query.trim());
  const sheets = new Map<string, Set<string> | null>();
  if (!q) return { tree, sheets };
  const out: { group: string; plans: PlanSummary[] }[] = [];
  for (const g of tree) {
    const groupHit = foldText(g.group).includes(q);
    const plans: PlanSummary[] = [];
    for (const p of g.plans) {
      if (groupHit || foldText(planName(p)).includes(q)) {
        plans.push(p);
        sheets.set(p.id, null);
        continue;
      }
      const hit = sheetsOf(p).filter((sh) => foldText(sh.name).includes(q));
      if (hit.length) {
        plans.push(p);
        sheets.set(p.id, new Set(hit.map((sh) => sh.id)));
      }
    }
    if (plans.length) out.push({ group: g.group, plans });
  }
  return { tree: out, sheets };
}
