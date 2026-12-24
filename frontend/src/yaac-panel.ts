/** Root panel: plan selection, toolbar, library and canvas. */

import type { AskDetail } from "./dialogs/ask";
import { blockCfgSchema } from "./model/cfg";
import { centralJumpTarget, type CentralLink } from "./model/central";
import { defineOnce } from "./define";
import { UndoStore } from "./model/undo-store";
import { localizeCatalog, localizeSnippets, serverText, setLang, t } from "./i18n";
import { css, html, LitElement, type PropertyValues } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { property, query, state } from "lit/decorators.js";
import { ApiError, HassApi, type YaacApi , type HandChange } from "./api/api";
import "./canvas/yaac-canvas";
import { houseModeTitles } from "./model/calendar-events";
import type { YaacCanvas } from "./canvas/yaac-canvas";
import "./canvas/yaac-library";
import "./dialogs/yaac-block-dialog";
import type { BlockDialogResult } from "./dialogs/yaac-block-dialog";
import "./dialogs/yaac-plan-dialog";
import type { PlanDialogResult } from "./dialogs/yaac-plan-dialog";
import "./dialogs/yaac-ref-rename-dialog";
import "./dialogs/yaac-signal-dialog";
import "./dialogs/yaac-scenario-dialog";
import "./dialogs/yaac-history-dialog";
import { formatTime } from "./dialogs/yaac-history-dialog";
import "./dialogs/yaac-type-dialog";
import type { TypeDialogResult } from "./dialogs/yaac-type-dialog";
import { icon } from "./icons";
import { Editor } from "./model/editor";
import type { HassStates } from "./model/entities";
import { LoadPoller, loadBarModel, loadBarTooltip } from "./model/loadbar";
import { LiveState, scopeLive, type LiveMessage } from "./model/live";
import { LIMITS, RANGES, chartable, defaultKeys, parseLimit, liveAt, pickKey, toggleKey, writeCount, type ReplayResult } from "./model/trend";
import { backtestBlockErrors, blockErrorsChip, blockErrorText, canJump, formatSimTime, keepsAlive, parseStartChoice, pendingJump, SIM_JUMPS, SIM_KEEPALIVE_MS, SIM_SPEEDS, simSetFor, SimState, startOf, statesOf, writesTip, type SimControl, type SimMessage, type SimStartChoice, type SimStates } from "./model/sim";
import { planScenarios, scenarioIn, scenarioSummary, withoutScenario, withScenario } from "./model/scenarios";
import { assumedText, MAX_TIME, planSignals, signalInputs, signalSummary, toLocalInput, type SimStart } from "./model/signals";
import type { SignalSpec } from "./model/types";
import "./widgets/yaac-trend";
import "./widgets/yaac-debug-view";
import "./widgets/yaac-blind-demo";
import type { PreviewLevel } from "./model/scene-card";
import { blindsBlocks } from "./model/blind-demo-wiring";
import { countMissingEntities } from "./model/params";
import { blockIdError, catalogMap, composeRenames } from "./model/plan-model";
import { parseWarnings, type PlanWarning } from "./model/warnings";
import { applyRefRenames, DEFAULT_GROUP, linkedRefInputs, planTree, refMenu, refNames, sheetOf, sheetOn, sheetsOf, sheetTabActions, type RefMenuEntry, type RefRename } from "./model/sheets";
import { isJump, jumpMenu, jumpNames } from "./model/jumps";
import { snippetFrom, snippetId } from "./model/clipboard";
import { duplicatePlan, exportFileName, exportPlan, importedTypes, importPlan, renameTypes, sameTypeBody, uniqueId } from "./model/plans";
import { entryText, planLog, unseenCount, worstLevel, type LogEntry, type PlanLogHit } from "./model/halog";
import {
  EVENT_KINDS, EventTail, eventMessage, eventTarget, filterChoices, filterEvents, kindText, NO_FILTER, severity, triggerText,
  type EventEntry, type EventFilter,
} from "./model/eventlog";
import { dropTarget, filterPlanTree, foldText, groupRenameIds, navMenu, shownGroup, storedGroup, type NavAction, type NavTarget } from "./model/nav";
import { emptyPlan, type BlockTypeData, type PlanData, type RefInfo, type SheetData, type SnippetData, type CatalogEntry, type PlanSummary, type Value } from "./model/types";
import { instanceType, isInstance, USER_PREFIX, withTypes } from "./model/block-types";
import { areaAsType, impactText, replaceAreaCommand, instanceSheet, sheetAsType, typePlan } from "./model/type-edit";
import { loadMode, nextMode, resolveTheme, storeMode, themeStyles, type ThemeMode } from "./theme";
import { codeBlockIds, entryOf } from "./model/code-block";
import { deleteConfirm, restoreConfirm, sheetLabel, lockLabel, ledLegend, type ConfirmText } from "./model/panel-ux";
import { changeSentence, planChanges, unknownTime, type DeletedPlan, type PlanChanges, type Revision } from "./model/history";
import type { CodePolicyInfo } from "./api/api";
import { version } from "../../custom_components/yaac/manifest.json";
import { deletedText, selectionBarActions, SELECTION_BAR_LABELS, type SelectionAction } from "./model/selection-bar";
import { planMark } from "./model/plan-mark";
import type { YaacDebugView } from "./widgets/yaac-debug-view";
import { defaultLocked, keyboardInset, modeMenu, onlineClick, onlineMovable, panelLayout, toolbarMenu, type PanelLayout, type ToolAction, type ToolState } from "./model/mobile";
import { LONG_PRESS_MS, moved } from "./model/touch";
import { adoptWebhookIds } from "./model/webhook";
import { LAST_PLAN_KEY, lastPlanText, startPlan } from "./model/last-plan";
import { offlineInput, type HaStates } from "./model/offline-input";

const mq = (q: string) => !!window.matchMedia?.(q).matches;

/** Home Assistant location, null when it has none. */
function siteOf(hass: Hass | undefined): { lat: number; lon: number } | null {
  const lat = hass?.config?.latitude;
  const lon = hass?.config?.longitude;
  return typeof lat === "number" && typeof lon === "number" ? { lat, lon } : null;
}

interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  connection?: { subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void> };
  themes?: { darkMode?: boolean };
  states?: HassStates;
  language?: string;
  locale?: { language?: string };
  dockedSidebar?: string;
  /** Home Assistant location (sun preview of the balcony / facade block). */
  config?: { latitude?: number; longitude?: number };
  /** Absolute URL of a path on the HA server (its external address when set). */
  hassUrl?(path?: string): string;
}

interface Backtest {
  range: string;
  loading: boolean;
  /** Charted series keys (``block.port``). */
  keys: string[];
  /** Time cursor (seconds): the canvas shows the values at this time. */
  cursor: number;
  result?: ReplayResult;
  live?: LiveState;
}

type Dialog =
  | { kind: "block"; id: string; scenes?: boolean }
  | { kind: "plan" }
  | { kind: "signals" }
  | { kind: "scenarios" }
  | { kind: "history" }
  | { kind: "blindsDemo"; id: string; plan: PlanData; saved: boolean }
  | { kind: "areaType"; frame: string }
  | { kind: "typeSettings"; id: string }
  | { kind: "refRename"; id: string; patch: BlockDialogResult; from: string; to: string; links: RefInfo[] }
  | null;
/** Navigator drop zone for "move to a new group" (not a valid group name). */
const NEW_GROUP = "\u0000new";
/** No inputs fed from outside (top level, stable for the canvas property). */
const NO_FED = new Set<string>();

const STATUS_TEXT: Record<string, string> = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved",
};
/** Tooltip of the status chip: the error, and which version runs instead. */
function statusTitle(s: PlanSummary | undefined): string {
  if (!s) return "";
  if (s.status === "fallback" && s.fallback_rev != null)
    return `${t("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: s.fallback_rev })}
${serverText(s.error ?? "")}`;
  return serverText(s.error ?? "");
}

const MODE_TEXT: Record<ThemeMode, string> = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" };

