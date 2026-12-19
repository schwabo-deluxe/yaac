/** Floating selection toolbar on touch screens: which actions it offers for the current selection (pure). */

export type SelectionAction = "edit" | "duplicate" | "delete" | "deleteWire" | "move";

export interface SelectionBarState {
  /** Editing is possible (not online, not locked, not read-only). */
  editable: boolean;
  blocks: number;
  wires: number;
  /** The plan has more than one sheet. */
  sheets: number;
}

/** Actions in display order; none when nothing is selected or editing is off. */
export function selectionBarActions(s: SelectionBarState): SelectionAction[] {
  if (!s.editable || (!s.blocks && !s.wires)) return [];
  const out: SelectionAction[] = [];
  if (s.blocks === 1 && !s.wires) out.push("edit");
  if (s.blocks) out.push("duplicate");
  if (s.blocks && s.sheets > 1) out.push("move");
  out.push(s.blocks ? "delete" : "deleteWire");
  return out;
}

/** Labels (English; translated by the panel), for the translation test. */
export const SELECTION_BAR_LABELS: Record<SelectionAction, string> = {
  edit: "Edit",
  duplicate: "Duplicate",
  move: "Move selection to …",
  delete: "Delete selection",
  deleteWire: "Delete wire",
};
