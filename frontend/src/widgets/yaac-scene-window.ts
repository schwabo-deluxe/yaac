/**
 * Scene window of LIGHT_SCENE_MGR: a near full-screen dialog. Left the scenes, right the selected one: first "when does
 * it run" in plain words (by hand / automatically / on a schedule / not used, who it wins over), then its lamps.
 * A scheduled scene is an automation timeline: one shared time axis (clock, around sunset, after a start signal) and,
 * per lamp, a brightness lane and a colour lane with their own points (click to add, drag, double-click to remove,
 * shape per segment); the other scheduled scenes on the same lamp are drawn as ghosts, so overlaps and who wins are
 * visible. A scene without a time axis shows one static level per lamp. A live preview shows the edited level at the
 * real lamp. All logic is in model/scenes.ts, model/scene-card.ts and model/scene-lanes.ts; this file only draws and
 * wires. Emits ``save`` with ``{scenes, auto_scene}`` (JSON texts, as the matrix editor writes them) and ``close``.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import type { HassStates } from "../model/entities";
import {
  ANCHORS,
  PREVIEW_REFRESH_MS,
  PreviewThrottle,
  T_RANGE,
  addCycleColour,
  anchorOf,
  cardOf,
  colourCss,
  colourName,
  colourOf,
  duplicateScene,
  favColours,
  handModeOf,
  hexRgb,
  hsToRgb,
  QUICK_COLOURS,
  hsToWheel,
  overridesHand,
  parseClock,
  parseTimeText,
  patchCard,
  previewLevel,
  removeCycleColour,
  rgbToHs,
  sameColour,
  setCard,
  setCycleColour,
  setCyclePeriod,
  setHandMode,
  setOverrideHand,
  setSceneKey,
  setWindow,
  startCycle,
  timeText,
  wheelToHs,
  windowOf,
  windowToSun,
  type Anchor,
  type Card,
  type Colour,
  type PreviewLevel,
} from "../model/scene-card";
import {
  addLaneLamp,
  addLanePoint,
  appendLanePoint,
  axisOf,
  briArea,
  briAt,
  briSegments,
  clockTextOf,
  colourStops,
  drawBriOf,
  durationText,
  extendRange,
  fitRange,
  gapMiddle,
  ghosts,
  laneHit,
  lanesOf,
  lanesSpan,
  levelAt,
  modesOf,
  moveLanePoint,
  moveLanePointLinked,
  linkedIndex,
  placePointTimeLinked,
  panRange,
  placePointTime,
  prioOf,
  prioStep,
  removeLamp,
  removeLanePoint,
  rivalCounts,
  rivals,
  sceneSpan,
  setLaneBri,
  setLaneClock,
  otherLane,
  setLaneColour,
  setLaneOn,
  setLaneShape,
  setLanesAnchor,
  convertsTimes,
  localMinutes,
  thinLabels,
  setMode,
  snap,
  snapBri,
  snapTime,
  standing,
  stepPrio,
  ticks,
  transitionOf,
  zoomRange,
  type Ghost,
  type LaneName,
  type PlaceStatus,
  type Range,
  type Rival,
} from "../model/scene-lanes";
import {
  DEFAULT_PRIO,
  HOUSE_MODES,
  KEEP,
  KINDS,
  SHAPES,
  SUNSET_EST,
  addScene,
  autoText,
  columns,
  ctColor,
  isLearned,
  isLevel,
  lampsOf,
  learnedOf,
  levelFromState,
  levelText,
  moveScene,
  parseSet,
  parseTargetList,
  problems,
  removeScene,
  renameScene,
  rgbHex,
  scenesText,
  setCellState,
  setKind,
  setPrio,
  type BriPoint,
  type ColPoint,
  type HandMode,
  type Kind,
  type LampInfo,
  type Lanes,
  type Level,
  type Scene,
  type SceneSet,
  type Shape,
  uniqueSceneName,
} from "../model/scenes";
import { typedNumber } from "../model/typed-number";
import { installSelectOnFocus } from "../model/select-on-focus";
import { canRedo, canUndo, isDirty, newUndo, pushUndo, redo, undo, type Undo } from "../model/undo";
import type { PlanData, Value } from "../model/types";

/** "When does this scene run?": the kinds in plain words. */
const WHEN: Record<string, { title: () => string; text: () => string }> = {
  manual: {
    title: () => t("By hand"),
    text: () => t("You switch it on yourself: with the scene selector, a button or a scene in Home Assistant. It stays until you end it."),
  },
  auto: {
    title: () => t("Automatically"),
    text: () => t("Comes on by itself when someone is in the room and it is dark enough. Which scene that is depends on the house mode."),
  },
  time: {
    title: () => t("On a schedule"),
    text: () => t("Follows curves over time: by the clock, around sunset or after a trigger. Brightness and colour change slowly."),
  },
  base: {
    title: () => t("Not used"),
    text: () => t("Does nothing with the lamps. Use it to park a scene without deleting it."),
  },
};
/** Order of the choices (the common ones first). */
const WHEN_ORDER: readonly Kind[] = ["manual", "auto", "time", "base"];

const HOUSE_LABEL: Record<string, () => string> = {
  present: () => t("Present"),
  sleep: () => t("Sleeping"),
  guests: () => t("Guests"),
  away: () => t("Away"),
  vacation: () => t("Vacation"),
};

const ANCHOR_LABEL: Record<Anchor, () => string> = {
  clock: () => t("By the clock"),
  sunset: () => t("Around sunset"),
  trigger: () => t("After a trigger (e.g. motion)"),
};
const HAND_CHOICES: readonly HandMode[] = ["pause", "rebase"];
const HAND_LABEL: Record<HandMode, () => string> = {
  pause: () => t("Pause and ask"),
  rebase: () => t("Carry on from the hand value"),
};
const HAND_HELP: Record<HandMode, () => string> = {
  pause: () => t("The schedule pauses for this lamp until the room is empty or you resume it, and the lamp can ask whether to keep your change."),
  rebase: () =>
    t("The schedule goes on: from the value you set it glides to the next point of its curve, then it follows the curve again. Switching the lamp off by hand still pauses it."),
};
const ANCHOR_HELP: Record<Anchor, () => string> = {
  clock: () => t("The curves run at fixed clock times, the same every day."),
  sunset: () => t("The curves move with the sunset: 0 is the sunset, negative minutes are before it. A point can be pinned to a clock time."),
  trigger: () => t("The curves start once a day when the trigger comes, for example the first motion in the morning. The trigger is whatever is connected to the START input of the block."),
};

const SHAPE_LABEL: Record<Shape, () => string> = {
  linear: () => t("Evenly"),
  hold: () => t("Jump right away"),
  ease_in: () => t("Start slowly"),
  ease_out: () => t("End slowly"),
  smooth: () => t("Smooth"),
};

type ColourMode = "none" | "ct" | "hs" | "rgb";
const modeOf = (c: Colour | null): ColourMode => (!c ? "none" : "ct" in c ? "ct" : "hs" in c ? "hs" : "rgb");

/** Width of the lane headers (wide layout) and the lane heights in px. */
/** Taps on a lane are ignored this long after the point sheet closed (ms). */
const SHEET_CLOSE_MS = 450;
/** How long a toast stays (a finger needs longer to reach its Undo button). */
const TOAST_MS = 5000;
const TOAST_TOUCH_MS = 8000;
const HEAD_W = 184;
const BRI_H = 104;
const COL_H = 44;
const MINI_H = 30;
const RULER_H = 26;
const PAD_Y = 10;
/** Below this timeline width the lane headers sit above their lanes. */
const NARROW = 620;
const DOUBLE_MS = 350;
/** A pointer movement below this (px) is a tap, not a drag (fingers jitter more than mice). */
const DRAG_SLOP = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches ? 6 : 4;

