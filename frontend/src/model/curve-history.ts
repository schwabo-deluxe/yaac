/**
 * Undo/redo of the curve editor: a stack of POINTS texts (immutable, one entry per user action),
 * kept for the dialog session. Pure; the widget decides what one action is.
 */

export const HISTORY_CAP = 100;

export interface CurveHistory {
  /** Values before each step, oldest first. */
  past: string[];
  /** Values undone, the next redo last. */
  future: string[];
}

export function emptyHistory(): CurveHistory {
  return { past: [], future: [] };
}

/** Record one step: ``before`` is the value before the action. No-op when nothing changed; clears redo. */
export function record(h: CurveHistory, before: string, after: string): CurveHistory {
  if (before === after) return h;
  return { past: [...h.past, before].slice(-HISTORY_CAP), future: [] };
}

export const canUndo = (h: CurveHistory): boolean => h.past.length > 0;
export const canRedo = (h: CurveHistory): boolean => h.future.length > 0;

/** Undo one step from the current value; ``value`` is null when there is nothing to undo. */
export function undo(h: CurveHistory, current: string): { history: CurveHistory; value: string | null } {
  if (!canUndo(h)) return { history: h, value: null };
  const value = h.past[h.past.length - 1];
  return { history: { past: h.past.slice(0, -1), future: [...h.future, current].slice(-HISTORY_CAP) }, value };
}

/** Redo one step from the current value; ``value`` is null when there is nothing to redo. */
export function redo(h: CurveHistory, current: string): { history: CurveHistory; value: string | null } {
  if (!canRedo(h)) return { history: h, value: null };
  const value = h.future[h.future.length - 1];
  return { history: { past: [...h.past, current].slice(-HISTORY_CAP), future: h.future.slice(0, -1) }, value };
}

/** Which history action a key press asks for (Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+Shift+Z), else null. */
export function historyKey(e: { key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey?: boolean }): "undo" | "redo" | null {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return null;
  const k = e.key.toLowerCase();
  if (k === "z") return e.shiftKey ? "redo" : "undo";
  if (k === "y" && !e.shiftKey) return "redo";
  return null;
}
