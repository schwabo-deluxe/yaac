/** Logic of the debug header: the name of the selected subject, the range strip scroll. */
import type { DebugIndex, DebugPayload, Subject } from "./debug";
import { t } from "../i18n";

/** Scroll offset that centres the selected button of a strip (0 when everything fits). */
export function centreOffset(btnLeft: number, btnWidth: number, boxWidth: number, scrollWidth: number): number {
  const max = Math.max(0, scrollWidth - boxWidth);
  return Math.min(max, Math.max(0, btnLeft - (boxWidth - btnWidth) / 2));
}

/** Which edges of a scrolling strip have more content behind them. */
export function stripFade(scrollLeft: number, boxWidth: number, scrollWidth: number): { l: boolean; r: boolean } {
  return { l: scrollLeft > 2, r: scrollLeft + boxWidth < scrollWidth - 2 };
}

/** Name of the subject in the search field: display names of plan, block (and sheet), never the ids. */
export function subjectLabel(s: Subject | null, payload: DebugPayload | null, index: DebugIndex | null): string {
  if (!s) return "";
  if (s.kind === "entity") return s.entity;
  if (s.kind === "blocks") return t("{n} blocks", { n: s.items.length });
  const b = payload?.blocks.find((x) => x.plan === s.plan && x.block === s.block);
  if (b) return `${b.plan_name || b.plan} · ${b.title || b.block}`;
  const p = index?.plans.find((x) => x.plan === s.plan);
  const ib = p?.blocks.find((x) => x.block === s.block);
  if (p || ib) return `${p?.name || s.plan} · ${ib?.title || ib?.type || s.block}`;
  const gone = index?.recorded_only.find((x) => x.plan === s.plan && x.block === s.block);
  return `${s.plan} · ${gone?.title || s.block}`;
}

/** The cursor lies inside the recorded range that is shown. */
export function cursorInRange(cursor: number | null, start: number, end: number): boolean {
  return cursor !== null && cursor >= start && cursor <= end;
}