/** A small arrow that points right (folded) or down (open). */
const chev = (open: boolean) => svg`<svg class="chev ${open ? "open" : ""}" viewBox="0 0 10 10" aria-hidden="true"><path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

interface Pick {
  lamp: string;
  lane: LaneName;
  i: number;
}

/** Geometry of the timeline of one render. */
interface Axis {
  anchor: Anchor;
  range: Range;
  w: number;
  X: (tt: number) => number;
  unX: (px: number) => number;
}

export class YaacSceneWindow extends LitElement {
  @property() scenes = "";
  @property() auto = "";
  @property() targets = "";
  @property({ attribute: false }) loadPlan: ((id: string) => Promise<PlanData>) | undefined;
  @property({ attribute: false }) states: HassStates = {};
  @property({ attribute: false }) status: Value | undefined;
  @property({ attribute: false }) clearLearned: ((scene?: number, lamp?: string) => Promise<void>) | undefined;
  /** Shows a level at the real lamp (null ends it); unset = no live preview possible. */
  @property({ attribute: false }) preview: ((plan: string, block: string, level: PreviewLevel | null) => Promise<void>) | undefined;
  /** Entity registry entry of a light (its recent colours); unset = no recent colours. */
  @property({ attribute: false }) regGet: ((entity: string) => Promise<unknown>) | undefined;
  /** The plan runs live: the live preview starts on. */
  @property({ type: Boolean }) live = false;

  @state() private draft: SceneSet | null = null;
  @state() private bad = false;
  @state() private selId = 0;
  @state() private active = "";
  @state() private pick: Pick | null = null;
  @state() private livePreview = false;
  @state() private plans: Record<string, PlanData | undefined> = {};
  @state() private favs: Record<string, ReturnType<typeof favColours>> = {};
  @state() private error = "";
  @state() private previewError = "";
  /** The shown part of the time axis (null = the whole scene). */
  @state() private view: Range | null = null;
  @state() private tlW = 0;
  /** Collapsed lamps (``lamp``) and lanes (``lamp/lane``) of the timeline; opened details of static lamps (``+lamp``). */
  @state() private folded = new Set<string>();
  /** Small screens: the scene list is folded while a scene is edited. */
  @state() private showList = false;
  @state() private setupOpen = true;
  /** Value tooltip next to a dragged point (viewport pixels). */
  @state() private tip: { x: number; y: number; text: string } | null = null;
  /** The ghost point where a click on a lane would add one (``t`` snapped, ``y`` in lane pixels). */
  @state() private hover: { lamp: string; lane: LaneName; t: number; y: number } | null = null;
  @state() private toast: { text: string; undo: boolean } | null = null;
  /** Why the typed time of the picked point was not taken (for the point ``key``). */
  @state() private timeMsg: { key: string; field: "t" | "at"; text: string; bad: string } | null = null;
  @state() private saved = false;
  @state() private probsOpen = false;
  /** A question over the window: discard the unsaved edits (Cancel / close) or delete a scene. */
  @state() private ask: { kind: "cancel" } | { kind: "delete"; id: number } | { kind: "axis"; id: number; anchor: Anchor } | null = null;
  /** A scene that was just added: its name field selects everything on focus (until it is renamed). */
  private freshId = 0;
  private askFocused = false;
  /** A scene was just added: the next render scrolls to its name field and focuses it. */
  private focusName = false;
  /** The state that was loaded or saved last (the Save button shows a dot while the draft differs). */
  private baseline: SceneSet | null = null;
  /** The shown time axis while it is automatic: kept as it is, only widened when a point leaves it (the ``Fit`` button resets it). */
  private frozen: { id: number; anchor: Anchor; range: Range } | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private savedTimer: ReturnType<typeof setTimeout> | null = null;
  private revealKey = "";
  /** Which time field of the editor the last typed time came from. */
  private timeField: "t" | "at" = "t";
  private loadedFor = "";
  /** Undo / redo of the edits of this session (the present state is the draft). */
  private hist: Undo<SceneSet> = newUndo<SceneSet>({ scenes: [], auto_scene: {} });
  /** Merge key of a slider that is being moved (set by the capturing input listener). */
  private inputKey: string | null = null;
  private dragSeq = 0;
  private opened = false;
  private throttles = new Map<string, PreviewThrottle>();
  private timer: ReturnType<typeof setInterval> | null = null;
  /** The point under the pointer; it only moves once the pointer left ``DRAG_SLOP`` px (a click or double-click does not nudge it). */
  private drag: (Pick & { pid: number; x: number; y: number; ox: number; oy: number; moved: boolean; link: number | null }) | null = null;
  /** Moving a point also moves the point of the other lane that sits at the same time. */
  @state() private linkLanes = true;
  private pan: { pid: number; x: number; from: Range } | null = null;
  private lastTap: { key: string; at: number } | null = null;
  /** No point is added before this time: the click / double-click that ends a removing double-tap lands on the lane. */
  private noAddUntil = 0;
  private hadPop = false;
  private ro: ResizeObserver | null = null;
  private observed: Element | null = null;

  static styles = css`
    :host { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center;
      background: color-mix(in srgb, #000 40%, transparent); font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text);
      --k-manual: var(--yaac-accent); --k-auto: var(--yaac-ok, #22c55e); --k-time: var(--yaac-real, #f59e0b); --k-base: var(--yaac-muted); }
    * { box-sizing: border-box; }
    .win { position: relative; display: flex; flex-direction: column; width: calc(100% - 24px); height: calc(100% - 24px - var(--yaac-sab, 0px)); border-radius: 14px;
      background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); overflow: hidden; }
    header { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--yaac-border); }
    header h2 { margin: 0; font-size: 16px; font-weight: 650; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(220px, 280px) 1fr; }
    .left { border-right: 1px solid var(--yaac-border); overflow: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0; background: var(--yaac-surface-2); }
    .right { scroll-padding-bottom: 16px; overflow: auto; overflow-anchor: none; scrollbar-gutter: stable; padding: 14px 16px 24px; display: flex; flex-direction: column; gap: 14px; min-height: 0; min-width: 0; }
    .right > * { flex: none; }
    footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 14px calc(10px + var(--yaac-sab, 0px)); border-top: 1px solid var(--yaac-border); }
    footer .grow { flex: 1; min-width: 0; }
    input[type="text"], input[type="number"], select { height: 32px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); min-width: 0; }
    input[type="number"] { width: 5.5em; appearance: textfield; -moz-appearance: textfield; }
    input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    input[type="number"].wide { width: 9em; }
    input[type="checkbox"] { width: 18px; height: 18px; margin: 0; flex: none; accent-color: var(--yaac-accent); }
    input[type="checkbox"]:not(:checked) { appearance: none; border: 2px solid var(--yaac-muted); border-radius: 4px; background: var(--yaac-surface); }
    .hint { min-height: 3em; }
    .stepper { display: inline-flex; align-items: center; gap: 3px; }
    .stepper input { width: 4.4em; text-align: center; }
    .stepper button { width: 32px; height: 32px; padding: 0; font-size: 16px; line-height: 1; }
    .fld { display: inline-flex; gap: 6px; align-items: center; color: var(--yaac-muted); }
    .sw.mini { width: 11px; height: 11px; vertical-align: -1px; }
    input[type="color"] { width: 42px; height: 30px; padding: 0; border: 1px solid var(--yaac-border); border-radius: 6px; background: none; }
    input[type="range"] { accent-color: var(--yaac-accent); flex: 1 1 8em; min-width: 6em; height: 28px; }
    input[type="range"].ct { background: linear-gradient(90deg, var(--ct0), var(--ct1)); border-radius: 8px; height: 14px; appearance: none; }
    input[type="range"].ct::-webkit-slider-thumb { appearance: none; width: 18px; height: 22px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    input[type="range"].ct::-moz-range-thumb { width: 14px; height: 18px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    button { height: 32px; padding: 0 10px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:hover:not(:disabled) { background: var(--yaac-surface-hover); }
    button:disabled { opacity: 0.6; cursor: default; border-style: dashed; }
    button.dim { opacity: 0.6; border-style: dashed; }
    button.on, button.primary, button.on:hover:not(:disabled), button.primary:hover:not(:disabled) { background: var(--yaac-accent); color: var(--yaac-accent-text, #fff); border-color: var(--yaac-accent); }
    button.icon { padding: 0; width: 32px; flex: none; }
    button.flat { border-color: transparent; background: none; }
    button.danger { color: var(--yaac-error); }
    :is(button, input, select, .when, .sitem, circle):focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    .seg { display: flex; flex-wrap: wrap; gap: 4px; max-width: 100%; }
    .seg button { white-space: nowrap; flex: 1 1 auto; }
    .muted { color: var(--yaac-muted); font-size: 12px; }
    .err { color: var(--yaac-error); font-size: 12px; }
    .row { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; }
    .row > label, label.chk { display: inline-flex; gap: 6px; align-items: center; color: var(--yaac-muted); min-height: 32px; }
    h3 { margin: 0; font-size: 13px; font-weight: 650; }
    .dot { width: 10px; height: 10px; border-radius: 50%; flex: none; background: var(--k); }
    .k-manual { --k: var(--k-manual); } .k-auto { --k: var(--k-auto); } .k-time { --k: var(--k-time); } .k-base { --k: var(--k-base); }

    /* scene list */
    .slist { display: flex; flex-direction: column; gap: 4px; }
    .sitem { display: grid; grid-template-columns: auto 1fr; gap: 2px 8px; align-items: center; border: 1px solid var(--yaac-border); border-radius: 8px; padding: 7px 9px;
      cursor: pointer; background: var(--yaac-surface); text-align: left; }
    .sitem.sel { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .sitem .name { font-weight: 600; font-size: 13px !important; height: auto !important; flex: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sitem .sub { grid-column: 2; color: var(--yaac-muted); font-size: 11px; line-height: 1.35; }
    .listbar { display: none; }
    .rchip { height: 26px; min-height: 0; padding: 0 8px; border-radius: 13px; font-size: 11.5px; white-space: nowrap; }
    .rchip[aria-expanded="true"] { border-color: var(--yaac-accent); }
    .rdetail { flex: 1 1 100%; display: flex; flex-direction: column; gap: 4px; padding: 4px 0; }
    .rdetail .tags { display: flex; flex-wrap: wrap; gap: 4px; }
    .rdetail .legend { color: var(--yaac-muted); font-size: 11px; line-height: 1.4; }
    .desc { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; color: var(--yaac-muted); font-size: 11.5px; line-height: 1.35; font-weight: 400; }
    .desc.open { -webkit-line-clamp: unset; line-clamp: unset; }
    button.tiny { padding-left: 0; height: 24px; min-height: 0; padding: 0 6px; font-size: 11.5px; }
    .lhead { display: flex; flex-direction: column; gap: 3px; align-items: flex-start; min-width: 0; }
    .scrim { position: absolute; inset: 0; z-index: 12; display: flex; align-items: center; justify-content: center; padding: 16px; background: color-mix(in srgb, #000 45%, transparent); }
    .askbox { width: min(360px, 100%); display: flex; flex-direction: column; gap: 14px; padding: 16px; border-radius: 12px; background: var(--yaac-surface); box-shadow: 0 12px 40px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .askbox p { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
    .askbtns { display: flex; gap: 8px; justify-content: flex-end; }
    .askbtns button { min-height: 40px; min-width: 96px; }
    button.solid-danger, button.solid-danger:hover:not(:disabled) { background: var(--yaac-error); border-color: var(--yaac-error); color: #fff; }
    .setup .head .acts { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .setup .head .name { flex: 1 1 12em; }
    footer .btn-cancel { min-width: 96px; flex: none; }
    footer .btn-save { min-width: 112px; flex: none; position: relative; }
    .dirtydot { position: absolute; top: -4px; right: -4px; width: 11px; height: 11px; border-radius: 50%; background: var(--yaac-real, #f59e0b); border: 2px solid var(--yaac-surface); }

    /* scene setup */
    .setup { display: flex; flex-direction: column; gap: 10px; }
    .name { flex: 1 1 12em; font-size: 15px !important; font-weight: 600; height: 34px !important; }
    .whens { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; }
    .when { display: flex; flex-direction: column; gap: 3px; align-items: flex-start; text-align: left; height: auto; padding: 8px 10px; border-radius: 10px; background: var(--yaac-surface);
      border: 1px solid var(--yaac-border); white-space: normal; }
    .when b { display: flex; align-items: center; gap: 6px; font-size: 13px; }
    .when span { color: var(--yaac-muted); font-size: 11.5px; line-height: 1.35; }
    .when.sel, .when.sel:hover:not(:disabled) { border-color: var(--k); box-shadow: 0 0 0 1px var(--k); background: color-mix(in srgb, var(--k) 9%, var(--yaac-surface)); }
    .boxes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 8px; align-items: start; }
    button.fold { display: inline-flex; gap: 6px; align-items: center; padding: 0 6px 0 2px; font-size: 13px; font-weight: 650; }
    .summary { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: center; font-size: 12.5px; color: var(--yaac-muted); }
    .chev { width: 10px; height: 10px; flex: none; transition: transform 0.12s; }
    .chev.open { transform: rotate(90deg); }
    @media (prefers-reduced-motion: reduce) { .chev { transition: none; } }
    .box { border: 1px solid var(--yaac-border); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; background: var(--yaac-surface); }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: inline-flex; gap: 6px; align-items: center; height: 32px; padding: 0 9px; border-radius: 13px; border: 1px solid var(--yaac-border); font-size: 12px; cursor: pointer; user-select: none; }
    .chip:has(input:checked) { background: color-mix(in srgb, var(--k-auto) 18%, transparent); border-color: var(--k-auto); }
    .chip input { margin: 0; }
    .rank { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 12.5px; line-height: 1.5; }
    .rank b { font-weight: 600; }
    .tag { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; line-height: 18px; padding: 0 7px; border-radius: 9px; white-space: nowrap;
      background: color-mix(in srgb, var(--k, var(--yaac-muted)) 16%, transparent); }
    .tag.loses { background: color-mix(in srgb, var(--yaac-error) 16%, transparent); }
    .tag.wins { background: color-mix(in srgb, var(--yaac-ok, #22c55e) 16%, transparent); }
    .badge { display: inline-block; padding: 0 6px; border-radius: 8px; font-size: 10px; background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); }

    /* timeline */
    .tl { display: flex; flex-direction: column; border: 1px solid var(--yaac-border); border-radius: 10px; overflow: hidden; background: var(--yaac-surface); }
    .tlrow { display: flex; align-items: stretch; border-top: 1px solid var(--yaac-border); }
    .tlrow.ruler { border-top: 0; position: sticky; top: -14px; z-index: 2; background: var(--yaac-surface-2); }
    .lh { flex: none; width: 184px; padding: 4px 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: 12px; border-right: 1px solid var(--yaac-border); background: var(--yaac-surface-2); min-width: 0; }
    .lh label.chk { min-width: 32px; justify-content: center; }
    .lh .lname { flex: 1; min-width: 0; font-weight: 600; }
    .lh .val { flex: 1 1 100%; color: var(--yaac-muted); font-size: 11px; }
    .lh button { height: 32px; min-height: 0; }
    .lh button.icon { width: 32px; }
    .lampbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 6px 8px; border-top: 1px solid var(--yaac-border); background: color-mix(in srgb, var(--yaac-surface-2) 60%, var(--yaac-surface)); }
    .lampbar:first-of-type { border-top: 0; }
    .lampbar .title { font-weight: 650; font-size: 13px; }
    .lampbar .grow { flex: 1; }
    .lampbar button { height: 32px; min-height: 0; }
    svg.lane { display: block; flex: 1; min-width: 0; touch-action: pan-y; user-select: none; background: var(--yaac-surface); }
    svg.rule { cursor: grab; touch-action: none; background: var(--yaac-surface-2); }
    .lane text, .rule text { fill: var(--yaac-muted); font-size: 10px; }
    .grid { stroke: var(--yaac-grid, var(--yaac-border)); stroke-width: 1; opacity: 0.45; }
    .grid.h { stroke-dasharray: 2 4; }
    .zero { stroke: var(--k-time); stroke-width: 1.5; opacity: 0.7; }
    .now { stroke: var(--yaac-error); stroke-width: 1; opacity: 0.7; }
    .line { fill: none; stroke: var(--yaac-accent); stroke-width: 2; stroke-linejoin: round; }
    .line.soft { stroke-dasharray: 5 4; opacity: 0.75; }
    .area { fill: color-mix(in srgb, var(--yaac-accent) 14%, transparent); stroke: none; }
    .hit { fill: none; stroke: transparent; stroke-width: 16; cursor: copy; pointer-events: stroke; }
    .pt { cursor: grab; touch-action: none; }
    .pt .knob { stroke: var(--yaac-surface); stroke-width: 2; fill: var(--yaac-accent); }
    .pt .halo { fill: transparent; }
    .pt.sel .knob { stroke: var(--yaac-text); stroke-width: 2.5; }
    .pt.soft .knob { fill: var(--yaac-surface); stroke: var(--yaac-accent); stroke-dasharray: 3 2; }
    .pt.clock .knob { stroke: var(--k-time); }
    .ghost { fill: none; stroke: var(--yaac-muted); stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.8; pointer-events: none; }
    .gspan { fill: color-mix(in srgb, var(--yaac-muted) 7%, transparent); pointer-events: none; }
    .gspan.over { fill: url(#hatch); }
    .glabel { font-size: 10px; pointer-events: none; }
    .glabel.over { fill: var(--yaac-error); }
    .off { fill: var(--yaac-muted); font-size: 11px !important; font-style: italic; }
    .strip { stroke: var(--yaac-border); stroke-width: 1; }
    .insp { border-top: 1px solid var(--yaac-border); padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; background: color-mix(in srgb, var(--yaac-accent) 5%, var(--yaac-surface)); }
    .insp .head { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
    .insp .head b { font-size: 12.5px; }
    .adds { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 8px; border-top: 1px solid var(--yaac-border); }
    .help { color: var(--yaac-muted); font-size: 11.5px; line-height: 1.4; }
    svg.lane.addable { cursor: copy; }
    .hoverpt { fill: var(--yaac-accent); fill-opacity: 0.35; stroke: var(--yaac-accent); stroke-width: 1.5; stroke-dasharray: 3 2; pointer-events: none; }
    .pop { position: fixed; z-index: 6; width: min(520px, calc(100vw - 24px)); max-height: min(80vh, 640px); overflow: auto; border-radius: 12px; background: var(--yaac-surface);
      border: 1px solid var(--yaac-border); box-shadow: 0 12px 40px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .pop .insp { border-top: 0; background: none; padding: 12px; }
    .pop.dragging { opacity: 0; pointer-events: none; }
    .pop.sheet { left: 0; right: 0; bottom: 0; top: auto; width: auto; max-height: 52vh; border-radius: 14px 14px 0 0; }
    .tin { width: 8em; }
    .lh .val.why { color: var(--yaac-muted); font-size: 11px; line-height: 1.3; }
    .linkhelp { flex: 1 1 100%; margin-top: -4px; }
    .tin.bad { border-color: var(--yaac-error); }
    .trans { align-items: center; }
    .trans .sentence { flex: 1 1 100%; }
    .colbody { display: flex; flex-direction: column; justify-content: flex-start; gap: 6px; }
    .tip { position: fixed; z-index: 8; pointer-events: none; padding: 3px 8px; border-radius: 6px; font-size: 12px; background: var(--yaac-text); color: var(--yaac-surface); white-space: nowrap; }
    .toast { position: absolute; z-index: 9; left: 50%; bottom: calc(64px + var(--sheet-on, 0px)); transform: translateX(-50%); display: flex; gap: 10px; align-items: center; padding: 6px 8px 6px 14px;
      border-radius: 8px; background: var(--yaac-text); color: var(--yaac-surface); font-size: 13px; box-shadow: 0 6px 24px var(--yaac-shadow); max-width: calc(100% - 24px); }
    .toast button { flex: none; width: auto; white-space: nowrap; padding: 0 12px; height: 32px; min-height: 32px; background: transparent; color: inherit; border-color: color-mix(in srgb, currentColor 50%, transparent); }

    /* static levels */
    .statics { display: flex; flex-direction: column; border: 1px solid var(--yaac-border); border-radius: 10px; overflow: hidden; background: var(--yaac-surface); }
    .srow { display: grid; grid-template-columns: minmax(130px, 190px) auto minmax(140px, 1fr) auto auto; gap: 6px 10px; align-items: center; padding: 8px 10px; border-top: 1px solid var(--yaac-border); }
    .srow:first-child { border-top: 0; }
    .srow.act { background: color-mix(in srgb, var(--yaac-accent) 5%, transparent); }
    .srow .lname { font-weight: 600; font-size: 13px; min-width: 0; display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: center; }
    .srow .lvl { display: flex; gap: 8px; align-items: center; min-width: 0; }
    .srow .more { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 8px; padding: 4px 0 6px; }
    .sw { display: inline-block; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--yaac-border); flex: none; }
    button.sw { padding: 0; height: 22px; width: 22px; }
    button.sw.cur { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    button.colbtn { display: inline-flex; gap: 6px; align-items: center; }
    .favs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .wheelrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .wheel { position: relative; width: var(--sz, 140px); height: var(--sz, 140px); border-radius: 50%; touch-action: none; cursor: crosshair; flex: none;
      background: radial-gradient(circle closest-side, #fff, rgba(255,255,255,0)), conic-gradient(from 90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
    .wheel .mk { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px #000, inset 0 0 0 1px #000; pointer-events: none; }
    .cyc { display: flex; flex-direction: column; gap: 6px; padding-left: 8px; border-left: 3px solid var(--yaac-border); }
    .cyc .item { display: flex; gap: 6px; align-items: flex-start; }
    .probs { max-height: 60px; overflow: auto; flex: 1 1 100%; }

    @media (max-width: 800px) {
      .win { width: 100%; height: 100%; border-radius: 0; }
      .main { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .left { border-right: 0; border-bottom: 1px solid var(--yaac-border); max-height: 56vh; padding: 8px; }
      .left.closed { max-height: none; overflow: visible; }
      .left { max-height: 44vh; }
      .slist { gap: 3px; }
      .sitem { padding: 4px 9px; row-gap: 0; }
      .sitem .sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .left.closed .slist, .left.closed .addrow { display: none; }
      .listbar { display: flex; align-items: center; gap: 8px; }
      .listbar .cur, .listbar .dot { display: none; }
      .listbar > button { flex: 1 1 0; min-width: 0; min-height: 40px; }
      .left .addrow { display: none; }
      .setup .head .name { flex: 1 1 100%; }
      .setup .head .acts { flex: 1 1 100%; display: grid; grid-template-columns: 44px 44px 1fr 1fr; }
      .setup .head .acts button.icon { width: 100%; }
      .srow { grid-template-columns: 1fr 1fr; }
      .srow > .lhead, .srow > .seg, .srow > .lvl, .srow > .more { grid-column: 1 / -1; }
      .srow > .seg { flex-wrap: nowrap; }
      .srow > .seg button { flex: 1 1 0; min-width: 0; padding: 0 4px; }
      .srow > button { min-width: 0; }
      .right { padding: 10px 10px calc(20px + var(--sheet-h, 0px)); }
      .tlrow.ruler { top: -10px; }
    }
    .tl.narrow .tlrow { flex-direction: column; }
    .tl.narrow .lh { width: auto; border-right: 0; border-bottom: 1px solid var(--yaac-border); flex-wrap: wrap; }
    .tl.narrow .lh .val { flex: 0 1 auto; }
    /* the name never shrinks under the checkbox; the reason of a locked lane gets its own line */
    .tl.narrow .lh .lname { flex: 1 0 auto; }
    .tl.narrow .lh .val.why { flex: 1 1 100%; }
    @media (max-width: 480px) {
      header .undo .lbl { display: none; }
      header .undo { width: 40px; padding: 0; }
      footer label.row { white-space: nowrap; flex: 1 1 auto; }
      footer .grow { display: none; }
      footer label.row { margin-right: auto; }
      footer .probs { order: -1; max-height: none; cursor: pointer; }
      footer .probs:not(.open) > div { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; }
      footer .probs:not(.open) > div:nth-child(n+2) { display: none; }
      footer .probs.open { max-height: 40vh; }
    }
    @media (pointer: coarse) {
      input[type="text"], input[type="number"], select { font-size: 16px; height: 40px; }
      button { min-height: 40px; }
      button.icon { width: 40px; }
      input[type="range"] { height: 40px; }
      input[type="range"].ct { height: 40px; padding: 13px 0; background-clip: content-box; background-origin: content-box; }
      input[type="range"].ct::-webkit-slider-thumb { height: 26px; width: 22px; margin-top: -6px; }
      button.tiny, .rchip { min-height: 36px; }
      .toast button { height: 40px; min-height: 40px; min-width: 64px; }
      /* on a phone the toast sits under the title bar: the lanes being edited stay free */
      .toast { gap: 6px; top: 62px; bottom: auto; }
      .lh button, .lampbar button { min-height: 40px; height: 40px; }
      .lh button.icon { width: 40px; }
      .stepper button { width: 40px; height: 40px; }
      input[type="checkbox"] { width: 28px; height: 28px; }
      .row > label, label.chk { min-height: 40px; }
      button.sw { min-height: 40px; width: 40px; height: 40px; border: 8px solid transparent; background-clip: padding-box; outline-offset: -2px; }
      .chip { height: 40px; }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    installSelectOnFocus();
    this.timer = setInterval(() => this.throttles.get(this.active)?.refresh(), PREVIEW_REFRESH_MS);
    this.addEventListener("pointerdown", this.onBackdrop);
    document.addEventListener("keydown", this.onDocKey, true);
    if (typeof ResizeObserver !== "undefined") this.ro = new ResizeObserver((es) => (this.tlW = Math.round(es[es.length - 1].contentRect.width)));
    void this.ensurePlans();
  }

  disconnectedCallback(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    if (this.savedTimer !== null) clearTimeout(this.savedTimer);
    this.ro?.disconnect();
    this.ro = null;
    this.observed = null;
    this.removeEventListener("pointerdown", this.onBackdrop);
    document.removeEventListener("keydown", this.onDocKey, true);
    this.releaseAll();
    super.disconnectedCallback();
  }

  private onBackdrop = (e: PointerEvent) => {
    if (e.composedPath()[0] === this) this.requestClose();
  };

  protected willUpdate(): void {
    if (this.opened) return;
    this.opened = true;
    const set = parseSet(this.scenes, this.auto);
    this.bad = set === null;
    this.draft = set;
    if (set) this.hist = newUndo(set);
    this.baseline = set;
    this.selId = this.draft?.scenes[0]?.id ?? 0;
    this.livePreview = this.live && !!this.preview;
    // small screens start with the lanes: "when it runs" is one line that opens on a tap
    this.setupOpen = !(typeof matchMedia !== "undefined" && matchMedia("(max-width: 800px)").matches);
    this.showList = !this.selId;
  }

  protected firstUpdated(): void {
    // a slider that is moved is one undo step: its input events share a key until it is let go
    this.renderRoot.addEventListener("input", (e) => {
      const el = e.target as HTMLInputElement;
      this.inputKey = el.type === "range" || el.type === "color" ? `in:${el.type}:${el.getAttribute("aria-label") ?? ""}` : null;
    }, true);
    this.renderRoot.addEventListener("change", () => (this.inputKey = null), true);
  }

  protected updated(): void {
    this.placePop();
    if (this.focusName) {
      const name = this.renderRoot.querySelector<HTMLInputElement>(".setup .name");
      if (name) {
        this.focusName = false;
        this.renderRoot.querySelector(".right")?.scrollTo({ top: 0 });
        name.scrollIntoView({ block: "nearest" });
        name.focus();
        name.select();
      }
    }
    if (!this.ask) this.askFocused = false;
    else if (!this.askFocused) {
      this.askFocused = true;
      this.renderRoot.querySelector<HTMLElement>(".askbox .keep")?.focus();
    }
    if (this.loadedFor !== this.targets) void this.ensurePlans();
    const tl = this.renderRoot.querySelector(".tl");
    if (tl !== this.observed) {
      if (this.observed) this.ro?.unobserve(this.observed);
      this.observed = tl;
      if (tl) {
        this.ro?.observe(tl);
        const w = Math.round(tl.getBoundingClientRect().width) - 2;
        if (w > 0 && w !== this.tlW) this.tlW = w;
      }
    }
  }

  private async ensurePlans(): Promise<void> {
    this.loadedFor = this.targets;
    const list = parseTargetList(this.targets) ?? [];
    const ids = [...new Set(list.map((x) => x.plan))].filter((id) => !(id in this.plans));
    if (!ids.length || !this.loadPlan) return;
    const got: Record<string, PlanData | undefined> = {};
    await Promise.all(
      ids.map(async (id) => {
        try {
          got[id] = await this.loadPlan!(id);
        } catch (e) {
          this.error = e instanceof Error ? e.message : String(e);
        }
      }),
    );
    this.plans = { ...this.plans, ...got };
    for (const l of this.lamps()) void this.loadFavs(l);
  }

  private async loadFavs(l: LampInfo): Promise<void> {
    if (!l.entity || !this.regGet || l.entity in this.favs) return;
    this.favs = { ...this.favs, [l.entity]: [] };
    try {
      const entry = await this.regGet(l.entity);
      this.favs = { ...this.favs, [l.entity]: favColours(entry) };
    } catch {
      /* no registry access: no recent colours */
    }
  }

  private lamps(): LampInfo[] {
    const targets = parseTargetList(this.targets) ?? [];
    return columns(lampsOf(this.plans, targets), this.draft ?? { scenes: [], auto_scene: {} });
  }

  /** A short message at the bottom; ``undo`` offers to take the last edit back. */
  private notify(text: string, undo = true): void {
    this.toast = { text, undo };
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    // (a finger needs longer to reach the Undo button)
    const touch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
    this.toastTimer = setTimeout(() => (this.toast = null), touch ? TOAST_TOUCH_MS : TOAST_MS);
  }

  private edit(next: SceneSet, lamp?: string, level?: PreviewLevel | null, key: string | null = this.inputKey): void {
    this.hist = pushUndo(this.hist, next, key);
    this.draft = next;
    if (lamp) this.show(lamp, level);
  }

  /** One step back (-1) or forward (1) in the edits of this session. */
  private stepHistory(dir: 1 | -1): void {
    const h = dir < 0 ? undo(this.hist) : redo(this.hist);
    if (h === this.hist) return;
    this.hist = h;
    this.draft = h.present;
    this.releaseAll();
    this.drag = null;
    this.lastTap = null;
    if (!h.present.scenes.some((x) => x.id === this.selId)) {
      this.pick = null;
      this.refit();
      this.selId = h.present.scenes[0]?.id ?? 0;
      this.showList = !this.selId;
    }
  }

  private onDocKey = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || !this.draft) return;
    const k = e.key.toLowerCase();
    const again = k === "y" || (k === "z" && e.shiftKey);
    if (!again && !(k === "z" && !e.shiftKey)) return;
    const el = e.composedPath()[0] as HTMLElement | undefined;
    const typing = el instanceof HTMLTextAreaElement || !!el?.isContentEditable || (el instanceof HTMLInputElement && !["checkbox", "radio", "range", "button", "color"].includes(el.type));
    if (typing) return; // (the field has its own undo)
    e.preventDefault();
    e.stopPropagation();
    this.stepHistory(again ? 1 : -1);
  };

  private get set(): SceneSet {
    return this.draft!;
  }

  private toggle(key: string): void {
    const next = new Set(this.folded);
    const opened = !next.delete(key);
    if (opened) next.add(key);
    this.folded = next;
    // an opened detail (colour picker) of a lamp must be fully visible, not run under the footer
    if (opened && key.startsWith("+"))
      void this.updateComplete.then(() => requestAnimationFrame(() => this.renderRoot.querySelector(`[data-more="${CSS.escape(key.slice(1))}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })));
  }

  // -- preview ---------------------------------------------------------------------------------------------

  /** Show ``level`` at ``lamp`` (null: release it); the previously previewed lamp is released. */
  private show(lamp: string, level: PreviewLevel | null | undefined): void {
    if (level === undefined) return;
    this.active = lamp;
    const info = this.lamps().find((l) => l.lamp === lamp);
    if (!this.livePreview || !this.preview || !info?.known) return;
    for (const [k, th] of this.throttles) if (k !== lamp) th.release();
    let th = this.throttles.get(lamp);
    if (!th) {
      th = new PreviewThrottle((lev) => {
        this.preview!(info.plan, info.block, lev).then(
          () => (this.previewError = ""),
          (e) => (this.previewError = e instanceof Error ? e.message : String(e)),
        );
      });
      this.throttles.set(lamp, th);
    }
    th.push(level);
  }

  private releaseAll(): void {
    for (const th of this.throttles.values()) th.release();
    this.throttles.clear();
  }

  private togglePreview(on: boolean): void {
    this.livePreview = on;
    if (!on) this.releaseAll();
  }

  private selectScene(id: number): void {
    this.releaseAll();
    this.active = "";
    this.pick = null;
    this.refit();
    this.selId = id;
    this.showList = false;
  }

  /** The lamp's short title: its name, or (when the block comment is a long description) the name of the light in Home Assistant. */
  private lampTitle(l: LampInfo): string {
    const fn = l.desc && l.entity ? (this.states[l.entity]?.attributes as { friendly_name?: unknown } | undefined)?.friendly_name : undefined;
    return typeof fn === "string" && fn.trim() ? fn.trim() : l.name;
  }

  private isNarrow(): boolean {
    return typeof matchMedia !== "undefined" && matchMedia("(max-width: 480px)").matches;
  }

  private current(l: LampInfo): Level | null {
    return l.entity ? levelFromState(this.states[l.entity]) : null;
  }

  // -- scene list ------------------------------------------------------------------------------------------

  private whenLine(set: SceneSet, s: Scene, long = false): string {
    if (long && s.kind === "time" && anchorOf(s) === "clock") return `${WHEN.time.title()} · ${this.whenLine(set, s)}`;
    if (s.kind === "auto") {
      const modes = modesOf(set, s.id).map((m) => HOUSE_LABEL[m]?.() ?? m);
      return `${WHEN.auto.title()} · ${modes.length ? modes.join(", ") : t("no house mode yet")}`;
    }
    if (s.kind === "time") {
      const anchor = anchorOf(s);
      const span = sceneSpan(s);
      const range = span ? `${timeText(span[0], anchor)} – ${timeText(span[1], anchor)}` : "";
      return anchor === "clock" ? range || WHEN.time.title() : `${ANCHOR_LABEL[anchor]()}${range ? ` · ${range}` : ""}`;
    }
    return WHEN[s.kind]?.title() ?? s.kind;
  }

  private sceneName(s: Scene): string {
    return s.name || t("Scene {n}", { n: s.id });
  }

  private renderList(set: SceneSet) {
    const sel = set.scenes.find((s) => s.id === this.selId);
    return html`<div class="listbar">
        <span class="dot k-${sel?.kind ?? "base"}"></span><span class="cur">${sel ? this.sceneName(sel) : t("Scenes")}</span>
        <button type="button" @click=${() => (this.showList = !this.showList)}>${this.showList ? t("Hide list") : t("All scenes ({n})", { n: set.scenes.length })}</button>
        <button type="button" @click=${() => this.addNew(set)}>+ ${t("New scene")}</button>
      </div>
      <div class="slist" role="listbox" aria-label=${t("Scenes")}>
        ${set.scenes.map(
          (s) => html`<div class="sitem k-${s.kind} ${s.id === this.selId ? "sel" : ""}" role="option" aria-selected=${s.id === this.selId} tabindex="0" @click=${() => this.selectScene(s.id)}
              @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.selectScene(s.id)}>
            <span class="dot"></span><span class="name">${this.sceneName(s)}</span>
            <span class="sub">${this.whenLine(set, s)}${s.kind === "time" && s.active === false ? ` · ${t("switched off")}` : ""} · ${Object.keys(s.lamps).length === 1 ? t("1 lamp") : t("{n} lamps", { n: Object.keys(s.lamps).length })}</span>
          </div>`,
        )}
      </div>
      <div class="row addrow"><button type="button" @click=${() => this.addNew(set)}>+ ${t("New scene")}</button></div>`;
  }

  private addNew(set: SceneSet): void {
    const next = addScene(set, "manual", uniqueSceneName(set, t("New scene")));
    this.edit(next);
    this.selectScene(next.scenes[next.scenes.length - 1].id);
    this.setupOpen = !this.isSheet(); // (a new scene starts with "when does it run"; on a phone the lamps come first)
    this.freshId = next.scenes[next.scenes.length - 1].id;
    this.focusName = true;
  }

  private duplicate(set: SceneSet, id: number): void {
    const next = duplicateScene(set, id);
    const i = next.scenes.findIndex((s) => s.id === id);
    this.edit(next);
    this.selectScene(next.scenes[i + 1]?.id ?? id);
  }

  private dropScene(set: SceneSet, id: number): void {
    const next = removeScene(set, id);
    this.edit(next);
    this.selectScene(next.scenes[0]?.id ?? 0);
    this.showList = next.scenes.length === 0;
    this.notify(t("Scene deleted"));
  }

  /** Leave the window: with unsaved edits it asks first. */
  private requestClose(): void {
    if (this.draft && isDirty(this.hist, this.baseline)) this.ask = { kind: "cancel" };
    else this.close();
  }

  private confirmAsk(): void {
    const a = this.ask;
    this.ask = null;
    if (!a) return;
    if (a.kind === "cancel") this.close();
    else if (a.kind === "axis") {
      const sc = this.draft?.scenes.find((x) => x.id === a.id);
      if (this.draft && sc) this.setAxis(this.draft, sc, a.anchor, SUNSET_EST, true);
    } else if (this.draft) this.dropScene(this.draft, a.id);
  }

  private renderAsk(set: SceneSet | null) {
    const a = this.ask;
    if (!a) return nothing;
    const del = a.kind === "delete";
    const axis = a.kind === "axis";
    const sc = del ? set?.scenes.find((x) => x.id === a.id) : undefined;
    return html`<div class="scrim" @pointerdown=${(e: Event) => e.stopPropagation()}>
      <div class="askbox" role="alertdialog" aria-modal="true" aria-labelledby="askt">
        <p id="askt">${del ? t("Delete scene “{name}”?", { name: sc ? this.sceneName(sc) : "" }) : axis ? t("The sunset of today is not known here. Convert the points with an assumed sunset at {time}?", { time: timeText(SUNSET_EST, "clock") }) : t("Discard unsaved changes?")}</p>
        <div class="askbtns">
          <button type="button" class="keep" @click=${() => (this.ask = null)}>${del ? t("Keep") : axis ? t("Cancel") : t("Keep editing")}</button>
          <button type="button" class=${axis ? "primary" : "solid-danger"} @click=${() => this.confirmAsk()}>${del ? t("Delete") : axis ? t("Convert") : t("Discard")}</button>
        </div>
      </div>
    </div>`;
  }

  // -- scene setup -----------------------------------------------------------------------------------------

  private renderSetup(set: SceneSet, s: Scene) {
    const i = set.scenes.findIndex((x) => x.id === s.id);
    return html`<div class="setup k-${s.kind}">
      <div class="row head">
        <input class="name" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${t("Scene name")} placeholder=${t("Scene name")} .value=${s.name ?? ""}
          @focus=${(e: Event) => this.freshId === s.id && (e.target as HTMLInputElement).select()}
          @change=${(e: Event) => { this.freshId = 0; this.edit(renameScene(set, s.id, (e.target as HTMLInputElement).value)); }} />
        <span class="acts">
        <button type="button" class="icon" title=${t("Move up")} aria-label=${t("Move up")} ?disabled=${i === 0} @click=${() => this.edit(moveScene(set, i, -1))}>↑</button>
        <button type="button" class="icon" title=${t("Move down")} aria-label=${t("Move down")} ?disabled=${i === set.scenes.length - 1} @click=${() => this.edit(moveScene(set, i, 1))}>↓</button>
        <button type="button" title=${t("Duplicate scene")} @click=${() => this.duplicate(set, s.id)}>${t("Duplicate")}</button>
        <button type="button" class="danger" title=${t("Remove scene")} @click=${() => (this.ask = { kind: "delete", id: s.id })}>${t("Delete")}</button>
        </span>
      </div>
      <div class="summary">
        <button type="button" class="flat fold" id="when" aria-expanded=${this.setupOpen} @click=${() => (this.setupOpen = !this.setupOpen)}>${chev(this.setupOpen)} ${t("When does this scene run?")}</button>
        ${this.setupOpen ? nothing : html`<span class="dot"></span><span>${this.whenLine(set, s, true)}</span>${this.renderRankLine(set, s)}`}
      </div>
      ${this.setupOpen ? this.renderWhen(set, s) : nothing}
    </div>`;
  }

  private renderWhen(set: SceneSet, s: Scene) {
    return html`
      <div class="whens" role="radiogroup" aria-labelledby="when">
        ${WHEN_ORDER.filter((k) => (KINDS as readonly string[]).includes(k)).map(
          (k) => html`<button type="button" role="radio" aria-checked=${s.kind === k} class="when k-${k} ${s.kind === k ? "sel" : ""}" @click=${() => this.setWhen(set, s, k)}>
            <b><span class="dot"></span>${WHEN[k].title()}</b><span>${WHEN[k].text()}</span>
          </button>`,
        )}
      </div>
      <div class="boxes">
        ${s.kind === "auto" ? this.renderModes(set, s) : nothing}
        ${s.kind === "time" ? this.renderSchedule(set, s) : nothing}
        ${s.kind !== "base" ? this.renderRank(set, s) : nothing}
        ${s.kind !== "base" ? this.renderStart(set, s) : nothing}
        ${s.kind !== "base" ? this.renderHand(set, s) : nothing}
      </div>`;
  }

  private setWhen(set: SceneSet, s: Scene, kind: Kind): void {
    if (s.kind === kind) return;
    this.releaseAll();
    this.pick = null;
    this.refit();
    this.edit(setKind(set, s.id, kind));
  }

  private renderModes(set: SceneSet, s: Scene) {
    const mine = modesOf(set, s.id);
    return html`<div class="box">
      <h3>${t("In which house modes?")}</h3>
      <div class="chips">
        ${HOUSE_MODES.map((m) => {
          const owner = set.scenes.find((x) => x.id === set.auto_scene[m] && x.id !== s.id);
          return html`<label class="chip" title=${owner ? t("Now: {name}. Ticking it moves this house mode here.", { name: this.sceneName(owner) }) : ""}>
            <input type="checkbox" .checked=${mine.includes(m)} @change=${(e: Event) => this.edit(setMode(set, s.id, m, (e.target as HTMLInputElement).checked))} />
            ${HOUSE_LABEL[m]()}${owner ? html`<span class="muted">(${this.sceneName(owner)})</span>` : nothing}</label>`;
        })}
      </div>
      <div class="help">${mine.length
        ? t("Each house mode has one automatic scene. A mode shown with another scene's name belongs to that scene now.")
        : t("Tick at least one house mode, else this scene never comes on.")}</div>
    </div>`;
  }

  private renderSchedule(set: SceneSet, s: Scene) {
    const anchor = anchorOf(s);
    const w = windowOf(s);
    return html`<div class="box">
      <div class="row">
        <h3>${t("Time axis")}</h3>
        <span class="seg" role="radiogroup" aria-label=${t("Time axis")}>
          ${ANCHORS.map((a) => html`<button type="button" role="radio" aria-checked=${anchor === a} class=${anchor === a ? "on" : ""} @click=${() => this.setAxis(set, s, a)}>${ANCHOR_LABEL[a]()}</button>`)}
        </span>
      </div>
      <div class="help">${ANCHOR_HELP[anchor]()}</div>
      <div class="row">
        ${anchor === "trigger"
          ? html`<label title=${t("The curve starts at the first trigger (START input of the block) inside this time window, once per day.")}>${t("Trigger counts from")}
              <input type="text" placeholder="00:00" style="width:5em" .value=${w.from} @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...w, from: (e.target as HTMLInputElement).value }))} /></label>
            <label>${t("to")}
              <input type="text" placeholder="24:00" style="width:5em" .value=${windowToSun(w.to) ? "" : w.to} ?disabled=${windowToSun(w.to)}
                @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...w, to: (e.target as HTMLInputElement).value }))} /></label>
            <label title=${t("Connect the sunrise to the RISE input of the block.")}><input type="checkbox" .checked=${windowToSun(w.to)}
              @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...w, to: (e.target as HTMLInputElement).checked ? "sunrise" : "" }))} /> ${t("until sunrise (needs the RISE input of the block)")}</label>`
          : nothing}
        <label title=${t("Weekdays the scene runs on, for example Mo-Fr or Sa,So; empty = every day.")}>${t("Days")}<input type="text" placeholder=${t("every day")} style="width:7em" .value=${typeof s.days === "string" ? s.days : ""}
          @change=${(e: Event) => this.edit(setSceneKey(set, s.id, "days", (e.target as HTMLInputElement).value.trim()))} /></label>
        <label><input type="checkbox" .checked=${s.active !== false} @change=${(e: Event) => this.edit(setSceneKey(set, s.id, "active", (e.target as HTMLInputElement).checked))} /> ${t("Schedule switched on")}</label>
      </div>
    </div>`;
  }

  /** Minutes of today's sunset from Home Assistant (``sun.sun``), null when the frontend has none. */
  private sunsetMin(): number | null {
    return localMinutes((this.states["sun.sun"]?.attributes as { next_setting?: unknown } | undefined)?.next_setting);
  }

  /** Switch the axis; a clock <-> sunset switch converts the points by today's sunset (asks first when it is unknown). */
  private setAxis(set: SceneSet, s: Scene, anchor: Anchor, sunset: number | null = this.sunsetMin(), confirmed = false): void {
    const old = anchorOf(s);
    const convert = convertsTimes(old, anchor) && Object.keys(s.lamps).length > 0;
    if (convert && sunset === null && !confirmed) {
      this.ask = { kind: "axis", id: s.id, anchor };
      return;
    }
    const at = sunset ?? SUNSET_EST;
    this.refit();
    this.pick = null;
    this.edit(setLanesAnchor(set, s.id, anchor, at));
    if (convert) {
      const time = timeText(at, "clock");
      this.notify(anchor === "clock" ? t("The points now have clock times (sunset today: {time}).", { time }) : t("The points now count from the sunset (sunset today: {time}).", { time }));
    }
  }

  /** "When this scene starts": a scene may take its lamps back from hand changes. */
  private renderStart(set: SceneSet, s: Scene) {
    return html`<div class="box">
      <h3>${t("When this scene starts")}</h3>
      <label title=${t("When this scene starts it takes the lamps back, even if somebody changed them by hand.")}>
        <input type="checkbox" .checked=${overridesHand(s)} @change=${(e: Event) => this.edit(setOverrideHand(set, s.id, (e.target as HTMLInputElement).checked))} />
        ${t("At start: take lamps back from hand changes")}</label>
      <div class="help hint">${t("Off: a lamp somebody changed by hand stays as it is. On: the scene takes it back at its start and wins over the scenes started before it.")}</div>
    </div>`;
  }

  /** "When a lamp is changed by hand": a scheduled scene may carry on from the hand value. */
  private renderHand(set: SceneSet, s: Scene) {
    const mode = handModeOf(s);
    return html`<div class="box">
      <h3>${t("When a lamp is changed by hand")}</h3>
      ${s.kind === "time"
        ? html`<div class="row">
              <span>${t("On a change by hand:")}</span>
              <span class="seg" role="radiogroup" aria-label=${t("On a change by hand:")}>
                ${HAND_CHOICES.map(
                  (m) => html`<button type="button" role="radio" aria-checked=${mode === m} class=${mode === m ? "on" : ""} @click=${() => this.edit(setHandMode(set, s.id, m))}>${HAND_LABEL[m]()}</button>`,
                )}
              </span>
            </div>
            <div class="help hint">${HAND_HELP[mode]()}</div>`
        : html`<div class="help hint">${t("A change by hand pauses this scene for that lamp.")}</div>`}
    </div>`;
  }

  /** "If several scenes want the same lamp": who this scene wins over and loses to, stronger / weaker instead of a number. */
  private renderRank(set: SceneSet, s: Scene) {
    const std = DEFAULT_PRIO[s.kind];
    return html`<div class="box">
      <div class="row">
        <h3 style="flex:1 1 14em">${t("If several scenes want the same lamp")}</h3>
        <button type="button" ?disabled=${prioStep(set, s.id, -1) === null} title=${prioStep(set, s.id, -1) === null ? t("There is no weaker scene to go below.") : t("Move this scene below the next weaker one")} @click=${() => this.edit(stepPrio(set, s.id, -1))}>▼ ${t("Weaker")}</button>
        <button type="button" ?disabled=${prioStep(set, s.id, 1) === null} title=${prioStep(set, s.id, 1) === null ? t("There is no stronger scene to go above.") : t("Move this scene above the next stronger one")} @click=${() => this.edit(stepPrio(set, s.id, 1))}>▲ ${t("Stronger")}</button>
        <button type="button" ?disabled=${s.prio === undefined} title=${t("Back to the usual strength: by hand beats automatic, automatic beats a schedule")} @click=${() => this.edit(setPrio(set, s.id, null))}>${t("Standard")}</button>
      </div>
      <div class="rank">${this.renderRankLine(set, s)}</div>
      <div class="help">${t("Usual order: by hand beats automatic, automatic beats a schedule.")}
        <span title=${t("Priority (empty: default of the kind)")}>${t("Strength {n} (the higher number wins)", { n: prioOf(s) })}${std !== undefined && s.prio !== undefined && s.prio !== std ? ` · ${t("usual: {n}", { n: std })}` : ""}</span></div>
    </div>`;
  }

  private renderRankLine(set: SceneSet, s: Scene) {
    if (s.kind === "base") return nothing;
    const st = standing(set, s.id);
    const names = (list: Scene[]) => list.map((x) => this.sceneName(x)).join(", ");
    if (!st.wins.length && !st.loses.length && !st.tie.length) return html`<span class="muted">${t("No other scene uses the lamps of this scene.")}</span>`;
    return html`${st.wins.length ? html`<span><b>${t("Wins over:")}</b> ${names(st.wins)}</span>` : nothing}
      ${st.loses.length ? html`<span><b>${t("Loses to:")}</b> ${names(st.loses)}</span>` : nothing}
      ${st.tie.length ? html`<span><b>${t("Same strength as:")}</b> ${names(st.tie)} <span class="muted">(${t("the one that came on last wins")})</span></span>` : nothing}`;
  }

  /** One small chip per lamp ("▼ 2 · ▲ 1": how many scenes win / lose here); a tap shows which ones. */
  private renderRivalChip(key: string, list: Rival[]) {
    if (!list.length) return nothing;
    const c = rivalCounts(list);
    const open = this.folded.has(`r:${key}`);
    const parts = [c.loses ? `▼ ${c.loses}` : "", c.wins ? `▲ ${c.wins}` : "", c.tie ? `= ${c.tie}` : ""].filter(Boolean).join(" · ");
    return html`<button type="button" class="rchip" aria-expanded=${open} title=${this.legend()} @click=${() => this.toggle(`r:${key}`)}>${t("Other scenes")}: ${parts} ${open ? "▴" : "▾"}</button>`;
  }

  private renderRivalDetail(key: string, list: Rival[]) {
    if (!list.length || !this.folded.has(`r:${key}`)) return nothing;
    return html`<div class="rdetail"><div class="tags">${this.renderRivals(list)}</div><div class="legend">${this.legend()}</div></div>`;
  }

  private legend(): string {
    return [t("▲ this scene wins on this lamp"), t("▼ another scene wins on this lamp"), t("= same strength: the one that came on last wins")].join(" · ");
  }

  private renderRivals(list: Rival[]) {
    return list.map(
      (r) => html`<span class="tag k-${r.scene.kind} ${r.relation}" title=${r.relation === "wins"
        ? t("This scene wins over {name} on this lamp.", { name: this.sceneName(r.scene) })
        : r.relation === "loses"
          ? t("{name} wins on this lamp while it is active.", { name: this.sceneName(r.scene) })
          : t("Same strength as {name}: the one that came on last wins.", { name: this.sceneName(r.scene) })}${r.capped ? ` ${t("This differs from the scene ranking because “Automation may override” is on for this lamp.")}` : ""}>
        ${r.relation === "wins" ? "▲" : r.relation === "loses" ? "▼" : "="} ${this.sceneName(r.scene)}</span>`,
    );
  }

  // -- timeline (scheduled scenes) -------------------------------------------------------------------------

  /** Back to the automatic fit (the ``Fit`` button, a new scene, a new axis). */
  private refit(): void {
    this.view = null;
    this.frozen = null;
    this.requestUpdate();
  }

  private axis(s: Scene): Axis {
    const anchor = anchorOf(s);
    let range = this.view;
    if (!range) {
      const f = this.frozen;
      range = extendRange(f && f.id === s.id && f.anchor === anchor ? f.range : fitRange(s), sceneSpan(s), anchor);
      this.frozen = { id: s.id, anchor, range };
    }
    const narrow = this.tlW > 0 && this.tlW < NARROW;
    const w = Math.max(120, (this.tlW || 900) - (narrow ? 0 : HEAD_W));
    const span = range[1] - range[0];
    // phones: a margin at both ends so the first / last point and the last label are not at the screen edge
    const pad = narrow ? 14 : 0;
    const inner = w - 2 * pad;
    return { anchor, range, w, X: (tt) => pad + ((tt - range[0]) / span) * inner, unX: (px) => range[0] + ((px - pad) / inner) * span };
  }

  private tickLabel(v: number, anchor: Anchor): string {
    if (v === 0 && anchor === "sunset") return t("Sunset");
    if (v === 0 && anchor === "trigger") return t("Trigger");
    return timeText(v, anchor);
  }

  /** The ticks of the axis that lie on it (a clock or trigger axis has no minutes before 0). */
  private axTicks(ax: Axis): number[] {
    const [lo, hi] = T_RANGE[ax.anchor];
    return ticks(ax.range, Math.max(3, Math.floor(ax.w / 80))).filter((v) => v >= lo && v <= hi);
  }

  private renderGrid(ax: Axis, h: number) {
    const now = new Date();
    const nowT = now.getHours() * 60 + now.getMinutes();
    return svg`${this.axTicks(ax).map((v) => svg`<line class="grid" x1=${ax.X(v)} x2=${ax.X(v)} y1="0" y2=${h}></line>`)}
      ${ax.anchor !== "clock" ? svg`<line class="zero" x1=${ax.X(0)} x2=${ax.X(0)} y1="0" y2=${h}></line>` : svg`<line class="now" x1=${ax.X(nowT)} x2=${ax.X(nowT)} y1="0" y2=${h}></line>`}`;
  }

  private renderRuler(s: Scene, ax: Axis) {
    const zoom = (f: number) => (this.view = zoomRange(ax.range, f, (ax.range[0] + ax.range[1]) / 2, ax.anchor));
    return html`<div class="tlrow ruler">
      <div class="lh">
        <button type="button" class="icon" title=${t("Zoom out")} aria-label=${t("Zoom out")} @click=${() => zoom(1.6)}>−</button>
        <button type="button" class="icon" title=${t("Zoom in")} aria-label=${t("Zoom in")} @click=${() => zoom(1 / 1.6)}>+</button>
        <button type="button" title=${t("Show the whole scene")} @click=${() => this.refit()}>${t("Fit")}</button>
        <span class="muted">${ANCHOR_LABEL[ax.anchor]()}</span>
      </div>
      <svg class="lane rule" width=${ax.w} height=${RULER_H} viewBox="0 0 ${ax.w} ${RULER_H}" role="img" aria-label=${t("Time axis; drag to move, Ctrl + wheel to zoom")}
        @pointerdown=${(e: PointerEvent) => {
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
          this.pan = { pid: e.pointerId, x: e.clientX, from: ax.range };
        }}
        @pointermove=${(e: PointerEvent) => {
          if (!this.pan || this.pan.pid !== e.pointerId) return;
          const span = this.pan.from[1] - this.pan.from[0];
          this.view = panRange(this.pan.from, (-(e.clientX - this.pan.x) / ax.w) * span, ax.anchor);
        }}
        @pointerup=${() => (this.pan = null)} @pointercancel=${() => (this.pan = null)}>
        ${this.renderGrid(ax, RULER_H)}
        ${thinLabels(
          this.axTicks(ax).map((v) => {
            const label = this.tickLabel(v, ax.anchor);
            const w = label.length * 6.2;
            const right = ax.X(v) + 4 + w > ax.w; // would be clipped: write it left of its tick
            return { label, w, right, x: right ? ax.X(v) - 4 - w : ax.X(v) + 4 };
          }),
          ax.w,
        ).map((l) => svg`<text x=${l.right ? l.x + l.w : l.x} y="17" text-anchor=${l.right ? "end" : "start"}>${l.label}</text>`)}
      </svg>
    </div>`;
  }

  private onWheel(e: WheelEvent, s: Scene): void {
    const ax = this.axis(s);
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const px = e.clientX - box.left - (box.width - ax.w);
      this.view = zoomRange(ax.range, e.deltaY > 0 ? 1.2 : 1 / 1.2, ax.unX(px), ax.anchor);
    } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      this.view = panRange(ax.range, (d / ax.w) * (ax.range[1] - ax.range[0]), ax.anchor);
    }
  }

  private renderTimeline(set: SceneSet, s: Scene, lamps: LampInfo[], learned: ReturnType<typeof learnedOf>) {
    const ax = this.axis(s);
    const inScene = lamps.filter((l) => lanesOf(s.lamps[l.lamp], ax.anchor));
    const rest = lamps.filter((l) => !inScene.includes(l));
    return html`<div class="tl ${this.tlW > 0 && this.tlW < NARROW ? "narrow" : ""}" @wheel=${(e: WheelEvent) => this.onWheel(e, s)}>
        ${this.renderRuler(s, ax)}
        ${inScene.map((l, k) => this.renderLamp(set, s, l, k, ax, learned))}
        ${inScene.length === 0 ? html`<div class="adds muted">${t("No lamp follows this schedule yet. Add one below.")}</div>` : nothing}
        ${rest.length
          ? html`<div class="adds"><span class="muted">${t("Add a lamp:")}</span>
              ${rest.map((l) => html`<button type="button" @click=${() => { this.edit(addLaneLamp(set, s.id, l.lamp)); this.refit(); }}>+ ${this.lampTitle(l)}</button>`)}</div>`
          : nothing}
      </div>
      <div class="help">${typeof matchMedia !== "undefined" && (matchMedia("(pointer: coarse)").matches || this.isSheet())
        ? t("Tap a line to add a point, drag a point to move it. To delete a point, tap it and press Remove point. Each lane has its own points, so brightness and colour can change at different times. Dashed grey: other schedules on the same lamp; a hatched area is where a stronger one wins.")
        : t("Click a line to add a point (or click beside the last point to add one there), drag a point to move it, double-click it or press Remove point to delete it. Each lane has its own points, so brightness and colour can change at different times. Dashed grey: other schedules on the same lamp; a hatched area is where a stronger one wins.")}</div>`;
  }

  private renderLamp(set: SceneSet, s: Scene, l: LampInfo, k: number, ax: Axis, learned: ReturnType<typeof learnedOf>) {
    const lanes = lanesOf(s.lamps[l.lamp], ax.anchor)!;
    const closed = this.folded.has(l.lamp);
    const gh = ghosts(set, s.id, l.lamp);
    const others = rivals(set, s.id, l.lamp);
    return html`<div class="lampbar" @pointerdown=${() => this.activate(l.lamp)}>
        <button type="button" class="icon flat" aria-expanded=${!closed} title=${closed ? t("Show the lanes") : t("Hide the lanes")} aria-label=${closed ? t("Show the lanes") : t("Hide the lanes")}
          @click=${() => this.toggle(l.lamp)}>${chev(!closed)}</button>
        <span class="title" title=${l.desc}>${this.lampTitle(l)}</span>
        ${l.known ? nothing : html`<span class="err">${t("This lamp is not among the targets")}</span>`}
        ${this.renderRivalChip(l.lamp, others)}
        ${isLearned(learned, s.id, l.lamp) ? html`<span class="badge" title=${levelText(learned[String(s.id)]?.[l.lamp] as Level)}>${t("learned")}</span>` : nothing}
        ${isLearned(learned, s.id, l.lamp) && this.clearLearned ? html`<button type="button" @click=${() => void this.clearLearned!(s.id, l.lamp)}>${t("Reset learned")}</button>` : nothing}
        <span class="grow"></span>
        <button type="button" class="flat danger" title=${t("The lamp is not touched by this scene.")} @click=${() => { this.pick = null; this.edit(removeLamp(set, s.id, l.lamp), l.lamp, null); }}>${t("Remove from scene")}</button>
        ${this.renderRivalDetail(l.lamp, others)}
      </div>
      ${closed
        ? html`<div class="tlrow"><div class="lh"><span class="muted">${this.lampSummary(lanes, ax.anchor)}</span></div>${this.renderMini(lanes, k, ax)}</div>`
        : html`${this.renderLane(set, s, l, k, "bri", lanes, gh, ax)}${this.renderLane(set, s, l, k, "colour", lanes, gh, ax)}`}`;
  }

  private lampSummary(lanes: Lanes, anchor: Anchor): string {
    const span = lanesSpan(lanes, axisOf(anchor));
    return span ? `${timeText(span[0], anchor)} – ${timeText(span[1], anchor)}` : "";
  }

  /** A folded lamp: its colour as a band, its brightness as a line on it. */
  private renderMini(lanes: Lanes, k: number, ax: Axis) {
    const tOf = axisOf(ax.anchor);
    const [from, to] = lanesSpan(lanes, tOf) ?? ax.range;
    const Y = (b: number) => MINI_H - 4 - (b / 100) * (MINI_H - 8);
    const stops = colourStops(lanes.colour ?? [], tOf, from, to);
    return svg`<svg class="lane" width=${ax.w} height=${MINI_H} viewBox="0 0 ${ax.w} ${MINI_H}" aria-hidden="true">
      <defs><linearGradient id="m${k}" gradientUnits="userSpaceOnUse" x1=${ax.X(from)} x2=${ax.X(to)} y1="0" y2="0">${stops.map((st) => svg`<stop offset=${st.offset} stop-color=${st.css}></stop>`)}</linearGradient></defs>
      ${this.renderGrid(ax, MINI_H)}
      <rect class="strip" x=${ax.X(from)} y="3" width=${Math.max(1, ax.X(to) - ax.X(from))} height=${MINI_H - 6} rx="4" fill=${stops.length ? `url(#m${k})` : "var(--yaac-surface-2)"} opacity="0.55"></rect>
      ${briSegments(lanes.bri ?? [], tOf, ax.X, Y, from, to).map((sg) => svg`<path class="line ${sg.soft ? "soft" : ""}" d=${sg.d}></path>`)}
    </svg>`;
  }

  private laneValue(lanes: Lanes, lane: LaneName, lamp: string, ax: Axis) {
    const pts = lane === "bri" ? lanes.bri : lanes.colour;
    if (!pts?.length) return lane === "bri" ? t("keeps its brightness") : t("keeps its colour");
    const p = this.pick && this.pick.lamp === lamp && this.pick.lane === lane ? pts[this.pick.i] : undefined;
    if (!p) return pts.length === 1 ? t("1 point") : t("{n} points", { n: pts.length });
    const when = this.tickLabel(Math.round(axisOf(ax.anchor)(p)), ax.anchor);
    if (lane === "colour") {
      const c = colourOf(p as ColPoint);
      return html`${when} · <span class="sw mini" style="background:${colourCss(c, ctColor)}"></span> ${this.colourText(c)}`;
    }
    const b = (p as BriPoint).bri;
    return `${when} · ${b === KEEP ? t("keeps its brightness") : b === null ? t("from the current level") : b === 0 ? t("Off") : `${b} %`}`;
  }

  private colourText(c: Colour | null): string {
    return colourName(c);
  }

  private renderLane(set: SceneSet, s: Scene, l: LampInfo, k: number, lane: LaneName, lanes: Lanes, gh: Ghost[], ax: Axis) {
    const key = `${l.lamp}/${lane}`;
    const closed = this.folded.has(key);
    const pts = (lane === "bri" ? lanes.bri : lanes.colour) ?? [];
    const on = pts.length > 0;
    const label = lane === "bri" ? t("Brightness") : t("Colour");
    const tOf = axisOf(ax.anchor);
    const canOff = lane === "bri" ? true : (lanes.bri?.length ?? 0) >= 2;
    return html`<div class="tlrow" @pointerdown=${() => this.activate(l.lamp)}>
        <div class="lh">
          <button type="button" class="icon flat" aria-expanded=${!closed} title=${closed ? t("Open the lane") : t("Fold the lane")} aria-label=${closed ? t("Open the lane") : t("Fold the lane")}
            @click=${() => this.toggle(key)}>${chev(!closed)}</button>
          <span class="lname">${label}</span>
          <label class="chk" title=${lane === "bri"
            ? t("Off: this scene changes only the colour; the lamp keeps its brightness and is never switched on.")
            : t("Off: this scene changes only the brightness; the lamp keeps its colour.")}>
            <input type="checkbox" .checked=${on} ?disabled=${on && !canOff} aria-label=${t("{lane} is set by this scene", { lane: label })}
              @change=${(e: Event) => { this.pick = null; this.edit(setLaneOn(set, s.id, l.lamp, lane, (e.target as HTMLInputElement).checked)); }} /></label>
          <button type="button" class="icon" ?disabled=${!on} title=${t("Add a point after the last one")} aria-label=${t("Add a point after the last one")}
            @click=${() => this.appendPoint(s, l, lane, gapMiddle(pts, tOf, lanesSpan(lanes, tOf) ?? ax.range))}>+</button>
          <span class="val">${this.laneValue(lanes, lane, l.lamp, ax)}</span>
          ${on && !canOff ? html`<span class="val why">${t("Stays on: the lamp needs a brightness track with 2 points, else nothing would be left to set.")}</span>` : nothing}
        </div>
        ${closed ? this.renderLaneSvg(s, l, k, lane, lanes, gh, ax, true) : this.renderLaneSvg(s, l, k, lane, lanes, gh, ax, false)}
      </div>`;
  }

  private local(ev: MouseEvent, el: Element): { x: number; y: number } {
    const b = (el.closest("svg") as SVGSVGElement).getBoundingClientRect();
    return { x: ev.clientX - b.left, y: ev.clientY - b.top };
  }

  private renderLaneSvg(s: Scene, l: LampInfo, k: number, lane: LaneName, lanes: Lanes, gh: Ghost[], ax: Axis, mini: boolean) {
    const tOf = axisOf(ax.anchor);
    const [from, to] = lanesSpan(lanes, tOf) ?? ax.range;
    const h = mini ? MINI_H : lane === "bri" ? BRI_H : COL_H;
    const pad = mini ? 4 : PAD_Y;
    const Y = (b: number) => h - pad - (b / 100) * (h - 2 * pad);
    const unY = (py: number) => ((h - pad - py) / (h - 2 * pad)) * 100;
    const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
    const r = coarse ? 8 : 6;
    const barTop = mini ? 5 : 9;
    const barH = mini ? MINI_H - 10 : COL_H - 22;
    const geo = { X: ax.X, unX: ax.unX, Y, bar: [barTop, barH] as [number, number] };
    const tol = coarse ? 12 : 8;
    const hits = (x: number, y: number): boolean => laneHit(lanes, lane, tOf, geo, x, y, tol);
    // a click on the line / bar (within a few px) adds a point right there; a click beside the first or last point adds one there; elsewhere it only closes the editor
    const click = (ev: MouseEvent) => {
      if ((ev.target as Element).closest(".pt")) return;
      if (Date.now() < this.noAddUntil) return;
      const p = this.local(ev, ev.currentTarget as Element);
      const has = (lane === "bri" ? lanes.bri : lanes.colour)?.length;
      if (hits(p.x, p.y) || (has && (p.x > ax.X(to) + 8 || p.x < ax.X(from) - 8))) {
        this.hover = null;
        this.addAt(s, l, lane, snapTime(ax.unX(p.x), ev.altKey));
      } else if (this.pick) this.pick = null;
    };
    const hov = (ev: PointerEvent) => {
      if (ev.pointerType === "touch" || this.drag || (ev.target as Element).closest(".pt")) return this.clearHover(l.lamp, lane);
      const p = this.local(ev, ev.currentTarget as Element);
      if (!hits(p.x, p.y)) return this.clearHover(l.lamp, lane);
      const t0 = snapTime(ax.unX(p.x), ev.altKey);
      const y = lane === "bri" ? Y(briAt(lanes, t0, tOf).bri) : barTop + barH / 2;
      const h = this.hover;
      if (!h || h.lamp !== l.lamp || h.lane !== lane || h.t !== t0 || Math.abs(h.y - y) > 0.5) this.hover = { lamp: l.lamp, lane, t: t0, y };
    };
    const sel = (i: number) => this.pick !== null && this.pick.lamp === l.lamp && this.pick.lane === lane && this.pick.i === i;
    const point = (p: BriPoint | ColPoint, i: number, cx: number, cy: number, fill: string, soft: boolean) => svg`<g class="pt ${sel(i) ? "sel" : ""} ${soft ? "soft" : ""} ${p.at !== undefined && ax.anchor === "sunset" ? "clock" : ""}"
        tabindex="0" role="slider" aria-label=${t("Point {n} of {lane}, {lamp}", { n: i + 1, lane: lane === "bri" ? t("Brightness") : t("Colour"), lamp: l.name })}
        aria-valuetext=${`${this.tickLabel(Math.round(tOf(p)), ax.anchor)}${lane === "bri" && typeof (p as BriPoint).bri === "number" ? `, ${(p as BriPoint).bri} %` : ""}`}
        @dblclick=${(ev: Event) => ev.stopPropagation()} @click=${(ev: Event) => ev.stopPropagation()}
        @keydown=${(ev: KeyboardEvent) => this.onPointKey(ev, s, l, lane, i)}
        @pointerdown=${(ev: PointerEvent) => this.onPointDown(ev, s, l, lane, i)}
        @pointermove=${(ev: PointerEvent) => this.onPointMove(ev, s, l, lane, i, ax, unY)}
        @pointerup=${() => this.endDrag()} @pointercancel=${() => this.endDrag()}>
        <circle class="halo" cx=${cx} cy=${cy} r="20"></circle><circle class="knob" cx=${cx} cy=${cy} r=${r} style=${fill ? `fill:${fill}` : ""}></circle></g>`;
    const ghostsSvg = mini ? nothing : gh.map((g, gi) => {
      const x0 = ax.X(g.span[0]);
      const x1 = ax.X(g.span[1]);
      const ov = g.overlap;
      const over = g.relation === "loses" && ov !== null;
      const text = `${this.sceneName(g.scene)}${g.approx ? " ≈" : ""} · ${ov === null ? t("never at the same time") : g.relation === "loses" ? t("wins here") : g.relation === "tie" ? t("same strength") : t("loses here")}`;
      // (the label stays inside the lane: cut with an ellipsis, right-aligned when it would run over the edge)
      const maxCh = Math.max(4, Math.floor((ax.w - 8) / 5.6));
      const shown = text.length > maxCh ? `${text.slice(0, maxCh - 1)}…` : text;
      const endAnchor = x0 + 4 + shown.length * 5.6 > ax.w - 2;
      const lx = endAnchor ? Math.min(ax.w - 4, Math.max(x1 - 4, shown.length * 5.6 + 4)) : Math.max(lane === "bri" ? 32 : 4, x0 + 4);
      return svg`<rect class="gspan" x=${x0} y="0" width=${Math.max(1, x1 - x0)} height=${h}><title>${text}</title></rect>
        ${over ? svg`<rect class="gspan over" x=${ax.X(ov![0])} y="0" width=${Math.max(1, ax.X(ov![1]) - ax.X(ov![0]))} height=${h}></rect>` : nothing}
        ${lane === "bri"
          ? svg`${briSegments(g.lanes.bri ?? [], g.tOf, ax.X, Y, g.span[0], g.span[1]).map((sg) => svg`<path class="ghost" d=${sg.d}></path>`)}
              <text class="glabel ${over ? "over" : ""}" x=${lx} y=${11 + gi * 11} text-anchor=${endAnchor ? "end" : "start"}>${shown}</text>`
          : svg`<defs><linearGradient id="g${k}_${gi}" gradientUnits="userSpaceOnUse" x1=${x0} x2=${x1} y1="0" y2="0">${colourStops(g.lanes.colour ?? [], g.tOf, g.span[0], g.span[1]).map((st) => svg`<stop offset=${st.offset} stop-color=${st.css}></stop>`)}</linearGradient></defs>
              ${g.lanes.colour?.length ? svg`<rect x=${x0} y=${h - 6 - gi * 5} width=${Math.max(1, x1 - x0)} height="4" rx="2" fill="url(#g${k}_${gi})" opacity="0.8"></rect>` : nothing}`}`;
    });
    const hv = this.hover && this.hover.lamp === l.lamp && this.hover.lane === lane && !mini ? this.hover : null;
    const frame = (body: unknown) => svg`<svg class="lane ${hv ? "addable" : ""}" width=${ax.w} height=${h} viewBox="0 0 ${ax.w} ${h}" role="group" aria-label=${t("{lane} of {lamp} over the time axis", { lane: lane === "bri" ? t("Brightness") : t("Colour"), lamp: l.name })}
        @click=${mini ? undefined : click} @pointermove=${mini ? undefined : hov} @pointerleave=${() => this.clearHover(l.lamp, lane)}>
        <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="color-mix(in srgb, var(--yaac-error) 7%, transparent)"></rect><line x1="0" y1="0" x2="0" y2="7" stroke="var(--yaac-error)" stroke-width="1.5" opacity="0.28"></line></pattern></defs>
        ${this.renderGrid(ax, h)}${ghostsSvg}${body}</svg>`;
    if (lane === "bri") {
      const pts = lanes.bri ?? [];
      if (!pts.length) return frame(svg`<text class="off" x="10" y=${h / 2 + 4}>${t("The lamp keeps its brightness: this scene changes only the colour.")}</text>`);
      const segs = briSegments(pts, tOf, ax.X, Y, from, to);
      return frame(svg`
        ${mini ? nothing : [0, 50, 100].map((b) => svg`<line class="grid h" x1="0" x2=${ax.w} y1=${Y(b)} y2=${Y(b)}></line><text x="3" y=${Y(b) + (b === 100 ? 10 : -2)}>${b} %</text>`)}
        <path class="area" d=${briArea(pts, tOf, ax.X, Y, from, to)}></path>
        ${segs.map((sg) => svg`<path class="line ${sg.soft ? "soft" : ""}" d=${sg.d}></path>`)}
        ${mini ? nothing : pts.map((p, i) => point(p, i, ax.X(tOf(p)), Y(drawBriOf(pts, i)), "", typeof p.bri !== "number"))}
        ${hv ? svg`<circle class="hoverpt" cx=${ax.X(hv.t)} cy=${hv.y} r=${r}><title>${t("Click to add a point")}</title></circle>` : nothing}`);
    }
    const pts = lanes.colour ?? [];
    if (!pts.length) return frame(svg`<text class="off" x="10" y=${h / 2 + 4}>${t("The lamp keeps its colour: this scene changes only the brightness.")}</text>`);
    const stops = colourStops(pts, tOf, from, to);
    const top = barTop;
    const bh = barH;
    return frame(svg`
      <defs><linearGradient id="c${k}" gradientUnits="userSpaceOnUse" x1=${ax.X(from)} x2=${ax.X(to)} y1="0" y2="0">${stops.map((st) => svg`<stop offset=${st.offset} stop-color=${st.css}></stop>`)}</linearGradient></defs>
      <rect class="strip" x=${ax.X(from)} y=${top} width=${Math.max(1, ax.X(to) - ax.X(from))} height=${bh} rx="6" fill="url(#c${k})"></rect>
      ${mini ? nothing : pts.map((p, i) => point(p, i, ax.X(tOf(p)), top + bh / 2, colourCss(colourOf(p), ctColor), false))}
      ${hv ? svg`<circle class="hoverpt" cx=${ax.X(hv.t)} cy=${hv.y} r=${r}><title>${t("Click to add a point")}</title></circle>` : nothing}`);
  }

  private clearHover(lamp: string, lane: LaneName): void {
    if (this.hover && this.hover.lamp === lamp && this.hover.lane === lane) this.hover = null;
  }

  private endDrag(): void {
    this.drag = null;
    this.tip = null;
  }

  private addAt(s: Scene, l: LampInfo, lane: LaneName, tt: number, bri?: number): void {
    this.commitAdd(s, l, lane, addLanePoint(this.set, s.id, l.lamp, lane, tt, bri));
  }

  /** The "+" button: a point after the last one (the axis grows to show it); ``fallback`` when there is no room after it. */
  private appendPoint(s: Scene, l: LampInfo, lane: LaneName, fallback: number): void {
    const r = appendLanePoint(this.set, s.id, l.lamp, lane);
    if (r) this.commitAdd(s, l, lane, r);
    else this.addAt(s, l, lane, fallback);
  }

  private commitAdd(s: Scene, l: LampInfo, lane: LaneName, r: { set: SceneSet; index: number } | null): void {
    if (!r) return;
    this.pick = { lamp: l.lamp, lane, i: r.index };
    const lanes = lanesOf(r.set.scenes.find((x) => x.id === s.id)?.lamps[l.lamp], anchorOf(s));
    const p = (lane === "bri" ? lanes?.bri : lanes?.colour)?.[r.index];
    if (this.view && p) {
      const pos = axisOf(anchorOf(s))(p);
      if (pos < this.view[0] || pos > this.view[1]) this.view = extendRange(this.view, [pos, pos], anchorOf(s)); // (widened, not jumped)
    }
    this.edit(r.set, l.lamp, this.pointPreview(r.set, s.id, l, lane, r.index));
    this.notify(t("Point added"));
  }

  /** What the lamp shows at the time of a point (brightness and colour of both lanes there). */
  private pointPreview(set: SceneSet, id: number, l: LampInfo, lane: LaneName, i: number): PreviewLevel | null {
    const s = set.scenes.find((x) => x.id === id);
    const lanes = s ? lanesOf(s.lamps[l.lamp], anchorOf(s)) : null;
    const p = (lane === "bri" ? lanes?.bri : lanes?.colour)?.[i];
    if (!s || !lanes || !p) return null;
    const tOf = axisOf(anchorOf(s));
    return levelAt(lanes, tOf(p), tOf, this.current(l)?.bri || 50);
  }

  private onPointDown(ev: PointerEvent, s: Scene, l: LampInfo, lane: LaneName, i: number): void {
    ev.stopPropagation();
    // close points (< ~24 px) overlap their touch targets: the point nearest to the finger wins
    let el = ev.currentTarget as Element;
    const all = Array.from(el.closest("svg")?.querySelectorAll(".pt") ?? []);
    if (all.length > 1) {
      const dist = (e: Element) => {
        const b = e.querySelector(".knob")!.getBoundingClientRect();
        return Math.hypot(ev.clientX - (b.left + b.width / 2), ev.clientY - (b.top + b.height / 2));
      };
      let best = all.indexOf(el);
      for (let j = 0; j < all.length; j++) if (dist(all[j]) < dist(all[best]) - 0.5) best = j;
      if (best >= 0 && all[best] !== el) {
        el = all[best];
        i = best;
      }
    }
    const key = `${l.lamp}/${lane}/${i}`;
    const now = Date.now();
    if (this.lastTap && this.lastTap.key === key && now - this.lastTap.at < DOUBLE_MS) {
      this.lastTap = null;
      this.noAddUntil = now + DOUBLE_MS + 150;
      this.removePoint(s, l, lane, i);
      return;
    }
    this.lastTap = { key, at: now };
    this.dragSeq++;
    el.setPointerCapture(ev.pointerId);
    // grab offset: the point keeps its place under the finger (a tap or the first pixels of a drag never jump it to the pointer)
    const kb = el.querySelector(".knob")?.getBoundingClientRect();
    const ox = kb ? ev.clientX - (kb.left + kb.width / 2) : 0;
    const oy = kb ? ev.clientY - (kb.top + kb.height / 2) : 0;
    this.drag = { lamp: l.lamp, lane, i, pid: ev.pointerId, x: ev.clientX, y: ev.clientY, ox, oy, moved: false, link: this.linkLanes ? linkedIndex(this.set, s.id, l.lamp, lane, i) : null };
    this.pick = { lamp: l.lamp, lane, i };
    this.show(l.lamp, this.pointPreview(this.set, s.id, l, lane, i));
  }

  private onPointMove(ev: PointerEvent, s: Scene, l: LampInfo, lane: LaneName, i: number, ax: Axis, unY: (py: number) => number): void {
    const d = this.drag;
    if (!d || d.pid !== ev.pointerId || d.i !== i || d.lane !== lane || d.lamp !== l.lamp) return;
    if (!d.moved && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < DRAG_SLOP) return;
    d.moved = true;
    this.lastTap = null;
    const p0 = this.local(ev, ev.currentTarget as Element);
    const p = { x: p0.x - d.ox, y: p0.y - d.oy };
    const next = moveLanePointLinked(this.set, s.id, l.lamp, lane, i, snapTime(ax.unX(p.x), ev.altKey), lane === "bri" ? snapBri(unY(p.y), ev.shiftKey) : null, d.link);
    if (next !== this.set) this.edit(next, l.lamp, this.pointPreview(next, s.id, l, lane, i), `!drag${this.dragSeq}`);
    const q = (lane === "bri" ? lanesOf(next.scenes.find((x) => x.id === s.id)?.lamps[l.lamp], ax.anchor)?.bri : lanesOf(next.scenes.find((x) => x.id === s.id)?.lamps[l.lamp], ax.anchor)?.colour)?.[i];
    if (q) {
      const bri = lane === "bri" && typeof (q as BriPoint).bri === "number" ? ` · ${(q as BriPoint).bri} %` : lane === "colour" ? ` · ${this.colourText(colourOf(q as ColPoint))}` : "";
      this.tip = { x: ev.clientX + 14, y: ev.clientY - 34, text: `${this.tickLabel(Math.round(axisOf(ax.anchor)(q)), ax.anchor)}${bri}` };
    }
  }

  private onPointKey(ev: KeyboardEvent, s: Scene, l: LampInfo, lane: LaneName, i: number): void {
    const lanes = lanesOf(s.lamps[l.lamp], anchorOf(s));
    const p = (lane === "bri" ? lanes?.bri : lanes?.colour)?.[i];
    if (!p) return;
    const tt = axisOf(anchorOf(s))(p);
    const big = ev.shiftKey;
    let next: SceneSet | null = null;
    if (ev.key === "Delete" || ev.key === "Backspace") {
      ev.preventDefault();
      return this.removePoint(s, l, lane, i);
    }
    if (ev.key === "ArrowLeft") next = moveLanePoint(this.set, s.id, l.lamp, lane, i, tt - (big ? 1 : 5));
    else if (ev.key === "ArrowRight") next = moveLanePoint(this.set, s.id, l.lamp, lane, i, tt + (big ? 1 : 5));
    else if (lane === "bri" && typeof (p as BriPoint).bri === "number" && (ev.key === "ArrowUp" || ev.key === "ArrowDown"))
      next = moveLanePoint(this.set, s.id, l.lamp, lane, i, null, ((p as BriPoint).bri as number) + (ev.key === "ArrowUp" ? 1 : -1) * (big ? 10 : 1));
    else if (ev.key === "Enter" || ev.key === " ") this.pick = { lamp: l.lamp, lane, i };
    if (!next) return;
    ev.preventDefault();
    this.pick = { lamp: l.lamp, lane, i };
    this.edit(next, l.lamp, this.pointPreview(next, s.id, l, lane, i), `key:${l.lamp}/${lane}/${i}`);
  }

  private removePoint(s: Scene, l: LampInfo, lane: LaneName, i: number): void {
    const next = removeLanePoint(this.set, s.id, l.lamp, lane, i);
    if (next === this.set) return;
    this.pick = null;
    this.endDrag();
    this.edit(next, l.lamp, null);
    this.notify(t("Point removed"));
  }

  private isSheet(): boolean {
    return typeof matchMedia !== "undefined" && matchMedia("(max-width: 800px)").matches;
  }

  /** Put the editor of the picked point next to the point (below, above, right or left: where it fits inside the window); a bottom sheet on small screens. */
  private placePop(): void {
    const pop = this.renderRoot.querySelector<HTMLElement>(".pop");
    if (!pop) {
      if (this.hadPop) this.noAddUntil = Math.max(this.noAddUntil, Date.now() + SHEET_CLOSE_MS); // a tap that closes the sheet (or lands while it closes) adds nothing
      this.hadPop = false;
      this.revealKey = "";
      // the room under the content stays reserved on a phone: taking it away would clamp the scroll position and move the lanes under the finger
      this.style.removeProperty("--sheet-on");
      if (!this.isSheet()) this.style.removeProperty("--sheet-h");
      return;
    }
    this.hadPop = true;
    // bottom sheet: room below the content (so the picked point can scroll above the sheet) and the toast sits on top of the sheet
    if (this.isSheet()) {
      this.style.setProperty("--sheet-h", `${pop.offsetHeight}px`);
      this.style.setProperty("--sheet-on", `${pop.offsetHeight}px`);
    } else {
      this.style.removeProperty("--sheet-h");
      this.style.removeProperty("--sheet-on");
    }
    const knob = this.renderRoot.querySelector(".pt.sel .knob");
    const right = this.renderRoot.querySelector(".right")?.getBoundingClientRect();
    const win = this.renderRoot.querySelector(".win")!.getBoundingClientRect();
    if (!knob || !right) {
      pop.style.visibility = "hidden";
      return;
    }
    const k = knob.getBoundingClientRect();
    const sheet = this.isSheet();
    const key = `${this.selId}/${this.pick?.lamp}/${this.pick?.lane}/${this.pick?.i}`;
    // the picked point must be in view (under the bottom sheet, or after "+" put it off screen): scroll it in, smoothly
    if (key !== this.revealKey) {
      this.revealKey = key;
      const top = right.top + 40;
      const bottom = (sheet ? win.bottom - pop.offsetHeight : right.bottom) - 12;
      const dy = k.top < top ? k.top - top - 20 : k.bottom > bottom ? k.bottom - bottom + 20 : 0;
      if (dy) this.renderRoot.querySelector(".right")?.scrollBy({ top: dy, behavior: "smooth" });
    }
    const out = k.bottom < right.top + 26 || k.top > right.bottom || k.right < right.left || k.left > right.right;
    pop.style.visibility = out && !sheet ? "hidden" : "";
    if (sheet) {
      pop.style.left = pop.style.top = "";
      return;
    }
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const m = 8;
    const gap = 14;
    const cx = k.left + k.width / 2;
    const cy = k.top + k.height / 2;
    const xr: Range = [win.left + m, win.right - m - w];
    const yr: Range = [win.top + m, win.bottom - m - h];
    const cl = (v: number, r: Range): number => Math.min(Math.max(v, r[0]), Math.max(r[0], r[1]));
    const fitY = (y: number): boolean => y >= yr[0] - 1 && y <= yr[1] + 1;
    const fitX = (x: number): boolean => x >= xr[0] - 1 && x <= xr[1] + 1;
    let x = cl(cx - w / 2, xr);
    let y = k.bottom + gap;
    if (!fitY(y)) {
      y = k.top - gap - h;
      if (!fitY(y)) {
        // (neither below nor above: beside the point)
        if (fitX(k.right + gap)) [x, y] = [k.right + gap, cl(cy - h / 2, yr)];
        else if (fitX(k.left - gap - w)) [x, y] = [k.left - gap - w, cl(cy - h / 2, yr)];
        else y = cl(k.bottom + gap, yr);
      }
    }
    pop.style.left = `${Math.round(x)}px`;
    pop.style.top = `${Math.round(y)}px`;
  }

  /** The editor of the picked point, as a popover. */
  private renderPopover(set: SceneSet, lamps: LampInfo[]) {
    const s = set.scenes.find((x) => x.id === this.selId);
    const pk = this.pick;
    if (!s || s.kind !== "time" || !pk || this.folded.has(`${pk.lamp}/${pk.lane}`) || this.folded.has(pk.lamp)) return nothing;
    const l = lamps.find((x) => x.lamp === pk.lamp);
    const lanes = l ? lanesOf(s.lamps[l.lamp], anchorOf(s)) : null;
    const pts = lanes ? ((pk.lane === "bri" ? lanes.bri : lanes.colour) ?? []) : [];
    if (!l || !lanes || !pts[pk.i]) return nothing;
    return html`<div class="pop ${this.isSheet() ? "sheet" : ""} ${this.drag?.moved ? "dragging" : ""}" role="dialog" aria-label=${pk.lane === "bri" ? t("Brightness point") : t("Colour point")}
      @pointerdown=${(e: Event) => e.stopPropagation()}>${this.renderInspector(set, s, l, pk.lane, pk.i, lanes, anchorOf(s))}</div>`;
  }

  /** Put the picked point at a typed minute: in its gap, past a neighbour (re-sorted, with a note) or refused with the reason. */
  private placeTime(set: SceneSet, s: Scene, l: LampInfo, lane: LaneName, i: number, want: number, anchor: Anchor): void {
    const key = `${l.lamp}/${lane}/${i}`;
    const r = placePointTimeLinked(set, s.id, l.lamp, lane, i, want, this.linkLanes ? linkedIndex(set, s.id, l.lamp, lane, i) : null);
    const label = timeText(want, anchor);
    const why: Partial<Record<PlaceStatus, string>> = {
      taken: t("There is already a point at {time}. Pick another time.", { time: label }),
      range: t("{time} is outside the time axis ({from} .. {to}).", { time: label, from: timeText(T_RANGE[anchor][0], anchor), to: timeText(T_RANGE[anchor][1], anchor) }),
    };
    if (r.status === "taken" || r.status === "range") {
      this.timeMsg = { key, field: this.timeField, text: why[r.status]!, bad: label };
      return;
    }
    this.timeMsg = null;
    this.pick = { lamp: l.lamp, lane, i: r.index };
    this.edit(r.set, l.lamp, this.pointPreview(r.set, s.id, l, lane, r.index));
    if (!this.view) this.frozen = null; // an automatic axis frames the points at their new times
    if (r.status === "reordered") this.notify(t("Moved to {time}; the points are in order again.", { time: label }));
  }

  private renderTransition(set: SceneSet, s: Scene, l: LampInfo, lane: LaneName, i: number, lanes: Lanes, anchor: Anchor, apply: (n: SceneSet) => void) {
    const p = ((lane === "bri" ? lanes.bri : lanes.colour) ?? [])[i];
    const tr = transitionOf(lanes, lane, i, axisOf(anchor));
    if (!tr) return nothing;
    const d = durationText(tr.minutes);
    const sentence =
      lane === "bri" && tr.from !== null && tr.to !== null
        ? tr.kind === "glide"
          ? t("Glides from {a} % to {b} % over {d}.", { a: tr.from, b: tr.to, d })
          : t("Stays at {a} % for {d}, then jumps to {b} %.", { a: tr.from, b: tr.to, d })
        : tr.kind === "glide"
          ? t("The colour glides over {d}.", { d })
          : t("The colour stays for {d}, then jumps to the next one.", { d });
    const set1 = (shape: Shape) => apply(setLaneShape(set, s.id, l.lamp, lane, i, shape));
    return html`<div class="row trans">
      <b>${t("Transition to the next point")}</b>
      <span class="seg" role="radiogroup" aria-label=${t("Transition to the next point")}>
        <button type="button" role="radio" aria-checked=${tr.kind === "glide"} class=${tr.kind === "glide" ? "on" : ""} title=${t("The value changes slowly from this point to the next one.")}
          @click=${() => tr.kind !== "glide" && set1("linear")}>
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true" style="vertical-align:-1px"><path d="M1 8L15 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg> ${t("Glide")}</button>
        <button type="button" role="radio" aria-checked=${tr.kind === "step"} class=${tr.kind === "step" ? "on" : ""} title=${t("The value stays as it is and jumps to the next one when that point is reached.")}
          @click=${() => tr.kind !== "step" && set1("hold")}>
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true" style="vertical-align:-1px"><path d="M1 8H10V2H15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg> ${t("Jump right away")}</button>
      </span>
      ${tr.kind === "glide"
        ? html`<label class="chk" title=${t("How the glide is shaped")}>${t("Shape")}
            <select aria-label=${t("Shape")} @change=${(ev: Event) => set1((ev.target as HTMLSelectElement).value as Shape)}>
              ${SHAPES.filter((sh) => sh !== "hold").map((sh) => html`<option value=${sh} ?selected=${(p.shape ?? "linear") === sh}>${SHAPE_LABEL[sh]()}</option>`)}
            </select></label>`
        : nothing}
      <span class="muted sentence">${sentence}</span>
    </div>`;
  }

  private renderInspector(set: SceneSet, s: Scene, l: LampInfo, lane: LaneName, i: number, lanes: Lanes, anchor: Anchor) {
    const pts = (lane === "bri" ? lanes.bri : lanes.colour) ?? [];
    const p = pts[i];
    const tOf = axisOf(anchor);
    const [lo, hi] = T_RANGE[anchor];
    const pos = Math.round(tOf(p));
    const apply = (next: SceneSet) => this.edit(next, l.lamp, this.pointPreview(next, s.id, l, lane, i));
    const cur = this.current(l);
    const bp = p as BriPoint;
    const kind = lane !== "bri" ? "" : bp.bri === KEEP ? "keep" : bp.bri === null ? "cur" : bp.bri === 0 ? "off" : "num";
    const canRemove = removeLanePoint(set, s.id, l.lamp, lane, i) !== set;
    const key = `${l.lamp}/${lane}/${i}`;
    const msg = this.timeMsg && this.timeMsg.key === key ? this.timeMsg : null;
    const typed = (ev: Event, field: "t" | "at", parse: (v: string) => number | null, toAxis: (m: number) => number) => {
      const el = ev.target as HTMLInputElement;
      const m = parse(el.value);
      this.timeField = field;
      if (m === null) {
        this.timeMsg = { key, field, text: anchor === "clock" || p.at !== undefined ? t("That is not a time. Type it like 22:00 or 2200.") : t("That is not a number of minutes. Type it like -30 or 90."), bad: el.value };
        return;
      }
      this.placeTime(set, s, l, lane, i, toAxis(m), anchor);
    };
    return html`<div class="insp">
      <div class="head">
        <b>${lane === "bri" ? t("Brightness point") : t("Colour point")} ${i + 1}/${pts.length}</b>
        <span style="flex:1"></span>
        <button type="button" class="icon flat" title=${t("Close")} aria-label=${t("Close")} @click=${() => (this.pick = null)}>✕</button>
      </div>
      <div class="row">
        <label class="chk">${anchor === "clock" ? t("Time") : anchor === "trigger" ? t("Minutes after the start") : t("Minutes from sunset")}
          <input type="text" class="tin ${msg?.field === "t" ? "bad" : ""}" inputmode=${anchor === "clock" ? "numeric" : "text"} autocomplete="off" ?disabled=${p.at !== undefined && anchor !== "clock"}
            .value=${msg && msg.field === "t" ? msg.bad : timeText(pos, anchor)} title=${`${timeText(lo, anchor)} .. ${timeText(hi, anchor)}`} aria-invalid=${msg ? "true" : "false"}
            @input=${() => (this.timeMsg = null)}
            @change=${(ev: Event) => typed(ev, "t", (v) => parseTimeText(v, anchor), (m) => m)} /></label>
        ${anchor === "sunset"
          ? html`<label class="chk" title=${t("The point is at this clock time every day, whatever the sunset is.")}><input type="checkbox" .checked=${p.at !== undefined}
              @change=${(ev: Event) => {
                const at = (ev.target as HTMLInputElement).checked ? clockTextOf(pos, anchor) : null;
                const link = this.linkLanes ? linkedIndex(set, s.id, l.lamp, lane, i) : null;
                const one = setLaneClock(set, s.id, l.lamp, lane, i, at);
                apply(link === null ? one : setLaneClock(one, s.id, l.lamp, otherLane(lane), link, at));
              }} /> ${t("Fixed clock time")}</label>
            ${p.at !== undefined
              ? html`<input type="text" class="tin ${msg?.field === "at" ? "bad" : ""}" inputmode="numeric" autocomplete="off" aria-label=${t("Clock time")} .value=${msg && msg.field === "at" ? msg.bad : p.at}
                  @input=${() => (this.timeMsg = null)} @change=${(ev: Event) => typed(ev, "at", (v) => parseClock(v), (m) => m - SUNSET_EST)} />`
              : nothing}`
          : nothing}
      </div>
      ${msg ? html`<div class="err" role="alert">${msg.text}</div>` : nothing}
      ${linkedIndex(set, s.id, l.lamp, lane, i) !== null
        ? html`<label class="chk" title=${t("The point of the other track at the same time moves with this one.")}><input type="checkbox" .checked=${this.linkLanes}
            @change=${(ev: Event) => (this.linkLanes = (ev.target as HTMLInputElement).checked)} /> ${lane === "bri" ? t("Move colour too") : t("Move brightness too")}</label>
          <span class="help linkhelp">${lane === "bri" ? t("Dragging this point also moves the colour point at the same time.") : t("Dragging this point also moves the brightness point at the same time.")}</span>`
        : nothing}
      ${this.renderTransition(set, s, l, lane, i, lanes, anchor, apply)}
      <div class="row">
        <button type="button" ?disabled=${!cur || (lane === "colour" && !colourOf(cur))} title=${cur ? t("Take the lamp's current brightness and colour") : t("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => {
            if (!cur) return;
            const c = colourOf(cur);
            apply(lane === "bri" ? setLaneBri(set, s.id, l.lamp, i, cur.bri) : c ? setLaneColour(set, s.id, l.lamp, i, c) : set);
          }}>${t("Use the lamp's current state")}</button>
        <span style="flex:1"></span>
        <button type="button" class="danger ${canRemove ? "" : "dim"}" aria-disabled=${canRemove ? "false" : "true"} title=${canRemove ? "" : t("This point cannot be removed: a lamp curve needs at least 2 points.")}
          @click=${() => (canRemove ? this.removePoint(s, l, lane, i) : this.notify(t("This point cannot be removed: a lamp curve needs at least 2 points."), false))}>${t("Remove point")}</button>
      </div>
      ${lane === "bri"
        ? html`<div class="row">
            <span class="seg">
              <button type="button" class=${kind === "num" ? "on" : ""} @click=${() => apply(setLaneBri(set, s.id, l.lamp, i, typeof bp.bri === "number" && bp.bri > 0 ? bp.bri : Math.round(drawBriOf(lanes.bri ?? [], i)) || 30))}>${t("Brightness")}</button>
              <button type="button" class=${kind === "off" ? "on" : ""} title=${t("The lamp is switched off at this point.")} @click=${() => apply(setLaneBri(set, s.id, l.lamp, i, 0))}>${t("Off")}</button>
              <button type="button" class=${kind === "keep" ? "on" : ""} ?disabled=${i === 1 && lanes.bri?.[0].bri === null}
                title=${t("Only the colour changes; the lamp keeps its brightness and is not switched on.")} @click=${() => apply(setLaneBri(set, s.id, l.lamp, i, KEEP))}>${t("Keep brightness")}</button>
              ${i === 0
                ? html`<button type="button" class=${kind === "cur" ? "on" : ""} ?disabled=${pts.length < 2 || lanes.bri?.[1]?.bri === KEEP}
                    title=${t("The first segment fades from whatever the lamp shows when the scene starts.")} @click=${() => apply(setLaneBri(set, s.id, l.lamp, i, null))}>${t("Start from the current level")}</button>`
                : nothing}
            </span>
            ${kind === "num" || kind === "off"
              ? html`<input type="range" min="0" max="100" .value=${String(bp.bri)} aria-label=${t("Brightness")} @input=${(ev: Event) => apply(setLaneBri(set, s.id, l.lamp, i, Number((ev.target as HTMLInputElement).value)))} />
                  <span style="white-space:nowrap">${this.num(bp.bri as number, { min: 0, max: 100, label: t("Brightness") }, (v) => apply(setLaneBri(set, s.id, l.lamp, i, v)))} %</span>`
              : nothing}
          </div>`
        : this.renderColour(colourOf(p as ColPoint), (c) => c && apply(setLaneColour(set, s.id, l.lamp, i, c)), false, this.favs[l.entity] ?? [], 120)}
    </div>`;
  }

  // -- static levels (by hand / automatic) -----------------------------------------------------------------

  private renderStatics(set: SceneSet, s: Scene, lamps: LampInfo[], learned: ReturnType<typeof learnedOf>) {
    return html`<div class="statics">${lamps.map((l) => this.renderStatic(set, s, l, learned))}</div>
      <div class="help">${s.kind === "base"
        ? t("A base scene sends no claims; its lamp entries are ignored.")
        : t("This scene has no time axis: each lamp gets one level. A lamp that is not in the scene is left as it is.")}</div>`;
  }

  private renderStatic(set: SceneSet, s: Scene, l: LampInfo, learned: ReturnType<typeof learnedOf>) {
    const e = s.lamps[l.lamp];
    const card = cardOf(e);
    const cur = this.current(l);
    const open = this.folded.has(`+${l.lamp}`);
    const put = (patch: Partial<Card>) => this.setCardOf(set, s, l.lamp, patchCard(card, patch));
    const setState = (st: "none" | "off" | "level") => {
      const fresh = setCellState(set, s.id, l.lamp, st);
      this.edit(fresh, l.lamp, previewLevel(fresh.scenes.find((x) => x.id === s.id)?.lamps[l.lamp]));
    };
    const css1 = card.colour ? colourCss(card.colour, ctColor) : "";
    const riv = rivals(set, s.id, l.lamp);
    const descOpen = this.folded.has(`d:${l.lamp}`);
    return html`<div class="srow ${this.active === l.lamp ? "act" : ""}" @pointerdown=${() => this.activate(l.lamp)} @focusin=${() => this.activate(l.lamp)}>
      <div class="lhead">
        <span class="lname">${this.lampTitle(l)}
          ${l.known ? nothing : html`<span class="err">${t("This lamp is not among the targets")}</span>`}
          ${e ? this.renderRivalChip(l.lamp, riv) : nothing}
          ${isLearned(learned, s.id, l.lamp) ? html`<span class="badge" title=${levelText(learned[String(s.id)]?.[l.lamp] as Level)}>${t("learned")}</span>` : nothing}</span>
        ${l.desc && (!this.isSheet() || descOpen)
          ? html`<span class="desc ${descOpen ? "open" : ""}" title=${l.desc}>${l.desc}</span>`
          : nothing}
        ${l.desc && (this.isSheet() || l.desc.length > 70)
          ? html`<button type="button" class="flat tiny" aria-expanded=${descOpen} @click=${() => this.toggle(`d:${l.lamp}`)}>${descOpen ? t("Less") : this.isSheet() ? t("About this lamp") : t("More")}</button>`
          : nothing}
        ${e ? this.renderRivalDetail(l.lamp, riv) : nothing}
      </div>
      <span class="seg">
        <button type="button" class=${card.state === "none" ? "on" : ""} title=${t("The lamp is not touched by this scene.")} @click=${() => setState("none")}>${t("Not in scene")}</button>
        <button type="button" class=${card.state === "off" ? "on" : ""} title=${t("The scene switches the lamp off.")} @click=${() => setState("off")}>${t("Off")}</button>
        <button type="button" class=${card.state === "level" ? "on" : ""} @click=${() => setState("level")}>${t("On")}</button>
      </span>
      <span class="lvl">
        ${card.state === "level"
          ? html`<input type="range" min="1" max="100" .value=${String(card.bri)} aria-label=${t("Brightness")} @input=${(ev: Event) => put({ bri: Number((ev.target as HTMLInputElement).value) })} />
              ${this.num(card.bri, { min: 1, max: 100, label: t("Brightness") }, (v) => put({ bri: v }))} %`
          : html`<span class="muted">${card.state === "off" ? t("The scene switches the lamp off.") : t("The lamp is not touched by this scene.")}</span>`}
      </span>
      ${card.state === "level"
        ? html`<button type="button" class="colbtn" aria-expanded=${open} title=${t("Colour, fades and more")} @click=${() => this.toggle(`+${l.lamp}`)}>
            ${card.cycle
              ? card.cycle.slice(0, 4).map((c) => html`<span class="sw" style="background:${colourCss(c.colour, ctColor)}"></span>`)
              : html`<span class="sw" style="background:${css1 || "var(--yaac-surface-2)"}"></span>`}
            ${card.cycle ? t("Cycle through colours") : card.colour ? this.colourText(card.colour) : t("Colour unchanged")} ${open ? "▴" : "▾"}</button>`
        : card.state === "off" && s.kind === "manual"
          ? html`<button type="button" aria-expanded=${open} @click=${() => this.toggle(`+${l.lamp}`)}>${t("More")} ${open ? "▴" : "▾"}</button>`
          : html`<span></span>`}
      ${s.kind === "base" ? html`<span></span>` : html`<button type="button" ?disabled=${!cur || card.state === "none"} title=${card.state === "none" ? t("The lamp is not touched by this scene.") : cur ? t("Take the lamp's current brightness and colour") : t("The lamp's state is not available (no entity or unavailable)")}
        @click=${() => cur && this.likeNow(set, s, l.lamp, cur)}>${t("Copy from lamp")}</button>`}
      ${isLearned(learned, s.id, l.lamp) && this.clearLearned
        ? html`<div class="more"><div class="row"><span class="muted">${t("Learned from a change at the lamp")}: ${levelText(learned[String(s.id)]?.[l.lamp] as Level)}</span>
            <button type="button" @click=${() => void this.clearLearned!(s.id, l.lamp)}>${t("Reset learned")}</button></div></div>`
        : nothing}
      ${open && card.state !== "none"
        ? html`<div class="more" data-more=${l.lamp}>
            ${card.state === "level" ? this.renderLevel(set, s, l, card) : nothing}
            ${s.kind === "manual" && !overridesHand(s)
              ? html`<div class="row"><label title=${t("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
                  <input type="checkbox" .checked=${card.yield} @change=${(ev: Event) => put({ yield: (ev.target as HTMLInputElement).checked })} /> ${t("Automation may override")}</label></div>`
              : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  /** A lamp was touched: it is the one that is previewed. */
  private activate(lamp: string): void {
    if (this.active === lamp) return;
    const s = this.draft?.scenes.find((x) => x.id === this.selId);
    this.active = lamp;
    if (!s) return;
    if (s.kind === "time") this.show(lamp, null);
    else this.show(lamp, previewLevel(s.lamps[lamp]));
  }

  private setCardOf(set: SceneSet, s: Scene, lamp: string, card: Card): void {
    this.edit(setCard(set, s.id, lamp, card), lamp, previewLevel(card));
  }

  private likeNow(set: SceneSet, s: Scene, lamp: string, cur: Level): void {
    const e = s.lamps[lamp];
    const old = cardOf(isLevel(e) ? e : undefined);
    const card = patchCard(old, { state: cur.bri === 0 ? "off" : "level", bri: cur.bri || old.bri, colour: cur.bri === 0 ? old.colour : colourOf(cur) });
    this.setCardOf(set, s, lamp, card);
  }

  private renderLevel(set: SceneSet, s: Scene, l: LampInfo, card: Card) {
    const put = (patch: Partial<Card>) => this.setCardOf(set, s, l.lamp, patchCard(card, patch));
    const fade = (key: "up_s" | "down_s", label: string) => html`<label>${label}
      <input type="number" class="wide" min="0" step="any" placeholder=${t("lamp default")} .value=${card[key] === undefined ? "" : String(card[key])}
        @focus=${() => { this.fieldSeq++; this.typedLast = null; }} @input=${(e: Event) => this.typeLive(e, { min: 0, label }, (v) => put({ [key]: v }))}
        @change=${(e: Event) => {
          const v = (e.target as HTMLInputElement).value.trim();
          const n = v === "" || !Number.isFinite(Number(v)) ? undefined : Math.max(0, Number(v));
          if (n !== this.typedLast) this.withFieldKey(label, () => put({ [key]: n }));
          this.typedLast = null;
        }} /> s</label>`;
    const favs = this.favs[l.entity] ?? [];
    return html`
      ${card.cycle ? nothing : this.renderColour(card.colour, (c) => put({ colour: c }), true, favs, this.isNarrow() ? 104 : 140)}
      <div class="row"><label><input type="checkbox" .checked=${!!card.cycle}
        @change=${(e: Event) => this.setCardOf(set, s, l.lamp, (e.target as HTMLInputElement).checked ? startCycle(card) : patchCard(card, { cycle: null }))} /> ${t("Cycle through colours")}</label></div>
      ${card.cycle ? this.renderCycle(card, put, favs) : nothing}
      <div class="row">${fade("up_s", t("Fade up"))}${fade("down_s", t("Fade down"))}</div>`;
  }

  private renderCycle(card: Card, put: (p: Partial<Card>) => void, favs: Colour[]) {
    const cyc = card.cycle ?? [];
    const apply = (fn: (c: Card) => Card) => {
      const n = fn(card);
      put({ cycle: n.cycle, period_s: n.period_s });
    };
    return html`<div class="cyc">
      ${cyc.map(
        (c, i) => html`<div class="item">
          <div style="flex:1">${this.renderColour(c.colour, (col) => col && apply((x) => setCycleColour(x, i, col)), false, favs, 100)}</div>
          <button type="button" class="icon" title=${t("Remove colour")} aria-label=${t("Remove colour")} ?disabled=${cyc.length <= 2} @click=${() => apply((x) => removeCycleColour(x, i))}>✕</button>
        </div>`,
      )}
      <div class="row">
        <button type="button" @click=${() => apply((x) => addCycleColour(x, { hs: [Math.round(Math.random() * 360), 80] }))}>+ ${t("Colour")}</button>
        <span class="fld">${t("Seconds per colour")} ${this.num(card.period_s ?? 30, { min: 5, label: t("Seconds per colour") }, (v) => apply((x) => setCyclePeriod(x, v)))}</span>
      </div>
    </div>`;
  }

  private fieldSeq = 0;
  private typedLast: number | null = null;

  /** Runs ``f`` so that the edits it makes join the undo step of the field being typed in. */
  private withFieldKey(label: string, f: () => void): void {
    this.inputKey = `num:${label}:${this.fieldSeq}`;
    try {
      f();
    } finally {
      this.inputKey = null;
    }
  }

  /** While typing: a valid value inside the limits is applied at once (one undo step per field edit); anything else waits for Enter / leaving the field. */
  private typeLive(e: Event, o: { min?: number; max?: number; label: string }, commit: (v: number) => void): void {
    const v = typedNumber((e.target as HTMLInputElement).value, o.min, o.max);
    if (v === null || v === this.typedLast) return;
    this.typedLast = v;
    this.withFieldKey(o.label, () => commit(v));
  }

  /** A number field with large - / + buttons (no tiny native spinner); Enter and leaving the field commit. */
  private num(value: number, o: { min?: number; max?: number; step?: number; label: string }, commit: (v: number) => void) {
    const fit = (v: number) => Math.min(o.max ?? Infinity, Math.max(o.min ?? -Infinity, v));
    const live = (e: Event) => this.typeLive(e, o, commit);
    const step = o.step ?? 1;
    return html`<span class="stepper"><button type="button" class="icon" tabindex="-1" title=${t("Decrease")} aria-label=${`${o.label}: ${t("Decrease")}`} ?disabled=${value <= (o.min ?? -Infinity)} @click=${() => commit(fit(value - step))}>−</button>
      <input type="number" min=${o.min ?? nothing} max=${o.max ?? nothing} step=${step} .value=${String(value)} aria-label=${o.label}
        @focus=${() => { this.fieldSeq++; this.typedLast = null; }} @input=${live}
        @change=${(e: Event) => {
          const el = e.target as HTMLInputElement;
          const v = Number(el.value);
          if (el.value.trim() === "" || !Number.isFinite(v)) el.value = String(value);
          else {
            el.value = String(fit(v));
            if (fit(v) !== this.typedLast) this.withFieldKey(o.label, () => commit(fit(v)));
          }
          this.typedLast = null;
        }} />
      <button type="button" class="icon" tabindex="-1" title=${t("Increase")} aria-label=${`${o.label}: ${t("Increase")}`} ?disabled=${value >= (o.max ?? Infinity)} @click=${() => commit(fit(value + step))}>+</button></span>`;
  }

  // -- colour editor ---------------------------------------------------------------------------------------

  /** Mode buttons, wheel / temperature slider / rgb and the recent colours of one colour. */
  private renderColour(colour: Colour | null, change: (c: Colour | null) => void, allowNone: boolean, favs: Colour[], size = 140) {
    const mode = modeOf(colour);
    const to = (m: ColourMode) => {
      if (m === mode) return;
      if (m === "none") {
        change(null);
        this.notify(t("This scene no longer sets a colour."));
      }
      else if (m === "ct") change({ ct: 2700 });
      else if (m === "hs") change(colour && "rgb" in colour ? { hs: rgbToHs(colour.rgb) } : colour && "ct" in colour ? { hs: rgbToHs(hexRgb(ctColor(colour.ct))) } : { hs: [30, 80] });
      else change(colour && "hs" in colour ? { rgb: hsToRgb(colour.hs[0], colour.hs[1]) } : colour && "ct" in colour ? { rgb: hexRgb(ctColor(colour.ct)) } : { rgb: [255, 255, 255] });
    };
    return html`<div style="display:flex;flex-direction:column;gap:6px">
      <span class="seg">
        ${allowNone ? html`<button type="button" class=${mode === "none" ? "on" : ""} title=${t("This scene leaves the colour of the lamp as it is.")} @click=${() => to("none")}>${t("Don't change colour")}</button>` : nothing}
        <button type="button" class=${mode === "ct" ? "on" : ""} @click=${() => to("ct")}>${t("White")}</button>
        <button type="button" class=${mode === "hs" ? "on" : ""} @click=${() => to("hs")}>${t("Colour wheel")}</button>
        <button type="button" class=${mode === "rgb" ? "on" : ""} @click=${() => to("rgb")}>RGB</button>
      </span>
      <div class="colbody" style=${mode === "hs" ? `min-height:${size + 8}px` : ""}>
      ${mode === "none" ? html`<div class="help">${t("This scene leaves the colour of the lamp as it is.")}</div>` : nothing}
      ${colour && "ct" in colour
        ? html`<div class="row"><input type="range" class="ct" min="1500" max="6500" step="50" style="--ct0:${ctColor(1500)};--ct1:${ctColor(6500)}" .value=${String(colour.ct)} aria-label=${t("White")}
              @input=${(e: Event) => change({ ct: Number((e.target as HTMLInputElement).value) })} />
            ${this.num(colour.ct, { min: 1000, max: 20000, step: 50, label: t("White") }, (v) => change({ ct: v }))} K</div>`
        : nothing}
      ${colour && "hs" in colour ? this.renderWheel(colour.hs, (hs) => change({ hs }), size) : nothing}
      ${colour && "rgb" in colour
        ? html`<div class="row"><input type="color" .value=${rgbHex(colour.rgb)} @input=${(e: Event) => {
            const h = (e.target as HTMLInputElement).value;
            change({ rgb: [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] });
          }} /><span class="muted">${rgbHex(colour.rgb)}</span></div>`
        : nothing}
      </div>
      ${mode !== "none"
        ? html`<div class="favs" title=${t("Quick colours")}><span class="muted">${t("Quick")}:</span>
            ${QUICK_COLOURS.map((f) => html`<button type="button" class="sw ${sameColour(f, colour) ? "cur" : ""}" style="background:${colourCss(f, ctColor)}" aria-label=${`${t("Use this colour")}: ${colourName(f)}`}
              title=${`${t("Use this colour")}: ${colourName(f)}`} @click=${() => change(f)}></button>`)}</div>`
        : nothing}
      ${favs.length
        ? html`<div class="favs" title=${t("Recent colours of this lamp")}><span class="muted">${t("Recent")}:</span>
            ${favs.map((f) => html`<button type="button" class="sw ${sameColour(f, colour) ? "cur" : ""}" style="background:${colourCss(f, ctColor)}" aria-label=${`${t("Use this colour")}: ${colourName(f)}`}
              title=${`${t("Use this colour")}: ${colourName(f)}`} @click=${() => change(f)}></button>`)}</div>`
        : nothing}
    </div>`;
  }

  private renderWheel(hs: readonly [number, number], change: (hs: [number, number]) => void, size: number) {
    const r = size / 2;
    const pos = hsToWheel(hs, r);
    const at = (e: PointerEvent) => {
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
      change(wheelToHs(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2), box.width / 2));
    };
    return html`<div class="wheelrow">
      <div class="wheel" style="--sz:${size}px" role="slider" aria-label=${t("Colour wheel")} aria-valuetext=${`${Math.round(hs[0])}° / ${Math.round(hs[1])} %`}
        @pointerdown=${(e: PointerEvent) => { this.dragSeq++; this.inputKey = `!wheel${this.dragSeq}`; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); at(e); }}
        @pointerup=${() => (this.inputKey = null)} @pointercancel=${() => (this.inputKey = null)}
        @pointermove=${(e: PointerEvent) => { if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) at(e); }}>
        <span class="mk" style="left:${r + pos.x}px;top:${r + pos.y}px;background:${rgbHex(hsToRgb(hs[0], hs[1]))}"></span>
      </div>
      <div class="row" style="flex-direction:column;align-items:flex-start">
        <span class="fld">${t("Hue")} ${this.num(Math.round(hs[0]), { min: 0, max: 360, label: t("Hue") }, (v) => change([v, hs[1]]))}°</span>
        <span class="fld">${t("Saturation")} ${this.num(Math.round(hs[1]), { min: 0, max: 100, label: t("Saturation") }, (v) => change([hs[0], v]))}%</span>
      </div>
    </div>`;
  }

  // -- main ------------------------------------------------------------------------------------------------

  private save(set: SceneSet): void {
    this.releaseAll();
    this.dispatchEvent(new CustomEvent("save", { detail: { scenes: scenesText(set), auto_scene: autoText(set) } }));
    this.saved = true;
    this.baseline = set;
    if (this.savedTimer !== null) clearTimeout(this.savedTimer);
    this.savedTimer = setTimeout(() => (this.saved = false), 2500);
  }

  private close(): void {
    this.releaseAll();
    this.dispatchEvent(new CustomEvent("close"));
  }

  render() {
    const set = this.draft;
    return html`<div class="win" role="dialog" aria-modal="true" aria-label=${t("Scenes")} @pointerdown=${(e: Event) => e.stopPropagation()}
        @keydown=${(e: KeyboardEvent) => {
          const el = e.target as HTMLInputElement;
          if (e.key === "Escape") {
            if (this.ask) this.ask = null;
            else if (this.pick) this.pick = null;
            else this.requestClose();
          }
          // Enter in a field commits it (the change event fires on blur)
          else if (e.key === "Enter" && el instanceof HTMLInputElement && (el.type === "text" || el.type === "number")) el.blur();
        }}>
      <header>
        <h2>${t("Scenes")}</h2>
        <button type="button" class="undo" ?disabled=${!canUndo(this.hist)} title=${`${t("Undo")} (Ctrl+Z)`} aria-label=${t("Undo")} @click=${() => this.stepHistory(-1)}>↶<span class="lbl"> ${t("Undo")}</span></button>
        <button type="button" class="undo" ?disabled=${!canRedo(this.hist)} title=${`${t("Redo")} (Ctrl+Y)`} aria-label=${t("Redo")} @click=${() => this.stepHistory(1)}>↷<span class="lbl"> ${t("Redo")}</span></button>
        <button type="button" class="icon" aria-label=${t("Close")} @click=${() => this.requestClose()}>✕</button>
      </header>
      ${set ? this.renderMain(set) : html`<div class="right"><div class="err">${t("The scenes are not a valid list; fix them in the field below.")}</div></div>`}
      <footer>
        ${this.preview
          ? html`<label class="row" title=${t("The lamp shows the level you are editing, until you close this window")}>
              <input type="checkbox" .checked=${this.livePreview} @change=${(e: Event) => this.togglePreview((e.target as HTMLInputElement).checked)} /> ${t("Live preview")}</label>`
          : nothing}
        ${this.previewError ? html`<span class="err" title=${this.previewError}>${t("Preview failed: the lamp is not running")}</span>` : nothing}
        <span class="grow"></span>
        ${set ? this.renderProblems(set) : nothing}
        <button type="button" class="btn-cancel" @click=${() => this.requestClose()}>${t("Cancel")}</button>
        <button type="button" class="primary btn-save" ?disabled=${!set || problems(set).length > 0} @click=${() => set && this.save(set)} aria-live="polite">${this.saved ? `✓ ${t("Saved")}` : t("Save")}
          ${set && isDirty(this.hist, this.baseline) && !this.saved ? html`<span class="dirtydot" role="img" title=${t("Unsaved changes")} aria-label=${t("Unsaved changes")}></span>` : nothing}</button>
      </footer>
      ${set ? this.renderPopover(set, this.lamps()) : nothing}
      ${this.renderAsk(set)}
      ${this.toast
        ? html`<div class="toast" role="status"><span>${this.toast.text}</span>${this.toast.undo
            ? html`<button type="button" @click=${() => { this.toast = null; this.stepHistory(-1); }}>${t("Undo")}</button>`
            : nothing}</div>`
        : nothing}
      ${this.tip ? html`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : nothing}
    </div>`;
  }

  /** The problems with the scene's name instead of its position in the list. */
  private renderProblems(set: SceneSet) {
    const p = problems(set).map((x) => x.replace(/^(.*?) (\d+)(?=[:\s/])/, (m, _w, n) => {
      const s = set.scenes[Number(n) - 1];
      return m.startsWith(t("Scene {n}", { n })) && s ? `„${this.sceneName(s)}“` : m;
    }));
    return p.length ? html`<div class="err probs ${this.probsOpen ? "open" : ""}" role="alert" @click=${() => { this.probsOpen = !this.probsOpen; }}>${p.map((x) => html`<div>${x}</div>`)}</div>` : nothing;
  }

  private renderMain(set: SceneSet) {
    const sel = set.scenes.find((s) => s.id === this.selId);
    const lamps = this.lamps();
    const learned = learnedOf(this.status);
    return html`<div class="main">
      <div class="left ${this.showList || !sel ? "" : "closed"}">${this.renderList(set)}</div>
      <div class="right" @scroll=${() => this.placePop()}>
        ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
        ${sel
          ? html`${this.renderSetup(set, sel)}
              ${lamps.length === 0 ? html`<div class="muted">${t("No LAMP blocks among the targets yet; link them above.")}</div>` : nothing}
              ${lamps.length === 0 ? nothing : sel.kind === "time" ? this.renderTimeline(set, sel, lamps, learned) : this.renderStatics(set, sel, lamps, learned)}`
          : html`<div class="muted">${t("Add a scene to start.")}</div>`}
      </div>
    </div>`;
  }
}

defineOnce("yaac-scene-window", YaacSceneWindow);

declare global {
  interface HTMLElementTagNameMap {
    "yaac-scene-window": YaacSceneWindow;
  }
}
