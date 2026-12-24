/**
 * Touch: a number, time or text field selects its content when it gets focus, so typing replaces the value (a finger
 * cannot place a caret to delete the old text). One document listener covers every shadow root. Mouse and keyboard
 * keep their normal caret.
 */

const TYPES = new Set(["text", "number", "search", "tel", "email", "url", ""]);
/** A focus within this time after a touch counts as caused by it. */
const TOUCH_MS = 700;

export interface FieldLike {
  tagName: string;
  type?: string;
  readOnly?: boolean;
  disabled?: boolean;
  dataset?: Record<string, string | undefined>;
}

/** Whether a focused element is a plain one-line field whose content should be selected. */
export function selectsOnFocus(el: FieldLike): boolean {
  if (el.tagName !== "INPUT" || el.readOnly || el.disabled || el.dataset?.keepCaret !== undefined) return false;
  return TYPES.has((el.type ?? "").toLowerCase());
}

let installed = false;
let lastTouch = -Infinity;

/** Install the document listeners once (no-op without a DOM). */
export function installSelectOnFocus(): void {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") lastTouch = e.timeStamp; }, true);
  document.addEventListener(
    "focusin",
    (e) => {
      const el = e.composedPath()[0] as HTMLInputElement | undefined;
      if (!el || el.tagName !== "INPUT" || e.timeStamp - lastTouch > TOUCH_MS || !selectsOnFocus(el)) return;
      // (the tap places the caret after the focus: select again once it has)
      const sel = () => { if (el.isConnected) try { el.select(); } catch { /* not selectable */ } };
      sel();
      setTimeout(sel, 0);
      requestAnimationFrame(sel);
    },
    true,
  );
}
