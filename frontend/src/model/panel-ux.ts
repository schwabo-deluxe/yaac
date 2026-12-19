/** Texts and small rules of the panel around the editor: confirm dialogs, default sheet names, undo toasts. */

import { t } from "../i18n";

export interface ConfirmText {
  title: string;
  body: string;
  ok: string;
}

/** Default sheet names are stored in English ("Sheet 1"); shown in the UI language. Renamed sheets stay as typed. */
export function sheetLabel(name: string): string {
  const m = /^Sheet (\d+)$/.exec(name);
  return m ? t("Sheet {n}", { n: m[1] }) : name;
}

/** Confirm text before a revision replaces the current version. */
export function restoreConfirm(rev: number, name: string, running: boolean): ConfirmText {
  return {
    title: t("Restore revision {rev}?", { rev }),
    body:
      `${t("“{name}” goes back to the state of revision {rev}.", { name, rev })} ` +
      (running ? t("The plan is running and switches to the restored version right away.") : t("The plan is not running.")) +
      ` ${t("The current version stays in the history as a revision, so this can be undone.")}`,
    ok: t("Restore"),
  };
}

/** Confirm text before a saved plan is deleted. */
export function deleteConfirm(name: string, running: boolean): ConfirmText {
  return {
    title: t("Delete plan “{name}”?", { name }),
    body:
      (running ? t("The plan is running: it stops and no longer writes to any device.") : t("The plan is not running.")) +
      ` ${t("It moves to “Deleted plans” in the plan list and can be restored from there.")}`,
    ok: t("Delete"),
  };
}

/** Label of the lock button in the header: state and action. */
export function lockLabel(locked: boolean): string {
  return locked ? t("Editing locked – tap to unlock") : t("Editing unlocked – tap to lock");
}

/** Legend for the status dot of a plan in the plan list. */
export function ledLegend(): string {
  return t("Green dot: plan is running · grey dot: plan is off");
}
