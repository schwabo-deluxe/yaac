/** Plan warnings from the server (`PlanSummary.warnings`): each text starts with the block id
 * (`"<id>: ..."`, a port may follow the id: `"<id>.<port>: ..."`). Pure logic; the panel renders. */
import { sheetOf } from "./sheets";
import type { PlanData } from "./types";

export interface PlanWarning {
  /** The server text (English). */
  text: string;
  /** Block named in the prefix, null if the prefix is no block of this plan. */
  block: string | null;
  /** Sheet of that block. */
  sheet: string | null;
}

/** Assign each warning to its block (and sheet); warnings without a known block stay in the list. */
export function parseWarnings(plan: Pick<PlanData, "blocks" | "sheets">, warnings: readonly string[]): PlanWarning[] {
  const byId = new Map(plan.blocks.map((b) => [b.id, b]));
  return warnings.map((text) => {
    const m = /^([^\s:]+): /.exec(text);
    let id = m?.[1] ?? "";
    if (id && !byId.has(id) && id.includes(".")) id = id.slice(0, id.indexOf("."));
    const b = byId.get(id);
    return { text, block: b ? b.id : null, sheet: b ? sheetOf(plan, b) : null };
  });
}
