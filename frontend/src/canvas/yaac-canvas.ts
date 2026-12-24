/** SVG canvas: renders an Editor and forwards pointer/keyboard/drop events to it. */

import { defineOnce } from "../define";
import { serverText, t } from "../i18n";
import { refLinks } from "../model/sheets";
import { hotJumps, isJump, jumpLinks, jumpToWires, wiresToJumps } from "../model/jumps";
import { css, html, LitElement, nothing, svg, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";
import { repeat } from "lit/directives/repeat.js";
import { renderBlock, renderFrame, renderSwatch } from "../blocks/block-view";
import { liveChannels, mixSpec, swatchColor, swatchLabel, swatchRect, type MixSpec } from "../model/color";
import type { Layout, Target, WirePreview } from "../model/editor";
import type { Editor } from "../model/editor";
import { blockSize, FRAME, glyphCenter, GRID, inputsOf, ports, roundedPath, wirePoints } from "../model/geometry";
import { WireGeo } from "../model/wire-geo";
import { GLYPH_H, GLYPH_W } from "../model/glyphs";
import { quickAddSpot, quickMatches } from "../model/quick-add";
import { blockLiveInfo, type BlockLiveInfo } from "../model/block-live";
import { WheelRouter } from "../model/wheel";
import { blindWhys, BLINDS, whyLine } from "../model/blinds";
import { formatFull, isClipped } from "../model/valueview";
import { boolClass, clip, formatDuration, formatLive, parseForce, selIndex, type LiveState } from "../model/live";
import type { BlockData, CatalogEntry, WireData, PortType, SnippetData, Value } from "../model/types";
import { constantOf, formatValue, parseNumber } from "../model/params";
import { icon } from "../icons";
import { badge, isInstance } from "../model/block-types";
import { entryOf } from "../model/code-block";
import { isSimInput } from "../model/sim";
import { fitMinScale } from "../model/mobile";
import { canvasMenu, DoubleTap, LONG_PRESS_MS, moved, nearestPin, PIN_CORE_PX, PIN_HIT_BLOCK_PX, PIN_HIT_PX, SNAP_MOUSE_PX, SNAP_TOUCH_PX, TouchTracker, type CanvasAction, type CanvasMenuItem, type Pin, type Pt } from "../model/touch";
import { portType } from "../model/wiring";

/** Taps this soon after the next-block search opened are ignored. */
const QA_GUARD_MS = 450;

/** A finger (or the mouse) is down: long press and tap detection. */
interface Press {
  id: number;
  start: Pt;
  target: Target;
  touch: boolean;
  path: EventTarget[];
  moved: boolean;
  timer: number;
  /** Touch press near (not on) a port or constant chip: the gesture runs as the plain one (pan, block drag); a tap without moving goes to ``target`` instead. */
  soft?: { target: Target; event: PointerEvent };
}

const coarse = () => !!window.matchMedia?.("(pointer: coarse)").matches;

export const DRAG_MIME = "application/x-yaac-block";
export const SNIPPET_MIME = "application/x-yaac-snippet";

export class YaacCanvas extends LitElement {
  @property({ attribute: false }) editor?: Editor;
  /** Online mode: live values instead of editing; clicking an output opens the force popup. */
  @property({ attribute: false }) live?: LiveState;
  /** Bumped by the panel on every live message (LiveState is mutated in place). */
  @property({ type: Number }) liveVersion = 0;
  /** Online view inside a block type instance: values only, no forcing or tuning. */
  @property({ type: Boolean }) readonly = false;
  /** Backtest: a click on a port picks it for the trend (``yaac-port-pick``) instead of forcing. */
  @property({ type: Boolean }) pick = false;
  /** Simulation: a click on an input block sets its value, outputs are forced in the sandbox (no manual mode). */
  @property({ type: Boolean }) sim = false;
  /** Inputs (``"<block>.<port>"``) fed from outside the shown sheet: no constant shown. */
  @property({ attribute: false }) fed: Set<string> = new Set();
  /** View only (edit lock on touch devices): taps select, drags pan, nothing moves by accident. */
  @property({ type: Boolean }) locked = false;
  /** The panel shows its own selection bar (touch): the wire popover has no delete button then. */
  @property({ type: Boolean }) selectionBar = false;
  /** Online or simulation: blocks, areas and notes can be dragged (positions only, nothing else is edited). */
  @property({ type: Boolean }) movable = false;
  /** Full-value viewer of a DATA/TEXT port (live; edit: multi-line force editor of the force popup). */
  @state() private viewer: { id: string; port: string; type: PortType; paused: boolean; frozen: Value | undefined; edit: boolean; copied: boolean } | null = null;
  @state() private qaText = "";
  @state() private qaIndex = 0;
  private qaKey = "";
  /** When the next-block search opened: a tap right after the insert (meant for something else) must not pick an entry. */
  private qaAt = 0;
  @state() private forceEdit: { id: string; port: string; type: PortType; text: string; error: boolean } | null = null;

  private unsub?: () => void;
  private frame = 0;
  /**
   * The view when a pinch started. While pinching, the sheet is drawn at this view and only a CSS
   * transform follows the fingers: a zoom change makes the browser lay out all SVG text again,
   * far too slow per frame on a phone with a big plan. The real view is drawn when the pinch ends.
   */
  private pinchFrom: { x: number; y: number; scale: number; transform: string } | null = null;
  private spaceDown = false;
  private pointerId: number | null = null;
  /** Keep the plan fitted while the size settles (HA layout), until the user moves the view. */
  private autoFit = false;
  private resizer = new ResizeObserver(() => {
    if (this.autoFit) this.fitNow();
  });
  private lastPortClick: { key: string; t: number } | null = null;
  /** Fingers on the canvas (pinch), the current press (long press, tap) and double taps on the canvas. */
  private touch = new TouchTracker();
  private press: Press | null = null;
  private dblTap = new DoubleTap();
  /** The last fit cut the plan (readable zoom); pressing fit again shows the whole plan. */
  private fitCut = false;
  private fitWhole = false;
  /** Long-press menu (touch has no right click and no keyboard). */
  @state() private menu: { x: number; y: number; target: Target; items: CanvasMenuItem[]; ready: number } | null = null;
  /** Tooltip shown on a tap (touch has no hover). */
  @state() private tip: { x: number; y: number; text: string; block?: string; actions?: { label: string; run: () => void }[] } | null = null;
  private tipTimer = 0;
  /** "Select area" from the menu: the next one-finger drag on the canvas draws a marquee instead of panning. */
  @state() private marqueeNext = false;
  /** Inline editor for the constant of an unwired numeric input. */
  @state() private constEdit: { id: string; port: string; text: string; error: boolean } | null = null;
  /** Ticks every second while timers run online (countdown). */
  @state() private timerTick = 0;
  /** Jump mark under the pointer: its counterparts are highlighted. */
  @state() private hoverJump = "";
  private tickHandle: number | undefined;

  static styles = css`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; transform-origin: 0 0; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .grid-line { stroke: var(--yaac-grid); stroke-width: 1; fill: none; opacity: 0.5; }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-block-body, var(--yaac-surface)); stroke: var(--yaac-block-border, var(--yaac-border)); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block.noentity .body { stroke: var(--yaac-error); stroke-width: 1.5; }
    .block.noentity .sub { fill: var(--yaac-error); }
    .block text { font: 10.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-muted); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 11.5px; letter-spacing: 0.3px; }
    .block .id { font-size: 9px; opacity: 0.8; }
    .block .sub { text-anchor: middle; font-size: 9.5px; }
    .block .glyph { color: var(--yaac-text); }
    .block .scn-btn { cursor: pointer; }
    .block .scn-btn rect { fill: color-mix(in srgb, #fff 30%, transparent); stroke: color-mix(in srgb, #fff 60%, transparent); }
    .block .scn-btn path { stroke: #fff; stroke-width: 1.3; stroke-linecap: round; }
    .block .scn-btn:hover rect { fill: color-mix(in srgb, #fff 55%, transparent); }
    .block .vbtn { cursor: pointer; }
    .block .vbtn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .block .vbtn path { stroke: var(--yaac-muted); stroke-width: 1.4; stroke-linecap: round; }
    .block .vbtn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .block .vbtn:hover path { stroke: #fff; }
    .block .glyph .main { stroke: color-mix(in srgb, var(--glyph-color), #fff var(--yaac-glyph-lift, 0%)); }
    .block.frame .frame-bg { fill: color-mix(in srgb, var(--yaac-accent) 4%, transparent); stroke: var(--yaac-muted);
      stroke-width: 1.5; stroke-dasharray: 8 5; opacity: 0.8; pointer-events: none; }
    .block.frame.selected .frame-bg { stroke: var(--yaac-accent); opacity: 1; }
    .block.frame .frame-hit { fill: none; stroke: transparent; stroke-width: 10; pointer-events: stroke; cursor: move; }
    .block.frame .frame-title-hit { fill: transparent; cursor: move; }
    .block.frame .frame-title { font-size: 20px; font-weight: 700; fill: var(--yaac-text); opacity: 0.55; pointer-events: none; }
    .block.frame.empty-frame .frame-title { font-style: italic; font-weight: 400; opacity: 0.4; }
    .block.frame .frame-grip { cursor: nwse-resize; }
    .collapse-btn { cursor: pointer; }
    .collapse-btn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .collapse-btn path { fill: none; stroke: var(--yaac-muted); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .collapse-btn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .collapse-btn:hover path { stroke: #fff; }
    .block.area .header + .symbol { font-weight: 700; }
    .block.area .area-rest { fill: none; stroke: var(--yaac-muted); stroke-width: 1; stroke-dasharray: 4 6; opacity: 0.45; pointer-events: none; }
    .block.frame .frame-grip path { stroke: var(--yaac-accent); stroke-width: 1.5; stroke-linecap: round; }
    .block.note .note-bg { fill: var(--yaac-note-bg); stroke: var(--yaac-note-border); stroke-width: 1; }
    .sel-live text { font-size: 10px; font-weight: 700; fill: var(--yaac-ok); stroke: var(--yaac-surface); stroke-width: 3px; paint-order: stroke; }
    .sel-live circle { fill: var(--yaac-ok); }
    .sel-live .lever { fill: none; stroke: var(--yaac-ok); stroke-linecap: round; stroke-linejoin: round; transition: d 0.35s ease; }
    :host(.online) .block[data-type="SEL"] .glyph .main,
    :host(.online) .block[data-type="SEL_DATA"] .glyph .main { opacity: 0; }
    .block.ref .ref-body { stroke-width: 1.5; stroke-linejoin: round; }
    .block.ref .ref-line { fill: none; stroke-width: 2; }
    .block.ref .ref-name { font: 600 12px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; fill: var(--yaac-text); }
    .sel-live .stub { stroke: currentColor; opacity: 0.6; }
    .ref-jump text { font-size: 10.5px; text-anchor: middle; fill: var(--yaac-accent); cursor: pointer; }
    .ref-jump:hover text { text-decoration: underline; }
    .ref-jump.bad text { fill: var(--yaac-error); }
    .block.note .note-text { font-size: 12px; fill: var(--yaac-note-text); }
    .block.note.empty-note .note-text { font-style: italic; opacity: 0.6; }
    .block .comment { text-anchor: middle; font-size: 9.5px; font-style: italic; fill: var(--yaac-text); opacity: 0.75; }
    .swatch rect { fill: none; stroke: var(--yaac-border); stroke-width: 1; }
    .swatch.unknown rect, .swatch.invalid rect { fill: var(--yaac-surface-2); stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
    .swatch text { font: 600 8px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; pointer-events: none; }
    .swatch .q { font-size: 14px; fill: var(--yaac-muted); }
    .swatch path { stroke: var(--yaac-muted); stroke-width: 1.2; stroke-linecap: round; }
    .color-live .swatch:not(.invalid) rect { stroke: var(--yaac-ok); stroke-width: 1.5; }
    .const { cursor: text; }
    .const.BOOL { cursor: pointer; }
    .const rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .const text { font-size: 9.5px; font-variant-numeric: tabular-nums; opacity: 0.7; }
    .const.explicit text { fill: var(--yaac-text); opacity: 1; font-weight: 600; }
    .const.explicit rect { stroke: var(--yaac-muted); }
    .const:hover rect { stroke: var(--yaac-accent); }
    .const-edit { position: absolute; box-sizing: border-box; margin: 0; padding: 0 5px; border-radius: 5px;
      border: 1.5px solid var(--yaac-accent); background: var(--yaac-block-body, var(--yaac-surface)); color: var(--yaac-text);
      outline: none; font-family: var(--yaac-font, system-ui, sans-serif); font-weight: 600; line-height: 1; text-align: right;
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-accent) 30%, transparent); z-index: 2; }
    .const-edit.error { border-color: var(--yaac-error); }
    .port .dot { stroke: var(--yaac-surface); stroke-width: 1.5; }
    .port.BOOL .dot { fill: var(--yaac-bool); }
    .port.REAL .dot, .port.INT .dot { fill: var(--yaac-real); }
    .port.TEXT .dot { fill: var(--yaac-textport); }
    .port.DATA .dot { fill: var(--yaac-data); }
    /* bundle (DATA of named values): own colour and a square pin */
    .port.bundle .dot { fill: var(--yaac-bundle); }
    .port.bundle:hover .dot { transform: scale(1.25); transform-box: fill-box; transform-origin: center; }
    .port .neg { fill: var(--yaac-surface); stroke: var(--yaac-bool); stroke-width: 1.5; }
    .port { cursor: crosshair; }
    .port .hit { fill: transparent; }
    .port:hover .dot { r: 5px; }
    .port.stale .dot { fill: var(--yaac-error); }
    .port.stale text { fill: var(--yaac-error); text-decoration: line-through; }
    .wire-g.stale.stale .wire { --wc: var(--yaac-error); stroke-dasharray: 3 3; --mix: 100%; }
    .wire-g { cursor: pointer; }
    .wire-hit { fill: none; stroke: transparent; stroke-width: 10; }
    /* opaque colours mixed with the background instead of opacity: where a wire is drawn twice
       (bridge arcs on top, shared trunks of a branched net) it keeps the same colour */
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; pointer-events: none; --mix: 80%;
      stroke: color-mix(in srgb, var(--wc) var(--mix), var(--yaac-bg)); transition: stroke-width 0.1s; }
    .wire-g.BOOL .wire { --wc: var(--yaac-bool); }
    .wire-g.REAL .wire, .wire-g.INT .wire { --wc: var(--yaac-real); }
    .wire-g.TEXT .wire { --wc: var(--yaac-textport); }
    .wire-g.DATA .wire { --wc: var(--yaac-data); }
    .wire-g.bundle .wire { --wc: var(--yaac-bundle); stroke-width: 2.25; }
    .preview.BOOL { stroke: var(--yaac-bool); }
    .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .preview.TEXT { stroke: var(--yaac-textport); }
    .preview.DATA { stroke: var(--yaac-data); }
    .preview.bundle { stroke: var(--yaac-bundle); }
    .wire-g.delay .wire { stroke-dasharray: 6 4; }
    .wire.bridge { stroke-dasharray: none; }
    /* background-coloured band under each bridge: the crossing wire gets a small gap (no shadow, no filter) */
    .bridge-gap { fill: none; stroke: var(--yaac-bg); stroke-width: 4.5; stroke-linecap: butt; }
    .junction { cursor: ew-resize; }
    .junction .hit { fill: transparent; }
    .junction.BOOL .dot { fill: var(--yaac-bool); }
    .junction.REAL .dot, .junction.INT .dot { fill: var(--yaac-real); }
    .junction.TEXT .dot { fill: var(--yaac-textport); }
    .junction.DATA .dot { fill: var(--yaac-data); }
    .junction.bundle .dot { fill: var(--yaac-bundle); }
    .junction:hover .dot { r: 5px; }
    .wire-g:hover .wire, .wire-g.hover .wire { stroke-width: 3; --mix: 100%; }
    .wire-g.selected .wire { --wc: var(--yaac-accent); stroke-width: 3; --mix: 100%; }
    /* wires of the selected blocks: dashes running in signal direction */
    .wire-g.flow .wire { stroke-width: 2.5; --mix: 100%; stroke-dasharray: 6 4; animation: yaac-flow 0.5s linear infinite; }
    @keyframes yaac-flow { to { stroke-dashoffset: -10; } }
    @media (prefers-reduced-motion: reduce) { .wire-g.flow .wire { animation: none; } }
    .preview { fill: none; stroke-width: 2; stroke-dasharray: 5 4; opacity: 0.9; pointer-events: none; }
    .preview.ok { stroke-dasharray: none; }
    .target { pointer-events: none; fill: none; stroke-width: 2; }
    .target.ok { stroke: var(--yaac-ok); }
    .target.bad { stroke: var(--yaac-muted); opacity: 0.25; }
    .hint { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); padding: 6px 12px; border-radius: 10px;
      font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; background: var(--yaac-error);
      box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .marquee { fill: var(--yaac-accent); fill-opacity: 0.08; stroke: var(--yaac-accent); stroke-dasharray: 5 4; }
    .zoom { position: absolute; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 2px;
      padding: 4px; border-radius: 12px; background: var(--yaac-surface); color: var(--yaac-text);
      box-shadow: 0 4px 16px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .zoom button { all: unset; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
      cursor: pointer; color: var(--yaac-muted); }
    .zoom button:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .zoom .pct { min-width: 46px; text-align: center; font: 12px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; }
    .zoom .sep { width: 1px; height: 18px; background: var(--yaac-border); margin: 0 2px; }
    .empty { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
      color: var(--yaac-muted); font: 14px var(--yaac-font, system-ui, sans-serif); text-align: center; }
    .wire-g.BOOL.on .wire { --wc: var(--yaac-ok); stroke-width: 2.5; --mix: 100%; }
    .wire-g.BOOL.off .wire { --mix: 45%; }
    .live-val rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .live-val text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: var(--yaac-text); }
    .live-val.BOOL.on rect { fill: var(--yaac-ok); stroke: var(--yaac-ok); }
    .live-val.BOOL.on text { fill: #fff; }
    .live-val.clipped { cursor: zoom-in; }
    .live-val.clipped rect { stroke-dasharray: 3 2; }
    .live-val.in rect { opacity: 0.85; }
    .live-val.invalid text { fill: var(--yaac-muted); }
    .live-val.forced rect { fill: var(--yaac-force); stroke: var(--yaac-force); }
    .live-val.forced text { fill: #fff; }
    .bus-grip { cursor: ew-resize; }
    .bus-grip.lane { cursor: ns-resize; }
    .bus-grip .hit { fill: transparent; }
    .bus-grip .pill { fill: var(--yaac-accent); stroke: var(--yaac-surface); stroke-width: 1.5; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5)); }
    .bus-grip:hover .pill { fill: color-mix(in srgb, var(--yaac-accent) 80%, #fff); }
    .bus-grip path { fill: none; stroke: #fff; stroke-width: 1.5; stroke-linecap: round; }
    .live-val.hand rect { fill: var(--yaac-hand); stroke: var(--yaac-hand); }
    .live-val.hand text { fill: #fff; }
    .timer-live .track { fill: var(--yaac-border); }
    .timer-live .bar { fill: var(--yaac-accent); transition: width 1s linear; }
    .timer-live g rect { fill: var(--yaac-accent); }
    .timer-live g text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: #fff; }
    .timer-live g circle, .timer-live g path { fill: none; stroke: #fff; stroke-width: 1.2; stroke-linecap: round; }
    .hand-badge rect { fill: var(--yaac-hand); }
    .hand-badge text { font: 700 9px var(--yaac-font, system-ui, sans-serif); fill: #fff; letter-spacing: 0.06em; }
    .bstat { fill: none; stroke-width: 2; pointer-events: none; }
    .bstat.invalid { stroke: var(--yaac-warn); stroke-dasharray: 5 3; }
    .bstat.error { stroke: var(--yaac-error); }
    .bstat.forced { stroke: var(--yaac-force); }
    .block-err rect { fill: var(--yaac-error); }
    .blind-why rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .blind-why text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-text); }
    .block-err text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: #fff; }
    :host(.online) .block, :host(.online) .wire-g, :host(.online) .const, :host(.online) .junction { cursor: default; }
    :host(.online) .port.out { cursor: pointer; }
    :host(.online) .port.in, :host(.online) .vbtn { pointer-events: none; }
    :host(.online) .const { cursor: pointer; }
    :host(.online.movable) .block { cursor: move; }
    .viewer { position: absolute; z-index: 4; left: 50%; top: 50%; transform: translate(-50%, -50%); box-sizing: border-box;
      width: min(720px, 70%); max-height: 70%; display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .viewer .bar { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .viewer .bar .t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--yaac-muted); }
    .viewer button { all: unset; padding: 5px 10px; border-radius: 7px; cursor: pointer; background: var(--yaac-surface-2); }
    .viewer button:hover { background: var(--yaac-surface-hover); }
    .viewer button.on { background: var(--yaac-accent, var(--yaac-surface-hover)); }
    .viewer button.f { background: var(--yaac-force); color: #fff; }
    .viewer pre, .viewer textarea { box-sizing: border-box; margin: 0; width: 100%; min-height: 80px; overflow: auto; padding: 6px 8px;
      border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 12px ui-monospace, Consolas, monospace; outline: none; user-select: text; }
    .viewer pre { flex: 1; white-space: pre; }
    .viewer pre.wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
    .viewer textarea { resize: vertical; height: 40vh; max-height: 100%; white-space: pre; }
    .viewer textarea.error { border-color: var(--yaac-error); }
    .viewer .note { color: var(--yaac-muted); }
    .force-pop { position: absolute; z-index: 3; display: flex; align-items: center; gap: 4px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .force-pop .t { padding: 0 4px; color: var(--yaac-muted); white-space: nowrap; }
    .force-pop button { all: unset; padding: 4px 9px; border-radius: 7px; cursor: pointer; background: var(--yaac-surface-2); }
    .force-pop button:hover { background: var(--yaac-surface-hover); }
    .force-pop button.f { background: var(--yaac-force); color: #fff; }
    .force-pop input { width: 70px; padding: 3px 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .force-pop input.error { border-color: var(--yaac-error); }
    .quick-add { box-sizing: border-box; max-width: calc(100% - 8px); position: absolute; z-index: 3; width: 240px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .quick-add input { box-sizing: border-box; width: 100%; padding: 5px 8px; margin-bottom: 4px; border-radius: 6px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .qa-head { display: flex; align-items: center; gap: 4px; margin-bottom: 4px; }
    .qa-head input { margin-bottom: 0; flex: 1; min-width: 0; }
    .qa-close { all: unset; box-sizing: border-box; flex: 0 0 auto; width: 28px; height: 28px; text-align: center; line-height: 28px;
      border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
    .qa-close:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .quick-add input:focus { border-color: var(--yaac-accent); }
    .qa-item { display: flex; align-items: center; gap: 8px; padding: 4px 6px; border-radius: 6px; cursor: pointer; }
    .qa-item.sel { background: var(--yaac-surface-hover); }
    .qa-item b { min-width: 26px; padding: 2px 4px; border-radius: 4px; color: #fff; font-size: 10px; text-align: center; }
    .qa-item span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .qa-item b, .qa-item small { flex: none; }
    .qa-item small { color: var(--yaac-muted); }
    .qa-none { padding: 4px 6px; color: var(--yaac-muted); }
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
    .info { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); max-width: calc(100% - 32px); box-sizing: border-box;
      padding: 6px 12px; border-radius: 10px; font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; text-align: center;
      background: var(--yaac-accent); box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .armed { fill: none; stroke: var(--yaac-accent); stroke-width: 2.5; pointer-events: none; animation: yaac-pulse 1s ease-in-out infinite alternate; }
    @keyframes yaac-pulse { to { stroke-opacity: 0.35; } }
    .cm-back { position: absolute; inset: 0; z-index: 4; }
    .cmenu { position: absolute; z-index: 5; min-width: 200px; padding: 4px; border-radius: 12px; display: flex; flex-direction: column;
      background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .cmenu button { all: unset; box-sizing: border-box; padding: 10px 14px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
    .cmenu button:hover:not([disabled]) { background: var(--yaac-surface-hover); }
    .cmenu button[disabled] { opacity: 0.4; cursor: default; }
    .cmenu button.danger { color: var(--yaac-error); }
    .tip { position: absolute; z-index: 4; box-sizing: border-box; max-width: min(320px, calc(100% - 24px)); padding: 8px 10px; border-radius: 10px; white-space: pre-line;
      font: 12.5px/1.4 var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); background: var(--yaac-surface);
      box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); pointer-events: none; }
    .tip.acts { pointer-events: auto; }
    .tip-live { white-space: normal; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid var(--yaac-border); }
    .tip-live h4 { margin: 4px 0 2px; font-size: 10.5px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--yaac-muted); }
    .tip-live .kv { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1px 12px; font-variant-numeric: tabular-nums; }
    .tip-live .kv span:nth-child(odd) { color: var(--yaac-muted); overflow: hidden; text-overflow: ellipsis; }
    .tip-live .kv span:nth-child(even) { font-weight: 600; text-align: right; overflow-wrap: anywhere; }
    .tip-live .why { margin-top: 6px; font-weight: 600; overflow-wrap: anywhere; }
    .tip-live .why.err { color: var(--yaac-error); }
    .tip-acts { display: flex; gap: 8px; margin-top: 8px; }
    .tip-acts button { all: unset; box-sizing: border-box; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-weight: 600;
      background: var(--yaac-accent); color: #fff; }
    /* touch: bigger invisible hit areas (screen pixels at any zoom), bigger controls */
    @media (pointer: coarse) {
      .port .hit, .junction .hit, .bus-grip .hit { stroke: transparent; stroke-width: 14px; vector-effect: non-scaling-stroke; }
      .wire-hit { stroke-width: 22px; vector-effect: non-scaling-stroke; }
      .zoom button { width: 40px; height: 40px; }
      .force-pop { flex-wrap: wrap; max-width: calc(100% - 24px); }
      .force-pop input, .quick-add input, .viewer textarea { font-size: 16px; }
      .viewer { width: calc(100% - 16px); max-height: calc(100% - 16px); }
      .viewer button { padding: 8px 12px; }
      .force-pop button { padding: 8px 12px; }
      .qa-item { padding: 9px 6px; }
      .qa-close { width: 40px; height: 40px; line-height: 40px; }
      .port .hit { stroke-width: 18px; }
      /* port dots a little bigger, hit area stays ~30 px on screen */
      .port .dot { r: 5px; }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.tabIndex = 0;
    this.addEventListener("keydown", this.onKeyDown);
    this.addEventListener("keyup", this.onKeyUp);
    this.resizer.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsub?.();
    this.setTicking(false);
    this.removeEventListener("keydown", this.onKeyDown);
    this.removeEventListener("keyup", this.onKeyUp);
    this.resizer.disconnect();
  }

  private setTicking(on: boolean): void {
    if (on && this.tickHandle === undefined) this.tickHandle = window.setInterval(() => this.timerTick++, 1000);
    if (!on && this.tickHandle !== undefined) {
      window.clearInterval(this.tickHandle);
      this.tickHandle = undefined;
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    this.setTicking(!!this.live && this.live.timers.size > 0);
    if (changed.has("movable")) this.classList.toggle("movable", this.movable);
    if (changed.has("live")) {
      this.classList.toggle("online", !!this.live);
      this.constEdit = null;
      if (!this.live) {
        this.forceEdit = null;
        this.viewer = null;
      }
      this.editor?.cancelGesture();
    }
    if (changed.has("editor")) {
      this.unsub?.();
      this.unsub = this.editor?.onChange(() => this.schedule());
    }
  }

  /** Coalesce editor changes into one render per animation frame. */
  private schedule(): void {
    if (this.pinchFrom) return this.pinchPreview();
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.requestUpdate();
    });
  }

  private local(e: { clientX: number; clientY: number }) {
    const r = this.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private targetOf(e: Event): Target {
    let port: { port: string; dir: "in" | "out" } | null = null;
    let constPort: string | null = null;
    let count: number | null = null;
    let jump = false;
    let scenes = false;
    for (const el of e.composedPath()) {
      if (el instanceof SVGGElement && el.dataset.scenes) scenes = true;
      if (el instanceof SVGGElement && el.dataset.inputs) count = Number(el.dataset.inputs);
      if (el instanceof SVGGElement && el.dataset.const) constPort = el.dataset.const;
      if (el instanceof SVGGElement && el.dataset.refjump) jump = true;
      if (el instanceof SVGGElement && el.dataset.port) port = { port: el.dataset.port, dir: el.dataset.dir as "in" | "out" };
      if (el instanceof SVGGElement && el.dataset.wire) return { kind: "wire", key: el.dataset.wire };
      if (el instanceof SVGGElement && el.dataset.junction) return { kind: "junction", net: el.dataset.junction };
      if (el instanceof SVGGElement && el.dataset.busgrip) return { kind: "busgrip", net: el.dataset.busgrip };
      if (el instanceof SVGGElement && el.dataset.lanegrip) return { kind: "lanegrip", key: el.dataset.lanegrip };
      if (el instanceof SVGGElement && el.dataset.sidegrip) {
        return { kind: "sidegrip", key: el.dataset.sidegrip, side: el.dataset.side === "a" ? "a" : "b" };
      }
      if (el instanceof SVGGElement && el.dataset.frameresize) return { kind: "frameresize", id: el.dataset.frameresize };
      if (el instanceof SVGGElement && el.dataset.collapse) return { kind: "collapse", id: el.dataset.collapse };
      if (el instanceof SVGGElement && el.dataset.id) {
        if (constPort) return { kind: "const", id: el.dataset.id, port: constPort };
        if (jump) return { kind: "refjump", id: el.dataset.id };
        if (scenes) return { kind: "scenes", id: el.dataset.id };
        if (count !== null) return { kind: "inputs", id: el.dataset.id, n: count };
        return port ? { kind: "port", id: el.dataset.id, ...port } : { kind: "block", id: el.dataset.id };
      }
      if (el === this) break;
    }
    return { kind: "canvas" };
  }

  private onPointerDown = (e: PointerEvent) => {
    if (!this.editor) return;
    const touch = e.pointerType === "touch";
    this.menu = null;
    this.tip = null;
    // a touch pointerdown is default-prevented (no focus change, no blur): a tap outside closes the next-block search itself
    if (this.editor.quickAdd) this.editor.closeQuickAdd();
    if (touch) {
      e.preventDefault();
      if (this.touch.down(e.pointerId, this.local(e))) {
        // second finger: pinch zoom, the one-finger gesture is dropped
        this.autoFit = false;
        this.endPress();
        if (this.pointerId !== null) {
          this.pointerId = null;
          this.classList.remove("panning");
          this.editor.cancelGesture();
        }
        return;
      }
      if (this.touch.count > 1) return;
    }
    if (this.pointerId !== null) return;
    this.autoFit = false;
    if (e.button !== 0 && e.button !== 1) return;
    e.preventDefault();
    this.focus();
    this.pointerId = e.pointerId;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    let target = this.targetOf(e);
    let soft: Target | null = null;
    if (touch && e.button === 0 && !this.readonly && !this.locked) {
      const r = this.refineTouch(e, target);
      if (r.soft) {
        soft = r.pin;
        // aimed only near a pin: the press pans (or moves the block) until it turns out to be a tap
        if (target.kind === "port" || target.kind === "const") target = { kind: "canvas" };
      } else target = r.pin ?? target;
    }
    if (e.button === 0 && target.kind === "block" && e.composedPath().some((el) => el instanceof SVGGElement && !!el.dataset.central)) {
      // the central symbol of a linked block: jump to the central block
      this.pointerId = null;
      this.dispatchEvent(new CustomEvent("yaac-central-jump", { detail: { id: target.id }, bubbles: true, composed: true }));
      return;
    }
    this.editor.tapWiring = touch;
    this.editor.snapPx = touch ? SNAP_TOUCH_PX : SNAP_MOUSE_PX;
    const at = this.local(e);
    this.startPress(e, soft ?? target, at, touch);
    if (soft && this.press) this.press.soft = { target: soft, event: e };
    this.beginPress(e, target, touch, at, !!soft);
  };

  /**
   * Touch: the port or constant chip nearest to the finger within 18 px (36 px across) wins over what lies directly
   * under it. A press right on the pin (``soft`` false) starts the pin gesture; one only near it is ``soft``: it
   * pans or drags as before, and only a tap without moving goes to the pin, so panning never starts a wire.
   */
  private refineTouch(e: PointerEvent, direct: Target): { pin: Target | null; soft: boolean } {
    const kind = direct.kind;
    if (kind !== "canvas" && kind !== "block" && kind !== "wire" && kind !== "port" && kind !== "const") return { pin: null, soft: false };
    const p = this.local(e);
    const r = this.getBoundingClientRect();
    const pins: (Pin & { target: Target })[] = [];
    const add = (el: Element, target: Target, rect: boolean) => {
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) return;
      pins.push(rect ? { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height, target } : { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: 0, h: 0, target });
    };
    for (const hit of Array.from(this.renderRoot.querySelectorAll<SVGElement>("g.port > circle.hit"))) {
      const g = hit.parentElement as unknown as SVGGElement;
      const owner = g.closest<SVGGElement>("g[data-id]");
      if (!owner?.dataset.id || !g.dataset.port) continue;
      add(hit, { kind: "port", id: owner.dataset.id, port: g.dataset.port, dir: g.dataset.dir === "out" ? "out" : "in" }, false);
    }
    for (const rect of Array.from(this.renderRoot.querySelectorAll<SVGElement>("g.const > rect"))) {
      const g = rect.parentElement as unknown as SVGGElement;
      const owner = g.closest<SVGGElement>("g[data-id]");
      if (!owner?.dataset.id || !g.dataset.const) continue;
      add(rect, { kind: "const", id: owner.dataset.id, port: g.dataset.const }, true);
    }
    const near = nearestPin(p, pins, kind === "block" || kind === "wire" ? PIN_HIT_BLOCK_PX : PIN_HIT_PX);
    if (!near) return { pin: null, soft: false };
    const onPin = (kind === "port" || kind === "const") && near.dist <= PIN_CORE_PX;
    return { pin: near.pin.target, soft: !onPin };
  }

  private beginPress(e: PointerEvent, target: Target, touch: boolean, at: Pt, quiet = false): void {
    if (!this.editor) return;
    // double tap on the empty canvas zooms in (touch has no wheel)
    if (touch && !quiet && target.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", at, performance.now())) {
      this.pointerId = null;
      this.endPress();
      this.editor.zoomBy(2, at);
      return;
    }
    if (target.kind === "collapse" && e.button === 0 && !this.live) {
      this.pointerId = null;
      this.editor.toggleCollapse(target.id);
      return;
    }
    if (target.kind === "scenes" && e.button === 0) {
      this.pointerId = null;
      this.endPress();
      this.dispatchEvent(new CustomEvent("yaac-edit-scenes", { detail: { id: target.id }, bubbles: true, composed: true }));
      return;
    }
    if (target.kind === "refjump" && e.button === 0) {
      this.pointerId = null;
      const detail = { id: target.id, x: e.clientX, y: e.clientY };
      this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail, bubbles: true, composed: true }));
      return;
    }
    if (this.live || this.locked) {
      this.forceEdit = null;
      if (this.viewer?.edit) this.viewer = null;
      if (this.pick && target.kind === "port" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null;
        const detail = { id: target.id, port: target.port, dir: target.dir };
        this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail, bubbles: true, composed: true }));
        return;
      }
      if (this.readonly && (target.kind === "port" || target.kind === "const")) target = { kind: "canvas" };
      if (this.live && target.kind === "port" && target.dir === "out" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null;
        this.endPress();
        this.openForce(target.id, target.port);
        return;
      }
      if (this.constEdit) this.commitConst();
      if (this.live && target.kind === "const" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null;
        this.startConstEdit(target.id, target.port);
        return;
      }
      if (target.kind === "block" && e.button === 0) {
        const key = `b:${target.id}`;
        const now = performance.now();
        if (this.lastPortClick?.key === key && now - this.lastPortClick.t < 400) {
          this.lastPortClick = null;
          this.pointerId = null;
          this.endPress();
          // an instance opens its inside (live values of its blocks)
          if (this.live && isInstance(this.editor.model.block(target.id)?.type ?? ""))
            this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: target.id }, bubbles: true, composed: true }));
          else if (!this.readonly) this.requestEdit(target.id);
          return;
        }
        this.lastPortClick = { key, t: now };
        const additive = e.shiftKey || e.ctrlKey || e.metaKey;
        // simulation: a click on an input block opens its value editor
        if (this.sim && !this.readonly && isSimInput(this.editor.model.block(target.id)?.type)) {
          this.editor.viewSelect(target.id, additive);
          this.pointerId = null;
          this.endPress();
          this.openForce(target.id, "OUT");
          return;
        }
        // a drag moves the block (positions only); without that it pans the view
        if (this.movable && !this.spaceDown) {
          this.editor.viewPress(target.id, this.local(e), additive);
          return;
        }
        this.editor.viewSelect(target.id, additive);
      } else if (target.kind === "canvas" && e.button === 0) this.editor.viewSelect(null);
      this.classList.add("panning");
      this.editor.pointerDown({ kind: "canvas" }, this.local(e), { shift: false, ctrl: false, alt: false, pan: true });
      return;
    }
    // double-clicks (dblclick events go to the capture target, so detect here):
    // input port -> toggle negation, junction -> automatic bus position, wire -> delete
    if (this.constEdit) this.commitConst();
    const dblKey = target.kind === "port" && target.dir === "in" ? `p:${target.id}.${target.port}`
      : target.kind === "junction" || target.kind === "busgrip" ? `j:${target.net}`
      : target.kind === "lanegrip" ? `l:${target.key}`
      : target.kind === "sidegrip" ? `s:${target.side}:${target.key}`
      : target.kind === "block" ? `b:${target.id}`
      : target.kind === "wire" ? `w:${target.key}` : null;
    if (dblKey && e.button === 0) {
      const key = dblKey;
      const now = performance.now();
      if (this.lastPortClick?.key === key && now - this.lastPortClick.t < 400) {
        this.lastPortClick = null;
        this.pointerId = null;
        this.endPress();
        if (target.kind === "port") this.editor.toggleNegation(target.id, target.port);
        else if (target.kind === "junction" || target.kind === "busgrip") this.editor.resetBus(target.net);
        else if (target.kind === "lanegrip") this.editor.resetLane(target.key);
        else if (target.kind === "sidegrip") this.editor.resetSide(target.key, target.side);
        else if (target.kind === "block") this.requestEdit(target.id);
        else if (target.kind === "wire") this.editor.deleteWire(target.key);
        return;
      }
      this.lastPortClick = { key, t: now };
    }
    if (target.kind === "inputs" && e.button === 0 && !this.spaceDown) {
      this.pointerId = null;
      this.endPress();
      this.editor.pointerDown(target, this.local(e));
      return;
    }
    if (target.kind === "const" && e.button === 0 && !this.spaceDown) {
      this.pointerId = null;
      this.endPress();
      this.editor.pointerDown(target, this.local(e));
      this.startConstEdit(target.id, target.port);
      return;
    }
    // a finger on the empty canvas pans (the marquee is in the long-press menu)
    const pan = e.button === 1 || this.spaceDown || (touch && target.kind === "canvas" && !this.marqueeNext);
    if (target.kind === "canvas") this.marqueeNext = false;
    this.classList.toggle("panning", pan);
    this.editor.pointerDown(target, this.local(e), { shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey, alt: e.altKey, pan });
  }

  private onPointerMove = (e: PointerEvent) => {
    const p = this.local(e);
    if (e.pointerType === "touch") {
      const step = this.touch.move(e.pointerId, p);
      if (step) {
        const vp = this.editor?.viewport;
        if (vp && !this.pinchFrom) this.pinchFrom = { x: vp.x, y: vp.y, scale: vp.scale, transform: vp.transform };
        this.editor?.pinch(step.center, step.factor, step.dx, step.dy);
        return;
      }
      if (this.touch.blocked) return;
    }
    if (e.pointerId !== this.pointerId) return;
    const pr = this.press;
    if (pr && !pr.moved) {
      // a finger trembles: no drag before it really moves (taps stay taps)
      if (pr.touch && !moved(pr.start, p)) return;
      pr.moved = moved(pr.start, p, 3);
      if (pr.moved) clearTimeout(pr.timer);
    }
    this.editor?.pointerMove(p, { alt: e.altKey });
  };

  /** Pinch in progress: the drawn sheet (at the start view) is moved and scaled onto the current view. */
  private pinchPreview(): void {
    const from = this.pinchFrom!;
    const vp = this.editor!.viewport;
    const k = vp.scale / from.scale;
    const svg = this.shadowRoot?.querySelector<SVGSVGElement>("svg.canvas");
    if (!svg) return;
    svg.style.willChange = "transform";
    svg.style.transform = `translate(${vp.x - from.x * k}px, ${vp.y - from.y * k}px) scale(${k})`;
  }

  private pinchEnd(): void {
    this.pinchFrom = null;
    const svg = this.shadowRoot?.querySelector<SVGSVGElement>("svg.canvas");
    if (svg) svg.style.transform = svg.style.willChange = "";
    this.requestUpdate();
  }

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === "touch") {
      this.touch.up(e.pointerId);
      if (this.pinchFrom && !this.touch.pinching) this.pinchEnd();
    }
    if (this.menu && this.menu.ready === Infinity) this.menu.ready = performance.now() + 350;
    if (e.pointerId !== this.pointerId) return;
    const soft = this.press?.soft;
    if (soft && this.press && !this.press.moved && e.type === "pointerup") {
      // a tap near a port or constant chip: it goes to the pin (the pan or block gesture it started as is dropped)
      this.press.soft = undefined;
      this.editor?.cancelGesture();
      this.classList.remove("panning");
      this.beginPress(soft.event, soft.target, true, this.local(soft.event), true);
    }
    this.pointerId = null;
    const pr = this.press;
    this.endPress();
    this.classList.remove("panning");
    this.editor?.pointerUp();
    if (pr?.touch && !pr.moved && e.type === "pointerup") this.showTip(pr);
    // the info card of a tapped block has its own Edit button: no lock toast on top of it
    if (this.locked && !this.live && pr && e.type === "pointerup" && !this.readonly && (!pr.moved || pr.target.kind === "block") && !this.tip) this.lockedEdit(pr.target);
  };

  /** A tap or drag on a wire, block or port while the edit lock is on: the panel says why nothing happens. */
  private lockedEdit(tg: Target): void {
    if (tg.kind === "canvas" || tg.kind === "refjump" || tg.kind === "scenes") return;
    this.dispatchEvent(new CustomEvent("yaac-locked-edit", { bubbles: true, composed: true }));
  }

  private startPress(e: PointerEvent, target: Target, at: Pt, touch: boolean): void {
    this.endPress();
    const pr: Press = { id: e.pointerId, start: at, target, touch, path: e.composedPath(), moved: false, timer: 0 };
    if (touch && !this.live && !this.locked && e.button === 0) pr.timer = window.setTimeout(() => this.longPress(pr), LONG_PRESS_MS);
    this.press = pr;
  }

  private endPress(): void {
    if (this.press) clearTimeout(this.press.timer);
    this.press = null;
  }

  /** Held without moving: the gesture is dropped and the menu for the thing under the finger opens. */
  private longPress(pr: Press): void {
    const ed = this.editor;
    if (!ed || this.press !== pr || pr.moved || this.pointerId !== pr.id) return;
    this.pointerId = null;
    this.press = null;
    this.classList.remove("panning");
    ed.cancelGesture();
    ed.disarm();
    if (this.openMenu(pr.target, pr.start)) navigator.vibrate?.(15);
  }

  /** Context menu for a target at a local point; ``ready`` Infinity waits for the finger to lift. */
  private openMenu(target: Target, at: Pt, ready = Infinity): boolean {
    const ed = this.editor;
    if (!ed) return false;
    let tg = target;
    if (tg.kind === "const" || tg.kind === "inputs" || tg.kind === "refjump" || tg.kind === "scenes" || tg.kind === "frameresize") tg = { kind: "block", id: tg.id };
    const jump = tg.kind === "block" && isJump(ed.model.block(tg.id)?.type ?? "");
    const mt =
      tg.kind === "block" ? { kind: "block" as const, selected: ed.selection.has(tg.id), jump, blinds: ed.model.block(tg.id)?.type === "BLINDS" }
      : tg.kind === "wire" ? { kind: "wire" as const }
      : tg.kind === "port" ? { kind: "port" as const, dir: tg.dir, bool: tg.dir === "out" || portType(ed.model, ...this.real(tg), "in") === "BOOL" }
      : tg.kind === "canvas" ? { kind: "canvas" as const } : null;
    if (!mt) return false;
    const items = canvasMenu(mt, ed.selection.size, !!this.memo);
    const x = Math.max(8, Math.min(at.x, this.clientWidth - 216));
    const y = Math.max(8, Math.min(at.y, this.clientHeight - items.length * 42 - 16));
    // the finger is still on the screen: the click its lift may cause must not pick the item under it
    this.menu = { x, y, target: tg, items, ready };
    return true;
  }

  /** Right click (mouse): the same menu as a long press, for wires and blocks. */
  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    if (!this.editor || this.live || this.locked || (e as PointerEvent).pointerType === "touch") return;
    const tg = this.targetOf(e);
    if (tg.kind === "canvas") return;
    this.openMenu(tg, this.local(e), 0);
  };

  /** Pointer over a block: remember a jump mark so its counterparts light up. */
  private onBlockOver = (e: PointerEvent) => {
    const tg = this.targetOf(e);
    const id = tg.kind === "block" || tg.kind === "port" || tg.kind === "refjump" ? tg.id : "";
    const hit = id && isJump(this.editor?.model.block(id)?.type ?? "") ? id : "";
    if (hit !== this.hoverJump) this.hoverJump = hit;
  };

  private real(tg: Extract<Target, { kind: "port" }>): [string, string] {
    const r = this.editor!.realPort(tg.id, tg.port, tg.dir);
    return [r.id, r.port];
  }

  private menuAction(a: CanvasAction, tg: Target): void {
    const ed = this.editor;
    const at = { x: this.menu?.x ?? 20, y: this.menu?.y ?? 20 };
    this.menu = null;
    if (!ed) return;
    const own = () => {
      if (tg.kind === "block" && !ed.selection.has(tg.id)) ed.viewSelect(tg.id);
    };
    if (a === "edit" && tg.kind === "block") this.requestEdit(tg.id);
    else if (a === "blindsDemo" && tg.kind === "block") this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: true, composed: true, detail: { id: tg.id } }));
    else if (a === "toggleSelect" && tg.kind === "block") ed.viewSelect(tg.id, true);
    else if (a === "copy") {
      own();
      this.copy(false);
    } else if (a === "duplicate") {
      own();
      const data = ed.copySelection();
      if (data) ed.paste(data);
    } else if (a === "delete") {
      own();
      const [blocks, wires] = [ed.selection.size, ed.wireSelection.size];
      ed.deleteSelection();
      this.deletedToast(blocks, wires);
    } else if (a === "deleteWire" && tg.kind === "wire") {
      ed.deleteWire(tg.key);
      this.deletedToast(0, 1);
    }
    else if (a === "toJump" && tg.kind === "wire") ed.wireToJump(tg.key);
    else if (a === "toWire" && tg.kind === "block") {
      const err = ed.jumpToWire(tg.id);
      if (err) this.tip = { x: at.x, y: at.y, text: err };
    }
    else if (a === "negate" && tg.kind === "port") ed.toggleNegation(...this.real(tg));
    else if (a === "next" && tg.kind === "port") ed.offerPort(...this.real(tg));
    else if (a === "paste") this.pasteClip();
    else if (a === "selectAll") ed.selectAll();
    else if (a === "marquee") this.marqueeNext = true;
    else if (a === "arrange") this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: true, composed: true }));
    else if (a === "untangle") this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: true, composed: true }));
    else if (a === "fit") this.fit();
    this.focus();
  }

  private renderMenu() {
    const m = this.menu;
    if (!m) return "";
    const stop = (e: Event) => e.stopPropagation();
    return html`<div class="cm-back" @pointerdown=${(e: Event) => {
        e.stopPropagation();
        this.menu = null;
      }}></div>
      <div class="cmenu" role="menu" style="left:${m.x}px;top:${m.y}px" @pointerdown=${stop}>
        ${m.items.map((i) => html`<button role="menuitem" class=${i.danger ? "danger" : ""} ?disabled=${i.disabled}
          @click=${() => performance.now() > m.ready && this.menuAction(i.action, m.target)}>${t(i.label)}</button>`)}
      </div>`;
  }

  /** Touch has no hover: a tap shows the tooltip of what was tapped (wires always, everything when only viewing). */
  private showTip(pr: Press): void {
    if (pr.target.kind === "canvas") return;
    const tg = pr.target;
    const editable = !this.live && !this.locked && !this.readonly && !this.sim;
    if (!this.live && !this.locked && tg.kind !== "wire" && tg.kind !== "junction") return;
    let text = "";
    for (const el of pr.path) {
      if (el === this) break;
      const title = el instanceof SVGElement ? el.querySelector(":scope > title") : null;
      if (title?.textContent?.trim()) {
        text = title.textContent.trim();
        break;
      }
    }
    if (!text) return;
    const actions: { label: string; run: () => void }[] = [];
    // run view: what the block gets and gives right now, and why (a block in the editor has no values)
    const info = this.live && tg.kind === "block" && this.editor ? blockLiveInfo(this.editor.model, tg.id, this.live) ?? undefined : undefined;
    // touch has no double-click: the tooltip carries the buttons (edit a block, delete a wire)
    if (tg.kind === "block" && !this.sim && !this.readonly) actions.push({ label: this.locked && !this.live ? t("Details") : t("Edit"), run: () => this.requestEdit(tg.id) });
    if (info && tg.kind === "block" && !this.sim && !this.readonly) {
      const id = tg.id;
      actions.push({ label: t("Debug"), run: () => this.dispatchEvent(new CustomEvent("yaac-debug-block", { detail: { id }, bubbles: true, composed: true })) });
    }
    if (tg.kind === "wire" && editable && this.editor && !this.selectionBar) {
      const key = tg.key;
      actions.push({ label: t("Delete wire"), run: () => (this.editor?.deleteWire(key), this.deletedToast(0, 1)) });
    }
    const x = Math.max(8, Math.min(pr.start.x - 40, this.clientWidth - Math.min(320, this.clientWidth - 24) - 12));
    // below the finger, past the block that was tapped (it stays visible)
    const rows = info ? info.inputs.length + info.outputs.length : 0;
    const est = (actions.length ? 150 : 90) + (info ? 30 + rows * 18 + (info.why ? 40 : 0) : 0);
    const y = pr.start.y > this.clientHeight / 2 ? Math.max(8, pr.start.y - est) : pr.start.y + (tg.kind === "block" ? 56 : 24);
    this.tip = { x, y, text, block: info && tg.kind === "block" ? tg.id : undefined, actions: actions.length ? actions : undefined };
    // keep the card inside the view: measure it once it is rendered
    void this.updateComplete.then(() => {
      const el = this.renderRoot.querySelector<HTMLElement>(".tip");
      if (!el || !this.tip) return;
      const over = el.offsetLeft + el.offsetWidth - (this.clientWidth - 8);
      const below = el.offsetTop + el.offsetHeight - (this.clientHeight - 8);
      if (this.tip && (over > 0 || below > 0)) this.tip = { ...this.tip, x: over > 0 ? Math.max(8, this.tip.x - over) : this.tip.x, y: below > 0 ? Math.max(8, this.tip.y - below) : this.tip.y };
    });
    clearTimeout(this.tipTimer);
    this.tipTimer = window.setTimeout(() => (this.tip = null), info ? 15000 : actions.length ? 7000 : 4000);
  }

  /** Insert a block in the middle of the view (library tap on a touch device). */
  insertAtCenter(type: string): void {
    if (!this.editor || this.live) return;
    this.editor.addBlockFree(type, { x: this.clientWidth / 2, y: this.clientHeight / 2 }, { width: this.clientWidth, height: this.clientHeight });
    this.focus();
  }

  private onWheel = (e: WheelEvent) => {
    if (!this.editor) return;
    this.autoFit = false;
    e.preventDefault();
    const a = this.wheelRouter.route(e as WheelEvent & { wheelDeltaY?: number });
    if (a.kind === "zoom") this.editor.wheel(this.local(e), a.dy);
    else this.editor.panBy(a.dx, a.dy);
  };
  private wheelRouter = new WheelRouter();

  private onDragOver = (e: DragEvent) => {
    if (this.live) return;
    if (e.dataTransfer?.types.includes(DRAG_MIME) || e.dataTransfer?.types.includes(SNIPPET_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  };

  private onDrop = (e: DragEvent) => {
    if (this.locked && !this.live) {
      e.preventDefault();
      this.dispatchEvent(new CustomEvent("yaac-locked-edit", { bubbles: true, composed: true }));
      return;
    }
    const snip = e.dataTransfer?.getData(SNIPPET_MIME);
    if (snip && this.editor && !this.live) {
      e.preventDefault();
      try {
        const data = JSON.parse(snip) as SnippetData;
        const ids = this.editor.insertSnippet(data, this.local(e));
        this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: data.name, ids }, bubbles: true, composed: true }));
      } catch {
        /* foreign drop data */
      }
      this.focus();
      return;
    }
    const type = e.dataTransfer?.getData(DRAG_MIME);
    if (!type || !this.editor || this.live) return;
    e.preventDefault();
    this.editor.addBlock(type, this.local(e));
    this.focus();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const ed = this.editor;
    if (!ed || e.composedPath()[0] instanceof HTMLInputElement) return;
    this.autoFit = false;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    let handled = true;
    if (this.live && this.movable && this.onlineKey(e, mod, k)) return;
    if (this.live && e.key !== " " && k !== "f" && e.key !== "Escape") return;
    if (this.live && e.key === "Escape") this.forceEdit = null;
    // locked: no key changes the plan (select, copy, fit and Enter -> read-only dialog still work)
    if (this.locked && !this.live && !this.readonly) {
      const change = e.key === "Delete" || e.key === "Backspace" || e.key.startsWith("Arrow") || (mod ? "zyxv".includes(k) && k.length === 1 : (k === "a" || k === "u") || (e.key === "Enter" && e.shiftKey));
      if (change) {
        e.preventDefault();
        this.dispatchEvent(new CustomEvent("yaac-locked-edit", { bubbles: true, composed: true }));
        return;
      }
    }
    if (e.key === " ") {
      this.spaceDown = true;
      this.classList.add("space");
    } else if (e.key === "Delete" || e.key === "Backspace") ed.deleteSelection();
    else if (e.key === "Escape") {
      ed.cancelGesture();
      ed.selection.clear();
      ed.wireSelection.clear();
      this.requestUpdate();
    } else if (mod && k === "z" && !e.shiftKey) ed.undo();
    else if (mod && (k === "y" || (k === "z" && e.shiftKey))) ed.redo();
    else if (mod && k === "a") ed.selectAll();
    else if (mod && (k === "c" || k === "x")) this.copy(k === "x");
    else if (mod && k === "v") this.pasteClip();
    else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !mod && !ed.selection.size && ed.busHandle()) {
      ed.shiftBus((e.key === "ArrowLeft" ? -1 : 1) * GRID * (e.shiftKey ? 5 : 1));
    } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !mod && !ed.selection.size && ed.laneHandle()) {
      ed.shiftLane((e.key === "ArrowUp" ? -1 : 1) * GRID * (e.shiftKey ? 5 : 1));
    } else if (e.key.startsWith("Arrow") && !mod) {
      const step = e.shiftKey ? 5 : 1;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]!;
      ed.nudge(d[0] * step, d[1] * step);
    } else if (k === "f" && !mod) this.fit(true);
    else if (k === "a" && !mod && !this.live) this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: true, composed: true }));
    else if (k === "u" && !mod && !this.live) this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: true, composed: true }));
    else if (e.key === "Enter" && e.shiftKey && ed.singleBlock) ed.openQuickAdd(ed.singleBlock);
    else if (e.key === "Enter" && ed.singleBlock) this.requestEdit(ed.singleBlock);
    else handled = false;
    if (handled) e.preventDefault();
  };

  /** Online with movable blocks: arrow keys move the selection, Ctrl+Z/Y undo and redo moves. */
  private onlineKey(e: KeyboardEvent, mod: boolean, k: string): boolean {
    const ed = this.editor!;
    if (e.key.startsWith("Arrow") && !mod && ed.selection.size) {
      const step = e.shiftKey ? 5 : 1;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return false;
      ed.nudge(d[0] * step, d[1] * step);
    } else if (mod && k === "z" && !e.shiftKey) ed.undoMove();
    else if (mod && (k === "y" || (k === "z" && e.shiftKey))) ed.redoMove();
    else return false;
    e.preventDefault();
    return true;
  }

  /** In-page clipboard fallback when the async clipboard API is unavailable (http, permissions). */
  private memo: string | null = null;

  private copy(cut: boolean): void {
    const ed = this.editor!;
    const data = cut ? ed.cutSelection() : ed.copySelection();
    if (data) void navigator.clipboard?.writeText(JSON.stringify(data)).catch(() => undefined);
    this.memo = data ? JSON.stringify(data) : this.memo;
  }

  private pasteClip(): void {
    const ed = this.editor!;
    const fallback = this.memo;
    void (navigator.clipboard?.readText() ?? Promise.reject())
      .then((t) => ed.paste(t) || (fallback ? ed.paste(fallback) : false))
      .catch(() => fallback && ed.paste(fallback));
  }

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.key === " ") {
      this.spaceDown = false;
      this.classList.remove("space");
    }
  };

  /** Online: ask the panel to send a changed block to the running plan. */
  private requestTune(id: string): void {
    if (this.live) this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id }, bubbles: true, composed: true }));
  }

  /** Drag grip on the vertical segment of the selected wire (drag sideways moves it, double-click = automatic). */
  private renderBusGrip() {
    const ed = this.editor!;
    const v = ed.laneHandle();
    if (v) {
      const len = Math.max(14, Math.min(36, v.len - 8));
      const sides = ed.sideHandles().map((s) => {
        const l = Math.max(10, Math.min(36, s.len - 8));
        return svg`<g class="bus-grip" data-sidegrip=${s.key} data-side=${s.side} transform="translate(${s.x} ${s.y})">
        <title>${t("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-l / 2 - 4} width="18" height=${l + 8}></rect>
        <rect class="pill" x="-4.5" y=${-l / 2} width="9" height=${l} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return svg`${sides}<g class="bus-grip lane" data-lanegrip=${v.key} transform="translate(${v.x} ${v.y})">
      <title>${t("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-len / 2 - 4} y="-9" width=${len + 8} height="18"></rect>
      <rect class="pill" x=${-len / 2} y="-4.5" width=${len} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const h = ed.busHandle();
    if (!h) return "";
    const len = Math.max(14, Math.min(36, h.len - 8));
    return svg`<g class="bus-grip" data-busgrip=${h.net} transform="translate(${h.x} ${h.y})">
      <title>${t("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-len / 2 - 4} width="18" height=${len + 8}></rect>
      <rect class="pill" x="-4.5" y=${-len / 2} width="9" height=${len} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }

  /** Ask the panel to open the parameter dialog of a block. */
  private requestEdit(id: string): void {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id }, bubbles: true, composed: true }));
  }

  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  private startConstEdit(id: string, port: string): void {
    const ed = this.editor!;
    const c = constantOf(ed.model, id, port);
    if (!c) return;
    if (c.type === "BOOL") {
      if (ed.setConstant(id, port, !c.value)) this.requestTune(id);
      return;
    }
    if (c.type === "TEXT" || c.type === "DATA") return this.requestEdit(id); // edited in the dialog
    this.constEdit = { id, port, text: formatValue(c.value), error: false };
    void this.updateComplete.then(() => {
      const input = this.renderRoot.querySelector<HTMLInputElement>(".const-edit");
      input?.focus();
      input?.select();
    });
  }

  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  private commitConst(): boolean {
    const ce = this.constEdit;
    if (!ce || !this.editor) return true;
    const text = ce.text.trim();
    const n = parseNumber(text);
    if (text && n === null) {
      this.constEdit = { ...ce, error: true };
      return false;
    }
    this.constEdit = null;
    if (this.editor.setConstant(ce.id, ce.port, text ? n! : undefined)) this.requestTune(ce.id);
    this.focus();
    return true;
  }

  private renderConstEdit() {
    const ce = this.constEdit;
    const ed = this.editor;
    const b = ce && ed?.model.block(ce.id);
    const p = b && ports(b, entryOf(ed!.model.catalog, b)).find((x) => x.dir === "in" && x.name === ce!.port);
    if (!ce || !p) return "";
    // sits exactly on the constant box (right edge left of the port), scaled with the zoom
    const sc = ed!.viewport.scale;
    const s = ed!.viewport.toScreen({ x: p.x + (b.neg?.includes(ce.port) ? -11 : -7), y: p.y });
    const h = Math.max(18, Math.round(16 * sc));
    const w = Math.max(56, Math.round(64 * sc));
    const style = `left:${s.x - w}px;top:${s.y - h / 2}px;width:${w}px;height:${h}px;font-size:${Math.max(coarse() ? 16 : 11, 10 * sc)}px`;
    return html`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${ce.error ? "error" : ""}" style=${style}
      title=${t("Constant {port}: empty = default, Enter applies, Esc cancels", { port: ce.port })} .value=${ce.text}
      @input=${(e: Event) => (this.constEdit = { ...ce, text: (e.target as HTMLInputElement).value, error: false })}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === "Enter") this.commitConst();
        else if (e.key === "Escape") {
          this.constEdit = null;
          this.focus();
        }
      }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(e: Event) => e.stopPropagation()} />`;
  }

  /**
   * Fit the plan into view; refits on resize until the user pans or zooms. On a small screen a big
   * plan is shown at a readable zoom from its top-left corner; ``toggle`` (fit button, F) pressed
   * again without moving the view switches to the whole plan and back.
   */
  fit(toggle = false): void {
    // opening / refitting shows the whole plan centred; the fit button then toggles to the readable zoom and back
    this.fitWhole = toggle && this.autoFit && this.fitCut ? !this.fitWhole : true;
    this.autoFit = true;
    this.fitNow();
  }

  /** Centre a block (no refit on resize afterwards). */
  centerOn(id: string): void {
    const r = this.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return;
    this.autoFit = false;
    this.editor?.centerOn(id, r.width, r.height);
  }

  private fitNow(): void {
    const r = this.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return; // not laid out yet, the observer retries
    const cut = this.editor?.fit(r.width, r.height, this.fitWhole ? 0 : fitMinScale(r.width, r.height));
    this.fitCut = !!cut || (this.fitWhole && fitMinScale(r.width, r.height) > 0);
  }

  private openForce(id: string, port: string): void {
    const b = this.editor!.model.block(id);
    const type = b && entryOf(this.editor!.model.catalog, b)?.outputs[port];
    if (!type) return;
    const cur = this.live?.forces.get(`${id}.${port}`) ?? this.live?.value(id, port);
    const text =
      type === "BOOL" || cur === null || cur === undefined ? "" : type === "TEXT" ? String(cur) : type === "DATA" ? JSON.stringify(cur) : formatLive(cur, type);
    this.forceEdit = { id, port, type, text, error: false };
    if (type !== "BOOL") void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLInputElement>(".force-pop input")?.select());
  }

  /** Ask the panel to force (value) or release (null) an output. */
  private sendForce(value: Value): void {
    const fe = this.forceEdit;
    if (!fe) return;
    this.forceEdit = null;
    this.dispatchEvent(new CustomEvent("yaac-force", { detail: { id: fe.id, port: fe.port, value }, bubbles: true, composed: true }));
    this.focus();
  }

  private sendHand(change: { on?: boolean; value?: boolean | number }): void {
    const fe = this.forceEdit;
    if (!fe) return;
    this.forceEdit = null;
    this.dispatchEvent(new CustomEvent("yaac-hand", { detail: { id: fe.id, port: fe.port, change }, bubbles: true, composed: true }));
    this.focus();
  }

  /** "MANUAL" pill (German "HAND") above blocks with an output in manual mode (edit and online). */
  private renderHandBadges() {
    const ed = this.editor!;
    return svg`${ed.shownBlocks.map((b) => {
      const ports = Object.entries(b.hand ?? {}).filter(([, h]) => h.on).map(([p]) => p);
      if (!ports.length) return "";
      const { w } = blockSize(entryOf(ed.model.catalog, b), b.params);
      const label = t("MANUAL");
      return svg`<g class="hand-badge" pointer-events="none" transform="translate(${b.x + w - 46} ${b.y - 16})">
        <title>${t("Manual mode: {ports}", { ports: ports.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${label}</text></g>`;
    })}`;
  }

  private applyForceText(): void {
    const fe = this.forceEdit!;
    const v = parseForce(fe.text, fe.type);
    if (v === null) this.forceEdit = { ...fe, error: true };
    else this.sendForce(v);
  }

  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  private renderQuickAdd() {
    const ed = this.editor!;
    const q = ed.quickAdd;
    const b = q && ed.model.block(q.id);
    const entry = b && entryOf(ed.model.catalog, b);
    const p = entry && ports(b, entry).find((x) => x.dir === "out" && x.name === q!.port);
    const type = entry?.outputs[q!.port];
    if (!q || !p || !type) {
      this.qaKey = "";
      return "";
    }
    const key = `${q.id}.${q.port}`;
    if (this.qaKey !== key) {
      this.qaKey = key;
      this.qaAt = performance.now();
      this.qaText = "";
      this.qaIndex = 0;
      // offered after adding on a phone: no keyboard popping up over the new block (a tap into the field starts the search)
      if (!(q.auto && this.phoneSized())) void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLInputElement>(".quick-add input")?.focus());
    }
    const list = quickMatches([...ed.model.catalog.values()], type, this.qaText);
    const sel = Math.min(this.qaIndex, list.length - 1);
    const add = (e: CatalogEntry | undefined) => {
      if (!e) return;
      ed.addAfter(e.type);
      // the search moves on to the new block's output and keeps the focus
      if (!ed.quickAdd) this.focus();
      else this.renderRoot.querySelector<HTMLInputElement>(".quick-add input")?.focus();
    };
    const close = () => {
      ed.closeQuickAdd();
      this.focus();
    };
    const s = ed.viewport.toScreen(p);
    // keep the popup (240 px wide, up to ~260 px high) inside the canvas
    const width = Math.min(window.matchMedia?.("(pointer: coarse)").matches ? 280 : 240, this.clientWidth - 8);
    let left = Math.max(4, Math.min(s.x + 12, this.clientWidth - width - 4));
    let top = Math.max(4, Math.min(s.y + 10, this.clientHeight - 270));
    let maxH = 0;
    if (this.phoneSized()) {
      // a phone: beside the new block, never over it; where that is impossible the automatic offer stays closed
      const bs = blockSize(entry, b.params);
      const o = ed.viewport.toScreen({ x: b.x, y: b.y });
      const k = ed.viewport.scale;
      const h = Math.min(44 + Math.max(1, list.length) * 38 + 12, this.clientHeight - 8);
      const halo = 10; // selection frame and port dots lie outside the block box
      const spot = quickAddSpot({ x: o.x - halo, y: o.y - halo, w: bs.w * k + 2 * halo, h: bs.h * k + 2 * halo }, { w: this.clientWidth, h: this.clientHeight }, { w: width, h, minH: Math.min(h, 44 + 3 * 38 + 12) }, 8, 56);
      if (spot) {
        left = spot.left;
        top = spot.top;
        maxH = spot.h;
      } else if (q.auto) {
        void this.updateComplete.then(() => ed.closeQuickAdd());
        return "";
      }
    }
    return html`<div class="quick-add" style="left:${left}px;top:${top}px;width:${width}px${maxH ? `;max-height:${maxH}px;overflow:auto` : ""}" @pointerdown=${(e: Event) => e.stopPropagation()}>
      <div class="qa-head"><input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${t("Next block…")} .value=${this.qaText}
        @input=${(e: Event) => {
          this.qaText = (e.target as HTMLInputElement).value;
          this.qaIndex = 0;
        }}
        @blur=${() => ed.quickAdd && close()}
        @keydown=${(e: KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === "Escape") close();
          else if (e.key === "Enter") add(list[sel]);
          else if (e.key === "ArrowDown") this.qaIndex = Math.min(sel + 1, list.length - 1);
          else if (e.key === "ArrowUp") this.qaIndex = Math.max(sel - 1, 0);
          else return;
          e.preventDefault();
        }} /><button class="qa-close" title=${t("Close")} aria-label=${t("Close")} @pointerdown=${(ev: Event) => ev.preventDefault()} @click=${close}>✕</button></div>
      ${list.length
        ? list.map((e, i) => html`<div class="qa-item ${i === sel ? "sel" : ""}" @pointerdown=${(ev: Event) => ev.preventDefault()}
              @click=${() => performance.now() - this.qaAt > QA_GUARD_MS && add(e)} @pointerenter=${() => (this.qaIndex = i)}>
              <b style="background:${e.color}">${badge(e)}</b><span>${e.title}</span><small>${e.type}</small></div>`)
        : html`<div class="qa-none">${this.qaText.trim()
            ? t("No block matches “{text}” here", { text: this.qaText.trim() })
            : t("No block fits this output")}</div>`}
    </div>`;
  }

  /** Run view card of a block: values as they are now (re-rendered with every live message). */
  private renderLiveInfo(block?: string) {
    const i: BlockLiveInfo | null = block && this.live && this.editor ? blockLiveInfo(this.editor.model, block, this.live) : null;
    if (!i) return nothing;
    const rows = (list: BlockLiveInfo["inputs"]) => html`<div class="kv">${list.map((r) => html`<span title=${r.port}>${r.label}</span><span>${r.text}</span>`)}</div>`;
    return html`<div class="tip-live">
      ${i.inputs.length ? html`<h4>${t("Inputs")}</h4>${rows(i.inputs)}` : nothing}
      ${i.outputs.length ? html`<h4>${t("Outputs")}</h4>${rows(i.outputs)}` : nothing}
      ${i.why ? html`<div class="why ${i.error ? "err" : ""}"><span>${t("Reason")}: </span>${i.why}</div>` : nothing}
    </div>`;
  }

  /** Touch: tell the panel what was deleted (it shows the Undo toast). */
  private deletedToast(blocks: number, wires: number): void {
    if (coarse() && (blocks || wires)) this.dispatchEvent(new CustomEvent("yaac-deleted", { detail: { blocks, wires }, bubbles: true, composed: true }));
  }

  /** A phone (narrow canvas or touch screen): popups keep clear of the block they belong to. */
  private phoneSized(): boolean {
    return coarse() || this.clientWidth <= 600;
  }

  /** Open the full-value viewer of a DATA/TEXT port; ``edit`` = multi-line force editor (needs the force popup). */
  private openViewer(id: string, port: string, type: PortType, edit: boolean): void {
    this.viewer = { id, port, type, paused: false, frozen: undefined, edit, copied: false };
  }

  private closeViewer(): void {
    const edit = this.viewer?.edit;
    this.viewer = null;
    if (edit) this.forceEdit = null;
    this.focus();
  }

  private renderViewer() {
    const vw = this.viewer;
    if (!vw) return "";
    const live = vw.paused ? vw.frozen : this.live?.value(vw.id, vw.port);
    const fe = this.forceEdit;
    if (vw.edit && (!fe || fe.id !== vw.id || fe.port !== vw.port)) return "";
    const full = formatFull(live, vw.type);
    const copyText = vw.edit ? fe!.text : full.text;
    const copy = () => {
      void navigator.clipboard?.writeText(copyText).then(() => {
        if (this.viewer) this.viewer = { ...this.viewer, copied: true };
      }, () => undefined);
    };
    const forced = this.live?.forced(vw.id, vw.port);
    return html`<div class="viewer" @pointerdown=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === "Escape") this.closeViewer();
      }}>
      <div class="bar">
        <span class="t">${vw.id}.${vw.port}${vw.edit ? ` · ${t("Edit and force")}` : vw.paused ? ` · ${t("Frozen")}` : ""}</span>
        ${vw.edit
          ? ""
          : html`<button class=${vw.paused ? "on" : ""} title=${t("Freeze the view so you can read it")}
              @click=${() => (this.viewer = { ...vw, paused: !vw.paused, frozen: this.live?.value(vw.id, vw.port) })}>${vw.paused ? t("Resume") : t("Pause")}</button>`}
        <button title=${t("Copy the value to the clipboard")} @click=${copy}>${vw.copied ? t("Copied") : t("Copy")}</button>
        ${vw.edit
          ? html`<button class="f" @click=${() => this.applyForceText()}>${t("Force")}</button>
              ${forced ? html`<button @click=${() => this.sendForce(null)}>${t("Release")}</button>` : ""}`
          : ""}
        <button title=${t("Close")} aria-label=${t("Close")} @click=${() => this.closeViewer()}>${icon("close", 14)}</button>
      </div>
      ${vw.edit
        ? html`<textarea class=${fe!.error ? "error" : ""} spellcheck="false" .value=${fe!.text}
            @input=${(e: Event) => (this.forceEdit = { ...fe!, text: (e.target as HTMLTextAreaElement).value, error: false })}></textarea>`
        : html`<pre class=${vw.type === "TEXT" ? "wrap" : ""}>${full.text}</pre>`}
      ${full.cut && !vw.edit ? html`<div class="note">${t("Value cut: too large to show in full")}</div>` : ""}
    </div>`;
  }

  private renderForcePop() {
    const fe = this.forceEdit;
    const ed = this.editor;
    const b = fe && ed?.model.block(fe.id);
    const p = b && ports(b, entryOf(ed!.model.catalog, b)).find((x) => x.dir === "out" && x.name === fe!.port);
    if (!fe || !p) return "";
    const s = ed!.viewport.toScreen(p);
    const forced = this.live?.forced(fe.id, fe.port);
    const hand = b.hand?.[fe.port];
    // simulation: an input is set (no release), other outputs are forced in the sandbox; no manual mode
    const input = this.sim && fe.port === "OUT" && isSimInput(b.type);
    const forceWord = input ? t("Set") : t("Force");
    const title = `${fe.id}.${fe.port} = ${formatLive(this.live?.value(fe.id, fe.port), fe.type)}`;
    const handText = () => {
      const v = parseForce(fe.text, fe.type);
      if (v === null) this.forceEdit = { ...fe, error: true };
      else this.sendHand({ on: true, value: v as number });
    };
    return html`<div class="force-pop" style="left:${s.x + 12}px;top:${s.y + 10}px" @pointerdown=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          this.forceEdit = null;
          this.focus();
        }
      }}>
      <span class="t">${title}</span>
      ${fe.type === "TEXT" || fe.type === "DATA"
        ? html`<button title=${t("Show the full value")} aria-label=${t("Show the full value")} @click=${() => this.openViewer(fe.id, fe.port, fe.type, true)}>${icon("maximize", 14)}</button>`
        : ""}
      ${fe.type === "BOOL"
        ? html`<button class="f" title=${input ? t("Set the input to 1 (true)") : t("Force to 1 (true)")} @click=${() => this.sendForce(true)}>1</button>
            <button class="f" title=${input ? t("Set the input to 0 (false)") : t("Force to 0 (false)")} @click=${() => this.sendForce(false)}>0</button>`
        : html`<input class=${fe.error ? "error" : ""} .value=${fe.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(e: Event) => (this.forceEdit = { ...fe, text: (e.target as HTMLInputElement).value, error: false })}
              @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${input ? t("Set the input to this value") : t("Force this value")} @click=${() => this.applyForceText()}>${forceWord}</button>`}
      ${forced ? html`<button title=${t("Remove force")} @click=${() => this.sendForce(null)}>${t("Release")}</button>` : ""}
      ${fe.type === "TEXT" || fe.type === "DATA" || this.sim ? "" : html`<span class="sep"></span>`}
      ${fe.type === "TEXT" || fe.type === "DATA" || this.sim
        ? ""
        : fe.type === "BOOL"
        ? html`<button class="h" title=${t("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: true, value: true })}>${t("Manual 1")}</button>
            <button class="h" title=${t("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: true, value: false })}>${t("Manual 0")}</button>`
        : html`<button class="h" title=${t("Manual mode with the entered value (saved)")} @click=${handText}>${t("Manual")}</button>`}
      ${hand?.on && !this.sim ? html`<button title=${t("End manual mode (automatic)")} @click=${() => this.sendHand({ on: false })}>${t("Automatic")}</button>` : ""}
    </div>`;
  }

  /** Live values at outputs, force markers and block status outlines. */
  private renderLive(live: LiveState) {
    const ed = this.editor!;
    const blocks = new Map(ed.blocks.map((b) => [b.id, b] as const));
    const wired = new Map(ed.wires.map((w) => [`${w.to[0]}.${w.to[1]}`, w.from] as const));
    const outWired = new Set(ed.wires.map((w) => `${w.from[0]}.${w.from[1]}`));
    return svg`${ed.shownBlocks.map((b) => {
      const entry = entryOf(ed.model.catalog, b);
      if (!entry) return "";
      const { w, h } = blockSize(entry, b.params);
      const st = live.blockStatus(b.id);
      const anyForced = Object.keys(entry.outputs).some((p) => live.forced(b.id, p));
      const ring = anyForced ? "forced" : st === "invalid" || st === "error" ? st : "";
      const err = live.errors.get(b.id);
      const errText = err ? clip(serverText(err), 60) : "";
      const tip = ring === "forced" ? t("Output forced") : ring === "invalid" ? t("Invalid: input or output without a valid value") : ring === "error" ? (err ? serverText(err) : t("Error in block")) : "";
      return svg`<g class="live">
        ${ring ? svg`<rect class="bstat ${ring}" x=${b.x - 3} y=${b.y - 3} width=${w + 6} height=${h + 6} rx="10"><title>${tip}</title></rect>` : ""}
        ${err ? svg`<g class="block-err" transform="translate(${b.x} ${b.y - 34})"><title>${serverText(err)}</title>
            <rect width=${errText.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${errText}</text></g>` : ""}
        ${b.type === BLINDS ? this.renderBlindWhys(b, live, err ? 17 : 0) : ""}
        ${ports(b, entry).filter((p) => p.dir === "out").map((p) => {
          const type = entry.outputs[p.name];
          const v = live.value(b.id, p.name);
          const forced = live.forced(b.id, p.name);
          const hand = live.hand(b.id, p.name);
          const text = `${forced ? "F " : hand ? "H " : ""}${formatLive(v, type)}`;
          const tw = text.length * 5.8 + 8;
          const cls = `${type} ${type === "BOOL" ? boolClass(v) : ""} ${v === null || v === undefined ? "invalid" : ""} ${forced ? "forced" : hand ? "hand" : ""}`;
          const dy = outWired.has(`${b.id}.${p.name}`) ? 0 : 10.5; // no wire: level with the port
          const clipped = isClipped(v, type);
          return svg`<g class="live-val ${cls} ${clipped ? "clipped" : ""}" pointer-events=${clipped ? "all" : "none"}
            @pointerdown=${clipped ? (e: Event) => e.stopPropagation() : nothing} @click=${clipped ? () => this.openViewer(b.id, p.name, type, false) : nothing}>
            ${clipped ? svg`<title>${t("Show the full value")}</title>` : ""}
            <rect x=${p.x + 6} y=${p.y - 17 + dy} width=${tw} height="13" rx="4"></rect>
            <text x=${p.x + 10} y=${p.y - 7.5 + dy}>${text}</text></g>`;
        })}
        ${b.type === "SEL" || b.type === "SEL_DATA" ? this.renderSelLive(b, entry, live, wired) : ""}
        ${mixSpec(b.type) ? this.renderColorLive(b, entry, live, mixSpec(b.type)!) : ""}
        ${ports(b, entry).filter((p) => p.dir === "in").map((p) => {
          const src = wired.get(`${b.id}.${p.name}`);
          if (!src) return "";
          const type = entry.inputs[p.name] ?? "REAL";
          let v = live.value(src[0], src[1]);
          if (type === "BOOL" && b.neg?.includes(p.name) && typeof v === "boolean") v = !v;
          const text = formatLive(v, type);
          const tw = text.length * 5.8 + 8;
          const sb = blocks.get(src[0]);
          const sp = sb && ports(sb, entryOf(ed.model.catalog, sb)).find((q) => q.dir === "out" && q.name === src[1]);
          if (sp && Math.abs(sp.y - p.y) < 1 && p.x - sp.x < tw + 70) return ""; // source label right next to it
          const cls = `in ${type} ${type === "BOOL" ? boolClass(v) : ""} ${v === null || v === undefined ? "invalid" : ""}`;
          const clipped = isClipped(v, type);
          return svg`<g class="live-val ${cls} ${clipped ? "clipped" : ""}" pointer-events=${clipped ? "all" : "none"}
            @pointerdown=${clipped ? (e: Event) => e.stopPropagation() : nothing} @click=${clipped ? () => this.openViewer(src[0], src[1], type, false) : nothing}>
            ${clipped ? svg`<title>${t("Show the full value")}</title>` : ""}
            <rect x=${p.x - 6 - tw} y=${p.y - 17} width=${tw} height="13" rx="4"></rect>
            <text x=${p.x - 2 - tw} y=${p.y - 7.5}>${text}</text></g>`;
        })}</g>`;
    })}`;
  }

  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  private renderBlindWhys(b: BlockData, live: LiveState, lift: number) {
    const whys = blindWhys(b.params.blinds ?? [{ name: "blind" }], live.value(b.id, "status"));
    return svg`${whys.map((w, i) => {
      const text = whyLine(w, whys.length > 1);
      const y = b.y - 17 - lift - 15 * (whys.length - 1 - i);
      return svg`<g class="blind-why" pointer-events="none" transform="translate(${b.x} ${y})">
        <title>${w.name}: ${w.why}</title>
        <rect width=${text.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${text}</text></g>`;
    })}`;
  }

  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  private renderTimers(live: LiveState) {
    const ed = this.editor!;
    const now = Date.now();
    return svg`${ed.shownBlocks.map((b) => {
      const tm = live.timer(b.id, now);
      const entry = entryOf(ed.model.catalog, b);
      if (!tm || !entry) return "";
      const { w, h } = blockSize(entry, b.params);
      const frac = tm.pt > 0 ? Math.min(1, Math.max(0, 1 - tm.left / tm.pt)) : 1;
      const text = formatDuration(tm.left);
      const tw = text.length * 5.8 + 20;
      return svg`<g class="timer-live" pointer-events="none">
        <title>${t("Timer running: {left} of {pt} left", { left: formatDuration(tm.left), pt: formatDuration(tm.pt) })}</title>
        <rect class="track" x=${b.x + 3} y=${b.y + h - 4} width=${w - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${b.x + 3} y=${b.y + h - 4} width=${(w - 6) * frac} height="2.5" rx="1.25"></rect>
        <g transform="translate(${b.x + w - tw} ${b.y - 17})">
          <rect width=${tw} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${text}</text>
        </g></g>`;
    })}`;
  }

  /**
   * COLOR/RGBWW online (also backtest and simulation): swatch of the output channels (RO/GO/BO, RGBWW also
   * CWO/WWO/BRIO) over the edit-mode one.
   */
  private renderColorLive(b: BlockData, entry: CatalogEntry, live: LiveState, spec: MixSpec) {
    const ch = liveChannels((p) => live.value(b.id, p), spec);
    const color = swatchColor(ch, spec);
    return svg`<g class="color-live" pointer-events="none">
      ${renderSwatch(swatchRect(entry), color, "", !color, b.x, b.y, swatchLabel(ch, spec))}</g>`;
  }

  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  private renderSelLive(b: BlockData, entry: CatalogEntry, live: LiveState, wired: Map<string, [string, string]>) {
    const ins = ports(b, entry).filter((p) => p.dir === "in" && /^IN\d+$/.test(p.name));
    if (!ins.length) return "";
    const src = wired.get(`${b.id}.K`);
    const raw = src ? live.value(src[0], src[1]) : (b.params.K ?? entry.input_defaults.K ?? 0);
    const k = selIndex(raw as Value, ins.length);
    const p = ins[k];
    const c = glyphCenter(entry);
    const gx = b.x + c.x - (GLYPH_W * c.scale) / 2;
    const gy = b.y + c.y - (GLYPH_H * c.scale) / 2;
    const yk = ins.length > 1 ? 4 + (8 * k) / (ins.length - 1) : 4;
    return svg`<g class="sel-live" pointer-events="none">
      <text x=${p.x + 8} y=${p.y + 3.5}>${p.name}</text>
      <circle cx=${p.x} cy=${p.y} r="4"></circle>
      <g transform="translate(${gx} ${gy}) scale(${c.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / c.scale}></path>
        <path class="lever" style="d: path('M1 ${yk}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(c.scale)}></path>
      </g></g>`;
  }

  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  private hoverBridge(key: string, on: boolean): void {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((g) => {
      if ((g as SVGGElement).dataset.bridge === key) g.classList.toggle("hover", on);
    });
  }

  /** A wire at a port its block type no longer has. */
  private staleWire(w: WireData): boolean {
    const m = this.editor!.model;
    const at = (id: string, port: string) => !!m.catalog.get(m.block(id)?.type ?? "")?.stale?.includes(port);
    return at(w.from[0], w.from[1]) || at(w.to[0], w.to[1]);
  }

  private wireGeo = new WireGeo();

  private renderWires(layout: Layout) {
    const ed = this.editor!;
    const live = this.live;
    const { paths, bridges, gap } = this.wireGeo.of(layout);
    const flows = (w: WireData) => ed.selection.has(w.from[0]) || ed.selection.has(w.to[0]);
    // animated wires last: on a trunk shared with other branches of the net they stay on top
    const order = layout.lines.map((l, i) => ({ l, i, flow: flows(l.wire) }));
    order.sort((a, b) => Number(a.flow) - Number(b.flow));
    return svg`${repeat(
      order,
      ({ l }) => l.key,
      ({ l, i, flow }) => {
        const d = paths[i];
        const sel = ed.wireSelection.has(l.key);
        const delay = !!l.wire.delay;
        const on = live && l.type === "BOOL" ? boolClass(live.value(l.wire.from[0], l.wire.from[1])) : "";
        const stale = this.staleWire(l.wire) ? "stale" : "";
        return svg`<g class="wire-g ${l.type ?? ""} ${l.bundle ? "bundle" : ""} ${sel ? "selected" : ""} ${flow ? "flow" : ""} ${delay ? "delay" : ""} ${on} ${stale}" data-wire=${l.key}
          @mouseenter=${() => this.hoverBridge(l.key, true)} @mouseleave=${() => this.hoverBridge(l.key, false)}>
          <title>${l.key.replace(">", " → ")}${delay ? ` (${t("feedback, delayed by 1 step")})` : ""}
${t("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${d}></path><path class="wire" d=${d}></path></g>`;
      },
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${gap}></path>${repeat(bridges, ({ l }) => l.key, ({ l, d }) => {
      const on = live && l.type === "BOOL" ? boolClass(live.value(l.wire.from[0], l.wire.from[1])) : "";
      const sel = ed.wireSelection.has(l.key);
      return svg`<g class="wire-g ${l.type ?? ""} ${l.bundle ? "bundle" : ""} ${sel ? "selected" : ""} ${flows(l.wire) ? "flow" : ""} ${l.wire.delay ? "delay" : ""} ${on}" data-bridge=${l.key}><path class="wire bridge" d=${d}></path></g>`;
    })}</g>
    ${layout.junctions.map(
      (j) => svg`<g class="junction ${j.type ?? ""} ${j.bundle ? "bundle" : ""}" data-junction=${j.net}>
        <title>${t("Junction of {net} – drag to move, double-click: automatic", { net: j.net })}</title>
        <circle class="hit" cx=${j.x} cy=${j.y} r="7"></circle><circle class="dot" cx=${j.x} cy=${j.y} r="3.5"></circle></g>`,
    )}`;
  }

  private renderPreview(pv: WirePreview, scale: number) {
    const pts = pv.b.x >= pv.a.x ? wirePoints(pv.a, pv.b) : [pv.a, pv.b];
    return svg`
      <g class="targets">
        ${pv.targets.map(
          (t) => svg`<circle class="target ${t.ok ? "ok" : "bad"}" cx=${t.x} cy=${t.y} r=${7 / Math.min(scale, 1.5)}></circle>`,
        )}
      </g>
      <path class="preview ${pv.type ?? ""} ${pv.bundle ? "bundle" : ""} ${pv.ok ? "ok" : ""}" d=${roundedPath(pts)}></path>`;
  }

  render() {
    const ed = this.editor;
    if (!ed) return html``;
    const v = this.pinchFrom ?? ed.viewport;
    const drag = ed.dragOffset;
    const marquee = ed.marquee;
    const g = GRID * 2 * v.scale;
    // a soft line every 5 grid points
    const g5 = g * 5;
    const sel = ed.selection.list().join(",");
    const wsel = ed.wireSelection.list().join(",");
    const layout = ed.layout();
    const preview = ed.wirePreview;
    const wired = new Set(ed.wires.map((w) => `${w.to[0]}.${w.to[1]}`));
    const links = new Map<string, { label: string; ok: boolean; hot?: boolean }>(refLinks(ed.refs, ed.model.plan));
    const hot = hotJumps(ed.model.plan, [...ed.selection.list(), this.hoverJump]);
    for (const [id, l] of jumpLinks(ed.model.plan)) links.set(id, { label: l.label, ok: l.ok, hot: hot.has(id) });
    const open = (b: BlockData) =>
      ed.view.stand.has(b.id) ? new Set<string>() : new Set(Object.keys(inputsOf(entryOf(ed.model.catalog, b), b.params)).filter((p) => !wired.has(`${b.id}.${p}`) && !this.fed.has(`${b.id}.${p}`)));
    return html`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${this.onContextMenu}>
        <defs>
          <pattern id="grid" width=${g} height=${g} patternUnits="userSpaceOnUse"
                   x=${((v.x % g) + g) % g} y=${((v.y % g) + g) % g}>
            <circle class="grid-dot" cx="1" cy="1" r=${v.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
          <pattern id="grid-major" width=${g5} height=${g5} patternUnits="userSpaceOnUse"
                   x=${((v.x % g5) + g5) % g5} y=${((v.y % g5) + g5) % g5}>
            <path class="grid-line" shape-rendering="crispEdges" d=${`M1 0V${g5}M0 1H${g5}`}></path>
          </pattern>
        </defs>
        ${g5 >= 40 ? svg`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${v.transform}>
          <g class="frames">
            ${guard([ed.model, ed.model.version, sel, ed.sheet, ed.frameResize?.w, ed.frameResize?.h], () => {
              const rs = ed.frameResize;
              return repeat(
                ed.shownBlocks.filter((b) => b.type === FRAME),
                (b) => b.id,
                (b) => renderFrame(b, ed.selection.has(b.id), rs && rs.id === b.id ? rs : undefined),
              );
            })}
          </g>
          <g class="wires">
            ${guard([layout, wsel, sel, this.live, this.liveVersion], () => this.renderWires(layout))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${guard([ed.model, ed.model.version, sel, ed.sheet, ed.serverRefs, ed.centralLinks, this.hoverJump], () =>
              repeat(
                ed.shownBlocks.filter((b) => b.type !== FRAME),
                (b) => b.id,
                (b) => renderBlock(b, ed.entryOf(b), ed.selection.has(b.id), open(b), links.get(b.id), ed.centralLinks[b.id]),
              ),
            )}
          </g>
          ${guard([this.live, this.liveVersion, ed.model, ed.model.version, ed.sheet], () => (this.live ? this.renderLive(this.live) : ""))}
          ${guard([this.live, this.liveVersion, this.timerTick, ed.model, ed.model.version, ed.sheet], () => (this.live?.timers.size ? this.renderTimers(this.live) : ""))}
          ${guard([ed.model, ed.model.version, ed.sheet], () => this.renderHandBadges())}
          ${drag
            ? svg`<g class="drag" transform="translate(${drag.dx} ${drag.dy})" opacity="0.6">
                ${ed.shownBlocks
                  .filter((b) => drag.ids.has(b.id))
                  .map((b) => renderBlock(b, ed.entryOf(b), true, open(b)))}
              </g>`
            : ""}
          ${preview ? this.renderPreview(preview, v.scale) : ""}
          ${ed.armed ? svg`<circle class="armed" cx=${ed.armed.x} cy=${ed.armed.y} r=${11 / Math.min(v.scale, 1.5)}></circle>` : ""}
          ${marquee
            ? svg`<rect class="marquee" x=${marquee.x} y=${marquee.y} width=${marquee.w} height=${marquee.h}
                   stroke-width=${1 / v.scale}></rect>`
            : ""}
        </g>
      </svg>
      ${ed.blocks.length
        ? ""
        : html`<div class="empty"><div><b>${t("Empty plan")}</b>${t("Drag blocks here from the library")}</div></div>`}
      ${ed.hint
        ? html`<div class="hint">${ed.hint}</div>`
        : ed.armed && !this.live
          ? html`<div class="info">${ed.armed.dir === "out"
              ? t("Tap an input to connect · tap the output again: next block")
              : t("Tap an output to connect")}</div>`
          : this.marqueeNext
            ? html`<div class="info">${t("Drag over the blocks to select them")}</div>`
            : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.live ? this.renderViewer() : ""}
      ${this.renderMenu()}
      ${this.tip
        ? html`<div class="tip ${this.tip.actions ? "acts" : ""}" style="left:${this.tip.x}px;top:${this.tip.y}px" @pointerdown=${(e: Event) => e.stopPropagation()}>${this.renderLiveInfo(this.tip.block)}${this.tip.text}${this.tip.actions
            ? html`<div class="tip-acts">${this.tip.actions.map((a) => html`<button @click=${() => {
                this.tip = null;
                a.run();
              }}>${a.label}</button>`)}</div>`
            : ""}</div>`
        : ""}
      <div class="zoom">
        <button title=${t("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${icon("minus", 16)}</button>
        <span class="pct">${Math.round(ed.viewport.scale * 100)} %</span>
        <button title=${t("Zoom in")} @click=${() => this.zoomStep(1.25)}>${icon("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${t("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(true)}>${icon("fit", 16)}</button>
      </div>`;
  }

  private zoomStep(factor: number): void {
    this.autoFit = false;
    const r = this.getBoundingClientRect();
    this.editor?.zoomBy(factor, { x: r.width / 2, y: r.height / 2 });
  }
}

defineOnce("yaac-canvas", YaacCanvas);
