/** Layout decisions for phones and small windows (pure, the panel and canvas apply them). */

/** ``full``: desktop toolbar; ``compact``: one row, file/edit actions in the overflow menu;
 *  ``phone``: two toolbar rows. */
export type PanelSize = "full" | "compact" | "phone";

export interface PanelLayout {
  size: PanelSize;
  /** Little height (phone in landscape): slimmer bars. */
  short: boolean;
  /** Navigator and library are overlay drawers instead of side columns. */
  drawers: boolean;
}

/** Widths of the panel (not the window: the HA sidebar takes space too). */
export const COMPACT_MAX = 1180;
export const DRAWER_MAX = 900;
export const PHONE_MAX = 600;
export const SHORT_MAX = 500;

export function panelLayout(width: number, height: number): PanelLayout {
  const size: PanelSize = width <= PHONE_MAX ? "phone" : width <= COMPACT_MAX ? "compact" : "full";
  return { size, short: height > 0 && height <= SHORT_MAX, drawers: width <= DRAWER_MAX };
}

export type ToolAction =
  | "new" | "duplicate" | "export" | "import" | "delete" | "settings" | "versions"
  | "undo" | "redo" | "properties" | "arrange" | "untangle" | "snippet" | "deleteSelection" | "theme" | "blindsDemo" | "renameSheet" | "deleteSheet" | "simulation" | "backtest" | "debug";

export interface ToolMenuItem {
  action: ToolAction;
  /** English label, translated with ``t`` by the panel. */
  label: string;
  disabled?: boolean;
  danger?: boolean;
  /** Mode entry that is currently active (shown checked). */
  active?: boolean;
  /** Hover text (English, translated by the panel). */
  title?: string;
  /** Why the entry is disabled (English, translated by the panel; shown on tap instead of nothing). */
  why?: string;
}

/** What the overflow menu needs to know about the panel. */
export interface ToolState {
  editor: boolean;
  /** Online, backtest or an old revision: no editing. */
  online: boolean;
  typeEdit: boolean;
  /** The plan is saved on the server. */
  saved: boolean;
  /** Online with movable blocks (``onlineMovable``): undo and redo of moves stay available. */
  movable?: boolean;
  /** Online: whether the step to undo or redo is a move (the only steps undone online). */
  canUndo: boolean;
  canRedo: boolean;
  single: boolean;
  selection: number;
  /** Selected wires (a wire can be deleted, nothing else). */
  wires?: number;
  /** BLINDS blocks in the plan (the menu offers the blinds demo when there are some). */
  blinds?: number;
  /** The edit lock is on (touch devices / small layouts): entries that change the plan are disabled. */
  locked?: boolean;
  /** English text of the theme button. */
  theme: string;
  /** The shown sheet can be renamed / deleted (set in edit mode only; the menu offers both then). */
  sheet?: { rename: boolean; remove: boolean };
  /** Backtest mode is shown. */
  backtest?: boolean;
  /** A simulation is running / is starting. */
  sim?: boolean;
  simStarting?: boolean;
}

export const BACKTEST_TITLE = "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them";
export const SIM_TITLE = "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)";

export const DEBUG_TITLE = "Debug: timeline of every block, also across restarts (24 h)";

/** Backtest and simulation entries: in the menu of the YAAC logo and in the overflow menu. */
export function modeMenu(s: ToolState): ToolMenuItem[] {
  const off = !s.editor || s.typeEdit;
  return [
    { action: "simulation", label: s.simStarting ? "Starting…" : "Simulation", disabled: off || !!s.simStarting, active: !!s.sim, title: SIM_TITLE },
    { action: "backtest", label: "Backtest", disabled: off, active: !!s.backtest, title: BACKTEST_TITLE },
  ];
}

/** The Online button: starts online mode, or leaves it again (back to edit mode) while it is on. */
export function onlineClick(live: boolean, sim: boolean): "start" | "stop" {
  return live && !sim ? "stop" : "start";
}

/**
 * Overflow menu (⋯) of the compact and phone toolbar: the file and edit buttons of the desktop
 * toolbar with text labels, enabled under the same conditions. ``null`` = separator.
 */
