/**
 * Undo/redo of the block dialog: a stack of snapshots of the pending parameter values, each an
 * immutable string (the dialog serialises its state as JSON), one entry per committed change, kept
 * for the dialog session. Pure; the dialog decides what one change is.
 */

export const HISTORY_CAP = 100;

export interface DialogHistory {
  /** Values before each step, oldest first. */
  past: string[];
  /** Values undone, the next redo last. */
  future: string[];
}

export function emptyHistory(): DialogHistory {
  return { past: [], future: [] };
}

/** Record one step: ``before`` is the value before the action. No-op when nothing changed; clears redo. */
export function record(h: DialogHistory, before: string, after: string): DialogHistory {
  if (before === after) return h;
  return { past: [...h.past, before].slice(-HISTORY_CAP), future: [] };
}

export const canUndo = (h: DialogHistory): boolean => h.past.length > 0;
export const canRedo = (h: DialogHistory): boolean => h.future.length > 0;

/** Undo one step from the current value; ``value`` is null when there is nothing to undo. */
export function undo(h: DialogHistory, current: string): { history: DialogHistory; value: string | null } {
  if (!canUndo(h)) return { history: h, value: null };
  const value = h.past[h.past.length - 1];
  return { history: { past: h.past.slice(0, -1), future: [...h.future, current].slice(-HISTORY_CAP) }, value };
}

/** Redo one step from the current value; ``value`` is null when there is nothing to redo. */
export function redo(h: DialogHistory, current: string): { history: DialogHistory; value: string | null } {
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

/**
 * Turns the stream of state changes of a dialog into undo steps: while an edit is running (typing in
 * a field, dragging a curve point) changes are not recorded; ``end`` (change / blur / button up)
 * closes it as one step. Changes outside an edit (select, checkbox, widget events) are one step each.
 */
export class HistoryTracker {
  history: DialogHistory = emptyHistory();
  private committed: string;
  private editing = false;

  constructor(initial: string) {
    this.committed = initial;
  }

  /** Start over with ``snapshot`` as the base (dialog opened). */
  reset(snapshot: string): void {
    this.history = emptyHistory();
    this.committed = snapshot;
    this.editing = false;
  }

  /** A running edit starts: changes are held back until ``end``. */
  begin(): void {
    this.editing = true;
  }

  /** The state is now ``snapshot``; recorded as one step unless an edit is running. */
  change(snapshot: string): void {
    if (this.editing || snapshot === this.committed) return;
    this.history = record(this.history, this.committed, snapshot);
    this.committed = snapshot;
  }

  /** The running edit is done. */
  end(snapshot: string): void {
    this.editing = false;
    this.change(snapshot);
  }

  /** A change not made by the user (async load): accepted without a step when nothing else is pending. */
  adopt(before: string, after: string): void {
    if (this.committed === before) this.committed = after;
  }

  /** Previous snapshot to show, or null. Closes a running edit first. */
  undo(current: string): string | null {
    this.end(current);
    const r = undo(this.history, current);
    if (r.value === null) return null;
    this.history = r.history;
    this.committed = r.value;
    return r.value;
  }

  redo(current: string): string | null {
    this.end(current);
    const r = redo(this.history, current);
    if (r.value === null) return null;
    this.history = r.history;
    this.committed = r.value;
    return r.value;
  }
}
