/** Marker of a plan in the plan list: errors and warnings the server already reports (no extra request). */

import type { PlanSummary } from "./types";

export interface PlanMark {
  kind: "error" | "warn";
  /** Number of warnings (0 for an error). */
  count: number;
}

/** ``error``: the plan failed; ``warn``: it runs on an older version or has plan warnings; null: nothing to report. */
export function planMark(p: Pick<PlanSummary, "status" | "error" | "warnings" | "fallback_rev">): PlanMark | null {
  if (p.status === "error" || (p.error && p.status !== "fallback")) return { kind: "error", count: 0 };
  const n = p.warnings?.length ?? 0;
  if (p.status === "fallback" || n) return { kind: "warn", count: n };
  return null;
}
