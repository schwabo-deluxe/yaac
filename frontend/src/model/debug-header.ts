/** Logic of the debug header: when it collapses on a phone, the name of the selected subject, the range strip scroll. */
import type { DebugIndex, DebugPayload, Subject } from "./debug";
import { t } from "../i18n";

export interface HeaderScroll {
  compact: boolean;
  /** Last scroll position seen. */
  y: number;
  /** Time of the last collapse / expand (ms): the layout change of that moment does not count as scrolling. */
  at: number;
}

/** Scroll distance (px) that collapses / expands the header, so a small jitter does nothing. */
const STEP = 8;
/** Layout changes caused by the header itself are ignored for this long (ms). */
const QUIET_MS = 300;
/** Above this offset the header stays open. */
const TOP = 24;

/** The header state after the body scrolled to ``y``: collapses scrolling down, returns scrolling up or near the top. */
export function collapseHeader(s: HeaderScroll, y: number, now: number): HeaderScroll {
  const dy = y - s.y;
  if (now - s.at < QUIET_MS) return { ...s, y };
  if (y < TOP) return s.compact ? { compact: false, y, at: now } : { ...s, y };
  if (dy > STEP && !s.compact) return { compact: true, y, at: now };
  if (dy < -STEP && s.compact) return { compact: false, y, at: now };
  // keep the reference point of the movement: a long slow scroll still counts
  return Math.abs(dy) > STEP ? { ...s, y } : s;
}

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
