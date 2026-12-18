/**
 * Undo / redo stack of an editing session (pure, no DOM): a list of earlier states, the present one and the states
 * that were undone. Edits that belong together (one drag, one slider move) share a ``key`` and, as long as they
 * follow each other within ``COALESCE_MS``, become one undo step.
 */

/** Longest pause between two edits with the same key that still count as one step (ms). */
export const COALESCE_MS = 700;
/** Undo steps kept. */
export const MAX_UNDO = 200;

export interface Undo<T> {
  past: T[];
  present: T;
  future: T[];
  /** Key and time of the last edit (for merging). */
  key: string | null;
  at: number;
}

export const newUndo = <T>(present: T): Undo<T> => ({ past: [], present, future: [], key: null, at: 0 });

/** The state after an edit to ``next``; the same object when nothing changed. A new edit ends the redo line. */
export function pushUndo<T>(u: Undo<T>, next: T, key: string | null = null, now = Date.now()): Undo<T> {
  if (next === u.present) return u;
  // (a key that starts with "!" merges whatever the pause: a drag that is held still)
  const merge = key !== null && u.key === key && (key.startsWith("!") || now - u.at <= COALESCE_MS) && u.past.length > 0;
  const past = merge ? u.past : [...u.past, u.present].slice(-MAX_UNDO);
  return { past, present: next, future: [], key, at: now };
}

export const canUndo = <T>(u: Undo<T>): boolean => u.past.length > 0;
export const canRedo = <T>(u: Undo<T>): boolean => u.future.length > 0;

/** One step back (the same object when there is none). */
export function undo<T>(u: Undo<T>): Undo<T> {
  if (!u.past.length) return u;
  return { past: u.past.slice(0, -1), present: u.past[u.past.length - 1], future: [u.present, ...u.future], key: null, at: 0 };
}

/** One step forward again (the same object when there is none). */
export function redo<T>(u: Undo<T>): Undo<T> {
  if (!u.future.length) return u;
  return { past: [...u.past, u.present], present: u.future[0], future: u.future.slice(1), key: null, at: 0 };
}

/** True when the present state differs from the ``saved`` one (compared by content: a no-op edit that only made a copy, or undoing back to the saved state, is clean). */
export const isDirty = <T>(u: Undo<T>, saved: T | null): boolean =>
  saved !== null && u.present !== saved && JSON.stringify(u.present) !== JSON.stringify(saved);