export function toolbarMenu(s: ToolState): (ToolMenuItem | null)[] {
  const noEdit = !s.editor || s.online;
  /** Disabled entry with the reason shown on tap. */
  const w = (item: ToolMenuItem, why: string, reasonWhen = !!item.disabled): ToolMenuItem => (reasonWhen ? { ...item, why } : item);
  const offline = (item: ToolMenuItem) => w(item, !s.editor ? WHY_NO_PLAN : WHY_ONLINE);
  const lock = (item: ToolMenuItem) => (s.locked && !s.online && !item.disabled ? { ...item, disabled: true, why: WHY_LOCKED } : item);
  const whyUndo = s.online && !s.movable ? WHY_ONLINE : "Nothing to undo";
  const whyRedo = s.online && !s.movable ? WHY_ONLINE : "Nothing to redo";
  return [
    w({ action: "new", label: "New plan", disabled: s.online }, WHY_ONLINE),
    offline({ action: "duplicate", label: "Duplicate", disabled: noEdit || s.typeEdit }),
    w({ action: "export", label: "Export as JSON", disabled: !s.editor || s.typeEdit }, WHY_NO_PLAN),
    w({ action: "import", label: "Import JSON", disabled: s.online }, WHY_ONLINE),
    lock(offline({ action: "settings", label: s.typeEdit ? "Block type settings" : "Plan settings", disabled: noEdit })),
    w({ action: "versions", label: "Versions", disabled: !s.saved || s.typeEdit }, "Save the plan first"),
    null,
    null,
    ...modeMenu(s).map((i) => w(i, WHY_NO_PLAN)),
    { action: "debug", label: "Debug", title: DEBUG_TITLE },
    ...(s.sheet
      ? [
          lock({ action: "renameSheet" as const, label: "Rename sheet…", disabled: !s.sheet.rename }),
          lock(w({ action: "deleteSheet" as const, label: "Delete sheet…", disabled: !s.sheet.remove, danger: true }, "Only an empty sheet can be deleted")),
          null,
        ]
      : []),
    lock(w({ action: "undo", label: "Undo", disabled: (s.online && !s.movable) || !s.canUndo }, whyUndo)),
    lock(w({ action: "redo", label: "Redo", disabled: (s.online && !s.movable) || !s.canRedo }, whyRedo)),
    w({ action: "properties", label: "Properties…", disabled: s.online || !s.single }, s.online ? WHY_ONLINE : "Select exactly one block first"),
    lock(offline({ action: "arrange", label: "Arrange", disabled: noEdit })),
    lock(offline({ action: "untangle", label: "Untangle inputs", disabled: noEdit })),
    ...(s.blinds ? [w({ action: "blindsDemo" as const, label: "Blinds demo…", disabled: !s.editor || s.typeEdit }, WHY_NO_PLAN)] : []),
    w({ action: "snippet", label: "Save selection as snippet", disabled: s.online || !s.selection }, s.online ? WHY_ONLINE : WHY_SELECT),
    lock(w({ action: "deleteSelection", label: "Delete selection", disabled: s.online || !(s.selection + (s.wires ?? 0)), danger: true }, s.online ? WHY_ONLINE : "Select a block or wire first")),
    null,
    { action: "theme", label: s.theme },
    null,
    offline({ action: "delete", label: s.typeEdit ? "Delete block type" : "Delete plan", disabled: noEdit, danger: true }),
  ];
}

export const WHY_ONLINE = "Not in online mode: switch to Edit first";
export const WHY_NO_PLAN = "Open a plan first";
export const WHY_SELECT = "Select a block first";
export const WHY_LOCKED = "Plan is locked: tap the lock to edit";

/** Reasons shown for disabled entries (for the translation test). */
export const TOOL_MENU_REASONS = [WHY_ONLINE, WHY_LOCKED, WHY_NO_PLAN, WHY_SELECT, "Save the plan first", "Nothing to undo", "Nothing to redo", "Select exactly one block first", "Select a block or wire first"];

/** Every label of the overflow menu (for the translation test). */
export const TOOL_MENU_LABELS = [
  "New plan", "Duplicate", "Export as JSON", "Import JSON", "Block type settings", "Plan settings", "Versions",
  "Delete block type", "Delete plan", "Undo", "Redo", "Properties…", "Arrange", "Save selection as snippet", "Delete selection", "Rename sheet…", "Delete sheet…", "Only an empty sheet can be deleted", "Blinds demo…", "Starting…", DEBUG_TITLE, ...TOOL_MENU_REASONS, // "Debug" is the same in German
];

/** Lowest zoom the fit uses on a small canvas (readable block texts); 0 = fit the whole plan. */
export const READABLE_SCALE = 0.55;

export function fitMinScale(width: number, height: number): number {
  return Math.min(width, height) < 600 ? READABLE_SCALE : 0;
}

/**
 * Height of the on-screen keyboard over the page: the layout viewport minus the visible part.
 * Small differences (browser bars sliding in and out) do not count.
 */
export function keyboardInset(innerHeight: number, vv: { height: number; offsetTop: number } | null | undefined): number {
  if (!vv) return 0;
  const inset = Math.round(innerHeight - vv.height - vv.offsetTop);
  return inset >= 80 ? inset : 0;
}

/**
 * Edit lock on touch devices: on a device with only a coarse pointer (phone, tablet) editing starts
 * locked, so panning and tapping never move blocks or wires by accident. The choice is remembered.
 */
export function defaultLocked(stored: string | null, coarse: boolean, fine: boolean): boolean {
  if (stored === "1") return true;
  if (stored === "0") return false;
  return coarse && !fine;
}

/** What decides whether blocks can be moved while values are shown. */
export interface OnlineView {
  /** Live values of the running plan or a simulation. */
  live: boolean;
  /** Inside a block type instance (drill-down): its blocks belong to the type, not to the plan. */
  drill: boolean;
  backtest: boolean;
  /** An old revision is shown. */
  revision: boolean;
  /** The edit lock (touch devices) is on. */
  locked: boolean;
}

/**
 * Online (and in a simulation) blocks, areas and notes can be dragged: only their positions change,
 * structural edits stay locked. Not in a backtest, an old revision, inside an instance or while
 * the edit lock is on (a drag then pans).
 */
export function onlineMovable(v: OnlineView): boolean {
  return v.live && !v.drill && !v.backtest && !v.revision && !v.locked;
}