export class YaacPanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** Set by HA: small screen, the HA sidebar is a drawer (our toolbar shows the menu button). */
  @property({ type: Boolean, reflect: true }) narrow = false;
  /** Injected backend (dev page uses the mock); defaults to HassApi once ``hass`` is set. */
  @property({ attribute: false }) api?: YaacApi;

  @state() private catalog: CatalogEntry[] = [];
  /** Integration options for Python code blocks (null until loaded or if unavailable). */
  @state() private codePolicy: CodePolicyInfo | null = null;
  /** Block types ("My blocks"); their catalog entries are part of ``catalog``. */
  private blockTypes: BlockTypeData[] = [];
  @state() private plans: PlanSummary[] = [];
  @state() private editor?: Editor;
  @state() private message = "";
  @state() private messageKind: "ok" | "error" = "ok";
  /** Action button of the toast (e.g. Undo). */
  @state() private messageAction: { label: string; run: () => void } | null = null;
  /** In-app confirm / name prompt; ``resolve`` gets the answer (false/null = cancelled). */
  @state() private ask: { text: ConfirmText; danger: boolean; input?: string; resolve: (v: string | boolean) => void } | null = null;
  @state() private dialog: Dialog = null;
  /** An archived revision of the open plan shown read-only on the canvas. */
  @state() private revView: { info: Revision; editor: Editor; changes: PlanChanges; unsub: () => void } | null = null;
  /** Deleted plans that can be restored (navigator). */
  @state() private deleted: DeletedPlan[] = [];
  @property({ attribute: false }) themeMode: ThemeMode = loadMode();
  /** Online mode: live state of the open plan (undefined = edit mode). */
  @state() private live?: LiveState;
  @state() private liveVersion = 0;
  /** Backtest mode (phase 9a): the plan replayed on the recorder history, values at the cursor. */
  @state() private backtest: Backtest | null = null;
  /** Simulation mode (phase 9c): the plan runs in a sandbox on the server; ``live`` is its live state. */
  @state() private sim: SimState | null = null;
  private simUnsub?: () => void;
  /** Start of the next simulation (also the first one): current HA states or the history from ``at`` on; remembered. */
  @state() private simStart: SimStartChoice = parseStartChoice(localStorage.getItem("yaac-simstart"));
  /** Online mode or a simulation is starting (subscription pending, history loading): the sheet tabs
   * stay read-only like in the running mode; while a simulation starts its buttons wait and a second
   * click starts nothing. */
  @state() private starting: "online" | "sim" | null = null;
  /** Keepalive timer of the shown simulation session. */
  private simAlive?: ReturnType<typeof setInterval>;
  private get simStarting(): boolean {
    return this.starting === "sim";
  }
  /** Token of the start in progress; ``stopLive`` or another start drops it. */
  private simPending: object | null = null;
  /** Same for online mode: a subscription that arrives after a stop or another start is dropped. */
  private onlinePending: object | null = null;
  /** Longest computing time of a backtest (seconds), chosen in the trend bar. */
  @state() private btLimit = parseLimit(localStorage.getItem("yaac-btlimit"));
  /** Scenario the backtest applies ("" = none). */
  @state() private btScenario = "";
  /** Plan editor or the debug view (``yaac-view``). */
  @state() private view: "plans" | "debug" = localStorage.getItem("yaac-view") === "debug" ? "debug" : "plans";
  @state() private navOpen = localStorage.getItem("yaac-nav") !== "0";
  /** Layout by panel size (phones, small windows), measured by a ResizeObserver. */
  @state() private layout: PanelLayout = panelLayout(window.innerWidth, window.innerHeight);
  /** Navigator and library as overlay drawers (small layouts). */
  @state() private navDrawer = false;
  /** Search text of the plans navigator. */
  @state() private navFilter = "";
  @state() private libDrawer = false;
  /** Overflow menu (⋯) of the small toolbar. */
  @state() private toolMenu: { x: number; y: number; brand?: boolean } | null = null;
  /** Edit lock (view only) on touch devices and small layouts, remembered in the browser. */
  @state() private locked = defaultLocked(localStorage.getItem("yaac-lock"), mq("(pointer: coarse)"), mq("(any-pointer: fine)"));
  private resizer = new ResizeObserver(() => this.measure());
  private onViewport = () => this.style.setProperty("--yaac-kb", `${keyboardInset(window.innerHeight, window.visualViewport)}px`);
  /** Touch long press in the navigator (iOS has no context menu on long press). */
  private navPress: { timer: number; x: number; y: number; fired: boolean } | null = null;
  @state() private dropSheet = "";
  /** Navigator: open context menu, inline rename, plan being dragged and the group under it. */
  @state() private navCtx: { x: number; y: number; target: NavTarget } | null = null;
  /** jump menu of a reference with several senders or targets */
  /** Open list of the plan warnings (position under the toolbar chip). */
  @state() private warnCtx: { x: number; y: number } | null = null;
  @state() private refCtx: { x: number; y: number; entries: RefMenuEntry[] } | null = null;
  @state() private renaming: { kind: "plan" | "group"; key: string } | null = null;
  @state() private dragPlan = "";
  /** HA log (system_log) and whether its popover is open. */
  @state() private haLog: LogEntry[] = [];
  @state() private logOpen = false;
  /** Console tab: YAAC event log or HA log. */
  @state() private logTab: "events" | "ha" = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events";
  @state() private evFilter: EventFilter = NO_FILTER;
  @state() private evVersion = 0;
  private tail = new EventTail();
  private evUnsub?: () => void;
  @state() private logSeen: Record<string, number> = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}");
  private logTimer = 0;
  @state() private dropGroup = "";
  private refs: RefInfo[] = [];
  @state() private snippets: SnippetData[] = [];
  /** Block type open in the editor (its stored version), null = a plan is open. */
  @state() private typeEdit: BlockTypeData | null = null;
  /** Online view inside block type instances: path from the plan inwards (``id`` = full instance path). */
  @state() private drill: { id: string; name: string; editor: Editor; fed: Set<string> }[] = [];
  private scoped?: { live: LiveState; prefix: string; version: number; view: LiveState };
  @query("yaac-canvas") private canvas?: YaacCanvas;
  private liveUnsub?: () => void;
  private loaded = false;
  private unsub?: () => void;
  private messageTimer = 0;
  private media = window.matchMedia?.("(prefers-color-scheme: dark)");
  private onMedia = () => this.requestUpdate();

  static styles = [
    themeStyles,
    css`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased;
        /* safe areas (notch, system bars) like the HA frontend: its variables, env() outside HA */
        --yaac-sat: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
        --yaac-sab: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
        --yaac-sal: var(--safe-area-inset-left, env(safe-area-inset-left, 0px));
        --yaac-sar: var(--safe-area-inset-right, env(safe-area-inset-right, 0px)); }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; background: none; border: 0; color: inherit; font: inherit; cursor: pointer; border-radius: 6px; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .brand:hover, .brand.on { background: var(--yaac-surface); }
      .ctxmenu button.on { font-weight: 650; color: var(--yaac-accent); }
      .version { margin-left: 6px; font-size: 11px; font-weight: 500; letter-spacing: 0; color: var(--yaac-muted); }
      .logo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: #fff;
        background: linear-gradient(135deg, var(--yaac-accent), var(--yaac-accent-2));
        box-shadow: 0 2px 8px color-mix(in srgb, var(--yaac-accent) 35%, transparent); }
      .group { display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .divider { width: 1px; height: 24px; background: var(--yaac-border); margin: 0 4px; }
      button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
        gap: 6px; height: 32px; min-width: 32px; padding: 0 8px; border-radius: 8px; cursor: pointer;
        color: var(--yaac-muted); font: 500 13px var(--yaac-font); transition: background 0.12s, color 0.12s; }
      button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
      button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
      button:disabled { opacity: 0.35; cursor: default; }
      button.primary { height: 36px; padding: 0 14px; border-radius: 10px; color: var(--yaac-accent-text);
        background: var(--yaac-accent); box-shadow: 0 1px 2px var(--yaac-shadow); }
      button.primary:hover:not(:disabled) { background: var(--yaac-accent); color: var(--yaac-accent-text); filter: brightness(1.1); }
      /* corner dot: it must not widen the Save button (the header would shift when the first edit happens) */
      button.primary { position: relative; }
      .dirty { position: absolute; top: 5px; right: 5px; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
      .select { position: relative; display: flex; align-items: center; }
      select { appearance: none; height: 36px; max-width: 260px; padding: 0 32px 0 12px; border-radius: 10px;
        border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
        font: 500 14px var(--yaac-font); cursor: pointer; outline: none; }
      select:focus { border-color: var(--yaac-accent); }
      option { background: var(--yaac-surface); color: var(--yaac-text); }
      .select::after { content: ""; position: absolute; right: 13px; top: 13px; width: 6px; height: 6px; pointer-events: none;
        border-right: 2px solid var(--yaac-muted); border-bottom: 2px solid var(--yaac-muted); transform: rotate(45deg); }
      .spacer { flex: 1; }
      .chip { display: inline-flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px; border-radius: 14px;
        font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--yaac-muted); background: var(--yaac-surface-2); }
      .chip .led { width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
      .chip.running .led { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
      .chip.error { color: var(--yaac-error); }
      .chip.error .led { background: var(--yaac-error); }
      .chip.fallback { color: var(--yaac-warn); }
      .chip.fallback .led { background: var(--yaac-warn); }
      .chip.warn { color: var(--yaac-warn); }
      .toast { position: absolute; left: 50%; bottom: calc(124px + var(--yaac-sab)); transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      /* a visible selection bar sits above the zoom control: the toast goes above the bar */
      .toast.abovebar { bottom: calc(var(--yaac-sab) + 206px); }
      .toast.error, .toast { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 12px; }
      .toast .toastact { margin-left: auto; height: 30px; padding: 0 12px; border-radius: 8px; font-weight: 650; color: #fff;
        background: rgba(255, 255, 255, 0.2); }
      .toast .toastact:hover:not(:disabled) { background: rgba(255, 255, 255, 0.32); color: #fff; }
      @media (pointer: coarse) { .toast .toastact { height: 36px; min-width: 36px; } }
      .ask-scrim { z-index: 40; }
      .askbox { position: absolute; z-index: 41; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(420px, calc(100% - 32px));
        box-sizing: border-box; padding: 18px 18px 14px; border-radius: 14px; background: var(--yaac-surface); color: var(--yaac-text);
        border: 1px solid var(--yaac-border); box-shadow: 0 16px 48px var(--yaac-shadow); }
      .askbox h3 { margin: 0 0 8px; font-size: 16px; }
      .askbox p { white-space: pre-line; margin: 0 0 14px; font-size: 13.5px; line-height: 1.45; color: var(--yaac-muted); }
      .askbox input { box-sizing: border-box; width: 100%; height: 38px; margin: 0 0 14px; padding: 0 10px; border-radius: 8px;
        border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); font: 14px var(--yaac-font); }
      .askbtns { display: flex; justify-content: flex-end; gap: 8px; }
      .askbtns button { height: 38px; padding: 0 16px; border: 1px solid var(--yaac-border); }
      .askbtns button.primary { border-color: transparent; }
      .askbtns button.danger { color: #fff; background: #b91c1c; border-color: transparent; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .toolbar > button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); }
      .mode button.on.online { color: var(--yaac-ok); }
      .mode button.on.backtest { color: var(--yaac-accent); }
      .main.backtest { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-accent) 55%, transparent); }
      .mode button.on.sim { color: var(--yaac-warn); }
      .main.sim { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .beta { margin-left: 4px; padding: 0 4px; border-radius: 4px; font-size: 9px; font-weight: 700; line-height: 14px;
        letter-spacing: 0.04em; color: #fff; background: #d97706; }
      .sim-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .sim-bar button { padding: 2px 8px; font-size: 12px; }
      .sim-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .sim-bar .clock { font-variant-numeric: tabular-nums; font-weight: 600; padding: 0 6px; }
      .sim-bar .spacer { flex: 1; }
      .sim-bar select, .sim-bar input { font-size: 12px; padding: 1px 2px; }
      .sim-bar .sep { width: 1px; height: 16px; background: var(--yaac-border); margin: 0 4px; }
      .trend { display: flex; flex-direction: column; height: 34%; min-height: 170px; border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .trend-bar { display: flex; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px; overflow-x: auto; white-space: nowrap; flex: none; scrollbar-width: thin; }
      .trend-bar > * { flex: none; }
      .trend-bar button { padding: 2px 8px; font-size: 12px; }
      .trend-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .trend-bar .spacer { flex: 1; }
      .trend-bar select { font-size: 12px; padding: 1px 2px; }
      .trend-bar .muted { color: var(--yaac-muted); }
      .trend yaac-trend { flex: 1; min-height: 0; padding: 0 8px 4px; }
      :host([layout="phone"]) .trend yaac-trend { padding-bottom: 10px; }
      :host([layout="phone"]) .trend-bar { flex-wrap: wrap; overflow-x: visible; white-space: normal; row-gap: 4px; }
      .chip.forces { color: #fff; background: var(--yaac-force); cursor: pointer; }
      .chip.forces:hover { filter: brightness(1.1); }
      .main.online { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-ok) 55%, transparent); }
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      .work { display: flex; flex-direction: column; flex: 1; min-width: 0; position: relative; }
      .logbtn { position: absolute; top: 10px; right: 12px; z-index: 5; display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px;
        border-radius: 15px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-muted); cursor: pointer;
        font: 600 12.5px var(--yaac-font, system-ui, sans-serif); box-shadow: 0 4px 14px var(--yaac-shadow); }
      .logbtn svg { width: 16px; height: 16px; }
      .logbtn.warning { color: var(--yaac-warn); border-color: color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .logbtn.error { color: var(--yaac-error); border-color: color-mix(in srgb, var(--yaac-error) 55%, transparent); }
      .logbtn.seen { color: var(--yaac-muted); border-color: var(--yaac-border); }
      .logbtn .n { min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: currentColor; display: grid; place-items: center; }
      .logbtn .n span { color: var(--yaac-surface); font-size: 11px; }
      .logpop { position: absolute; top: 46px; right: 12px; z-index: 6; width: min(560px, calc(100% - 24px)); max-height: 60%; overflow: auto;
        border-radius: 12px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); font-size: 12.5px; }
      .logpop header { position: sticky; top: 0; display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); font-weight: 700; font-size: 13px; }
      .logpop header .sp { flex: 1; }
      .logpop header button { height: 26px; padding: 0 10px; font-size: 12px; flex: none; white-space: nowrap; }
      .logitem { padding: 8px 12px; border-bottom: 1px solid var(--yaac-border); cursor: pointer; }
      .logitem:hover { background: var(--yaac-surface-2); }
      .logitem.new { box-shadow: inset 3px 0 0 var(--yaac-accent); }
      .logitem .meta { display: flex; gap: 8px; align-items: baseline; color: var(--yaac-muted); font-size: 11.5px; margin-bottom: 3px; }
      .logitem .lvl { font-weight: 700; }
      .logitem .lvl.ERROR, .logitem .lvl.CRITICAL { color: var(--yaac-error); }
      .logitem .lvl.WARNING { color: var(--yaac-warn); }
      .logitem .msg { white-space: pre-wrap; word-break: break-word; font-family: var(--yaac-mono, ui-monospace, monospace); font-size: 11.5px; }
      .logitem .msg mark { background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); color: inherit; border-radius: 3px; }
      .logpop .hint { padding: 8px 12px; color: var(--yaac-muted); font-size: 11.5px; }
      .logpop .tabs { display: flex; gap: 2px; }
      .logpop .tabs button { border: 0; background: none; color: var(--yaac-muted); font-weight: 700; }
      .logpop .tabs button.on { color: inherit; box-shadow: inset 0 -2px 0 var(--yaac-accent); border-radius: 0; }
      .logpop .evfilter { position: sticky; top: 47px; display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); }
      .logpop .evfilter select { flex: 1 1 120px; min-width: 0; height: 26px; font-size: 12px; }
      .logitem .lvl.error { color: var(--yaac-error); }
      .logitem .lvl.warning { color: var(--yaac-warn); }
      .logitem.error { box-shadow: inset 3px 0 0 var(--yaac-error); }
      .logitem.warning { box-shadow: inset 3px 0 0 var(--yaac-warn); }
      .logitem .trg { color: var(--yaac-muted); }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .selbar { position: absolute; left: 0; right: 0; margin: 0 auto; width: max-content; bottom: calc(var(--yaac-sab) + 132px); z-index: 6; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px;
        max-width: calc(100% - 16px); padding: 6px; border-radius: 14px; background: var(--yaac-surface);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
      .selbar button, .selbar select { height: 40px; padding: 0 11px; border: 0; border-radius: 10px; font: 600 13px var(--yaac-font, system-ui, sans-serif);
        color: var(--yaac-text); background: var(--yaac-surface-2); cursor: pointer; white-space: nowrap; min-width: 0; }
      .selbar select { max-width: 150px; padding: 0 6px; }
      .selbar button.danger { color: var(--yaac-error); }
      .crumbs { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 3; display: flex; align-items: center;
        gap: 6px; padding: 4px 6px 4px 12px; border-radius: 10px; background: var(--yaac-surface); border: 1px solid var(--yaac-border);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); font-size: 12.5px; white-space: nowrap; }
      .crumbs a { color: var(--yaac-accent); cursor: pointer; }
      .crumbs .ro { color: var(--yaac-muted); margin-left: 6px; }
      .revbar { left: 20px; right: 20px; transform: none; width: fit-content; margin: 0 auto; border-color: var(--yaac-accent);
        flex-wrap: wrap; row-gap: 2px; }
      .revbar button.txt { height: 26px; padding: 0 10px; font-size: 12px; }
      /* the log button sits at the top right: the banner stops left of it and wraps (nothing under the button) */
      .revbar { right: 76px; left: 12px; margin: 0; max-width: calc(100% - 88px); white-space: normal; }
      .revbar > * { min-width: 0; }
      @media (pointer: coarse) {
        .revbar button.txt { height: 36px; padding: 0 14px; font-size: 13px; }
        .revbar > button:not(.txt) { min-width: 40px; height: 36px; font-size: 20px; }
      }
      .nav .plan.del { color: var(--yaac-muted); }
      .nav { width: 210px; flex-shrink: 0; overflow: hidden; padding: 8px 6px 0; font-size: 13px;
        border-right: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .nav.closed { width: 28px; padding: 6px 0; display: flex; flex-direction: column; align-items: center; gap: 10px; overflow: hidden; }
      .navlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
        color: var(--yaac-muted); cursor: default; }
      .navhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 6px 6px; font-weight: 700; }
      .navbtn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; }
      .nav details { margin-bottom: 4px; }
      .nav summary { cursor: pointer; padding: 4px 6px; font-weight: 600; color: var(--yaac-muted); font-size: 12px;
        text-transform: uppercase; letter-spacing: 0.04em; list-style: none; }
      .nav { interpolate-size: allow-keywords; }
      .nav summary { list-style: none; }
      .nav summary::-webkit-details-marker { display: none; }
      .nav summary::before { content: "▸"; display: inline-block; width: 1em; transition: transform 0.2s ease; }
      .nav details.deleted > summary { display: flex; align-items: center; gap: 6px; color: var(--yaac-warn); }
      .nav details.deleted > summary .cnt { padding: 0 7px; border-radius: 9px; font-size: 11px; color: var(--yaac-bg, #000); background: var(--yaac-warn); }
      .nav details[open] > summary::before { transform: rotate(90deg); }
      .nav details::details-content { block-size: 0; opacity: 0; overflow: hidden;
        transition: block-size 0.25s ease, opacity 0.25s ease, content-visibility 0.25s allow-discrete; }
      .nav details[open]::details-content { block-size: auto; opacity: 1; }
      .nav .sheet { animation: yaac-slide 0.2s ease; }
      @keyframes yaac-slide { from { opacity: 0; transform: translateY(-4px); } }
      @media (prefers-reduced-motion: reduce) {
        .nav details::details-content, .nav summary::before, .nav .sheet { transition: none; animation: none; }
      }
      .nav .plan { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 8px; cursor: pointer; }
      .nav .plan:hover { background: var(--yaac-surface-2); }
      .nav .plan.on { background: color-mix(in srgb, var(--yaac-accent) 15%, transparent); font-weight: 600; }
      .nav .led { width: 7px; height: 7px; border-radius: 50%; background: var(--yaac-muted); flex-shrink: 0; }
      .nav .led.running { background: var(--yaac-ok); }
      .nav .led.error { background: var(--yaac-error); }
      .nav .led.fallback { background: var(--yaac-warn); }
      .nav .led.type { border-radius: 2px; background: #5c6bc0; }
      .nav .pmark { display: inline-flex; align-items: center; gap: 2px; margin-left: auto; padding: 1px 5px; border-radius: 9px; font-size: 11px; font-weight: 650; flex-shrink: 0; }
      .nav .pmark.warn { color: var(--yaac-warn); background: color-mix(in srgb, var(--yaac-warn) 16%, transparent); }
      .nav .pmark.error { color: var(--yaac-error); background: color-mix(in srgb, var(--yaac-error) 16%, transparent); }
      .nav { display: flex; flex-direction: column; }
      .nav .navtree { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 8px; scrollbar-width: thin; }
      .navsearch { position: relative; flex-shrink: 0; margin: 0 2px 6px; color: var(--yaac-muted); }
      .navsearch .icon { position: absolute; left: 9px; top: 50%; transform: translateY(-50%); }
      .navsearch input { width: 100%; box-sizing: border-box; height: 30px; padding: 0 10px 0 30px; border-radius: 9px;
        border: 1px solid transparent; background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
      .navsearch input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
      .navnone { padding: 8px; color: var(--yaac-muted); }
      .ledlegend { flex-shrink: 0; display: flex; align-items: center; gap: 6px; padding: 6px 8px; font-size: 11.5px; color: var(--yaac-muted);
        border-top: 1px solid var(--yaac-border); }
      .ledlegend .led:not(:first-child) { margin-left: 8px; }
      .nav details.drop > summary, .nav .newgroup.drop { outline: 2px dashed var(--yaac-accent); outline-offset: -2px; border-radius: 6px;
        background: color-mix(in srgb, var(--yaac-accent) 10%, transparent); }
      .nav .plan.dragging { opacity: 0.45; }
      .nav .newgroup { margin: 6px 2px; padding: 8px; border: 1px dashed var(--yaac-border); border-radius: 8px; color: var(--yaac-muted);
        font-size: 12px; text-align: center; }
      .nav input.ren { flex: 1; min-width: 0; height: 22px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-accent);
        background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; text-transform: none; letter-spacing: 0; outline: none; }
      .ctxback { position: fixed; inset: 0; z-index: 40; }
      .ctxmenu { position: fixed; z-index: 41; min-width: 190px; padding: 4px; border-radius: 10px; background: var(--yaac-surface);
        box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); display: flex; flex-direction: column; font-size: 13px;
        box-sizing: border-box; overflow-y: auto; overscroll-behavior: contain; padding-bottom: calc(4px + var(--yaac-sab, 0px)); }
      .ctxmenu > * { flex: none; }
      .ctxmenu button { all: unset; box-sizing: border-box; padding: 7px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; }
      .ctxmenu button:hover:not([disabled]):not(.dis), .ctxmenu button:focus-visible { background: var(--yaac-surface-hover); }
      .ctxmenu button[disabled], .ctxmenu button.dis { opacity: 0.4; cursor: default; }
      .ctxmenu button.danger { color: var(--yaac-error); }
      .ctxmenu hr { border: 0; border-top: 1px solid var(--yaac-border); margin: 4px 6px; }
      .ctxmenu .ctxhead { padding: 5px 12px 3px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .warnmenu { width: min(420px, calc(100vw - 16px)); max-height: calc(100dvh - 120px); overflow-y: auto; }
      .warnmenu button { white-space: normal; min-height: 36px; line-height: 1.35; }
      .chip.warncount { cursor: pointer; font: inherit; border: 0; color: var(--yaac-warn); min-width: 28px; justify-content: center; }
      .chip.warncount:hover { filter: brightness(1.15); }
      .ctxmenu button.cur { font-weight: 600; }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .nav .sheet.off, .tab.off { opacity: 0.55; text-decoration: line-through; }
      .offb { display: inline-block; margin-left: 4px; padding: 0 5px; border-radius: 5px; font-size: 10px; font-weight: 700; line-height: 15px;
        text-transform: uppercase; text-decoration: none; background: var(--yaac-muted); color: var(--yaac-surface); }
      .sheetoff { left: 20px; right: 20px; transform: none; width: fit-content; max-width: calc(100% - 40px); margin: 0 auto;
        white-space: normal; border-color: var(--yaac-muted); }
      .sheetoff .offb { margin-left: 0; flex-shrink: 0; }
      .sheetoff button.txt { height: 26px; padding: 0 10px; font-size: 12px; flex-shrink: 0; }
      .tabs { display: flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px; flex-shrink: 0; overflow-x: auto;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); font-size: 13px; }
      .loadbar { margin-left: auto; padding-left: 12px; display: flex; align-items: baseline; gap: 4px; flex-shrink: 0;
        white-space: nowrap; font-size: 11px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; cursor: default; }
      .loadbar .lp { margin-right: 6px; }
      .loadbar.warn { color: var(--yaac-warn); }
      .loadbar.alarm { color: var(--yaac-error); font-weight: 600; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      @media (max-width: 640px) { .loadbar .lbl { display: none; } .loadbar { padding-left: 6px; } .loadbar .lp::after { content: " ·"; } }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tab .tb.del { margin-left: 8px; }
      .tab .tb.more { opacity: 0.85; }
      @media (pointer: coarse) { .tab .tb { padding: 6px 8px; margin: -6px 0; } }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      /* --- phones and small windows (layout attribute from the panel width) --- */
      .toolbar { box-sizing: border-box; flex-wrap: wrap; height: auto; min-height: calc(56px + var(--yaac-sat)); row-gap: 6px;
        padding-top: calc(var(--yaac-sat) + 6px); padding-bottom: 6px; padding-right: calc(12px + var(--yaac-sar)); }
      :host([narrow]) .toolbar { padding-left: calc(12px + var(--yaac-sal)); }
      .sab-probe { position: absolute; width: 0; height: var(--yaac-sab); visibility: hidden; pointer-events: none; }
      .work { padding-bottom: var(--yaac-sab); padding-right: var(--yaac-sar); background: var(--yaac-surface); }
      :host([narrow]) .nav:not(.drawer) { padding-left: calc(6px + var(--yaac-sal)); }
      ha-menu-button { color: var(--yaac-text); margin: 0 -4px 0 -8px; }
      .hamenu { color: var(--yaac-text); }
      .lock.on { color: var(--yaac-warn); background: color-mix(in srgb, var(--yaac-warn) 16%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .toolbar > button.uredo { min-width: 40px; height: 40px; padding: 0 6px; }
      .toolbar > button.uredo:disabled { opacity: 0.35; }
      .lock .locklbl { margin-left: 5px; font-size: 12.5px; font-weight: 650; }
      /* a phone has no room for the text: the amber pill alone tells "locked" (row layout stays the same) */
      :host([layout="phone"]) .lock .locklbl { display: none; }
      .break { display: none; }
      .tools { min-width: 230px; overflow-y: auto; }
      :host(:not([layout="full"])) .toolbar > * { flex-shrink: 0; }
      :host(:not([layout="full"])) .toolbar > .select { flex: 0 1 260px; min-width: 96px; }
      :host(:not([layout="full"])) .toolbar select { width: 100%; max-width: none; text-overflow: ellipsis; }
      :host(:not([layout="full"])) .brand span:last-child, :host(:not([layout="full"])) .mode .label,
      :host(:not([layout="full"])) .beta, :host(:not([layout="full"])) .count { display: none; }
      :host([layout="phone"]) .toolbar { column-gap: 6px;
        padding: calc(6px + var(--yaac-sat)) calc(8px + var(--yaac-sar)) 6px 8px; }
      :host([layout="phone"][narrow]) .toolbar { padding-left: calc(8px + var(--yaac-sal)); }
      :host([layout="phone"]) .toolbar > .select { flex: 1 1 0; }
      :host([layout="phone"]) .break { display: block; flex-basis: 100%; height: 0; }
      :host([layout="phone"]) .brand, :host([layout="phone"]) .label { display: none; }
      :host([layout="phone"]) .chip.status .txt { display: none; }
      :host([layout="phone"]) .chip { padding: 0 9px; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      :host([layout="phone"]) button.primary { padding: 0 10px; }
      :host([short]) .toolbar { min-height: calc(48px + var(--yaac-sat)); padding-top: calc(var(--yaac-sat) + 3px); padding-bottom: 3px; row-gap: 3px; }
      :host([short]) .tabs { height: 30px; }
      :host([drawers]) .brand { display: none; }
      .scrim { position: absolute; inset: 0; z-index: 20; background: rgba(0, 0, 0, 0.35); animation: fade 0.15s ease-out; }
      @keyframes fade { from { opacity: 0; } }
      .nav.drawer, yaac-library.drawer { position: absolute; top: 0; bottom: 0; z-index: 21; width: min(320px, 86%); box-sizing: border-box;
        box-shadow: 0 12px 40px var(--yaac-shadow); padding-bottom: calc(8px + var(--yaac-sab)); }
      .nav.drawer { left: 0; padding-left: calc(6px + var(--yaac-sal)); animation: from-left 0.18s ease-out; }
      yaac-library.drawer { right: 0; border-left: 1px solid var(--yaac-border); padding-right: var(--yaac-sar); animation: from-right 0.18s ease-out; }
      /* phone: the block library is a bottom sheet that leaves most of the canvas visible */
      :host([layout="phone"]) yaac-library.drawer { top: auto; left: 0; right: 0; width: auto; height: 55%; padding-right: 0;
        border-left: 0; border-top: 1px solid var(--yaac-border); border-radius: 14px 14px 0 0; animation: from-bottom 0.18s ease-out; }
      @keyframes from-bottom { from { transform: translateY(100%); } }
      @keyframes from-left { from { transform: translateX(-100%); } }
      @keyframes from-right { from { transform: translateX(100%); } }
      .nav.drawer .plan, .nav.drawer .sheet { padding-top: 10px; padding-bottom: 10px; }
      .nav.drawer .navbtn { height: 36px; min-width: 36px; }
      :host([layout="phone"]) .sim-bar { gap: 2px; padding: 4px 6px; }
      :host([layout="phone"]) .trend { min-height: 140px; }
      :host([layout="phone"]) .toast { max-width: 90%; }
      /* phone: log panel header on two rows (tabs + close, then the actions side by side, never overlapping) */
      :host([layout="phone"]) .logpop header { display: grid; grid-template-columns: 1fr 1fr 44px; align-items: center; }
      :host([layout="phone"]) .logpop header .sp { display: none; }
      :host([layout="phone"]) .logpop header .tabs { grid-column: 1 / 3; min-width: 0; }
      :host([layout="phone"]) .logpop header > button:last-child { order: 1; }
      :host([layout="phone"]) .logpop header > button:not(:last-child) { order: 2; }
      :host([layout="phone"]) .logpop header .tabs button { padding: 0 8px; }
      :host([drawers]) .tabs { padding-left: calc(8px + var(--yaac-sal)); }
      @media (pointer: coarse) {
        /* hit targets of at least 40 px: top icons, mode buttons, log panel, sheet tabs */
        .toolbar > button:not(.primary), .mode button { min-width: 40px; height: 40px; }
        .toolbar > .select select { height: 40px; }
        .logbtn { height: 40px; min-width: 40px; }
        .logpop header button { height: 40px; min-width: 40px; }
        .logpop header { flex-wrap: wrap; row-gap: 4px; }
        .logpop header .tabs { height: auto; padding: 0; overflow: visible; background: none; border: 0; }
        .logpop .evfilter { position: static; }
        .logpop .evfilter select { height: 38px; }
        .tabs button { height: 40px; min-width: 40px; }
        .askbtns button { height: 44px; }
        .tabs { height: 42px; }
        .tab { height: 34px; }
        .sim-bar button, .trend-bar button { min-height: 32px; }
        .ctxmenu button { padding: 11px 14px; font-size: 14px; }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.media?.addEventListener("change", this.onMedia);
    document.addEventListener("keydown", this.onEsc, true);
    this.addEventListener("yaac-ask", this.onAsk as EventListener);
    this.logTimer = window.setInterval(() => void this.loadLog(), 30000);
    document.addEventListener("visibilitychange", this.syncLoad);
    this.syncLoad();
    this.resizer.observe(this);
    window.visualViewport?.addEventListener("resize", this.onViewport);
  }

  /** A widget inside the panel asks for the in-app confirm dialog. */
  private onAsk = (e: CustomEvent<AskDetail>): void => {
    const d = e.detail;
    d.handled = true;
    void this.confirmBox(d.text, d.danger).then(d.resolve);
  };

  private loadPoller = new LoadPoller(
    () => this.api!.load(),
    () => this.requestUpdate(),
  );

  /** Poll the compute load only while connected and the page is visible. */
  private syncLoad = (): void => {
    if (this.isConnected && this.api && !document.hidden) this.loadPoller.start();
    else this.loadPoller.stop();
  };

  private measure(): void {
    if (!this.clientWidth) return;
    const l = panelLayout(this.clientWidth, this.clientHeight);
    if (l.size !== this.layout.size || l.short !== this.layout.short || l.drawers !== this.layout.drawers) this.layout = l;
    if (!l.drawers) this.navDrawer = this.libDrawer = false;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.logTimer);
    document.removeEventListener("visibilitychange", this.syncLoad);
    document.removeEventListener("keydown", this.onEsc, true);
    this.loadPoller.stop();
    this.stopEvents();
    this.stopLive();
    this.media?.removeEventListener("change", this.onMedia);
    this.resizer.disconnect();
    window.visualViewport?.removeEventListener("resize", this.onViewport);
  }

  protected willUpdate(_changed: PropertyValues<this>): void {
    if (this.hass && setLang(this.hass.locale?.language ?? this.hass.language)) this.relocalize();
    if (!this.api && this.hass) this.api = new HassApi(this.hass);
    if (this.api && !this.loaded) {
      this.loaded = true;
      void this.init();
    }
    if (this.api && !this.loadPoller.running) this.syncLoad();
    this.setAttribute("theme", resolveTheme(this.themeMode, this.hass?.themes?.darkMode, !!this.media?.matches));
    this.setAttribute("layout", this.layout.size);
    this.toggleAttribute("short", this.layout.short);
    this.toggleAttribute("drawers", this.layout.drawers);
  }

  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  private get lockable(): boolean {
    return this.layout.size !== "full" || mq("(pointer: coarse)");
  }

  /** Online or simulation: blocks can be dragged (positions only). */
  private get movable(): boolean {
    return onlineMovable({
      live: !!this.live,
      drill: this.drill.length > 0,
      backtest: !!this.backtest,
      revision: !!this.revView,
      locked: this.lockable && this.locked,
    });
  }

  /** Undo or redo; online only moves of blocks (structural steps wait for edit mode). */
  private undoRedo(redo: boolean): void {
    const ed = this.editor;
    if (!ed) return;
    const online = !!this.live || !!this.backtest || !!this.revView;
    if (this.guardLock()) return;
    if (!online) void (redo ? ed.redo() : ed.undo());
    else if (this.movable) void (redo ? ed.redoMove() : ed.undoMove());
  }

  /**
   * A tap outside an open menu only closes it: the menu backdrop goes away on pointerdown, so the click that
   * follows would land on whatever lies beneath (open a plan, press a button). Swallow that one click.
   */
  private swallowClick(): void {
    const eat = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
      done();
    };
    const done = () => {
      clearTimeout(timer);
      window.removeEventListener("click", eat, true);
    };
    const timer = window.setTimeout(done, 450);
    window.addEventListener("click", eat, true);
  }

  private lockedToastAt = 0;

  /** An edit was tried on the locked plan: say so, with a button that unlocks (not more often than every 4 s; ``force`` = a button press, always). */
  private lockedEdit(force = false): void {
    if (!this.lockable || !this.locked || (!force && Date.now() - this.lockedToastAt < 4000)) return;
    this.lockedToastAt = Date.now();
    this.notify(t("Locked – tap the lock to edit"), "ok", { label: t("Unlock"), run: () => this.toggleLock() });
  }

  /** The plan is locked (edit mode of a touch device or small layout): nothing may change it, whatever the route. */
  private get planLocked(): boolean {
    return this.lockable && this.locked && !this.live && !this.backtest && !this.revView;
  }

  /** True (with the unlock toast) when the plan is locked: callers of an editing action stop then. */
  private guardLock(): boolean {
    if (!this.planLocked) return false;
    this.lockedEdit(true);
    return true;
  }

  /** Delete the selection with an Undo toast (touch has no Ctrl+Z at hand). */
  private deleteSelected(): void {
    const ed = this.editor;
    if (!ed || this.guardLock()) return;
    const [blocks, wires] = [ed.selection.size, ed.wireSelection.size];
    if (!blocks && !wires) return;
    ed.deleteSelection();
    this.notifyDeleted(blocks, wires);
  }

  private notifyDeleted(blocks: number, wires: number): void {
    const ed = this.editor;
    if (!ed) return;
    this.notify(deletedText(blocks, wires), "ok", { label: t("Undo"), run: () => void ed.undo() });
  }

  /** Run view: open the Debug tab on a block of the open plan. */
  private openDebugFor(block: string): void {
    const ed = this.editor;
    if (!ed) return;
    this.setView("debug");
    void this.updateComplete.then(() => this.renderRoot.querySelector<YaacDebugView>("yaac-debug-view")?.setSubject({ kind: "block", plan: ed.model.plan.id, block }));
  }

  private toggleLock(): void {
    this.locked = !this.locked;
    localStorage.setItem("yaac-lock", this.locked ? "1" : "0");
    this.notify(this.locked ? t("View only: tap shows, drag pans") : t("Editing unlocked"));
  }

  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  private renderMenuButton() {
    if (!this.narrow && this.hass?.dockedSidebar !== "always_hidden") return "";
    if (customElements.get("ha-menu-button"))
      return html`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`;
    // without HA (dev page) there is no sidebar to open: no button that does nothing
    if (this.hass?.dockedSidebar === undefined) return "";
    return html`<button class="hamenu" title=${t("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }))}>${icon("menu", 20)}</button>`;
  }

  private toolState(): ToolState {
    const ed = this.editor;
    const id = ed?.model.plan.id;
    return {
      editor: !!ed,
      online: !!this.live || !!this.backtest || !!this.revView,
      typeEdit: !!this.typeEdit,
      saved: this.plans.some((p) => p.id === id),
      movable: this.movable,
      canUndo: !!(this.live || this.backtest || this.revView ? ed?.history.canUndoMove : ed?.history.canUndo),
      canRedo: !!(this.live || this.backtest || this.revView ? ed?.history.canRedoMove : ed?.history.canRedo),
      single: !!ed?.singleBlock,
      selection: ed?.selection.size ?? 0,
      wires: ed?.wireSelection.size ?? 0,
      blinds: ed ? blindsBlocks(ed.model.plan).length : 0,
      locked: this.planLocked,
      theme: MODE_TEXT[this.themeMode],
      sheet: this.shownSheetOps(),
      backtest: !!this.backtest,
      sim: !!this.sim,
      simStarting: this.simStarting,
    };
  }

  /** What the menu can do with the shown sheet (edit mode of a saved or new plan only). */
  private shownSheetOps(): { rename: boolean; remove: boolean } | undefined {
    const ed = this.editor;
    if (!ed || this.live || this.backtest || this.revView || this.starting || this.drill.length) return undefined;
    const can = sheetTabActions(ed.model.plan, ed.sheet, true, true);
    return { rename: true, remove: can.remove };
  }

  private openToolMenu(e: MouseEvent): void {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(r.right - 230, window.innerWidth - 238)), y: r.bottom + 4 };
  }

  private openBrandMenu(e: MouseEvent): void {
    const r = (e.currentTarget as Element).getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(r.left, window.innerWidth - 238)), y: r.bottom + 4, brand: true };
  }

  private setView(v: "plans" | "debug"): void {
    this.view = v;
    localStorage.setItem("yaac-view", v);
    this.toolMenu = null;
  }

  private toolAction(a: ToolAction): void {
    const ed = this.editor;
    this.toolMenu = null;
    if (a === "new") this.newPlan();
    else if (a === "duplicate") this.duplicate();
    else if (a === "export") this.exportCurrent();
    else if (a === "import") this.importFile();
    else if (a === "delete") void (this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent());
    else if (a === "settings") {
      if (!this.guardLock()) this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" };
    } else if (a === "versions") this.dialog = { kind: "history" };
    else if ((a === "renameSheet" || a === "deleteSheet") && this.guardLock()) return;
    else if (a === "renameSheet" && ed) void this.renameSheet(ed, ed.sheet);
    else if (a === "deleteSheet" && ed) {
      const err = ed.removeSheet(ed.sheet);
      if (err) this.notify(err, "error");
      this.requestUpdate();
    } else if (a === "undo") this.undoRedo(false);
    else if (a === "redo") this.undoRedo(true);
    else if (a === "properties") this.editBlock(ed?.singleBlock ?? null);
    else if (a === "blindsDemo") this.openBlindsDemo(null);
    else if (a === "arrange") this.arrange();
    else if (a === "untangle") this.untangle();
    else if (a === "snippet") void this.saveSnippet();
    else if (a === "deleteSelection") this.deleteSelected();
    else if (a === "theme") this.toggleTheme();
    else if (a === "debug") this.setView(this.view === "debug" ? "plans" : "debug");
    else if (a === "simulation") void this.goSim();
    else if (a === "backtest") {
      if (!this.backtest) void this.goBacktest();
    }
  }

  /** Menu of the YAAC logo: simulation and backtest, plus the blinds demo when the plan has blinds. */
  private brandItems() {
    const s = this.toolState();
    return [...modeMenu(s), ...toolbarMenu(s).filter((i) => i?.action === "blindsDemo")];
  }

  private renderToolMenu() {
    const m = this.toolMenu;
    if (!m) return "";
    const close = (e: Event) => {
      e.preventDefault();
      this.toolMenu = null;
    };
    return html`<div class="ctxback" @pointerdown=${(e: Event) => (this.swallowClick(), close(e))} @contextmenu=${close}></div>
      <div class="ctxmenu tools" role="menu" style="left:${m.x}px;top:${m.y}px;max-height:calc(100dvh - ${m.y + 8}px - var(--yaac-sab))"
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close(e)}>
        ${(m.brand ? this.brandItems() : toolbarMenu(this.toolState())).map((i) =>
          i
            ? html`<button role="menuitem" class="${i.danger ? "danger" : ""} ${i.active ? "on" : ""} ${i.disabled ? "dis" : ""}" aria-disabled=${i.disabled ? "true" : "false"}
                title=${i.disabled && i.why ? t(i.why) : i.title ? t(i.title) : ""} aria-checked=${i.active ? "true" : "false"}
                @click=${() => {
                  if (!i.disabled) return this.toolAction(i.action);
                  this.toolMenu = null;
                  if (i.why) this.notify(t(i.why));
                }}>${t(i.label)}</button>`
            : html`<hr />`,
        )}
      </div>`;
  }

  /** Touch long press in the navigator opens its context menu (a synthetic contextmenu event). */
  private navDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch" || (e.target as Element).closest?.("input")) return;
    const target = e.target as Element;
    const press = { timer: 0, x: e.clientX, y: e.clientY, fired: false };
    press.timer = window.setTimeout(() => {
      if (this.navPress !== press) return;
      press.fired = true;
      navigator.vibrate?.(15);
      target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true, clientX: press.x, clientY: press.y }));
    }, LONG_PRESS_MS);
    clearTimeout(this.navPress?.timer);
    this.navPress = press;
  };

  private navMove = (e: PointerEvent) => {
    const pr = this.navPress;
    if (pr && !pr.fired && moved({ x: pr.x, y: pr.y }, { x: e.clientX, y: e.clientY })) {
      clearTimeout(pr.timer);
      this.navPress = null;
    }
  };

  private navUp = () => {
    const pr = this.navPress;
    if (!pr) return;
    clearTimeout(pr.timer);
    if (!pr.fired) this.navPress = null;
    // the click a long press may cause comes right after the lift; later clicks are normal again
    else window.setTimeout(() => this.navPress === pr && (this.navPress = null), 600);
  };

  /** The click after a long press (and Android's own long-press context menu) must not open the plan. */
  private navClick = {
    handleEvent: (e: Event) => {
      if (!this.navPress?.fired) return;
      this.navPress = null;
      e.preventDefault();
      e.stopPropagation();
    },
    capture: true,
  };

  /** A tap on another plan or a sheet closes the plans drawer. Capture phase: the plan's own click
   * handler re-renders it as the current one before a bubbling listener would look at it. */
  private drawerClick = {
    handleEvent: (e: Event) => {
      if (this.navPress?.fired) return; // the click after a long press opens nothing
      if ((e.target as Element).closest?.(".sheet, .plan:not(.on)")) this.navDrawer = false;
    },
    capture: true,
  };

  private navNativeMenu = {
    handleEvent: (e: Event) => {
      const pr = this.navPress;
      if (!pr) return;
      clearTimeout(pr.timer);
      if (pr.fired && e.isTrusted) {
        // the synthetic menu is already open: the native one comes later on Android
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.isTrusted) pr.fired = true; // native long press: swallow the click that follows
    },
    capture: true,
  };

  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  private relocalize(): void {
    this.catalog = localizeCatalog(this.catalog);
    for (const e of this.catalog) this.editor?.model.catalog.set(e.type, e);
    this.editor?.syncStale();
    this.snippets = localizeSnippets(this.snippets);
  }

  private toggleTheme(): void {
    this.themeMode = nextMode(this.themeMode);
    storeMode(this.themeMode);
  }

  private async init(): Promise<void> {
    try {
      this.catalog = localizeCatalog(await this.api!.catalog());
      void this.loadCodePolicy();
      await this.refresh();
      // a reload opens the plan and sheet open last
      const start = startPlan(localStorage.getItem(LAST_PLAN_KEY), this.plans.map((p) => p.id));
      if (start) {
        await this.open(start.plan);
        if (start.sheet) this.editor?.setSheet(start.sheet);
      } else this.newPlan();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Options for Python code blocks; an older backend without ``yaac/code/policy`` leaves it null. */
  private async loadCodePolicy(): Promise<void> {
    try {
      this.codePolicy = await this.api!.codePolicy();
    } catch {
      this.codePolicy = null;
    }
  }

  /** Fetch the HA log (warnings/errors); silently empty without admin rights or system_log. */
  private async loadLog(): Promise<void> {
    if (!this.api) return;
    try {
      this.haLog = await this.api.systemLog();
    } catch {
      this.haLog = [];
    }
  }

  /** The central blocks that link blocks of the open plan (the central symbol on the blocks). */
  private async loadCentralLinks(): Promise<void> {
    if (!this.editor) return;
    try {
      const all = await this.api!.centralLinks();
      const id = this.editor.model.plan.id;
      const mine: Record<string, CentralLink[]> = {};
      for (const [k, v] of Object.entries(all)) if (k.startsWith(`${id}/`)) mine[k.slice(id.length + 1)] = v;
      this.editor.centralLinks = mine;
    } catch {
      this.editor.centralLinks = {};
    }
    this.requestUpdate();
  }

  private async refresh(): Promise<void> {
    void this.loadLog();
    this.plans = await this.api!.listPlans();
    try {
      this.deleted = await this.api!.deletedPlans();
    } catch {
      this.deleted = [];
    }
    try {
      this.refs = await this.api!.refs();
    } catch {
      this.refs = [];
    }
    if (this.editor) this.editor.serverRefs = this.refs;
    await this.loadCentralLinks();
    try {
      this.snippets = localizeSnippets(await this.api!.snippets());
    } catch {
      this.snippets = [];
    }
    await this.loadTypes();
  }

  /** Fetch the block types and put their entries into the catalog (and the open editor's). */
  private async loadTypes(): Promise<void> {
    try {
      this.blockTypes = await this.api!.types();
    } catch {
      this.blockTypes = [];
    }
    this.catalog = withTypes(this.catalog, this.blockTypes);
    const cat = this.editor?.model.catalog;
    if (!cat) return;
    for (const type of [...cat.keys()]) if (isInstance(type)) cat.delete(type);
    for (const e of this.catalog) if (isInstance(e.type)) cat.set(e.type, e);
    this.editor!.syncStale();
    this.requestUpdate();
  }

  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  private async saveSnippet(): Promise<void> {
    const ed = this.editor;
    const ids = ed?.selection.list() ?? [];
    if (!ed || !ids.length) return this.notify(t("Select blocks first"), "error");
    const name = (await this.promptBox({ title: t("Save as snippet"), body: t("Snippet from {n} blocks – name:", { n: ids.length }), ok: t("Save") }, ""))?.trim();
    if (!name) return;
    const same = this.snippets.find((s) => !s.builtin && s.name.toLowerCase() === name.toLowerCase());
    if (same && !(await this.confirmBox({ title: t("Overwrite snippet “{name}”?", { name: same.name }), body: t("The existing snippet is replaced."), ok: t("Overwrite") }, true))) return;
    const snip = snippetFrom(ed.model, ids, name, same?.id ?? snippetId(name, this.snippets.map((s) => s.id)));
    try {
      await this.api!.saveSnippet(snip);
      this.snippets = localizeSnippets(await this.api!.snippets());
      this.notify(t("Snippet “{name}” saved", { name }));
    } catch (err) {
      this.fail(err);
    }
  }

  private insertSnippet(id: string): void {
    const ed = this.editor;
    const snip = this.snippets.find((s) => s.id === id);
    if (!ed || !snip || this.live || this.guardLock()) return;
    const r = this.renderRoot.querySelector("yaac-canvas")?.getBoundingClientRect();
    const ids = ed.insertSnippet(snip, r ? { x: r.width / 3, y: r.height / 3 } : undefined);
    this.snippetInserted(snip.name, ids);
  }

  /** Toast after inserting a snippet: how many blocks still need an entity. */
  private snippetInserted(name: string, ids: string[]): void {
    const ed = this.editor;
    if (!ed || !ids.length) return;
    const blocks = ids.map((id) => ed.model.block(id)).filter((b) => b !== undefined);
    const n = countMissingEntities(blocks, ed.model.catalog);
    this.notify(
      n
        ? t("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name, n })
        : t("Snippet “{name}” inserted – wire its inputs/outputs", { name }),
    );
  }

  private async deleteSnippet(id: string): Promise<void> {
    const snip = this.snippets.find((s) => s.id === id);
    if (!snip || !(await this.confirmBox({ title: t("Delete snippet “{name}” permanently?", { name: snip.name }), body: t("This cannot be undone."), ok: t("Delete") }, true))) return;
    try {
      await this.api!.deleteSnippet(id);
      this.snippets = await this.api!.snippets();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Click on a reference target label: open the counterpart (another sheet or plan); with
   * several senders or targets a menu at the click position lists them all. */
  private async jumpRef(id: string, x?: number, y?: number): Promise<void> {
    const ed = this.editor;
    const blk = ed?.model.block(id);
    const entries = !ed ? [] : blk && isJump(blk.type) ? jumpMenu(ed.model.plan, id, ed.sheet) : refMenu(ed.refs, ed.model.plan, id);
    if (!ed || !entries.length) return this.notify(t("No counterpart for this reference"), "error");
    if (entries.length > 1) {
      // stays on screen on a phone (about 260 px wide, 32 px per item); updated() clamps exactly
      const cx = x ?? window.innerWidth / 2;
      const cy = y ?? window.innerHeight / 3;
      const h = (entries.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(cx, window.innerWidth - 264)),
        y: cy + h > this.viewBottom() - 8 ? Math.max(8, cy - h) : cy,
        entries,
      };
      return;
    }
    await this.jumpTo(entries[0]);
  }

  /** A click on the central symbol of a block: open the central block (its plan and sheet, block selected). */
  private async jumpCentral(id: string): Promise<void> {
    const ed = this.editor;
    const tgt = ed ? centralJumpTarget(ed.centralLinks[id] ?? []) : null;
    if (!ed || !tgt) return;
    if (tgt.plan !== ed.model.plan.id && ed.history.dirty && !this.live) return this.notify(t("Unsaved changes: save first"), "error");
    await this.gotoSheet(tgt.plan, tgt.sheet, tgt.block);
  }

  /** From the target table of a central block: open a target (its plan and sheet, block selected). */
  private async jumpCentralTarget(tgt: { plan: string; sheet: string; block: string }): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    if (tgt.plan !== ed.model.plan.id && ed.history.dirty && !this.live) return this.notify(t("Unsaved changes: save first"), "error");
    this.closeDialog();
    await this.gotoSheet(tgt.plan, tgt.sheet, tgt.block);
  }

  private async jumpTo(tgt: RefMenuEntry): Promise<void> {
    this.refCtx = null;
    const ed = this.editor;
    if (!ed) return;
    if (tgt.plan_id !== ed.model.plan.id && ed.history.dirty && !this.live)
      return this.notify(t("Unsaved changes: save first"), "error");
    await this.gotoSheet(tgt.plan_id, tgt.sheet, tgt.block_id);
  }

  private renderRefMenu() {
    const m = this.refCtx;
    if (!m) return "";
    const close = (e: Event) => {
      e.preventDefault();
      this.refCtx = null;
    };
    return html`<div class="ctxback" @pointerdown=${(e: Event) => (this.swallowClick(), close(e))} @contextmenu=${close}></div>
      <div class="ctxmenu" role="menu" aria-label=${t("Jump to")} style="left:${m.x}px;top:${m.y}px"
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close(e)}>
        <div class="ctxhead">${t("Jump to")}</div>
        ${m.entries.map(
          (i) => html`<button role="menuitem" class=${i.current ? "cur" : ""} @click=${() => void this.jumpTo(i)}>${i.label}</button>`,
        )}
      </div>`;
  }

  /** Warnings of the open plan (server list, saved plans only) assigned to their blocks. */
  private planWarnings(): PlanWarning[] {
    const ed = this.editor;
    const sum = ed && !this.typeEdit ? this.plans.find((p) => p.id === ed.model.plan.id) : undefined;
    return ed && sum ? parseWarnings(ed.model.plan, sum.warnings ?? []) : [];
  }

  private openWarnings(e: MouseEvent): void {
    if (this.warnCtx) {
      this.warnCtx = null;
      return;
    }
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.warnCtx = { x: r.left, y: r.bottom + 6 };
  }

  /** A click on a warning: show its block (sheet switched, centred, selected). */
  private showWarning(w: PlanWarning): void {
    this.warnCtx = null;
    const ed = this.editor;
    if (!ed || !w.block || !w.sheet) return;
    ed.setSheet(w.sheet);
    ed.selection.set([w.block]);
    void this.updateComplete.then(() => requestAnimationFrame(() => this.canvas?.centerOn(w.block!)));
  }

  private renderWarnings() {
    const m = this.warnCtx;
    const list = this.planWarnings();
    if (!m || !list.length) return "";
    const close = (e: Event) => {
      e.preventDefault();
      this.warnCtx = null;
    };
    const left = Math.max(8, Math.min(m.x, window.innerWidth - 8 - Math.min(420, window.innerWidth - 16)));
    return html`<div class="ctxback" @pointerdown=${(e: Event) => (this.swallowClick(), close(e))} @contextmenu=${close}></div>
      <div class="ctxmenu warnmenu" role="menu" aria-label=${t("Warnings of this plan")} style="left:${left}px;top:${m.y}px"
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close(e)}>
        <div class="ctxhead">${t("Warnings of this plan")}</div>
        ${list.map(
          (w) => html`<button role="menuitem" ?disabled=${!w.block} @click=${() => this.showWarning(w)}>${serverText(w.text)}</button>`,
        )}
      </div>`;
  }

  private setEditor(ed: Editor): void {
    this.typeEdit = null;
    this.closeRevision();
    this.stopLive();
    this.unsub?.();
    this.dialog = null;
    ed.serverRefs = this.refs;
    // undo survives a reload (browser storage, per plan)
    try {
      ed.history.persist(new UndoStore(ed.model.plan.id, localStorage));
    } catch {
      // no storage (private mode): undo stays in memory
    }
    this.editor = ed;
    // pan, zoom and gesture previews only redraw the canvas, not the whole panel
    this.unsub = ed.onChange(() => this.requestUpdate(), false);
    // blocks stacked on one spot (made by a script): arrange, unsaved, with a hint
    const hint = () => this.notify(t("Layout was missing; arranged automatically – save to keep"));
    ed.onLayoutMissing = () => {
      hint();
      this.fitSoon();
    };
    void this.updateComplete.then(() => {
      if (this.editor === ed && ed.arrangeIfMissing()) hint();
      this.canvas?.fit();
      // a touch device opens locked: say why dragging does not move anything and how to change that
      if (this.editor === ed && this.lockable && this.locked && !this.lockHinted) {
        this.lockHinted = true;
        this.notify(t("Plan is locked (view only). Tap the lock button to edit."));
      }
    });
  }

  private lockHinted = false;

  /** Esc closes the open menu or drawer (the menu has no focus of its own). */
  private onEsc = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (this.toolMenu) {
      this.toolMenu = null;
      e.stopPropagation();
    } else if (this.libDrawer || this.navDrawer) {
      this.libDrawer = this.navDrawer = false;
    }
  };

  private async open(id: string): Promise<void> {
    if (!(await this.discardOk())) return;
    const plan = await this.api!.getPlan(id);
    const wasLive = !!this.live && !this.sim;
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.warnCtx = null;
    this.notify("");
    void this.api!.listPlans().then((l) => (this.plans = l)).catch(() => undefined); // fresh warnings
    // switching plan or sheet while online stays online
    if (wasLive) await this.goOnline();
  }

  private async loadUnsaved(plan: ReturnType<typeof duplicatePlan>, text: string): Promise<void> {
    if (!(await this.discardOk())) return;
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.notify(text);
  }

  private duplicate(): void {
    const ed = this.editor;
    if (ed) this.loadUnsaved(duplicatePlan(ed.model.toJSON(), this.plans.map((p) => p.id)), t("Copy created – save to create it"));
  }

  private exportCurrent(): void {
    if (this.editor) this.download(this.editor.model.toJSON());
  }

  private download(plan: PlanData): void {
    const url = URL.createObjectURL(new Blob([exportPlan(plan, this.blockTypes)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFileName(plan);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private importFile(): void {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const plan = importPlan(text, this.plans.map((p) => p.id));
        const types = importedTypes(text);
        const added = await this.importTypes(plan, types);
        const code = codeBlockIds(plan.blocks, types);
        const msg = added
          ? t("“{name}” imported with {n} new block types – save to create the plan", { name: plan.name, n: added })
          : t("“{name}” imported – save to create it", { name: plan.name });
        this.loadUnsaved(plan, code.length ? `${msg}. ${t("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: code.join(", ") })}` : msg);
      } catch (err) {
        this.notify((err as Error).message, "error");
      }
    };
    input.click();
  }

  /**
   * Save the block types of an imported plan. A type whose id exists with the same content is
   * reused; with other content the user chooses: import it under a new id or use the existing one.
   * Returns the number of types created.
   */
  private async importTypes(plan: PlanData, types: BlockTypeData[]): Promise<number> {
    if (!types.length) return 0;
    const existing = new Map(this.blockTypes.map((bt) => [bt.id, bt]));
    const taken = new Set([...existing.keys(), ...types.map((bt) => bt.id)]);
    const ids = new Map<string, string>();
    const add: BlockTypeData[] = [];
    for (const bt of types) {
      const old = existing.get(bt.id);
      // an earlier import under a new id (``id_2`` …) with this content is used again
      const copy = this.blockTypes.find((x) => x.id.startsWith(`${bt.id}_`) && /^\d+$/.test(x.id.slice(bt.id.length + 1)) && sameTypeBody(x, bt));
      if (!old) add.push(bt);
      else if (sameTypeBody(old, bt)) continue;
      else if (copy) ids.set(bt.id, copy.id);
      else {
        const next = uniqueId(bt.id, taken);
        const asNew = await this.confirmBox({
          title: t("Block type “{name}” already exists", { name: bt.name }),
          body: t("“{name}” ({id}) exists with other content. Import it as new block type “{copy}”, or cancel to use the existing one.", { name: bt.name, id: bt.id, copy: next }),
          ok: t("Import as new"),
        });
        if (asNew) {
          taken.add(next);
          ids.set(bt.id, next);
          add.push(bt);
        }
      }
    }
    renameTypes(plan, types, ids);
    for (const bt of add) await this.api!.saveType(bt, null);
    if (add.length) await this.loadTypes();
    return add.length;
  }

  private async deleteCurrent(): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    const id = ed.model.plan.id;
    const saved = this.plans.some((p) => p.id === id);
    const name = ed.model.plan.name || id;
    if (saved ? !(await this.confirmBox(deleteConfirm(name, this.plans.find((p) => p.id === id)?.status === "running"), true)) : !(await this.confirmBox({ title: t("Discard unsaved plan?"), body: t("The plan was never saved and is lost."), ok: t("Discard") }, true))) return;
    try {
      if (saved) await this.api!.deletePlan(id);
      ed.history.markSaved();
      await this.refresh();
      if (this.plans.length) await this.open(this.plans[0].id);
      else this.newPlan();
      this.notify(saved ? t("Plan deleted") : "", "ok", saved ? this.undoDelete(id) : null);
    } catch (err) {
      this.fail(err);
    }
  }

  /** Toast action that brings a just deleted plan back (disabled, like the list of deleted plans). */
  private undoDelete(id: string): { label: string; run: () => void } {
    return {
      label: t("Undo"),
      run: () =>
        void (async () => {
          try {
            const res = await this.api!.restorePlan(id);
            await this.refresh();
            this.setEditor(new Editor(res.plan, catalogMap(this.catalog)));
            this.notify(t("Plan “{name}” restored (revision {rev})", { name: res.name || id, rev: res.rev }));
          } catch (err) {
            this.fail(err);
          }
        })(),
    };
  }

  private newPlan(group = ""): void {
    void this.newPlanAsk(group);
  }

  private async newPlanAsk(group: string): Promise<void> {
    if (!(await this.discardOk())) return;
    const asked = await this.promptBox({ title: t("New plan"), body: t("Name of the new plan"), ok: t("Create") }, t("New plan"));
    if (asked === null) return;
    const id = `plan_${Date.now().toString(36)}`;
    const plan = emptyPlan(id, asked || t("New plan"));
    if (group) plan.group = group;
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
  }

  private async save(): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    if (this.typeEdit) return this.saveTypeSheet();
    try {
      const data = ed.model.toJSON();
      const res = await this.api!.savePlan(data, data.rev, composeRenames(ed.model.renameLog));
      ed.model.renameLog = [];
      ed.model.plan.rev = res.rev;
      ed.model.plan.enabled = res.enabled;
      adoptWebhookIds(ed.model.plan, res.plan); // ids the server made for webhooks without one
      ed.history.markSaved();
      const renamed = await this.saveRefRenames(ed.model.pendingRefRenames);
      ed.model.pendingRefRenames = [];
      this.notify(
        renamed
          ? t("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: res.rev, n: renamed })
          : t("Saved (revision {rev})", { rev: res.rev }),
      );
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Show revision ``rev`` of the open plan read-only on the canvas, with its changes up to the current plan. */
  private async showRevision(rev: number): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    try {
      const info = await this.api!.planRevision(ed.model.plan.id, rev);
      this.closeRevision();
      if (this.live || this.backtest) this.stopLive();
      const editor = new Editor(info.plan, catalogMap(this.catalog));
      editor.serverRefs = this.refs;
      const unsub = editor.onChange(() => this.requestUpdate(), false);
      this.revView = { info, editor, changes: planChanges(info.plan, ed.model.toJSON()), unsub };
      this.dialog = null;
      this.fitSoon();
    } catch (err) {
      this.fail(err);
    }
  }

  private closeRevision(): void {
    if (!this.revView) return;
    this.revView.unsub();
    this.revView = null;
    this.fitSoon();
  }

  /** Restore revision ``rev`` of the open plan as a new revision (it keeps running or stopped as it is). */
  private async restoreRevision(rev: number, undo = false): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    const id = ed.model.plan.id;
    const name = ed.model.plan.name || id;
    const before = ed.model.plan.rev;
    if (!undo) {
      const running = this.plans.find((p) => p.id === id)?.status === "running";
      if (!(await this.confirmBox(restoreConfirm(rev, name, running)))) return;
      if (!(await this.discardOk())) return;
    }
    try {
      const res = await this.api!.restorePlan(id, rev, ed.model.plan.rev);
      ed.history.markSaved();
      this.setEditor(new Editor(res.plan, catalogMap(this.catalog)));
      await this.refresh();
      this.notify(
        t("Revision {rev} restored as revision {next}", { rev, next: res.rev }),
        "ok",
        undo ? null : { label: t("Undo"), run: () => this.editor?.model.plan.id === id && void this.restoreRevision(before, true) },
      );
    } catch (err) {
      this.fail(err);
    }
  }

  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  private async restoreDeleted(d: DeletedPlan): Promise<void> {
    if (!(await this.confirmBox({ title: t("Restore deleted plan “{name}”?", { name: d.name }), body: t("Revision {rev} comes back, switched off.", { rev: d.rev }), ok: t("Restore") }))) return;
    if (!(await this.discardOk())) return;
    try {
      const res = await this.api!.restorePlan(d.id);
      this.editor?.history.markSaved();
      await this.refresh();
      this.setEditor(new Editor(res.plan, catalogMap(this.catalog)));
      this.notify(t("Plan “{name}” restored (revision {rev})", { name: res.name || d.id, rev: res.rev }));
    } catch (err) {
      this.fail(err);
    }
  }

  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  private renderRevBar() {
    const v = this.revView;
    if (!v) return "";
    const i = v.info;
    return html`<div class="crumbs revbar">
      <b>${t("Revision {rev} — read only", { rev: i.rev })}</b>
      <span class="ro">${i.ts ? formatTime(i.ts) : unknownTime(i.rev)}${i.user ? ` · ${i.user}` : ""}</span>
      <span class="ro" title=${t("Changes from this revision to the current plan")}>${t("Since then")} ${changeSentence(v.changes)}</span>
      <button class="txt" @click=${() => this.restoreRevision(i.rev)}>${t("Restore")}</button>
      <button class="txt" @click=${() => (this.dialog = { kind: "history" })}>${t("Versions")}</button>
      <button title=${t("Close (Esc)")} @click=${() => this.closeRevision()}>×</button>
    </div>`;
  }

  private planName(id: string): string {
    return this.plans.find((p) => p.id === id)?.name || id;
  }

  /** Open block type ``id`` in the editor as its own sheet. */
  private async openType(id: string): Promise<void> {
    if (this.typeEdit?.id === id) return;
    if (!(await this.discardOk())) return;
    const bt = this.blockTypes.find((x) => x.id === id);
    if (!bt) return this.notify(t("Unknown block type {id}", { id }), "error");
    this.setEditor(new Editor(typePlan(bt), catalogMap(this.catalog)));
    this.typeEdit = bt;
    const n = bt.used_by?.plans.length ?? 0;
    this.notify(
      n === 1
        ? t("Editing block type “{name}” – saving changes the plan that uses it", { name: bt.name })
        : n
          ? t("Editing block type “{name}” – saving changes {n} plans that use it", { name: bt.name, n })
          : "",
    );
  }

  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  private async saveTypeSheet(): Promise<void> {
    const ed = this.editor;
    const base = this.typeEdit;
    if (!ed || !base) return;
    const { type, problems } = sheetAsType(ed.model.plan, ed.model.catalog, base);
    if (problems.length) return this.notify(problems.join(" · "), "error");
    try {
      let saved: BlockTypeData;
      try {
        saved = await this.api!.saveType(type, base.rev);
      } catch (err) {
        if (!(err instanceof ApiError) || err.code !== "type_impact" || !err.impact) throw err;
        const list = impactText(err.impact, (id) => this.planName(id));
        if (!(await this.confirmBox({ title: t("This change breaks:"), body: `${list}\n\n${t("Save anyway? Plans that no longer run keep running their last working version.")}`, ok: t("Save anyway") }, true))) return;
        saved = await this.api!.saveType(type, base.rev, true);
      }
      ed.model.plan.rev = saved.rev;
      ed.history.markSaved();
      await this.refresh();
      this.typeEdit = this.blockTypes.find((x) => x.id === saved.id) ?? saved;
      const n = this.typeEdit.used_by?.plans.length ?? 0;
      this.notify(
        n === 1
          ? t("Block type saved (revision {rev}), 1 plan uses it", { rev: saved.rev })
          : n
          ? t("Block type saved (revision {rev}), {n} plans use it", { rev: saved.rev, n })
          : t("Block type saved (revision {rev})", { rev: saved.rev }),
      );
    } catch (err) {
      this.fail(err);
    }
  }

  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  private async saveAreaAsType(frame: string, r: TypeDialogResult): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    const { type, problems } = areaAsType(ed.model, frame, r);
    if (problems.length) return this.notify(problems.join(" · "), "error");
    try {
      await this.api!.saveType(type, null);
      await this.loadTypes();
      this.closeDialog();
      if (r.replace) {
        const { cmd, id } = replaceAreaCommand(ed.model, frame, type);
        ed.history.run(cmd);
        ed.selection.set([id]);
      }
      this.notify(
        r.replace
          ? t("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: type.name })
          : t("Block type “{name}” saved – it is in the library under “My blocks”", { name: type.name }),
      );
    } catch (err) {
      this.fail(err);
    }
  }

  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  private async setTypeMeta(id: string, r: TypeDialogResult): Promise<void> {
    const bt = this.blockTypes.find((x) => x.id === id);
    if (!bt) return;
    try {
      const { ports: _, used_by: __, ...plain } = bt;
      const saved = await this.api!.saveType({ ...plain, name: r.name, desc: r.desc }, bt.rev);
      this.closeDialog();
      await this.refresh();
      if (this.typeEdit?.id === id && this.editor) {
        this.typeEdit = { ...this.typeEdit, name: saved.name, desc: saved.desc, rev: saved.rev };
        this.editor.model.plan.name = saved.name;
        this.editor.model.plan.rev = saved.rev;
      }
      this.notify(t("Block type “{name}” saved", { name: saved.name }));
    } catch (err) {
      this.fail(err);
    }
  }

  /** Delete a block type that nothing uses. */
  private async deleteType(id: string): Promise<void> {
    const bt = this.blockTypes.find((x) => x.id === id);
    if (!bt) return;
    const users = [...(bt.used_by?.plans ?? []).map((p) => this.planName(p)), ...(bt.used_by?.types ?? [])];
    if (users.length) return this.notify(t("“{name}” is used by {list} – remove its blocks there first", { name: bt.name, list: users.join(", ") }), "error");
    if (!(await this.confirmBox({ title: t("Delete block type “{name}” permanently?", { name: bt.name || id }), body: t("This cannot be undone."), ok: t("Delete") }, true))) return;
    try {
      await this.api!.deleteType(id);
      const current = this.typeEdit?.id === id;
      if (current) this.editor?.history.markSaved();
      await this.refresh();
      if (current) {
        if (this.plans.length) await this.open(this.plans[0].id);
        else this.newPlan();
      }
      this.notify(t("Block type deleted"));
    } catch (err) {
      this.fail(err);
    }
  }

  /** Write queued reference renames into the other plans (each plan saved once). */
  private async saveRefRenames(renames: RefRename[]): Promise<number> {
    let n = 0;
    for (const id of new Set(renames.map((r) => r.plan_id))) {
      const plan = await this.api!.getPlan(id);
      const changed = applyRefRenames(plan, renames.filter((r) => r.plan_id === id));
      if (changed) await this.api!.savePlan(plan, plan.rev ?? 0);
      n += changed;
    }
    return n;
  }

  /** Switch to online mode: subscribe to live values of the saved plan. */
  private async goOnline(): Promise<void> {
    const ed = this.editor;
    if (!ed || (this.live && !this.sim)) return;
    const id = ed.model.plan.id;
    if (!this.plans.some((p) => p.id === id)) return this.notify(t("Save the plan first"), "error");
    // a running or starting simulation ends (a late session would mix with online mode)
    if (this.sim || this.simPending) this.stopLive();
    this.closeRevision();
    const live = new LiveState();
    const token = {};
    this.dialog = null;
    this.onlinePending = token;
    this.starting = "online";
    try {
      const unsub = await this.api!.subscribeLive(id, (msg: LiveMessage) => {
        live.apply(msg);
        if (this.live !== live) return;
        this.liveVersion = live.version;
        if (live.deleted) {
          this.stopLive();
          this.notify(t("Plan was deleted"), "error");
        }
      });
      // stopped, another mode or another plan meanwhile: drop the subscription
      if (this.onlinePending !== token || this.editor !== ed || this.sim || this.backtest) return unsub();
      this.liveUnsub = unsub;
      this.live = live;
      this.liveVersion = live.version;
      if (ed.history.dirty) this.notify(t("Unsaved changes: live values show the saved version"), "error");
      else if (live.status === "fallback")
        this.notify(t("This version does not run – live values of the last working version"), "error");
      else if (live.status !== "running") this.notify(t("Plan is not running – no live values"));
    } catch (err) {
      if (this.onlinePending === token) this.fail(err);
    } finally {
      if (this.onlinePending === token) {
        this.onlinePending = null;
        if (this.starting === "online") this.starting = null;
      }
    }
  }

  private stopLive(): void {
    this.liveUnsub?.();
    this.liveUnsub = undefined;
    this.simUnsub?.();
    this.simUnsub = undefined;
    clearInterval(this.simAlive);
    this.simAlive = undefined;
    this.sim = null;
    this.simPending = null;
    this.onlinePending = null;
    this.starting = null;
    this.live = undefined;
    this.drill = [];
    this.backtest = null;
  }

  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states or a past
   * point of the history (played forward), as chosen in the simulation bar. Writes nothing. */
  private async goSim(): Promise<void> {
    const ed = this.editor;
    if (!ed || this.sim || this.simStarting) return;
    const start = this.chosenStart();
    if (!start) return;
    if (this.live || this.backtest || this.onlinePending) this.stopLive();
    this.closeRevision();
    this.dialog = null;
    await this.openSim(ed, start);
  }

  /** The start chosen in the simulation bar; null (with a message) when it cannot be used. */
  private chosenStart(): SimStart | null {
    const res = startOf(this.simStart, Date.now() / 1000);
    if ("error" in res) {
      this.notify(res.error, "error");
      return null;
    }
    return res.start;
  }

  private setSimStart(patch: Partial<SimStartChoice>): void {
    this.simStart = { ...this.simStart, ...patch };
    localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }

  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  private async openSim(ed: Editor, start: SimStart): Promise<void> {
    const sim = new SimState();
    const token = {};
    const before = this.sim;
    this.simPending = token;
    this.starting = "sim";
    const states = start === "now" ? statesOf(this.simStart, this.planRunning(ed)) : "fresh";
    const scenario = scenarioIn(ed.model.plan, this.simStart.scenario);
    const req = { plan: ed.model.plan, start, states, speed: 1, playing: true, ...(scenario ? { scenario } : {}) };
    const onMsg = (msg: SimMessage) => {
      const wasError = sim.info?.error;
      const blockErrors = sim.info?.block_errors ?? 0;
      sim.apply(msg);
      if (this.sim !== sim) return;
      this.liveVersion = sim.version;
      this.requestUpdate();
      const lastBlockError = sim.info?.last_block_error;
      if (msg.ended) {
        this.stopLive();
        this.notify(msg.ended === "idle" ? t("Simulation ended after 10 minutes without use") : t("Simulation ended"), "error");
      } else if (sim.info?.error && !wasError) this.notify(`${t("Simulation stopped with an error")}: ${serverText(sim.info.error)}`, "error");
      else if (!blockErrors && lastBlockError) this.notify(blockErrorText(lastBlockError), "error");
    };
    try {
      let unsub: () => void;
      try {
        unsub = await this.api!.subscribeSim(req, onMsg);
      } catch (err) {
        // both slots taken, one by the session being restarted: end that one and try again
        if (!(err instanceof ApiError && err.code === "too_many_sessions" && before && this.sim === before)) throw err;
        this.simUnsub?.();
        this.simUnsub = undefined;
        if (this.simPending !== token) return;
        unsub = await this.api!.subscribeSim(req, onMsg);
      }
      // stopped, another mode or another plan meanwhile: drop the new session
      const elsewhere = this.backtest || (this.live && this.live !== before?.live);
      if (this.simPending !== token || this.editor !== ed || elsewhere) return unsub();
      this.simUnsub?.();
      this.simUnsub = unsub;
      this.sim = sim;
      // a session nobody sends requests to ends after 10 min: keep a watched one alive
      clearInterval(this.simAlive);
      this.simAlive = setInterval(() => {
        const cur = this.sim;
        if (cur && keepsAlive(cur, document.visibilityState === "visible"))
          this.api!.simControl(cur.session, { action: "keepalive" }).catch(() => undefined);
      }, SIM_KEEPALIVE_MS);
      this.live = sim.live;
      this.drill = [];
      this.liveVersion = sim.version;
      if (sim.missing.length) this.notify(t("No start value for {ids}: click the input to set one", { ids: sim.missing.join(", ") }), "error");
    } catch (err) {
      if (this.simPending === token) this.fail(err);
    } finally {
      if (this.simPending === token) {
        this.simPending = null;
        if (this.starting === "sim") this.starting = null;
        // the restarted session was ended for the retry and the retry failed: back to editing
        if (this.sim === before && before && !this.simUnsub) this.stopLive();
      }
    }
  }

  /** The plan shown in ``ed`` runs in Home Assistant (as saved). */
  private planRunning(ed: Editor): boolean {
    return this.plans.find((p) => p.id === ed.model.plan.id)?.status === "running";
  }

  private async simControl(ctl: SimControl): Promise<void> {
    const sim = this.sim;
    if (!sim) return;
    try {
      const info = await this.api!.simControl(sim.session, ctl);
      if (this.sim !== sim) return;
      sim.setInfo(info);
      this.liveVersion = sim.version;
      this.requestUpdate();
    } catch (err) {
      this.fail(err);
    }
  }

  /** End the running simulation and start it again from the chosen start (now or a history point). */
  private async restartSim(): Promise<void> {
    const ed = this.editor;
    if (!ed || this.simStarting) return;
    const start = this.chosenStart();
    if (!start) return;
    await this.openSim(ed, start);
  }

  /** Test signals of the inputs changed in the dialog: one undo step; the simulation follows at once, a backtest runs again. */
  private async applySignals(signals: Record<string, SignalSpec>): Promise<void> {
    const ed = this.editor;
    this.closeDialog();
    if (!ed) return;
    const changed = ed.setSignals(signals);
    if (!Object.keys(changed).length) return;
    this.requestUpdate();
    const sim = this.sim;
    if (sim) {
      try {
        for (const [id, value] of Object.entries(changed)) {
          const res = await this.api!.simSet(sim.session, { action: "set_signal", block_id: id, value });
          if (this.sim === sim) sim.setInfo(res.sim);
        }
        this.notify(t("Test signals applied in the simulation (save to keep them)"));
      } catch (err) {
        this.fail(err);
      }
    } else if (this.backtest) await this.goBacktest();
  }

  /** Choice of the scenario a simulation start or backtest applies (hidden while the plan has none). */
  private scenarioSelect(value: string, pick: (name: string) => void, disabled = false) {
    const ed = this.editor;
    const list = ed ? planScenarios(ed.model.plan) : [];
    if (!list.length) return "";
    const cur = ed ? scenarioIn(ed.model.plan, value) : "";
    return html`<select title=${t("Scenario: hand changes applied at their time after the start")} ?disabled=${disabled}
      @change=${(e: Event) => pick((e.target as HTMLSelectElement).value)}>
      <option value="" ?selected=${!cur}>${t("Scenario: none")}</option>
      ${list.map((s) => html`<option value=${s.name} title=${scenarioSummary(s)} ?selected=${s.name === cur}>${t("Scenario: {name}", { name: s.name })}</option>`)}
    </select>`;
  }

  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  private async saveScenario(name: string): Promise<void> {
    const ed = this.editor;
    const sim = this.sim;
    if (!ed || !sim?.session) return;
    try {
      const res = await this.api!.simScenario(sim.session);
      if (this.editor !== ed) return;
      ed.setScenarios(withScenario(planScenarios(ed.model.plan), name, res.overrides));
      this.closeDialog();
      this.requestUpdate();
      if (res.full) this.notify(t("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name, n: res.overrides.length }), "error");
      else this.notify(t("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name, n: res.overrides.length }));
    } catch (err) {
      this.fail(err);
    }
  }

  private deleteScenario(name: string): void {
    const ed = this.editor;
    if (!ed) return;
    ed.setScenarios(withoutScenario(planScenarios(ed.model.plan), name));
    this.requestUpdate();
  }

  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  private signalButton() {
    const ed = this.editor;
    if (!ed) return "";
    const signals = Object.entries(planSignals(ed.model.plan));
    const n = signals.length;
    const tip = [t("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...signals.map(([id, s]) => `${id}: ${signalSummary(s)}`)];
    return html`<button class=${n ? "on" : ""} title=${tip.join("\n")}
      @click=${() => (this.dialog = { kind: "signals" })}>${t("Signals")}${n ? ` (${n})` : ""}</button>`;
  }

  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  private simNotes(sim: SimState) {
    const missing = sim.stillMissing();
    const assumed = Object.entries(sim.assumed);
    const tip = [t("Inputs not fed from Home Assistant:"), ...assumed.map(([id, why]) => `${id}: ${assumedText(why)}`)].join("\n");
    return html`${missing.length
      ? html`<span class="chip warn" title=${t("Click an input to set its value")}>${icon("warning", 12)} ${t("No start value: {ids}", { ids: missing.join(", ") })}</span>`
      : ""}
    ${assumed.length ? html`<span class="chip" title=${tip}>${t("Assumed inputs: {n}", { n: assumed.length })}</span>` : ""}
    ${sim.pastHistory && sim.historyEnd !== null
      ? html`<span class="chip warn" title=${t("The recorded history ends at {time}: the inputs hold their last value since", { time: formatSimTime(sim.historyEnd) })}>${t("History over")}</span>`
      : ""}`;
  }

  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  private statesSelect() {
    const ed = this.editor;
    const usable = !!ed && this.simStart.from === "now" && this.planRunning(ed);
    const tip = t("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now");
    const live = usable && this.simStart.states === "live";
    return html`<select title=${usable ? tip : `${tip}\n${t("Only for a start from now while the plan is running")}`} ?disabled=${!usable}
      @change=${(e: Event) => this.setSimStart({ states: (e.target as HTMLSelectElement).value as SimStates })}>
      <option value="fresh" ?selected=${!live}>${t("States: fresh")}</option>
      <option value="live" ?selected=${live}>${t("States: from the running plan")}</option>
    </select>`;
  }

  private renderSimBar() {
    const sim = this.sim;
    const info = sim?.info;
    if (!sim || !info) return "";
    const off = !sim.active;
    return html`<div class="sim-bar">
      ${info.playing
        ? html`<button title=${t("Pause")} ?disabled=${off} @click=${() => this.simControl({ action: "pause" })}>${icon("pause", 14)}</button>`
        : html`<button title=${t("Play")} ?disabled=${off} @click=${() => this.simControl({ action: "play" })}>${icon("play", 14)}</button>`}
      <button title=${t("Step: to the next timer or input change")} ?disabled=${off} @click=${() => this.simControl({ action: "step" })}>${icon("step", 14)}</button>
      <span class="sep"></span>
      ${SIM_SPEEDS.map(
        (v) => html`<button class=${info.speed === v ? "on" : ""} title=${t("Speed: {n} simulated seconds per second", { n: v })}
          @click=${() => this.simControl({ action: "speed", speed: v })}>${v}×</button>`,
      )}
      <span class="sep"></span>
      ${SIM_JUMPS.map(
        (j) => html`<button title=${t("Jump ahead (clicks while a jump runs add up)")} ?disabled=${off || !canJump(info)} @click=${() => this.simControl({ action: "jump", seconds: j.s })}>${t(j.label)}</button>`,
      )}
      <span class="clock" title=${t("Simulated time")}>${formatSimTime(info.now)}</span>
      <span class="muted">${sim.elapsed()}</span>
      ${info.target !== null ? html`<span class="muted" title=${t("Simulated time still to run")}>${t("Running…")} ${pendingJump(info)}</span>` : ""}
      ${info.slow ? html`<span class="chip warn" title=${t("The plan cannot keep up with this speed: the simulated time runs slower")}>${t("slow")}</span>` : ""}
      ${info.done && !info.error ? html`<span class="chip warn">${t("End of the simulated span")}</span>` : ""}
      ${info.error ? html`<span class="chip warn" title=${serverText(info.error)}>${icon("warning", 12)} ${t("Error")}</span>` : ""}
      ${((chip) => (chip ? html`<span class="chip warn" title=${chip.title}>${icon("warning", 12)} ${chip.label}</span>` : ""))(blockErrorsChip(info))}
      ${this.simNotes(sim)}
      ${info.overrides_full
        ? html`<span class="chip warn" title=${t("A scenario saved from this simulation misses the later hand changes")}>${t("Only the first 1000 hand changes recorded")}</span>`
        : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${t("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => (this.dialog = { kind: "scenarios" })}>${t("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${t("Start of the simulation")} @change=${(e: Event) => {
        const from = (e.target as HTMLSelectElement).value as "now" | "history";
        this.setSimStart(from === "history" && !this.simStart.at ? { from, at: toLocalInput(Date.now() / 1000 - 86400) } : { from });
      }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${t("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${t("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history"
        ? html`<input type="datetime-local" title=${t("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${toLocalInput(Date.now() / 1000 - MAX_TIME)} max=${toLocalInput(Date.now() / 1000)} @change=${(e: Event) => this.setSimStart({ at: (e.target as HTMLInputElement).value })} />`
        : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (scenario) => this.setSimStart({ scenario }))}
      <button title=${t("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${t("Restart")}</button>
      ${this.simStarting ? html`<span class="muted">${t("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${writesTip(info)}>${t("Writes")}: ${sim.writes()}</span>
      <button title=${t("End the simulation")} @click=${() => this.stopLive()}>${icon("stop", 14)} ${t("Stop")}</button>
    </div>`;
  }

  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  private async goBacktest(range = this.backtest?.range ?? "24 h"): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    if (this.live) this.stopLive();
    this.closeRevision();
    const span = RANGES.find((r) => r.id === range)?.s ?? 86400;
    const t1 = Math.floor(Date.now() / 1000);
    const prev = this.backtest;
    const bt: Backtest = { range, loading: true, keys: prev?.keys ?? [], cursor: t1, result: prev?.result };
    this.backtest = bt;
    this.dialog = null;
    try {
      const plan = ed.model.plan;
      const scenario = scenarioIn(plan, this.btScenario);
      const result = await this.api!.replay({ plan, t0: t1 - span, t1, points: 1500, max_seconds: this.btLimit, ...(scenario ? { scenario } : {}) });
      if (this.backtest !== bt || this.editor !== ed) return;
      const keys = bt.keys.length ? bt.keys.filter((k) => k in result.series) : defaultKeys(plan, result);
      this.backtest = { ...bt, loading: false, result, keys, live: liveAt(result, t1) };
      this.liveVersion++;
      const blockErrors = backtestBlockErrors(result);
      if (result.error) this.notify(`${t("Backtest stopped with an error")}: ${serverText(result.error)}`, "error");
      else if (result.truncated && result.t_end)
        this.notify(t("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(result.t_end), s: this.btLimit }), "error");
      else if (blockErrors) this.notify(blockErrors, "error");
    } catch (err) {
      if (this.backtest === bt) this.backtest = { ...bt, loading: false };
      this.fail(err);
    }
  }

  private setLimit(s: number): void {
    this.btLimit = s;
    localStorage.setItem("yaac-btlimit", String(s));
  }

  private setCursor(tx: number): void {
    const bt = this.backtest;
    if (!bt?.result) return;
    this.backtest = { ...bt, cursor: tx, live: liveAt(bt.result, tx) };
    this.liveVersion++;
  }

  private pickPort(id: string, port: string, dir: "in" | "out"): void {
    const bt = this.backtest;
    const ed = this.editor;
    if (!bt?.result || !ed) return;
    const key = pickKey(ed.model.plan, id, port, dir);
    if (!(key in bt.result.series)) return this.notify(t("No values recorded for {key}", { key }), "error");
    if (!chartable(bt.result.series[key]) && !bt.keys.includes(key))
      return this.notify(t("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key }));
    this.backtest = { ...bt, keys: toggleKey(bt.keys, key) };
  }

  /** Legend names: block id and port, with the entity of input/output blocks. */
  private trendLabels(keys: string[]): Record<string, string> {
    const ed = this.editor;
    const out: Record<string, string> = {};
    for (const k of keys) {
      const [id] = k.split(".");
      const b = ed?.model.block(id);
      const ent = b?.params.entity_id;
      // a readable name first (entity name, block note, block type title), the technical id behind it
      const friendly = typeof ent === "string" && ent ? this.hass?.states?.[ent]?.attributes?.friendly_name : undefined;
      const note = b?.comment?.split("\n")[0].trim();
      const title = b ? ed?.model.catalog.get(b.type)?.title : undefined;
      const name = (typeof friendly === "string" && friendly) || note || title;
      out[k] = name ? `${name} (${k})` : typeof ent === "string" && ent ? `${k} (${ent})` : k;
    }
    return out;
  }

  private renderTrend() {
    const bt = this.backtest;
    if (!bt) return "";
    const res = bt.result;
    const notes: string[] = [];
    if (res?.missing.length) notes.push(t("No history: {ids}", { ids: res.missing.join(", ") }));
    for (const [id, why] of Object.entries(res?.assumed ?? {})) notes.push(`${id}: ${assumedText(why)}`);
    const outs = Object.keys(res?.writes ?? {});
    const writes = outs.map((o) => `${o}: ${writeCount(res!, o)}`).join(" · ");
    return html`<div class="trend">
      <div class="trend-bar">
        ${RANGES.map(
          (r) => html`<button class=${bt.range === r.id ? "on" : ""} ?disabled=${bt.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`,
        )}
        <button title=${t("Run again (current plan state)")} ?disabled=${bt.loading} @click=${() => this.goBacktest()}>${icon("play", 14)}</button>
        <select title=${t("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${bt.loading}
          @change=${(e: Event) => this.setLimit(Number((e.target as HTMLSelectElement).value))}>
          ${LIMITS.map((s) => html`<option value=${s} ?selected=${s === this.btLimit}>${t("max. {s} s", { s })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (name) => {
          this.btScenario = name;
          void this.goBacktest();
        }, bt.loading)}
        ${bt.loading ? html`<span class="muted">${t("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${res ? html`<span class="muted" title=${t("Values the outputs would have written (nothing is written)")}>${t("Writes")}: ${writes || "–"}</span>` : ""}
        ${notes.length ? html`<span class="chip warn" title=${notes.join("\n")}>${icon("warning", 12)} ${notes.length}</span>` : ""}
      </div>
      <yaac-trend .result=${res} .keys=${bt.keys} .labels=${this.trendLabels(bt.keys)} .cursor=${bt.cursor}
        @yaac-cursor=${(e: CustomEvent<{ t: number }>) => this.setCursor(e.detail.t)}></yaac-trend>
    </div>`;
  }

  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  private drillInto(id: string): void {
    const top = this.drill.at(-1)?.editor ?? this.editor;
    const b = top?.model.block(id);
    if (!this.live || !top || !b || !isInstance(b.type)) return;
    const bt = this.blockTypes.find((x) => instanceType(x.id) === b.type);
    if (!bt) return this.notify(t("Block type {id} not found", { id: b.type }), "error");
    const path = this.drill.length ? `${this.drill.at(-1)!.id}/${id}` : id;
    const wired = new Set(top.model.plan.wires.filter((w) => w.to[0] === id).map((w) => w.to[1]));
    const { plan, fed } = instanceSheet(bt, b, wired);
    const ed = new Editor(plan, new Map(this.editor!.model.catalog));
    this.drill = [...this.drill, { id: path, name: bt.name, editor: ed, fed }];
    void this.updateComplete.then(() => this.canvas?.fit());
  }

  /** Live state of the shown drill level (recomputed when the live state changes). */
  private drillLive(): LiveState | undefined {
    const d = this.drill.at(-1);
    const live = this.live;
    if (!d || !live) return live;
    const s = this.scoped;
    if (s && s.live === live && s.prefix === d.id && s.version === live.version) return s.view;
    const instances = d.editor.model.plan.blocks
      .filter((b) => isInstance(b.type))
      .map((b) => ({ id: b.id, outputs: this.blockTypes.find((x) => instanceType(x.id) === b.type)?.outputs ?? [] }));
    const view = scopeLive(live, d.id, instances);
    this.scoped = { live, prefix: d.id, version: live.version, view };
    return view;
  }

  private renderCrumbs() {
    if (!this.drill.length) return "";
    const ed = this.editor!;
    return html`<div class="crumbs">
      <a @click=${() => (this.drill = [])}>${ed.model.plan.name || ed.model.plan.id}</a>
      ${this.drill.map((d, i) => html`<span>›</span>${i === this.drill.length - 1
        ? html`<b title=${d.id}>${d.id.split("/").at(-1)} (${d.name})</b>`
        : html`<a title=${d.id} @click=${() => (this.drill = this.drill.slice(0, i + 1))}>${d.id.split("/").at(-1)} (${d.name})</a>`}`)}
      <span class="ro">${t("read-only")}</span>
      <button title=${t("Back (Esc)")} @click=${() => (this.drill = this.drill.slice(0, -1))}>×</button>
    </div>`;
  }

  private async setForce(block: string, port: string, value: Value): Promise<void> {
    const ed = this.editor;
    if (!ed || !this.live) return;
    try {
      const sim = this.sim;
      let forces: Record<string, Value>;
      if (sim) {
        const res = await this.api!.simSet(sim.session, simSetFor(ed.model.block(block)?.type, block, port, value));
        sim.setInfo(res.sim);
        forces = res.forces;
      } else forces = await this.api!.force(ed.model.plan.id, block, port, value);
      // apply immediately, the next live diff confirms it
      const live = this.live;
      if (!live) return;
      live.apply({ forces, removed: { forces: [...live.forces.keys()].filter((k) => !(k in forces)) } });
      this.liveVersion = live.version;
    } catch (err) {
      this.fail(err);
    }
  }

  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  private async setHand(block: string, port: string, change: HandChange): Promise<void> {
    const ed = this.editor;
    if (!ed || this.sim) return;
    if (ed.history.dirty) return this.notify(t("Save first: manual mode changes the saved plan"), "error");
    try {
      const res = await this.api!.hand(ed.model.plan.id, block, port, change);
      const b = ed.model.block(block);
      ed.model.plan.rev = res.rev;
      if (b) {
        const hands = { ...b.hand };
        if (res.hand) hands[port] = res.hand;
        else delete hands[port];
        if (Object.keys(hands).length) b.hand = hands;
        else delete b.hand;
      }
      this.requestUpdate();
      (this.shadowRoot?.querySelector("yaac-canvas") as LitElement | null)?.requestUpdate();
      this.notify(res.hand?.on ? t("{port} in manual mode", { port: `${block}.${port}` }) : t("{port} back to automatic", { port: `${block}.${port}` }));
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  private async releaseAll(): Promise<void> {
    const live = this.live;
    if (!live) return;
    for (const key of [...live.forces.keys()]) {
      const i = key.lastIndexOf(".");
      await this.setForce(key.slice(0, i), key.slice(i + 1), null);
    }
  }

  private async toggleEnabled(): Promise<void> {
    const ed = this.editor;
    const summary = this.plans.find((p) => p.id === ed?.model.plan.id);
    if (!ed || !summary) return;
    try {
      const res = await this.api!.enablePlan(summary.id, !summary.enabled);
      ed.model.plan.enabled = res.enabled;
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  private async tuneBlock(id: string): Promise<void> {
    const ed = this.editor;
    const b = ed?.model.block(id);
    if (!ed || !b || !this.live) return;
    if (this.sim) {
      try {
        await this.api!.simSet(this.sim.session, { action: "set_params", block_id: id, params: b.params });
        this.notify(t("{id}: applied in the simulation (save to keep it)", { id }));
      } catch (err) {
        ed.undo();
        this.fail(err);
      }
      this.requestUpdate();
      return;
    }
    try {
      const res = await this.api!.tune(
        ed.model.plan.id,
        id,
        { params: b.params, comment: b.comment ?? "", expose: b.expose ?? {}, hand: b.hand ?? {}, retain: b.retain !== false },
        ed.model.plan.rev,
      );
      ed.model.plan.rev = res.rev;
      ed.history.markSaved();
      this.notify(res.live ? t("{id}: applied (live)", { id }) : t("{id}: applied, plan restarted", { id }));
      await this.refresh();
    } catch (err) {
      ed.undo();
      ed.history.markSaved();
      this.fail(err);
    }
    this.requestUpdate();
  }

  private editBlock(id: string | null, scenes = false): void {
    if (this.live && !this.sim && this.editor?.history.dirty)
      return this.notify(t("Unsaved changes: switch to edit mode and save first"), "error");
    if (id && this.editor?.model.block(id)) this.dialog = scenes ? { kind: "block", id, scenes: true } : { kind: "block", id };
  }

  /** Blinds demo of a BLINDS block (``id``; null: the selected one, else the first of the plan). */
  private openBlindsDemo(id: string | null): void {
    const ed = this.editor;
    if (!ed || this.typeEdit) return;
    const all = blindsBlocks(ed.model.plan);
    const pick = all.find((b) => b.id === id) ?? all.find((b) => b.id === ed.singleBlock) ?? all[0];
    if (!pick) return this.notify(t("This plan has no BLINDS block"), "error");
    // the plan as it is in the editor now; real devices only when it is the saved one
    const saved = this.plans.some((p) => p.id === ed.model.plan.id) && !ed.history.dirty;
    this.dialog = { kind: "blindsDemo", id: pick.id, plan: structuredClone(ed.model.plan), saved };
  }

  private closeDialog(): void {
    this.dialog = null;
    this.canvas?.focus();
  }

  private renderDialog() {
    const ed = this.editor;
    const d = this.dialog;
    if (!ed || !d) return "";
    if (d.kind === "history") {
      return html`<yaac-history-dialog .api=${this.api!} .planId=${ed.model.plan.id} .planName=${ed.model.plan.name}
        .viewing=${this.revView?.info.rev ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(e: CustomEvent<{ rev: number }>) => void this.showRevision(e.detail.rev)}
        @restore=${(e: CustomEvent<{ rev: number }>) => void this.restoreRevision(e.detail.rev)}></yaac-history-dialog>`;
    }
    if (d.kind === "blindsDemo") {
      return html`<yaac-blind-demo .api=${this.api!} .plan=${d.plan} .blindsId=${d.id} .catalog=${ed.model.catalog}
        .site=${siteOf(this.hass)} ?saved=${d.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    }
    if (d.kind === "refRename") {
      return html`<yaac-ref-rename-dialog .from=${d.from} .to=${d.to} .links=${d.links} .planId=${ed.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<RefInfo[]>) => {
          const renames = e.detail.map((r) => ({ plan_id: r.plan_id, block_id: r.block_id, from: d.from, to: d.to }));
          ed.updateBlock(d.id, d.patch, renames);
          this.closeDialog();
        }}></yaac-ref-rename-dialog>`;
    }
    if (d.kind === "signals") {
      return html`<yaac-signal-dialog .inputs=${signalInputs(ed.model.plan, ed.model.catalog)} .signals=${planSignals(ed.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<Record<string, SignalSpec>>) => this.applySignals(e.detail)}></yaac-signal-dialog>`;
    }
    if (d.kind === "scenarios") {
      return html`<yaac-scenario-dialog .scenarios=${planScenarios(ed.model.plan)} ?canSave=${!!this.sim?.session && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(e: CustomEvent<{ name: string }>) => void this.saveScenario(e.detail.name)}
        @delete=${(e: CustomEvent<{ name: string }>) => this.deleteScenario(e.detail.name)}></yaac-scenario-dialog>`;
    }
    if (d.kind === "plan") {
      return html`<yaac-plan-dialog .plan=${ed.model.plan} .groups=${[...new Set(this.plans.map((p) => p.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((p) => p.id === ed.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<PlanDialogResult>) => {
          const { sheetsOn, ...settings } = e.detail;
          ed.setPlanSettings(settings);
          ed.setSheetsOn(sheetsOn);
          this.closeDialog();
        }}></yaac-plan-dialog>`;
    }
    if (d.kind === "areaType") {
      const frame = ed.model.block(d.frame);
      const title = (frame?.comment ?? "").split(/\r?\n/)[0].trim();
      return html`<yaac-type-dialog mode="area" .typeName=${title} .taken=${this.blockTypes.map((x) => x.id)}
        .problems=${(meta: { id: string; name: string }) => areaAsType(ed.model, d.frame, meta).problems}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<TypeDialogResult>) => this.saveAreaAsType(d.frame, e.detail)}></yaac-type-dialog>`;
    }
    if (d.kind === "typeSettings") {
      const bt = this.blockTypes.find((x) => x.id === d.id);
      if (!bt) return "";
      return html`<yaac-type-dialog mode="edit" .typeId=${bt.id} .typeName=${bt.name} .desc=${bt.desc ?? ""}
        .usedBy=${[...(bt.used_by?.plans ?? []).map((p) => this.planName(p)), ...(bt.used_by?.types ?? [])]}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<TypeDialogResult>) => this.setTypeMeta(bt.id, e.detail)}></yaac-type-dialog>`;
    }
    const b = ed.model.block(d.id);
    const entry = b && entryOf(ed.model.catalog, b);
    if (!b || !entry) return "";
    const wired = new Set(ed.model.plan.wires.filter((w) => w.to[0] === b.id).map((w) => w.to[1]));
    const liveInputs: Record<string, number | undefined> = {};
    const liveOutputs: Record<string, Value | undefined> = {};
    if (this.live) {
      for (const w of ed.model.plan.wires.filter((x) => x.to[0] === b.id)) {
        const v = this.live.value(w.from[0], w.from[1]);
        if (typeof v === "number") liveInputs[w.to[1]] = v;
      }
      for (const port of Object.keys(entry.outputs)) liveOutputs[port] = this.live.value(b.id, port);
    } else if (this.hass) {
      // edit mode: inputs fed by an HA entity (IN_REAL) show its current value (curve crosshair)
      for (const port of wired) {
        const v = offlineInput(ed.model.plan, b.id, port, this.hass.states as HaStates);
        if (v !== undefined) liveInputs[port] = v;
      }
    }
    return html`<yaac-block-dialog .block=${b} .planId=${ed.model.plan.id} .centralLoad=${(d: string, p: string, k: string) => this.api!.centralCandidates(d, p, k)} .calendarApi=${this.api} .planLoad=${(id: string) => this.api!.getPlan(id)} .scenePreview=${this.api ? (plan: string, block: string, level: PreviewLevel | null) => this.api!.lampPreview(plan, block, level) : undefined} .regGet=${this.hass ? (entity: string) => this.hass!.callWS({ type: "config/entity_registry/get", entity_id: entity }) : undefined} ?liveMode=${!!this.live} ?readOnly=${this.planLocked} @unlock=${() => this.toggleLock()} ?openScenes=${!!d.scenes}
      .sceneClearLearned=${this.live ? (sc?: number, lp?: string) => this.api!.sceneClearLearned(ed.model.plan.id, b.id, sc, lp) : undefined} .quickTitles=${houseModeTitles(ed.model.plan)} .refNames=${entry.category === "jump" ? jumpNames(ed.model.plan) : refNames(ed.refs)} .entry=${entry} .wired=${wired} .states=${this.hass?.states ?? {}} .baseUrl=${this.hass?.hassUrl?.("") ?? ""} .liveInputs=${liveInputs} .liveOutputs=${liveOutputs} .site=${siteOf(this.hass)} .cfgSchema=${blockCfgSchema(entry, ed.model.catalog)}
      .codePolicy=${this.codePolicy} .codeCheck=${(params: Record<string, Value>) => this.api!.codeCheck(params)}
      .idError=${this.live ? undefined : (id: string) => blockIdError(ed.model, b.id, id)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => (this.dialog = { kind: "areaType", frame: b.id })}
      @central-jump=${(ev: CustomEvent<{ plan: string; sheet: string; block: string }>) => void this.jumpCentralTarget(ev.detail)}
      @edit-type=${() => {
        this.closeDialog();
        void this.openType(b.type.slice(USER_PREFIX.length));
      }}
      @close=${() => this.closeDialog()}
      @apply=${(e: CustomEvent<BlockDialogResult>) => {
        const from = String(b.params.name ?? "");
        const to = String(e.detail.params?.name ?? from);
        const links = to !== from ? linkedRefInputs(ed.refs, ed.model.plan, b.id, from) : [];
        if (links.length) {
          this.dialog = { kind: "refRename", id: b.id, patch: e.detail, from, to, links };
          return;
        }
        const changed = ed.updateBlock(b.id, e.detail, [], e.detail.portMap);
        this.closeDialog();
        // the events live in the plan: applying the dialog does not save it
        if (changed && b.type === "DATE_PLAN") this.notify(t("Calendar changed. The plan still has to be saved."));
        if (changed && this.live) void this.tuneBlock(b.id);
      }}></yaac-block-dialog>`;
  }

  /** Marker at a plan of the list: error or warnings (status the server already reports). */
  private renderPlanMark(p: PlanSummary) {
    const m = planMark(p);
    if (!m) return "";
    const title = m.kind === "error" ? statusTitle(p) || t("Error") : [statusTitle(p), m.count === 1 ? t("1 warning") : m.count ? t("{n} warnings", { n: m.count }) : ""].filter(Boolean).join("\n");
    return html`<span class="pmark ${m.kind}" title=${title} role="img" aria-label=${title}>${icon("warning", 12)}${m.count > 1 ? m.count : ""}</span>`;
  }

  /** Left navigator: Gruppe > Plan > Blätter. */
  private renderNav(drawer = false) {
    const ed = this.editor;
    const cur = ed?.model.plan.id;
    const list = [...this.plans];
    if (ed && !this.typeEdit && !list.some((p) => p.id === cur))
      list.push({ id: cur!, name: `${ed.model.plan.name} (${t("not saved yet")})`, group: ed.model.plan.group, enabled: false, rev: 0, status: "new", error: null, warnings: [] });
    if (!this.navOpen && !drawer)
      return html`<nav class="nav closed"><button class="navbtn" title=${t("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${t("Plans")}</span></nav>`;
    const online = !!this.live;
    const filtering = !!this.navFilter.trim();
    const shown = filterPlanTree(planTree(list), this.navFilter, sheetsOf, (p) => (p.id === cur ? ed!.model.plan.name : p.name) || p.id);
    const hit = (name: string) => !filtering || foldText(name).includes(foldText(this.navFilter.trim()));
    const types = this.blockTypes.filter((bt) => hit(bt.name || bt.id));
    const deleted = this.deleted.filter((d) => hit(d.name));
    const dragged = list.find((p) => p.id === this.dragPlan);
    const planTarget = (p: PlanSummary): NavTarget => ({
      kind: "plan", plan: p, current: p.id === cur, saved: this.plans.some((s) => s.id === p.id), online,
    });
    return html`<nav class="nav ${drawer ? "drawer" : ""}" @contextmenu=${(e: MouseEvent) => this.openNavMenu(e, { kind: "empty" })}
        @click=${drawer ? this.drawerClick : null}>
      <div class="navhead"><span title=${ledLegend()}>${t("Plans")}</span>${drawer
        ? html`<button class="navbtn" title=${t("Close")} @click=${() => (this.navDrawer = false)}>✕</button>`
        : html`<button class="navbtn" title=${t("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${icon("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${t("Search plans")} .value=${this.navFilter}
        @input=${(e: Event) => (this.navFilter = (e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === "Escape" && this.navFilter) {
            e.stopPropagation();
            this.navFilter = "";
          }
        }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${filtering && !shown.tree.length && !types.length && !deleted.length ? html`<div class="navnone">${t("No plans found")}</div>` : ""}
      ${shown.tree.map(
        (g) => keyed(filtering, html`<details open class=${this.dropGroup === g.group ? "drop" : ""}
            @dragover=${(e: DragEvent) => {
              if (!dragged || dropTarget(dragged, g.group) === null) return;
              e.preventDefault();
              e.dataTransfer!.dropEffect = "move";
              this.dropGroup = g.group;
            }}
            @dragleave=${(e: DragEvent) => {
              if (!(e.currentTarget as Element).contains(e.relatedTarget as Node | null) && this.dropGroup === g.group) this.dropGroup = "";
            }}
            @drop=${(e: DragEvent) => {
              e.preventDefault();
              void this.dropOnGroup(g.group);
            }}>
          <summary @contextmenu=${(e: MouseEvent) => this.openNavMenu(e, { kind: "group", group: g.group })}>${this.renaming?.kind === "group" && this.renaming.key === g.group
            ? this.renameInput(g.group, (v) => this.renameGroup(g.group, v))
            : t(g.group)}</summary>
          ${g.plans.map((p) => {
            const on = p.id === cur;
            const only = shown.sheets.get(p.id);
            const sheets = (on ? ed!.sheets : sheetsOf(p)).filter((s) => !only || only.has(s.id));
            const name = (on ? ed!.model.plan.name : p.name) || p.id;
            const editing = this.renaming?.kind === "plan" && this.renaming.key === p.id;
            return html`<div class="plan ${on ? "on" : ""} ${this.dragPlan === p.id ? "dragging" : ""}" title=${statusTitle(p) || t(STATUS_TEXT[p.status] ?? p.status)}
                draggable=${editing || drawer ? "false" : "true"}
                @dragstart=${(e: DragEvent) => {
                  e.dataTransfer!.setData("application/x-yaac-plan", p.id);
                  e.dataTransfer!.effectAllowed = "move";
                  this.navCtx = null;
                  this.dragPlan = p.id;
                }}
                @dragend=${() => (this.dragPlan = this.dropGroup = "")}
                @click=${() => !on && !editing && this.open(p.id)}
                @dblclick=${() => (this.renaming = { kind: "plan", key: p.id })}
                @contextmenu=${(e: MouseEvent) => this.openNavMenu(e, planTarget(p))}>
                <span class="led ${p.status}"></span>${editing ? this.renameInput(name, (v) => this.renamePlan(p.id, v)) : name}${this.renderPlanMark(p)}</div>
              ${sheets.length > 1 || on || only
                ? sheets.map(
                    (s) => html`<div class="sheet ${on && ed!.sheet === s.id ? "on" : ""} ${sheetOn(s) ? "" : "off"}"
                      title=${sheetOn(s) ? sheetLabel(s.name) : `${sheetLabel(s.name)}: ${t("switched off, stopped")}`}
                      @contextmenu=${(e: MouseEvent) => this.openNavMenu(e, on ? this.sheetTarget(ed!, s) : planTarget(p))}
                      @click=${() => this.gotoSheet(p.id, s.id)}>${sheetLabel(s.name)}${sheetOn(s) ? "" : html`<span class="offb">${t("off")}</span>`}</div>`,
                  )
                : ""}`;
          })}</details>`),
      )}
      ${deleted.length
        ? html`<details class="deleted" ?open=${deleted.length <= 5 || filtering}>
            <summary>${icon("trash", 13)}<span>${t("Deleted plans")}</span><span class="cnt">${deleted.length}</span></summary>
            ${deleted.map(
              (d) => html`<div class="plan del" title=${`${t("Revision {rev}, deleted {time}", { rev: d.rev, time: formatTime(d.archived) })}${d.by ? ` (${d.by})` : ""}\n${t("Click to restore")}`}
                @click=${() => this.restoreDeleted(d)}><span class="led"></span>${d.name}</div>`,
            )}</details>`
        : ""}
      ${types.length
        ? html`<details open class="types">
            <summary>${t("My blocks")}</summary>
            ${types.map((bt) => {
              const on = this.typeEdit?.id === bt.id;
              const users = bt.used_by?.plans.length ?? 0;
              return html`<div class="plan ${on ? "on" : ""}" title=${`${bt.desc || bt.id}\n${users === 1 ? t("Used by 1 plan") : t("Used by {n} plans", { n: users })}`}
                @click=${() => !on && this.openType(bt.id)}
                @contextmenu=${(e: MouseEvent) => this.openNavMenu(e, { kind: "type", type: bt, current: on })}>
                <span class="led type"></span>${bt.name || bt.id}</div>`;
            })}</details>`
        : ""}
      ${dragged
        ? html`<div class="newgroup ${this.dropGroup === NEW_GROUP ? "drop" : ""}"
            @dragover=${(e: DragEvent) => {
              e.preventDefault();
              this.dropGroup = NEW_GROUP;
            }}
            @dragleave=${() => this.dropGroup === NEW_GROUP && (this.dropGroup = "")}
            @drop=${(e: DragEvent) => {
              e.preventDefault();
              void this.dropOnGroup(NEW_GROUP);
            }}>+ ${t("Drop here for a new group")}</div>`
        : ""}
      </div>
      <div class="ledlegend"><span class="led running"></span>${t("running")}<span class="led"></span>${t("off")}</div>
    </nav>`;
  }

  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  private renameInput(value: string, commit: (v: string) => void) {
    let done = false;
    const finish = (v: string | null) => {
      if (done) return;
      done = true;
      this.renaming = null;
      if (v !== null && v.trim() && v.trim() !== value) commit(v.trim());
    };
    return html`<input class="ren" .value=${value} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(e: Event) => e.stopPropagation()} @dblclick=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === "Enter") finish((e.target as HTMLInputElement).value);
        else if (e.key === "Escape") finish(null);
      }}
      @blur=${(e: Event) => finish((e.target as HTMLInputElement).value)} />`;
  }

  /** Bottom of the usable screen: above the system navigation bar (safe area), like the sheet tabs. */
  private viewBottom(): number {
    return window.innerHeight - (this.renderRoot.querySelector<HTMLElement>(".sab-probe")?.offsetHeight ?? 0);
  }

  private openNavMenu(e: MouseEvent, target: NavTarget): void {
    if ((e.target as Element).closest?.("input")) return;
    e.preventDefault();
    e.stopPropagation();
    // stays on screen on a phone (menu about 200 px wide, 30 px per item)
    const h = navMenu(target).length * 32 + 12;
    const x = Math.max(4, Math.min(e.clientX, window.innerWidth - 204));
    const y = e.clientY + h > this.viewBottom() - 8 ? Math.max(8, e.clientY - h) : e.clientY;
    this.navCtx = { x, y, target };
  }

  private renderNavMenu() {
    const m = this.navCtx;
    if (!m) return "";
    const close = (e: Event) => {
      e.preventDefault();
      this.navCtx = null;
    };
    return html`<div class="ctxback" @pointerdown=${(e: Event) => (this.swallowClick(), close(e))} @contextmenu=${close}></div>
      <div class="ctxmenu" role="menu" style="left:${m.x}px;top:${m.y}px"
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close(e)}>
        ${navMenu(m.target).map((i) =>
          i
            ? html`<button role="menuitem" class=${i.danger ? "danger" : ""} ?disabled=${i.disabled}
                @click=${() => void this.navAction(i.action, m.target)}>${t(i.label)}</button>`
            : html`<hr />`,
        )}
      </div>`;
  }

  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  protected updated(changed: PropertyValues<this>): void {
    this.rememberPlan();
    if (changed.has("renaming" as keyof YaacPanel) && this.renaming) {
      const input = this.renderRoot.querySelector<HTMLInputElement>(".nav input.ren");
      input?.focus();
      input?.select();
    }
    const nav = changed.has("navCtx" as keyof YaacPanel) && this.navCtx;
    const ref = changed.has("refCtx" as keyof YaacPanel) && this.refCtx;
    if (!nav && !ref) return;
    const menu = this.renderRoot.querySelector<HTMLElement>(".ctxmenu");
    if (!menu) return;
    const r = menu.getBoundingClientRect();
    if (r.right > innerWidth - 4) menu.style.left = `${Math.max(4, innerWidth - r.width - 4)}px`;
    const bottom = this.viewBottom();
    if (r.bottom > bottom - 4) menu.style.top = `${Math.max(4, bottom - r.height - 4)}px`;
    menu.querySelector<HTMLElement>("button:not([disabled])")?.focus();
  }

  private async navAction(action: NavAction, target: NavTarget): Promise<void> {
    this.navCtx = null;
    if (target.kind === "type") {
      if (action === "open") await this.openType(target.type.id);
      else if (action === "settings") this.dialog = { kind: "typeSettings", id: target.type.id };
      else if (action === "delete") await this.deleteType(target.type.id);
      return;
    }
    if (target.kind === "sheet") {
      const ed = this.editor;
      const id = target.sheet.id;
      if (!ed) return;
      if (action === "open") {
        ed.setSheet(id);
        this.fitSoon();
      } else if (action === "rename") this.renameSheet(ed, id);
      else if (action === "sheet-off" || action === "sheet-on") await this.setSheetOn(id, action === "sheet-on");
      else if (action === "delete" && !this.guardLock()) {
        const err = ed.removeSheet(id);
        if (err) this.notify(err, "error");
      }
      this.requestUpdate();
      return;
    }
    if (target.kind !== "plan") {
      if (action === "new") this.newPlan(target.kind === "group" ? storedGroup(target.group) : "");
      else if (action === "import") this.importFile();
      else if (action === "rename-group" && target.kind === "group") this.renaming = { kind: "group", key: target.group };
      return;
    }
    const { plan: p, current } = target;
    const data = async (): Promise<PlanData> => (current ? this.editor!.model.toJSON() : await this.api!.getPlan(p.id));
    try {
      switch (action) {
        case "open":
          return await this.open(p.id);
        case "rename":
          this.renaming = { kind: "plan", key: p.id };
          return;
        case "settings":
          if (!current) await this.open(p.id);
          if (this.editor?.model.plan.id === p.id) this.dialog = { kind: "plan" };
          return;
        case "versions":
          if (!current) await this.open(p.id);
          if (this.editor?.model.plan.id === p.id) this.dialog = { kind: "history" };
          return;
        case "duplicate":
          return this.loadUnsaved(duplicatePlan(await data(), this.plans.map((s) => s.id)), t("Copy created – save to create it"));
        case "export":
          return this.download(await data());
        case "enable":
        case "disable": {
          const res = await this.api!.enablePlan(p.id, action === "enable");
          if (current) this.editor!.model.plan.enabled = res.enabled;
          await this.refresh();
          return this.notify(res.enabled ? t("Plan enabled") : t("Plan disabled"));
        }
        case "delete":
          if (current) return await this.deleteCurrent();
          if (!(await this.confirmBox(deleteConfirm(p.name || p.id, p.status === "running"), true))) return;
          await this.api!.deletePlan(p.id);
          await this.refresh();
          return this.notify(t("Plan deleted"), "ok", this.undoDelete(p.id));
      }
    } catch (err) {
      this.fail(err);
    }
  }

  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  private async setMeta(id: string, meta: { name?: string; group?: string }): Promise<void> {
    const ed = this.editor;
    const current = ed?.model.plan.id === id ? ed : undefined;
    if (!this.plans.some((p) => p.id === id)) {
      current?.setPlanSettings(meta);
      return;
    }
    const res = await this.api!.setPlanMeta(id, meta);
    if (current) {
      // keep the editor in step so a later save neither conflicts nor reverts the change
      const plan = current.model.plan;
      if (meta.name !== undefined) plan.name = res.name;
      if (meta.group !== undefined) plan.group = res.group || undefined;
      plan.rev = res.rev;
    }
  }

  private async renamePlan(id: string, name: string): Promise<void> {
    try {
      await this.setMeta(id, { name });
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  private async renameGroup(from: string, to: string): Promise<void> {
    const ids = groupRenameIds(this.plans, from, to);
    const ed = this.editor;
    try {
      for (const id of ids) await this.setMeta(id, { group: storedGroup(to) });
      if (ed && !this.plans.some((p) => p.id === ed.model.plan.id) && shownGroup(ed.model.plan) === from)
        ed.setPlanSettings({ group: storedGroup(to) });
      await this.refresh();
    } catch (err) {
      this.fail(err);
      await this.refresh();
    }
  }

  private async dropOnGroup(group: string): Promise<void> {
    const id = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const p = this.plans.find((s) => s.id === id) ?? (this.editor?.model.plan.id === id ? this.editor.model.plan : undefined);
    if (!p) return;
    if (group === NEW_GROUP) {
      const name = (await this.promptBox({ title: t("New group"), body: t("Name of the new group"), ok: t("Create") }, ""))?.trim();
      if (!name) return;
      group = name;
    }
    const to = dropTarget(p, group);
    if (to === null) return;
    try {
      await this.setMeta(id, { group: to });
      await this.refresh();
      this.notify(t("“{name}” moved to {group}", { name: p.name || id, group: t(to || DEFAULT_GROUP) }));
    } catch (err) {
      this.fail(err);
    }
  }

  /** HA log entries naming entities of the open plan (all sheets). */
  private get logHits(): PlanLogHit[] {
    const ed = this.editor;
    return ed ? planLog(this.haLog, ed.model.plan.blocks) : [];
  }

  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  private renderLog() {
    const ed = this.editor;
    if (!ed) return "";
    const hits = this.logHits;
    const id = ed.model.plan.id;
    const seen = this.logSeen[id] ?? 0;
    const fresh = unseenCount(hits, seen);
    const level = worstLevel(fresh ? hits.filter((h) => h.entry.timestamp > seen) : hits);
    const cls = fresh ? (level === "ERROR" || level === "CRITICAL" ? "error" : "warning") : "seen";
    const tab = this.logTab;
    return html`<button class="logbtn ${cls}" title=${t("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${icon(fresh ? "warning" : "list")}
        ${fresh ? html`<span class="n"><span>${fresh}</span></span>` : hits.length ? html`<span>${hits.length}</span>` : ""}</button>
      ${this.logOpen
        ? html`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${tab === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${t("Events")}</button>
                <button class=${tab === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${t("Home Assistant log")}${hits.length ? ` (${hits.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${tab === "events"
                ? html`<button title=${this.tail.paused ? t("Show the new entries and follow again") : t("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? t("Resume ({n} new)", { n: this.tail.pending }) : t("Pause")}</button>
                    <button title=${t("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${t("Clear")}</button>`
                : html`<button title=${t("Load the log again")} @click=${() => void this.loadLog()}>${t("Refresh")}</button>
                    <button ?disabled=${!fresh} @click=${() => this.markLogSeen(id, hits)}>${t("Mark as read")}</button>`}
              <button title=${t("Close")} @click=${() => this.toggleConsole(false)}>✕</button></header>
            ${tab === "events" ? this.renderEvents() : this.renderHaLog(hits, seen)}
          </div>`
        : ""}`;
  }

  private when(ts: number): string {
    const d = new Date(ts * 1000);
    return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString() : d.toLocaleString();
  }

  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  private renderEvents() {
    void this.evVersion;
    const f = this.evFilter;
    const all = this.tail.entries;
    const { plans, entities } = filterChoices(all);
    const names = new Map(this.plans.map((p) => [p.id, p.name || p.id]));
    const planName = (id: string) => names.get(id) ?? id;
    const shown = filterEvents(all, f);
    const MAX_SHOWN = 300;
    const set = (patch: Partial<EventFilter>) => (this.evFilter = { ...f, ...patch });
    const value = (e: Event) => (e.target as HTMLSelectElement).value;
    return html`<div class="evfilter">
        <select title=${t("Plan")} @change=${(e: Event) => set({ plan: value(e) })}>
          <option value="" ?selected=${!f.plan}>${t("All plans")}</option>
          ${plans.map((p) => html`<option value=${p} ?selected=${f.plan === p}>${planName(p)}</option>`)}
        </select>
        <select title=${t("Entity")} @change=${(e: Event) => set({ entity: value(e) })}>
          <option value="" ?selected=${!f.entity}>${t("All entities")}</option>
          ${entities.map((x) => html`<option value=${x} ?selected=${f.entity === x}>${x}</option>`)}
        </select>
        <select title=${t("Kind")} @change=${(e: Event) => set({ kinds: value(e) ? [value(e)] : [] })}>
          <option value="" ?selected=${!f.kinds.length}>${t("All kinds")}</option>
          ${EVENT_KINDS.map((k) => html`<option value=${k} ?selected=${f.kinds[0] === k}>${kindText(k)}</option>`)}
        </select>
      </div>
      ${shown.slice(0, MAX_SHOWN).map((e) => this.renderEvent(e, planName))}
      ${shown.length > MAX_SHOWN ? html`<div class="hint">${t("{n} older entries – narrow the filter to see them.", { n: shown.length - MAX_SHOWN })}</div>` : ""}
      <div class="hint">${all.length
        ? t("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.")
        : t("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }

  private renderEvent(e: EventEntry, planName: (id: string) => string) {
    const sev = severity(e);
    const target = eventTarget(e);
    return html`<div class="logitem ${sev}" title=${target?.block ? t("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(e)}>
        <div class="meta"><span class="lvl ${sev}">${kindText(e.kind)}</span><span>${this.when(e.ts)}</span>
          ${e.plan ? html`<span>${planName(e.plan)}</span>` : ""}</div>
        <div class="msg">${eventMessage(e)}${e.trigger ? html`<span class="trg"> ← ${triggerText(e.trigger)}</span>` : ""}</div></div>`;
  }

  private renderHaLog(hits: PlanLogHit[], seen: number) {
    const marked = (h: PlanLogHit) => {
      const parts: unknown[] = [];
      let rest = entryText(h.entry).trim();
      for (;;) {
        let at = -1;
        let ent = "";
        for (const e of h.entities) {
          const i = rest.indexOf(e);
          if (i >= 0 && (at < 0 || i < at)) [at, ent] = [i, e];
        }
        if (at < 0) break;
        parts.push(rest.slice(0, at), html`<mark>${ent}</mark>`);
        rest = rest.slice(at + ent.length);
      }
      parts.push(rest);
      return parts;
    };
    return html`${hits.map(
        (h) => html`<div class="logitem ${h.entry.timestamp > seen ? "new" : ""}" title=${t("Click to select the block")}
          @click=${() => this.showLogBlocks(h)}>
          <div class="meta"><span class="lvl ${h.entry.level.toUpperCase()}">${h.entry.level}</span>
            <span>${this.when(h.entry.timestamp)}</span>${(h.entry.count ?? 1) > 1 ? html`<span>${t("{n}×", { n: h.entry.count ?? 1 })}</span>` : ""}
            <span>${h.entry.name}</span></div>
          <div class="msg">${marked(h)}</div></div>`,
      )}
      <div class="hint">${t("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>`;
  }

  private toggleConsole(open = !this.logOpen): void {
    this.logOpen = open;
    if (open) void this.startEvents();
    else this.stopEvents();
  }

  private setLogTab(tab: "events" | "ha"): void {
    this.logTab = tab;
    localStorage.setItem("yaac-logtab", tab);
  }

  /** Live tail of the event log while the console is open. */
  private async startEvents(): Promise<void> {
    if (this.evUnsub || !this.api) return;
    try {
      this.evUnsub = await this.api.subscribeEvents((batch) => {
        this.tail.push(batch);
        this.evVersion++;
      });
      if (!this.logOpen) this.stopEvents();
    } catch (err) {
      this.fail(err);
    }
  }

  private stopEvents(): void {
    this.evUnsub?.();
    this.evUnsub = undefined;
  }

  private toggleEventPause(): void {
    if (this.tail.paused) this.tail.resume();
    else this.tail.pause();
    this.evVersion++;
  }

  private async clearEventLog(): Promise<void> {
    if (!(await this.confirmBox({ title: t("Delete all entries of the event log? This cannot be undone."), body: "", ok: t("Delete") }, true))) return;
    try {
      await this.api!.clearEvents();
      this.tail.clear();
      this.evVersion++;
    } catch (err) {
      this.fail(err);
    }
  }

  /** Open the plan of an event (if another one is open) and select its block. */
  private async showEvent(e: EventEntry): Promise<void> {
    const target = eventTarget(e);
    if (!target || !this.plans.some((p) => p.id === target.plan)) return;
    if (this.editor?.model.plan.id !== target.plan) await this.open(target.plan);
    const ed = this.editor;
    const block = target.block && ed?.model.plan.id === target.plan ? ed.model.block(target.block) : undefined;
    if (!ed || !block) return;
    ed.setSheet(sheetOf(ed.model.plan, block));
    ed.selection.set([block.id]);
    this.canvas?.focus();
  }

  private markLogSeen(id: string, hits: PlanLogHit[]): void {
    this.logSeen = { ...this.logSeen, [id]: Math.max(...hits.map((h) => h.entry.timestamp)) };
    localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }

  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  private showLogBlocks(h: PlanLogHit): void {
    const ed = this.editor;
    const first = ed && h.blocks.length ? ed.model.block(h.blocks[0]) : undefined;
    if (!ed || !first) return;
    const sheet = sheetOf(ed.model.plan, first);
    ed.setSheet(sheet);
    ed.selection.set(h.blocks.filter((b) => { const bl = ed.model.block(b); return !!bl && sheetOf(ed.model.plan, bl) === sheet; }));
    this.canvas?.focus();
  }

  private toggleNav(): void {
    this.navOpen = !this.navOpen;
    localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }

  /** Store the open plan and sheet (saved plans only) for the next page load. */
  private rememberPlan(): void {
    const ed = this.editor;
    if (!ed || !this.plans.some((p) => p.id === ed.model.plan.id)) return;
    const text = lastPlanText(ed.model.plan.id, ed.sheet);
    if (localStorage.getItem(LAST_PLAN_KEY) !== text) localStorage.setItem(LAST_PLAN_KEY, text);
  }

  private async gotoSheet(plan: string, sheet: string, block?: string): Promise<void> {
    if (this.editor?.model.plan.id !== plan) await this.open(plan);
    const ed = this.editor;
    if (!ed || ed.model.plan.id !== plan) return;
    ed.setSheet(sheet);
    if (block) ed.selection.set([block]);
    this.fitSoon();
  }

  private fitSoon(): void {
    requestAnimationFrame(() => this.renderRoot.querySelector<YaacCanvas>("yaac-canvas")?.fit());
  }

  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  private renderTabs(ed: Editor, online: boolean) {
    const counts = new Map<string, number>();
    for (const b of ed.model.plan.blocks) counts.set(sheetOf(ed.model.plan, b), (counts.get(sheetOf(ed.model.plan, b)) ?? 0) + 1);
    // the tab controls only in edit mode, not while online mode or a simulation is starting
    const editable = !online && !this.starting;
    const menu = ed === this.editor;
    return html`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${ed.sheets.map((s, i) => {
        const can = sheetTabActions(ed.model.plan, s.id, ed.sheet === s.id, editable);
        const tip = editable ? t("Click: show · double-click: rename · right-click: menu") : sheetLabel(s.name);
        return html`<div class="tab ${ed.sheet === s.id ? "on" : ""} ${this.dropSheet === s.id ? "drop" : ""} ${sheetOn(s) ? "" : "off"}"
          title=${sheetOn(s) ? tip : `${tip}\n${t("Switched off: the blocks do not run")}`}
          @click=${() => {
            ed.setSheet(s.id);
            this.fitSoon();
          }}
          @contextmenu=${(e: MouseEvent) => menu && this.openNavMenu(e, this.sheetTarget(ed, s))}
          @dblclick=${() => editable && this.renameSheet(ed, s.id)}>
          ${sheetLabel(s.name)}${sheetOn(s) ? "" : html`<span class="offb">${t("off")}</span>`}<span class="n">${counts.get(s.id) ?? 0}</span>
          ${editable && menu && ed.sheet === s.id
            ? html`<span class="tb more" role="button" aria-label=${t("Sheet menu")} title=${t("Sheet menu: rename, delete, switch off")}
                @click=${(e: MouseEvent) => this.openNavMenu(e, this.sheetTarget(ed, s))}>▾</span>`
            : ""}
          ${can.move
            ? html`<span class="tb" title=${t("Move left")} @click=${(e: Event) => this.sheetOp(e, () => i > 0 && ed.moveSheet(s.id, -1))}>‹</span>
                <span class="tb" title=${t("Move right")} @click=${(e: Event) => this.sheetOp(e, () => ed.moveSheet(s.id, 1))}>›</span>`
            : ""}
          ${can.remove
            ? html`<span class="tb del" title=${t("Delete empty sheet")} @click=${(e: Event) => this.sheetOp(e, () => {
                const err = ed.removeSheet(s.id);
                if (err) this.notify(err, "error");
              })}>×</span>`
            : ""}</div>`;
      })}
      ${!editable ? "" : html`<button title=${t("Add sheet")} @click=${() => {
        if (this.guardLock()) return;
        ed.addSheet();
        this.requestUpdate();
      }}>+</button>`}
      ${editable && ed.selection.size && ed.sheets.length > 1 && !this.selectionBarOn()
        ? this.renderMoveSelect(ed, "")
        : ""}
      ${this.renderLoad(ed)}
    </div>`;
  }

  /** Select that moves the selected blocks to another sheet (wires across sheets become jump marks, after asking). */
  private renderMoveSelect(ed: Editor, cls: string, label = "Move selection to …") {
    return html`<select class=${cls} title=${t("Move selection to another sheet")} @change=${async (e: Event) => {
      const to = (e.target as HTMLSelectElement).value;
      (e.target as HTMLSelectElement).value = "";
      if (this.guardLock()) return;
      const n = to ? ed.crossingCount(to) : 0;
      // wires that would connect sheets: offer jump marks (same behaviour as the wires)
      if (n && !(await this.confirmBox({ title: t("{n} wire(s) would connect sheets. Replace them with jump marks?", { n }), body: "", ok: t("Replace") }))) return;
      const err = to && ed.moveSelectionToSheet(to, n > 0);
      if (err) this.notify(err, "error");
      this.requestUpdate();
    }}>
      <option value="">${t(label)}</option>
      ${ed.sheets.filter((s) => s.id !== ed.sheet).map((s) => html`<option value=${s.id}>${sheetLabel(s.name)}</option>`)}
    </select>`;
  }

  /** The floating selection toolbar replaces the scattered selection actions on touch screens. */
  private selectionBarOn(): boolean {
    const ed = this.editor;
    const online = !!this.live || !!this.backtest || !!this.revView;
    return !!ed && (mq("(pointer: coarse)") || this.layout.size === "phone") && !online && !this.drill.length && !(this.lockable && this.locked);
  }

  /** The block library sheet is open: the selection bar would sit on top of it and shift it, so it waits. */
  private libSheetOpen(): boolean {
    return this.layout.drawers && this.libDrawer;
  }

  /** True while the floating selection bar is on screen (same conditions as renderSelectionBar). */
  private selectionBarVisible(): boolean {
    const ed = this.editor;
    if (!ed || ed.quickAdd || !this.selectionBarOn() || this.libSheetOpen()) return false;
    return selectionBarActions({ editable: true, blocks: ed.selection.size, wires: ed.wireSelection.size, sheets: ed.sheets.length }).length > 0;
  }

  /** Floating toolbar over the sheet tabs: edit, duplicate, move, delete for the selected blocks or wires. */
  private renderSelectionBar() {
    const ed = this.editor;
    if (!ed || ed.quickAdd || !this.selectionBarOn() || this.libSheetOpen()) return "";
    const acts = selectionBarActions({ editable: true, blocks: ed.selection.size, wires: ed.wireSelection.size, sheets: ed.sheets.length });
    if (!acts.length) return "";
    const run = (a: SelectionAction) => {
      if (a === "edit") this.editBlock(ed.singleBlock);
      else if (a === "duplicate") {
        const data = ed.copySelection();
        if (data) ed.paste(data);
      } else this.deleteSelected();
      this.requestUpdate();
    };
    return html`<div class="selbar" role="toolbar" aria-label=${t("Selection")}>
      ${acts.map((a) =>
        a === "move"
          ? this.renderMoveSelect(ed, "selmove", "Move to …")
          : html`<button class=${a === "delete" || a === "deleteWire" ? "danger" : ""} @click=${() => run(a)}>${t(SELECTION_BAR_LABELS[a])}</button>`,
      )}
    </div>`;
  }

  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  private renderLoad(ed: Editor) {
    const planId = ed.model.plan.id;
    const showPlan = ed === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim;
    const live = this.live?.load ?? null;
    const report = this.loadPoller.report;
    const m = loadBarModel(report, planId, showPlan, live);
    if (!m || !report) return "";
    return html`<span class="loadbar ${m.level}" title=${loadBarTooltip(report, planId, showPlan, live)}>
      ${m.plan === null ? "" : html`<span class="lp"><span class="lbl">${t("Plan")}</span> ${m.plan}</span>`}
      <span class="lt"><span class="lbl">${t("Total")}</span> ${m.total}</span><span class="unit">% CPU</span></span>`;
  }

  /** Context menu target of a sheet of the open plan. */
  private sheetTarget(ed: Editor, s: SheetData): NavTarget {
    const p = ed.model.plan;
    return {
      kind: "sheet",
      sheet: s,
      shown: ed.sheet === s.id,
      editable: ed === this.editor && !this.live && !this.backtest && !this.revView && !this.starting,
      toggle: ed === this.editor && !this.typeEdit && !this.revView,
      empty: !p.blocks.some((b) => sheetOf(p, b) === s.id),
      last: ed.sheets.length < 2,
    };
  }

  /**
   * Switch a sheet of the open plan off (its blocks stop as in a stopped plan) or back on. Edit mode:
   * an undoable change saved with the plan. Online: sent at once, applied without a restart.
   */
  private async setSheetOn(id: string, on: boolean): Promise<void> {
    const ed = this.editor;
    if (!ed || this.typeEdit || this.revView || this.guardLock()) return;
    if (this.sim || this.backtest || this.starting)
      return this.notify(t("Not during a simulation or backtest: stop it first"), "error");
    if (!this.live) {
      if (ed.setSheetOn(id, on)) this.notify(on ? t("Sheet switched on – save to apply it") : t("Sheet switched off – save to apply it"));
      this.requestUpdate();
      return;
    }
    if (ed.history.dirty) return this.notify(t("Unsaved changes: switch to edit mode and save first"), "error");
    if (!ed.setSheetOn(id, on)) return;
    try {
      const res = await this.api!.setSheets(ed.model.plan.id, ed.sheets, ed.model.plan.rev);
      ed.model.plan.rev = res.rev;
      ed.history.markSaved();
      this.notify(on ? t("Sheet switched on (live)") : t("Sheet switched off (live)"));
      await this.refresh();
    } catch (err) {
      ed.undo();
      ed.history.markSaved();
      this.fail(err);
    }
    this.requestUpdate();
  }

  /** Banner over the canvas while the shown sheet is switched off. */
  private renderSheetOff() {
    const ed = this.editor;
    if (!ed || this.revView || this.drill.length || this.typeEdit) return "";
    const s = ed.sheets.find((x) => x.id === ed.sheet);
    if (!s || sheetOn(s)) return "";
    return html`<div class="crumbs sheetoff" role="status">
      <span class="offb">${t("off")}</span>
      <span>${t("This sheet is switched off: its blocks do not run, as if the plan were stopped.")}</span>
      <button class="txt" @click=${() => void this.setSheetOn(s.id, true)}>${t("Switch sheet on")}</button>
    </div>`;
  }

  private async renameSheet(ed: Editor, id: string): Promise<void> {
    if (this.guardLock()) return;
    const cur = ed.sheets.find((s) => s.id === id);
    const name = await this.promptBox({ title: t("Rename sheet"), body: t("Sheet name"), ok: t("Rename") }, cur ? sheetLabel(cur.name) : "");
    if (name !== null && name !== (cur ? sheetLabel(cur.name) : "")) ed.renameSheet(id, name);
    this.requestUpdate();
  }

  private arrange(): void {
    if (this.guardLock()) return;
    const r = this.editor?.arrange();
    if (!r) return this.notify(t("Nothing to arrange"), "error");
    const swapped = r.swapped ? ` · ${t("inputs swapped on {n} blocks", { n: r.swapped })}` : "";
    this.notify(t("Arrangement {i}/{n}: {name}", { i: r.i + 1, n: r.n, name: t(r.name) }) + swapped);
    this.fitSoon();
  }

  /** Swap the wires on interchangeable inputs (+ × & ≥1 …) so that they do not cross; nothing moves. */
  private untangle(): void {
    if (this.guardLock()) return;
    const n = this.editor?.untangle();
    if (n === undefined) return;
    if (!n) return this.notify(t("No crossing wires on interchangeable inputs"));
    this.notify(t("Untangled: inputs swapped on {n} blocks", { n }));
  }

  private sheetOp(e: Event, fn: () => unknown): void {
    e.stopPropagation();
    if (this.guardLock()) return;
    fn();
    this.requestUpdate();
  }

  private notify(text: string, kind: "ok" | "error" = "ok", action: { label: string; run: () => void } | null = null): void {
    this.message = text;
    this.messageKind = kind;
    this.messageAction = action;
    clearTimeout(this.messageTimer);
    if (text) this.messageTimer = window.setTimeout(() => ((this.message = ""), (this.messageAction = null)), action ? 10000 : kind === "error" ? 8000 : 3000);
  }

  /** In-app confirm dialog (replaces the native one: it can say more and fits a phone). */
  private confirmBox(text: ConfirmText, danger = false): Promise<boolean> {
    return new Promise((resolve) => (this.ask = { text, danger, resolve: (v) => resolve(v === true) }));
  }

  /** Confirm before unsaved changes of the open plan are dropped (true when there are none). */
  private discardOk(): Promise<boolean> {
    if (!this.editor?.history.dirty) return Promise.resolve(true);
    return this.confirmBox({ title: t("Discard unsaved changes?"), body: t("Your changes to the open plan are not saved."), ok: t("Discard") }, true);
  }

  /** In-app prompt for a name; resolves to the text, or null when cancelled. */
  private promptBox(text: ConfirmText, value: string): Promise<string | null> {
    return new Promise((resolve) => {
      this.ask = { text, danger: false, input: value, resolve: (v) => resolve(typeof v === "string" ? v : null) };
      void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLInputElement>(".askbox input")?.focus());
    });
  }

  private answer(v: string | boolean): void {
    const a = this.ask;
    this.ask = null;
    a?.resolve(v);
  }

  private renderAsk() {
    const a = this.ask;
    if (!a) return "";
    const done = (v: string | boolean) => this.answer(v);
    const val = () => (this.renderRoot.querySelector<HTMLInputElement>(".askbox input")?.value ?? "").trim();
    return html`<div class="scrim ask-scrim" @click=${() => done(a.input === undefined ? false : (null as unknown as string))}></div>
      <div class="askbox" role="dialog" aria-label=${a.text.title}
        @keydown=${(e: KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === "Escape") done(a.input === undefined ? false : (null as unknown as string));
          else if (e.key === "Enter" && a.input !== undefined) done(val());
        }}>
        <h3>${a.text.title}</h3>
        ${a.text.body ? html`<p>${a.text.body}</p>` : ""}
        ${a.input !== undefined
          ? html`<input autocomplete="off" data-1p-ignore .value=${a.input} @focus=${(e: Event) => (e.target as HTMLInputElement).select()}>`
          : ""}
        <div class="askbtns">
          <button @click=${() => done(a.input === undefined ? false : (null as unknown as string))}>${t("Cancel")}</button>
          <button class=${a.danger ? "danger" : "primary"} @click=${() => done(a.input === undefined ? true : val())}>${a.text.ok}</button>
        </div>
      </div>`;
  }

  private fail(err: unknown): void {
    if (!(err instanceof ApiError)) return this.notify(String(err), "error");
    const text =
      err.code === "conflict"
        ? t("Conflict: the plan was changed elsewhere – please reload")
        : err.code === "empty_plan"
          ? t("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.")
          : err.errors.length && err.message !== err.errors.join("; ")
          ? `${serverText(err.message)}: ${err.errors.map(serverText).join("; ")}`
          : err.errors.length === 1
            ? serverText(err.errors[0])
            : serverText(err.message);
    this.notify(text, "error");
  }

  render() {
    const ed = this.editor;
    const id = ed?.model.plan.id;
    const summary = this.plans.find((p) => p.id === id);
    const status = summary?.status ?? "new";
    const online = !!this.live || !!this.backtest || !!this.revView; // live, backtest or an old revision: no editing
    const nForces = this.live?.forces.size ?? 0;
    const forceList = [...(this.live?.forces ?? new Map()).entries()].map(([k, v]) => `${k} = ${v}`).join("\n");
    const themeIcon = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    const phone = this.layout.size === "phone";
    const compact = this.layout.size !== "full";
    const drawers = this.layout.drawers;
    const saveButton = html`<button class="primary" title=${t("Save (Ctrl+S)")} ?disabled=${!ed || !!this.revView} @click=${() => this.save()}>
          ${icon("save")}<span class="label">${t("Save")}</span>${ed?.history.dirty ? html`<span class="dirty"></span>` : ""}
        </button>`;
    return html`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${drawers
          ? html`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${t("Plans")} @click=${() => {
              this.libDrawer = false;
              this.navDrawer = !this.navDrawer;
            }}>${icon("list", 20)}</button>`
          : ""}
        <button class="brand ${this.toolMenu?.brand ? "on" : ""}" title=${t("Simulation and backtest")} aria-haspopup="menu" @click=${(e: MouseEvent) => this.openBrandMenu(e)}><span class="logo">${icon("logo", 18)}</span><span>YAAC<span class="version">${version}</span></span></button>
        <div class="select">
          <select title=${t("Choose plan")} @change=${(e: Event) => this.open((e.target as HTMLSelectElement).value)}>
            ${this.plans.map(
              (p) => html`<option value=${p.id} ?selected=${p.id === id}>${(p.id === id ? ed!.model.plan.name : p.name) || p.id}</option>`,
            )}
            ${ed && !summary
              ? html`<option selected value="">${this.typeEdit ? `${t("Block type")}: ${ed.model.plan.name}` : `${ed.model.plan.name} (${t("not saved yet")})`}</option>`
              : ""}
          </select>
        </div>
        ${compact
          ? html`<button class="more ${this.toolMenu ? "on" : ""}" title=${t("More")} @click=${(e: MouseEvent) => this.openToolMenu(e)}>${icon("more", 20)}</button>`
          : html`<div class="group">
          <button title=${t("New plan")} ?disabled=${online} @click=${() => this.newPlan()}>${icon("file")}<span class="label">${t("New")}</span></button>
          <button title=${t("Duplicate")} ?disabled=${!ed || online || !!this.typeEdit} @click=${() => this.duplicate()}>${icon("copy")}</button>
          <button title=${t("Export as JSON")} ?disabled=${!ed || !!this.typeEdit} @click=${() => this.exportCurrent()}>${icon("download")}</button>
          <button title=${t("Import JSON")} ?disabled=${online} @click=${() => this.importFile()}>${icon("upload")}</button>
          <button title=${this.typeEdit ? t("Delete block type") : t("Delete plan")} ?disabled=${!ed || online}
            @click=${() => (this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent())}>${icon("trash")}</button>
          <button title=${this.typeEdit ? t("Block type settings") : t("Plan settings")} ?disabled=${!ed || online}
            @click=${() => !this.guardLock() && (this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" })}>${icon("gear")}</button>
          <button title=${t("Versions")} ?disabled=${!summary || !!this.typeEdit} @click=${() => (this.dialog = { kind: "history" })}>${icon("history")}</button>
        </div>
        <div class="group">
          <button title=${t("Undo (Ctrl+Z)")} ?disabled=${online ? !this.movable || !ed?.history.canUndoMove : !ed?.history.canUndo}
            @click=${() => this.undoRedo(false)}>${icon("undo")}</button>
          <button title=${t("Redo (Ctrl+Y)")} ?disabled=${online ? !this.movable || !ed?.history.canRedoMove : !ed?.history.canRedo}
            @click=${() => this.undoRedo(true)}>${icon("redo")}</button>
          <button title=${t("Properties (double-click, Enter)")} ?disabled=${online || !ed?.singleBlock}
            @click=${() => this.editBlock(ed?.singleBlock ?? null)}>${icon("sliders")}</button>
          <button title=${t("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${online || !ed}
            @click=${() => this.arrange()}>${icon("layout")}<span class="label">${t("Arrange")}</span></button>
          <button title=${t("Save selection as snippet")} ?disabled=${online || !ed?.selection.size}
            @click=${() => this.saveSnippet()}>${icon("snippet")}</button>
          ${ed && !this.typeEdit && blindsBlocks(ed.model.plan).length
            ? html`<button title=${t("Blinds demo: a simulated day of the blind automation")} ?disabled=${online}
                @click=${() => this.openBlindsDemo(null)}>${icon("sun")}<span class="label">${t("Blinds demo")}</span></button>`
            : ""}
          <button title=${t("Delete selection (Del)")} ?disabled=${online || !ed?.selection.size} @click=${() => this.deleteSelected()}>
            ${icon("trash")}
          </button>
        </div>`}
        ${phone
          ? html`<button class="uredo" title=${t("Undo")} aria-label=${t("Undo")} ?disabled=${online ? !this.movable || !ed?.history.canUndoMove : !ed?.history.canUndo}
                @click=${() => this.undoRedo(false)}>${icon("undo", 20)}</button>
              <button class="uredo" title=${t("Redo")} aria-label=${t("Redo")} ?disabled=${online ? !this.movable || !ed?.history.canRedoMove : !ed?.history.canRedo}
                @click=${() => this.undoRedo(true)}>${icon("redo", 20)}</button>
              ${saveButton}<span class="break"></span>`
          : ""}
        <div class="mode">
          <button class=${online ? "" : "on"} title=${t("Edit")} ?disabled=${!ed} @click=${() => {
            this.closeRevision();
            this.stopLive();
          }}>
            ${icon("edit")}<span class="label">${t("Edit")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" aria-pressed=${this.live && !this.sim ? "true" : "false"} ?disabled=${!ed || !summary}
            title=${summary
              ? onlineClick(!!this.live, !!this.sim) === "stop"
                ? t("Back to edit mode")
                : t("Online: live values, click an output to force it, drag blocks to move them")
              : this.typeEdit
                ? t("A block type runs inside the plans that use it")
                : t("Save the plan first")}
            @click=${() => {
              if (onlineClick(!!this.live, !!this.sim) === "stop") {
                this.closeRevision();
                this.stopLive();
              } else void this.goOnline();
            }}>${icon("play")}<span class="label">${t("Online")}</span></button>
        </div>
        ${summary && !this.typeEdit
          ? html`<button title=${summary.enabled ? t("Stop plan") : t("Start plan")} @click=${() => this.toggleEnabled()}>
              ${summary.enabled ? t("Stop") : t("Start")}</button>`
          : ""}
        <span class="spacer"></span>
        ${nForces
          ? html`<span class="chip forces" title="${forceList}\n${t("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${nForces === 1 ? t("1 force active") : t("{n} forces active", { n: nForces })}</span>`
          : ""}
        ${ed
          ? html`${this.typeEdit
                ? html`<span class="chip" title=${this.typeEdit.desc ?? ""}>${t("Block type")} · ${(this.typeEdit.used_by?.plans.length ?? 0) === 1 ? t("used by 1 plan") : t("used by {n} plans", { n: this.typeEdit.used_by?.plans.length ?? 0 })}</span>`
                : html`<span class="chip status ${status}" title=${statusTitle(summary)}
                    @click=${() => phone && this.notify(`${t(STATUS_TEXT[status] ?? status)}${statusTitle(summary) ? ` – ${statusTitle(summary)}` : ""}`)}><span class="led"></span><span class="txt">${t(STATUS_TEXT[status] ?? status)}</span></span>`}
              ${this.planWarnings().length
                ? html`<button class="chip warncount ${this.warnCtx ? "on" : ""}" aria-haspopup="menu"
                    title=${t("Plan warnings: click to show the block")}
                    aria-label=${this.planWarnings().length === 1 ? t("1 warning") : t("{n} warnings", { n: this.planWarnings().length })}
                    @click=${(e: MouseEvent) => this.openWarnings(e)}>${icon("warning", 14)}<span>${this.planWarnings().length}</span></button>`
                : ""}
              ${this.codePolicy && !this.codePolicy.code && codeBlockIds(ed.model.plan.blocks).length
                ? html`<span class="chip warn" title=${t("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${t("Python off")}</span>`
                : ""}
              <span class="chip count">${t("{n} blocks", { n: ed.model.plan.blocks.length })}</span>`
          : ""}
        ${this.lockable && !this.backtest && !this.revView
          ? html`<button class="lock ${this.locked ? "on" : ""}" title=${lockLabel(this.locked)} aria-label=${lockLabel(this.locked)} aria-pressed=${this.locked ? "true" : "false"}
              @click=${() => this.toggleLock()}>${icon(this.locked ? "lock" : "unlock", 20)}${this.locked ? html`<span class="locklbl">${t("Locked")}</span>` : ""}</button>`
          : ""}
        ${drawers && !online
          ? html`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${t("Add block")} aria-label=${t("Add block")} @click=${() => {
              this.navDrawer = false;
              if (!this.libDrawer && this.guardLock()) return;
              this.libDrawer = !this.libDrawer;
            }}>${icon("blocks", 20)}</button>`
          : ""}
        <button class=${this.view === "debug" ? "on" : ""} title=${t("Debug")} aria-pressed=${this.view === "debug" ? "true" : "false"}
          @click=${() => this.setView(this.view === "debug" ? "plans" : "debug")}>${icon("bug", 18)}</button>
        ${compact ? "" : html`<button title=${t(MODE_TEXT[this.themeMode])} @click=${() => this.toggleTheme()}>${icon(themeIcon)}</button>
          <span class="divider"></span>`}
        ${phone ? "" : saveButton}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(e: CustomEvent<{ id: string; port: string; dir: "in" | "out" }>) =>
          this.pickPort(e.detail.id, e.detail.port, e.detail.dir)} @yaac-force=${(e: CustomEvent<{ id: string; port: string; value: Value }>) =>
          this.setForce(e.detail.id, e.detail.port, e.detail.value)}
        @yaac-blinds-demo=${(e: CustomEvent<{ id: string }>) => this.openBlindsDemo(e.detail.id)}
        @yaac-edit-scenes=${(e: CustomEvent<{ id: string }>) => this.editBlock(e.detail.id, true)}
        @yaac-locked-edit=${() => this.lockedEdit()}
        @yaac-arrange=${() => this.arrange()}
        @yaac-untangle=${() => this.untangle()}
        @yaac-ref-jump=${(e: CustomEvent<{ id: string; x?: number; y?: number }>) => this.jumpRef(e.detail.id, e.detail.x, e.detail.y)}
        @yaac-central-jump=${(e: CustomEvent<{ id: string }>) => void this.jumpCentral(e.detail.id)}
        @yaac-tune=${(e: CustomEvent<{ id: string }>) => this.tuneBlock(e.detail.id)}
        @yaac-hand=${(e: CustomEvent<{ id: string; port: string; change: HandChange }>) =>
          this.setHand(e.detail.id, e.detail.port, e.detail.change)} @yaac-edit-block=${(e: CustomEvent<{ id: string }>) => this.editBlock(e.detail.id)}
        @yaac-debug-block=${(e: CustomEvent<{ id: string }>) => this.openDebugFor(e.detail.id)}
        @yaac-deleted=${(e: CustomEvent<{ blocks: number; wires: number }>) => this.notifyDeleted(e.detail.blocks, e.detail.wires)}
        @keydown=${(e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !this.revView) {
          e.preventDefault();
          void this.save();
        }
        if (e.key === "Escape" && this.drill.length) this.drill = this.drill.slice(0, -1);
        else if (e.key === "Escape" && this.revView) this.closeRevision();
      }}
        @yaac-drill=${(e: CustomEvent<{ id: string }>) => this.drillInto(e.detail.id)}>
        ${this.view === "debug"
          ? html`<yaac-debug-view .api=${this.api} @yaac-debug-close=${() => this.setView("plans")}></yaac-debug-view>`
          : html`${drawers ? "" : this.renderNav()}
        ${online || (drawers && !this.libDrawer) ? "" : html`<yaac-library class=${drawers ? "drawer" : ""} .drawer=${drawers} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => (this.libDrawer = false)}
          @yaac-block-insert=${(e: CustomEvent<{ type: string }>) => {
            if (this.guardLock()) return;
            this.libDrawer = false;
            this.swallowClick(); // the tap that follows must not land on the next-block search that opens
            this.canvas?.insertAtCenter(e.detail.type);
          }}
          @yaac-snippet-insert=${(e: CustomEvent<{ id: string }>) => {
            this.libDrawer = false;
            this.insertSnippet(e.detail.id);
          }}
          @yaac-snippet-delete=${(e: CustomEvent<{ id: string }>) => this.deleteSnippet(e.detail.id)}
          @yaac-type-open=${(e: CustomEvent<{ id: string }>) => this.openType(e.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${this.revView?.editor ?? this.drill.at(-1)?.editor ?? ed} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .selectionBar=${this.selectionBarOn()} .locked=${this.lockable && this.locked && !online} .sim=${!!this.sim} .movable=${this.movable} .fed=${this.drill.at(-1)?.fed ?? NO_FED}
            @yaac-snippet-inserted=${(e: CustomEvent<{ name: string; ids: string[] }>) => this.snippetInserted(e.detail.name, e.detail.ids)}></yaac-canvas>
          ${this.renderSelectionBar()}
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, true) : ed && !this.drill.length ? this.renderTabs(ed, online) : ""}
        </div>`}
        ${drawers && (this.navDrawer || (this.libDrawer && !online))
          ? html`<div class="scrim" @click=${() => (this.navDrawer = this.libDrawer = false)}></div>`
          : ""}
        ${drawers && this.navDrawer ? this.renderNav(true) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderWarnings()}${this.renderToolMenu()}
        ${this.renderAsk()}
        ${this.message
          ? html`<div class="toast ${this.messageKind} ${this.selectionBarVisible() ? "abovebar" : ""}">${this.message}${this.messageAction
              ? html`<button class="toastact" @click=${() => {
                  const run = this.messageAction!.run;
                  this.notify("");
                  run();
                }}>${this.messageAction.label}</button>`
              : ""}</div>`
          : ""}
      </div>`;
  }
}

defineOnce("yaac-panel", YaacPanel);
