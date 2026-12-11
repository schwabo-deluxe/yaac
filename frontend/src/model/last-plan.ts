/**
 * The plan and sheet open last, kept in localStorage so a page reload opens them again.
 */

export const LAST_PLAN_KEY = "yaac-last-plan";

export interface LastPlan {
  plan: string;
  sheet: string;
}

/** Stored text of the open plan and sheet. */
export function lastPlanText(plan: string, sheet: string): string {
  return JSON.stringify({ plan, sheet });
}

/**
 * What to open at start: the stored plan when it still exists (with its sheet, the caller
 * ignores an unknown sheet), else the first plan; null without plans.
 */
export function startPlan(stored: string | null, planIds: string[]): LastPlan | null {
  if (!planIds.length) return null;
  try {
    const v = JSON.parse(stored ?? "null") as Partial<LastPlan> | null;
    if (v && typeof v.plan === "string" && planIds.includes(v.plan)) return { plan: v.plan, sheet: typeof v.sheet === "string" ? v.sheet : "" };
  } catch {
    // broken entry: fall back to the first plan
  }
  return { plan: planIds[0], sheet: "" };
}
