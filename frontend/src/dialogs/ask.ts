/** Ask the panel for its in-app confirm dialog from any widget (the native confirm() freezes phones and webviews). */

import type { ConfirmText } from "../model/panel-ux";

export interface AskDetail {
  text: ConfirmText;
  danger: boolean;
  resolve: (v: boolean) => void;
  handled: boolean;
}

/** True when the user confirmed; without a panel above (tests) nothing is asked and the answer is true. */
export function askApp(host: HTMLElement, text: ConfirmText, danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    const detail: AskDetail = { text, danger, resolve, handled: false };
    host.dispatchEvent(new CustomEvent("yaac-ask", { detail, bubbles: true, composed: true }));
    if (!detail.handled) resolve(true);
  });
}
