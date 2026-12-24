/**
 * Debug timeline of one block: stacked uPlot charts (one per unit / adapter group, shared x, synced cursor, zoom by dragging),
 * below them one canvas with colour bands, bool / text lanes, the status lane and event markers. Night and hand-pause bands
 * lie behind everything. Hovering emits ``yaac-cursor {t}``. The zoom lives in the parent (``zoom`` property, ``yaac-zoom``
 * event) so several timelines share one time axis. The lanes canvas is only redrawn when its data or the view changes; the
 * cursor is drawn on a separate overlay canvas per chart / lane block.
 */
import { defineOnce } from "../define";
import { css, html, LitElement, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import type uPlotType from "uplot";
import type { Options } from "uplot";
import { lang, t } from "../i18n";
import {
  alignedData, chartColourIndex, allTracks, briFieldOf, chartGroups, debugTicks, groupTitle, panRange, zoomAround, colourBands, effectiveValues, eventMarkers, gapTimes, handBands, laneSegments, nightBands, stepAt, trackIndex,
  trackLabel, trackRaw, fieldName, statusNote, statusLines, STATUS_TEXT, pinchRange, LANE_PALETTE, laneSpan, spanText, valuesAt, constantEntries, stateTables, isConstantTrack, constantValue, laneText, type BlockTrace, type ChartGroup, type ConstEntry, type DebugPayload, type EventMarker, type PortTrace, type StateTable,
} from "../model/debug";
import { CONST_TABLE, loadOpen, setOpen, tableIsOpen, type OpenMap } from "../model/debug-tables";
import { axisText, axisTexts, formatTrackValue } from "../model/debug-values";
import { glossaryFor } from "../model/debug-glossary";
import { loadUplot, PALETTE } from "./uplot-lazy";

const LEFT = 120;
/** Plot area borders shared by every chart and the lanes: left axis / label column, right axis / gutter (fixed, also when empty). */
const RIGHT = 44;
const ROW = 20;
const CHART_H = 150;
const STATUS_COLOUR: Record<string, string> = { ok: "#59a14f", invalid: "#f28e2b", error: "#e15759" };

interface Row {
  kind: "colour" | "lane" | "status" | "events";
  key: string;
  label: string;
  raw?: string;
  stands?: { label: string; raw: string }[];
  units?: string[];
  pinned?: boolean;
  desc?: string;
}
/** Id of the always visible table with the status row and the event marks. */
const STATUS_TABLE = "~status";

const FONT = "10.5px system-ui, sans-serif";
const FONT_SMALL = "9px system-ui, sans-serif";
const FONT_TINY = "8px system-ui, sans-serif";
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export class YaacDebugTimeline extends LitElement {
  @property({ attribute: false }) payload?: DebugPayload;
  @property({ attribute: false }) block?: BlockTrace;
  @property({ attribute: false }) visible: Set<string> = new Set();
  /** Tracks shown by hand (pinned rows keep a remove button, their chip is marked). */
  @property({ attribute: false }) pinned: Set<string> = new Set();
  /** Time cursor (seconds) or ``null``. */
  @property({ attribute: false }) cursor: number | null = null;
  @state() private loaded = false;
  @state() private tipAt: { x: number; y: number; cx: number; cy: number; t: number; keys: string[]; stands?: { label: string; raw: string }[]; row?: { label: string; units: string[]; raw: string; desc?: string }; status?: { word: string; lines: string[]; soft: boolean }; span?: string; desc?: string } | null = null;
  /** Collapsed / expanded state of the tables (remembered in localStorage). */
  @state() private open: OpenMap = loadOpen();
  /** Zoomed time range (seconds) shared by all timelines, or ``null`` for the whole window. */
  @property({ attribute: false }) zoom: [number, number] | null = null;
  private plots = new Map<string, uPlotType>();
  private accent?: string;
  private curCanvas = new Map<string, HTMLCanvasElement>();
  private built = "";
  private sheet?: string;
  private resize?: ResizeObserver;
  private hovering = false;
  private frame = 0;
  private dragFrom: number | null = null;
  private memoGroups?: { b: BlockTrace; vis: Set<string>; out: ReturnType<typeof chartGroups> };
  private memoMarks?: { events: DebugPayload["events"]; b: BlockTrace; out: EventMarker[] };
  private memoGaps?: { events: DebugPayload["events"]; plan: string; out: number[] };
  private rowsDrawn = new WeakMap<HTMLCanvasElement, { ev: DebugPayload["events"]; sun: DebugPayload["sun"]; b: BlockTrace; rows: Row[]; v0: number; v1: number; w: number; dpr: number }>();
  private memoTables?: { b: BlockTrace; vis: Set<string>; pin: Set<string>; tables: StateTable[]; consts: ConstEntry[] };
  private dataSig?: { b: BlockTrace; events: DebugPayload["events"]; start: number; end: number };

  static styles = css`
    :host { display: block; position: relative; outline: none; overflow-x: clip; touch-action: pan-y; }
    .u-over, canvas { touch-action: pan-y; }
    .title { padding: 4px 4px 0 4px; font: 600 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .chart { margin-bottom: 4px; }
    .head { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 2px 4px 2px ${LEFT}px; font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .head .sw { display: inline-block; width: 10px; height: 3px; margin-right: 4px; vertical-align: middle; border-radius: 2px; }
    .head .val { color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
    .head .unit { color: var(--yaac-muted); }
    canvas { display: block; width: 100%; cursor: crosshair; }
    .rowsbox { position: relative; }
    .th { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 6px; width: 100%; min-height: 24px; padding: 2px 4px; cursor: pointer;
      font: 600 11.5px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .th:hover { background: var(--yaac-surface-hover); }
    .th:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: -2px; }
    .th .chev { width: 10px; color: var(--yaac-muted); }
    .th .n { font-weight: 400; color: var(--yaac-muted); }
    .th.quiet { font-weight: 400; color: var(--yaac-muted); }
    @media (pointer: coarse) { .th { min-height: 36px; } .ce { min-height: 32px; } }
    .tbl { margin-bottom: 2px; }
    .rowsbox button.rm { all: unset; box-sizing: border-box; position: absolute; right: 2px; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
      border-radius: 10px; cursor: pointer; color: var(--yaac-muted); font: 14px/1 var(--yaac-font, system-ui, sans-serif); }
    .rowsbox button.rm:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .rowsbox button.rm:focus-visible { outline: 2px solid var(--yaac-accent); }
    @media (pointer: coarse) { .rowsbox button.rm { width: 36px; height: 36px; right: 0; margin-top: -8px; font-size: 20px; border-radius: 18px; } }
    .ce.pin { background: color-mix(in srgb, var(--yaac-accent) 22%, var(--yaac-surface-2)); color: var(--yaac-text); }
    .ce .ck { color: var(--yaac-accent); }
    .clist { display: flex; flex-wrap: wrap; gap: 4px 6px; padding: 2px 4px 6px 20px; }
    .ce { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; min-height: 24px; padding: 0 8px; border-radius: 12px; cursor: pointer;
      font: 11px var(--yaac-font, system-ui, sans-serif); background: var(--yaac-surface-2); color: var(--yaac-muted); }
    .ce b { font-weight: 600; color: var(--yaac-text); }
    .ce:hover { color: var(--yaac-text); }
    .ce:focus-visible { outline: 2px solid var(--yaac-accent); }
    canvas.cur { position: absolute; left: 0; top: 0; pointer-events: none; cursor: default; }
    .legend { display: flex; flex-wrap: wrap; gap: 2px 14px; padding: 2px 4px 0 ${LEFT}px; font-size: 11px; color: var(--yaac-muted); }
    .legend .gl { color: var(--yaac-text); }
    .legend .sh { display: inline-block; width: 12px; height: 9px; margin-right: 3px; border-radius: 2px; vertical-align: -1px; }
    .legend .sh.night { background: rgba(120,130,160,0.35); }
    .legend .sh.hand { background: rgba(242,142,43,0.4); }
    .legend .sh.ok { background: #59a14f; }
    .legend .sh.inv { background: #f28e2b; margin-left: 6px; }
    .legend .sh.err { background: #e15759; margin-left: 6px; }
    .hint { padding: 2px 4px 0 ${LEFT}px; font-size: 11px; color: var(--yaac-muted); display: flex; gap: 8px; }
    .hint button { all: unset; cursor: pointer; color: var(--yaac-accent); }
    .tip { position: absolute; z-index: 5; padding: 6px 8px; font: 11px var(--yaac-font, system-ui, sans-serif); border-radius: 6px; pointer-events: none;
      background: var(--yaac-surface-2); color: var(--yaac-text); box-shadow: 0 2px 8px var(--yaac-shadow); max-width: min(420px, calc(100% - 8px)); max-height: calc(100vh - 16px); overflow: hidden; box-sizing: border-box; }
    .tip .tt { font-weight: 600; margin-bottom: 3px; font-variant-numeric: tabular-nums; }
    .tip .tr { display: flex; gap: 8px; align-items: baseline; }
    .tip .tr .k { overflow-wrap: anywhere; min-width: 0; }
    .tip .tr .v { text-align: right; overflow-wrap: anywhere; max-width: 55%; }
    .tip .tr .k { color: var(--yaac-muted); flex: 1; }
    .tip .tr .raw { opacity: 0.6; font-size: 10px; }
    .tip .tr .v { font-variant-numeric: tabular-nums; }
    .tip .tg { margin-top: 3px; border-top: 1px solid var(--yaac-border); padding-top: 3px; }
    .tip .sw { display: inline-block; width: 9px; height: 9px; margin-right: 4px; border-radius: 2px; vertical-align: -1px; border: 1px solid var(--yaac-border); }
    .tip .ev { color: var(--yaac-accent); }
    .u-legend { display: none; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    loadUplot().then(() => (this.loaded = true)).catch(() => undefined);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this);
    this.tabIndex = 0;
    this.addEventListener("wheel", this.onWheel, { passive: false });
    this.addEventListener("pointerdown", this.onPanDown, true);
    this.addEventListener("mousedown", this.onMouseDown, true);
    this.addEventListener("keydown", this.onKey);
    for (const ev of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) this.addEventListener(ev, this.onTouch as EventListener, true);
    window.addEventListener("pointerdown", this.onOutside, true);
  }

  /** On touch the tooltip stays until the next tap somewhere else (a tap on a chart or a row moves it). */
  private onOutside = (e: PointerEvent): void => {
    if (e.pointerType !== "touch" || !this.tipAt) return;
    if (e.composedPath().some((n) => n instanceof HTMLCanvasElement || (n instanceof HTMLElement && n.classList.contains("u-over")))) return;
    this.tipAt = null;
  };

  private panning: { x: number; view: [number, number] } | null = null;

  /* ---- touch: two fingers zoom, one finger pans a zoomed range, a double tap shows everything ---- */

  private touches = new Map<number, { x: number; y: number }>();
  private pinch: { d0: number; t0: number; span0: number } | null = null;
  private drag: { x0: number; y0: number; view: [number, number]; on: boolean } | null = null;
  private lastTap = { at: 0, x: 0, y: 0 };
  private tapFrom: { x: number; y: number; at: number } | null = null;
  private zoomFrame = 0;
  private pendingZoom: [number, number] | null | undefined;
  /** A zoom gesture is running: the cursor and the tooltip leave the touch alone. */
  private gesturing = false;

  /** Is the event on a chart (also its axes) or a lane (not on the labels, buttons or the tooltip)? */
  private onPlot(e: Event): boolean {
    return e.composedPath().some((n) => n instanceof HTMLCanvasElement || (n instanceof HTMLElement && (n.classList.contains("u-over") || n.classList.contains("uplot"))));
  }

  private plotWidth(): number {
    return Math.max(1, this.getBoundingClientRect().width - LEFT - RIGHT);
  }

  private queueZoom(range: [number, number] | null): void {
    this.pendingZoom = range;
    if (this.zoomFrame) return;
    this.zoomFrame = requestAnimationFrame(() => {
      this.zoomFrame = 0;
      if (this.pendingZoom !== undefined) this.setZoom(this.pendingZoom);
      this.pendingZoom = undefined;
    });
  }

  private onTouch = (e: PointerEvent): void => {
    if (e.pointerType !== "touch") return;
    const id = e.pointerId;
    if (e.type === "pointerdown") {
      if (!this.onPlot(e)) return;
      this.touches.set(id, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 1) {
        this.drag = { x0: e.clientX, y0: e.clientY, view: [...this.view()] as [number, number], on: false };
        this.tapFrom = { x: e.clientX, y: e.clientY, at: e.timeStamp };
      } else if (this.touches.size === 2) {
        const [a, b] = [...this.touches.values()];
        this.drag = null;
        this.tapFrom = null;
        this.gesturing = true;
        this.tipAt = null;
        const [v0, v1] = this.view();
        this.pinch = { d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), t0: this.timeAt((a.x + b.x) / 2), span0: v1 - v0 };
      }
      return;
    }
    const cur = this.touches.get(id);
    if (!cur) return;
    if (e.type === "pointermove") {
      cur.x = e.clientX;
      cur.y = e.clientY;
      if (this.pinch && this.touches.size >= 2) {
        const [a, b] = [...this.touches.values()];
        const r = this.getBoundingClientRect();
        const frac = ((a.x + b.x) / 2 - r.left - LEFT) / this.plotWidth();
        this.queueZoom(pinchRange(this.win(), this.pinch.t0, frac, this.pinch.span0, Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d0));
        e.stopPropagation();
      } else if (this.drag) {
        const dx = e.clientX - this.drag.x0;
        if (!this.drag.on && this.zoom && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - this.drag.y0)) {
          this.drag.on = true;
          this.gesturing = true;
          this.tipAt = null;
        }
        if (this.drag.on) {
          const span = this.drag.view[1] - this.drag.view[0];
          this.queueZoom(panRange(this.drag.view, this.win(), (-dx / this.plotWidth()) * span));
          e.stopPropagation();
        }
      }
      return;
    }
    // pointerup / pointercancel
    this.touches.delete(id);
    if (e.type === "pointerup" && this.tapFrom && !this.gesturing && Math.hypot(e.clientX - this.tapFrom.x, e.clientY - this.tapFrom.y) < 12 && e.timeStamp - this.tapFrom.at < 400) {
      const l = this.lastTap;
      if (e.timeStamp - l.at < 400 && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 40) {
        this.lastTap = { at: 0, x: 0, y: 0 };
        this.resetZoom();
      } else this.lastTap = { at: e.timeStamp, x: e.clientX, y: e.clientY };
    }
    this.tapFrom = null;
    if (this.touches.size < 2) this.pinch = null;
    if (!this.touches.size) {
      this.drag = null;
      setTimeout(() => (this.gesturing = false), 0);
    } else if (this.touches.size === 1) this.drag = null;
  };

  /** Time under a client x position (clamped to the plot area). */
  private timeAt(clientX: number): number {
    const r = this.getBoundingClientRect();
    const [v0, v1] = this.view();
    const pw = Math.max(1, r.width - LEFT - RIGHT);
    return v0 + (Math.min(1, Math.max(0, (clientX - r.left - LEFT) / pw))) * (v1 - v0);
  }

  private setZoom(range: [number, number] | null): void {
    this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range }, bubbles: true, composed: true }));
  }

  private onWheel = (e: WheelEvent): void => {
    const horizontal = !e.shiftKey && !e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (horizontal && this.zoom) {
      e.preventDefault();
      const [v0, v1] = this.view();
      this.setZoom(panRange(this.zoom, this.win(), (e.deltaX / 400) * (v1 - v0)));
      return;
    }
    if (!e.shiftKey && !e.ctrlKey) return;
    e.preventDefault();
    const d = e.deltaY || e.deltaX;
    if (!d) return;
    this.setZoom(zoomAround(this.zoom, this.win(), this.timeAt(e.clientX), Math.exp(Math.max(-200, Math.min(200, d)) * 0.004)));
  };

  private onPanDown = (e: PointerEvent): void => {
    if (e.button !== 1 && !(e.button === 0 && e.altKey)) return;
    if (!this.zoom) return;
    e.preventDefault();
    e.stopPropagation();
    this.panning = { x: e.clientX, view: [...this.zoom] as [number, number] };
    const move = (m: PointerEvent) => {
      const p = this.panning;
      if (!p) return;
      const r = this.getBoundingClientRect();
      const span = p.view[1] - p.view[0];
      const dt = (-(m.clientX - p.x) / Math.max(1, r.width - LEFT - RIGHT)) * span;
      this.setZoom(panRange(p.view, this.win(), dt));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setTimeout(() => (this.panning = null), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  private onMouseDown = (e: MouseEvent): void => {
    if (this.panning || e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  private onKey = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const [v0, v1] = this.view();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (!this.zoom) return;
      this.setZoom(panRange(this.zoom, this.win(), (e.key === "ArrowLeft" ? -0.1 : 0.1) * (v1 - v0)));
    } else if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
      this.setZoom(zoomAround(this.zoom, this.win(), this.cursor !== null && this.cursor >= v0 && this.cursor <= v1 ? this.cursor : (v0 + v1) / 2, e.key === "+" || e.key === "=" ? 0.5 : 2));
    } else if (e.key === "0" || e.key === "Escape") {
      this.setZoom(null);
    } else return;
    e.preventDefault();
  };

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
    this.removeEventListener("wheel", this.onWheel);
    this.removeEventListener("pointerdown", this.onPanDown, true);
    this.removeEventListener("mousedown", this.onMouseDown, true);
    this.removeEventListener("keydown", this.onKey);
    for (const ev of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) this.removeEventListener(ev, this.onTouch as EventListener, true);
    cancelAnimationFrame(this.zoomFrame);
    window.removeEventListener("pointerdown", this.onOutside, true);
    for (const p of this.plots.values()) p.destroy();
    this.plots.clear();
    this.built = "";
    cancelAnimationFrame(this.frame);
  }

  private win(): [number, number] {
    return [this.payload?.start ?? 0, this.payload?.end ?? 1];
  }
  /** Shown time range. */
  private view(): [number, number] {
    return this.zoom ?? this.win();
  }
  private groups() {
    const b = this.block;
    if (!b) return { charts: [], lanes: [], colours: [] };
    if (this.memoGroups?.b !== b || this.memoGroups.vis !== this.visible) this.memoGroups = { b, vis: this.visible, out: chartGroups(b, this.visible) };
    return this.memoGroups.out;
  }
  /** Colour of an on / off lane: never the green, orange or red of the status lane. */
  private laneColour(key: string): string {
    const i = this.block ? trackIndex(this.block).order.get(key) ?? 0 : 0;
    return LANE_PALETTE[i % LANE_PALETTE.length];
  }
  private colourOf(key: string): string {
    const i = this.block ? trackIndex(this.block).order.get(key) ?? 0 : 0;
    return this.chartColours().get(key) ?? PALETTE[i % PALETTE.length];
  }
  private memoColours: { out: ReturnType<typeof chartGroups>; map: Map<string, string> } | null = null;
  /** Colour of each charted series: its own by track order, but never the colour of another series of the same chart. */
  private chartColours(): Map<string, string> {
    const out = this.groups();
    if (this.memoColours?.out === out) return this.memoColours.map;
    const idx = chartColourIndex(out.charts, this.block ? trackIndex(this.block).order : new Map<string, number>(), PALETTE.length);
    const map = new Map<string, string>([...idx].map(([k, i]) => [k, PALETTE[i]]));
    this.memoColours = { out, map };
    return map;
  }
  private gaps(): number[] {
    const p = this.payload;
    const b = this.block;
    if (!p || !b) return [];
    if (this.memoGaps?.events !== p.events || this.memoGaps.plan !== b.plan) this.memoGaps = { events: p.events, plan: b.plan, out: gapTimes(p, b.plan) };
    return this.memoGaps.out;
  }
  /** All markers of the block (cached per payload events and block); callers filter by time. */
  private marks(): EventMarker[] {
    const p = this.payload;
    const b = this.block;
    if (!p || !b) return [];
    if (this.memoMarks?.events !== p.events || this.memoMarks.b !== b) this.memoMarks = { events: p.events, b, out: eventMarkers(p, b, -Infinity, Infinity) };
    return this.memoMarks.out;
  }
  private track(key: string): PortTrace | undefined {
    return this.block ? trackIndex(this.block).byKey.get(key) : undefined;
  }

  /** The state tables of the visible rows and the "without change" list (cached per block and visible set). */
  private tables() {
    const b = this.block;
    if (!b) return { tables: [] as StateTable[], consts: [] as ConstEntry[] };
    if (this.memoTables?.b !== b || this.memoTables.vis !== this.visible || this.memoTables.pin !== this.pinned) this.memoTables = { b, vis: this.visible, pin: this.pinned, tables: stateTables(b, this.visible, this.pinned), consts: constantEntries(b, this.visible, this.pinned) };
    return this.memoTables;
  }

  private memoStatus?: { lang: string; rows: Row[] };
  /** The status and event rows (one array per language, so the canvas memo can recognise them). */
  private statusRows(): Row[] {
    if (this.memoStatus?.lang !== lang()) this.memoStatus = { lang: lang(), rows: [{ kind: "status", key: "status", label: t("Status") }, { kind: "events", key: "events", label: `◆ ${t("Events")}` }] };
    return this.memoStatus.rows;
  }

  private rowsOf(tid: string): Row[] {
    if (tid === STATUS_TABLE) return this.statusRows();
    return (this.tables().tables.find((x) => x.id === tid)?.rows ?? []) as Row[];
  }

  /** Run a change that re-renders and keep ``el`` where it is on screen (no jump of the content below or above). */
  private keepInPlace(el: Element | null, change: () => void): void {
    const before = el?.getBoundingClientRect().top ?? 0;
    const id = (el as HTMLElement | null)?.dataset?.anchor;
    change();
    if (!el || !id) return;
    // the parent re-renders after the event: wait two frames, then put the element back where it was
    void new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))).then(() => {
      const now = this.renderRoot.querySelector<HTMLElement>(`[data-anchor="${CSS.escape(id)}"]`);
      if (!now) return;
      const delta = now.getBoundingClientRect().top - before;
      if (Math.abs(delta) < 1) return;
      let n: Element | null = now;
      while (n) {
        const parent: Element | null = n.parentElement ?? ((n.getRootNode() as ShadowRoot).host ?? null);
        if (!parent) return;
        const oy = getComputedStyle(parent).overflowY;
        if ((oy === "auto" || oy === "scroll") && parent.scrollHeight > parent.clientHeight) {
          parent.scrollTop += delta;
          return;
        }
        n = parent;
      }
      window.scrollBy(0, delta);
    });
  }

  private toggleTable(id: string, ev?: Event): void {
    this.keepInPlace((ev?.currentTarget as Element) ?? null, () => (this.open = setOpen(id, !tableIsOpen(this.open, id))));
  }

  /** Pin / unpin a row: the choice counts as made by hand. */
  private setKey(key: string, on: boolean, ev?: Event): void {
    const el = (ev?.currentTarget as Element) ?? null;
    this.keepInPlace(el, () => {
      const vis = new Set(this.visible);
      if (on) vis.add(key);
      else vis.delete(key);
      this.dispatchEvent(new CustomEvent("yaac-debug-visible", { detail: { visible: vis, changed: [key] }, bubbles: true, composed: true }));
    });
  }

  protected updated(changed: PropertyValues): void {
    const sig = JSON.stringify([this.block?.plan, this.block?.block, this.groups().charts.map((c) => [c.id, c.series.map((s) => s.key)]), this.loaded]);
    const p = this.payload;
    const b = this.block;
    if (sig !== this.built) {
      this.built = sig;
      this.dataSig = p && b ? { b, events: p.events, start: p.start, end: p.end } : undefined;
      void this.build();
    } else if (p && b && (this.dataSig?.b !== b || this.dataSig.events !== p.events || this.dataSig.start !== p.start || this.dataSig.end !== p.end)) {
      this.dataSig = { b, events: p.events, start: p.start, end: p.end };
      this.refresh();
    }
    if (changed.has("zoom")) this.applyZoom();
    this.drawRows();
    if (changed.has("cursor")) this.drawCursor();
    this.clampTip();
  }

  /** Keep the tooltip inside the viewport: flip to the left of / above the pointer when it would overflow. */
  private clampTip(): void {
    const tip = this.renderRoot.querySelector<HTMLElement>(".tip");
    const a = this.tipAt;
    if (!tip || !a) return;
    const host = this.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const vw = document.documentElement.clientWidth || innerWidth;
    const vh = innerHeight;
    const right = Math.min(vw - 8, host.right - 4);
    const left = Math.max(8, host.left + 4);
    let x = a.cx + 14;
    if (x + w > right) x = a.cx - 14 - w;
    x = Math.max(left, Math.min(x, right - w));
    let y = a.cy - 10;
    if (y + h > vh - 8) y = a.cy + 10 - h;
    y = Math.max(8, Math.min(y, vh - h - 8));
    tip.style.left = `${x - host.left}px`;
    tip.style.top = `${y - host.top}px`;
    tip.style.right = "auto";
  }

  private async build(): Promise<void> {
    for (const p of this.plots.values()) p.destroy();
    this.plots.clear();
    this.curCanvas.clear();
    this.accent = undefined;
    if (!this.loaded || !this.block || !this.payload) return;
    const { uPlot, css: style } = await loadUplot();
    if (this.sheet !== style) {
      this.sheet = style;
      const el = document.createElement("style");
      el.textContent = style;
      this.renderRoot.prepend(el);
    }
    for (const g of this.groups().charts) {
      const box = this.renderRoot.querySelector<HTMLElement>(`[data-plot="${CSS.escape(g.id)}"]`);
      if (!box) continue;
      const u = new uPlot(this.options(uPlot, g, box), this.data(g), box);
      this.plots.set(g.id, u);
      const cur = document.createElement("canvas");
      cur.className = "cur";
      u.over.appendChild(cur);
      this.curCanvas.set(g.id, cur);
      const over = u.over;
      const move = (e: PointerEvent) => {
        if (this.gesturing || this.touches.size > 1) return;
        const r = over.getBoundingClientRect();
        const tx = u.posToVal(e.clientX - r.left, "x");
        if (e.pointerType === "touch") {
          this.hovering = false;
          this.emit(tx);
        }
        this.showTip(e.clientX, e.clientY, tx, g.series.map((s) => s.key));
      };
      over.addEventListener("pointermove", move);
      over.addEventListener("pointerdown", move);
      over.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "touch") this.tipAt = null;
      });
    }
    this.drawCursor();
  }

  private options(uPlot: typeof uPlotType, g: ChartGroup, box: HTMLElement): Options {
    const muted = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888";
    const grid = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884";
    const axis = { stroke: muted, grid: { stroke: grid, width: 1 }, ticks: { stroke: grid, width: 1 } };
    const y2 = g.series.some((s) => s.scale === "y2");
    // a scale without data (all series empty) keeps its axis: fallback range instead of none
    const range = (_u: uPlotType, lo: number | null, hi: number | null): [number | null, number | null] => (lo === null || hi === null || !Number.isFinite(lo) || !Number.isFinite(hi) ? [0, 1] : uPlot.rangeNum(lo, hi, 0.1, true));
    return {
      width: Math.max(200, box.clientWidth),
      height: CHART_H,
      padding: [8, y2 ? 0 : RIGHT, 0, 0],
      scales: { x: { time: true, range: () => this.view() }, y: { range }, ...(y2 ? { y2: { range } } : {}) },
      axes: [
        { ...axis, values: (u, ticks) => debugTicks(ticks, (u.scales.x.max ?? 0) - (u.scales.x.min ?? 0), lang()) },
        { ...axis, size: LEFT, scale: "y", values: (_u, ticks) => axisTexts(ticks, g.fmt, g.unit) },
        ...(y2 ? [{ ...axis, size: RIGHT, scale: "y2", side: 1, grid: { show: false } }] : []),
      ],
      series: [
        {},
        ...g.series.map((s) => ({
          label: s.label,
          scale: s.scale ?? "y",
          stroke: this.colourOf(s.key),
          width: 1.6,
          dash: s.dashed ? [6, 4] : undefined,
          paths: uPlot.paths.stepped!({ align: 1 }),
          points: { show: false },
        })),
      ],
      cursor: { sync: { key: "yaac-debug" }, drag: { x: true, y: false, setScale: false }, points: { size: 6 } },
      legend: { show: false },
      hooks: {
        drawClear: [(u) => this.bands(u)],
        draw: [(u) => { this.overlay(u, g); this.drawCursor(); }],
        setSelect: [
          (u) => {
            if (u.select.width < 6) return;
            const a = u.posToVal(u.select.left, "x");
            const b = u.posToVal(u.select.left + u.select.width, "x");
            u.setSelect({ left: 0, top: 0, width: 0, height: 0 }, false);
            this.zoomTo(a, b);
          },
        ],
        setCursor: [
          (u) => {
            const left = u.cursor.left ?? -1;
            const was = this.hovering;
            this.hovering = left >= 0;
            if (was !== this.hovering) this.drawCursor();
            if (left < 0) return;
            const tx = u.posToVal(left, "x");
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(() => this.emit(tx));
          },
        ],
      },
    };
  }

  /** Night and hand-pause bands behind the series. */
  private bands(u: uPlotType): void {
    if (!this.block || !this.payload) return;
    const [v0, v1] = this.view();
    const ctx = u.ctx;
    const fill = (a: number, b: number, colour: string) => {
      const x0 = Math.max(u.bbox.left, u.valToPos(a, "x", true));
      const x1 = Math.min(u.bbox.left + u.bbox.width, u.valToPos(b, "x", true));
      if (x1 > x0) {
        ctx.fillStyle = colour;
        ctx.fillRect(x0, u.bbox.top, x1 - x0, u.bbox.height);
      }
    };
    ctx.save();
    for (const n of nightBands(this.payload.sun, v0, v1)) fill(n.t0, n.t1, "rgba(120,130,160,0.14)");
    for (const h of handBands(this.block, v0, v1, this.gaps())) fill(h.t0, h.t1, "rgba(242,142,43,0.20)");
    ctx.restore();
  }

  /** Hatching where the rows are aggregated, and the cursor line. */
  private overlay(u: uPlotType, g: ChartGroup): void {
    const ctx = u.ctx;
    ctx.save();
    const agg = Math.max(0, ...g.series.map((s) => s.agg_t0 ?? 0));
    if (agg > 0) {
      const x1 = Math.min(u.bbox.left + u.bbox.width, u.valToPos(agg, "x", true));
      if (x1 > u.bbox.left) {
        ctx.beginPath();
        ctx.rect(u.bbox.left, u.bbox.top, x1 - u.bbox.left, u.bbox.height);
        ctx.clip();
        ctx.strokeStyle = "rgba(128,128,128,0.25)";
        ctx.lineWidth = devicePixelRatio;
        for (let x = u.bbox.left - u.bbox.height; x < x1; x += 10 * devicePixelRatio) {
          ctx.beginPath();
          ctx.moveTo(x, u.bbox.top + u.bbox.height);
          ctx.lineTo(x + u.bbox.height, u.bbox.top);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /** The cursor line on the overlay canvases (charts and lanes); the rest is not redrawn. */
  private drawCursor(): void {
    const dpr = devicePixelRatio || 1;
    const accent = (this.accent ??= getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63");
    const line = (cv: HTMLCanvasElement, w: number, h: number, x: number | null) => {
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (cv.width !== pw || cv.height !== ph) {
        cv.width = pw;
        cv.height = ph;
      }
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, pw, ph);
      if (x === null) return;
      ctx.strokeStyle = accent;
      ctx.setLineDash([4 * dpr, 3 * dpr]);
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      ctx.moveTo(x * dpr, 0);
      ctx.lineTo(x * dpr, ph);
      ctx.stroke();
    };
    for (const [id, u] of this.plots) {
      const cv = this.curCanvas.get(id);
      if (!cv) continue;
      const w = u.over.clientWidth;
      const h = u.over.clientHeight;
      let x: number | null = null;
      if (!this.hovering && this.cursor !== null) {
        const px = u.valToPos(this.cursor, "x");
        if (px >= 0 && px <= w) x = px;
      }
      line(cv, w, h, x);
    }
    const [v0, v1] = this.view();
    const w = Math.max(200, this.clientWidth);
    const pw = Math.max(1, w - LEFT - RIGHT);
    const c = this.cursor;
    for (const box of Array.from(this.renderRoot.querySelectorAll<HTMLElement>(".rowsbox"))) {
      const rc = box.querySelector<HTMLCanvasElement>("canvas.rows-cur");
      const base = box.querySelector<HTMLCanvasElement>("canvas.rows");
      if (rc && base) line(rc, w, base.clientHeight || parseFloat(base.style.height) || 0, c !== null && c >= v0 && c <= v1 ? LEFT + ((c - v0) / (v1 - v0)) * pw : null);
    }
  }

  private emit(tm: number): void {
    this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: tm }, bubbles: true, composed: true }));
  }

  private zoomTo(a: number, b: number): void {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    if (hi - lo < 5) return;
    this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range: [lo, hi] }, bubbles: true, composed: true }));
  }

  private resetZoom(): void {
    this.dispatchEvent(new CustomEvent("yaac-zoom", { detail: { range: null }, bubbles: true, composed: true }));
  }

  /** The shared zoom changed: move the charts (the lanes redraw because their view range differs). */
  private applyZoom(): void {
    const [lo, hi] = this.view();
    for (const p of this.plots.values()) p.setScale("x", { min: lo, max: hi });
  }

  /** New rows arrived: set the data of the charts again (the structure is unchanged). */
  private refresh(): void {
    for (const g of this.groups().charts) this.plots.get(g.id)?.setData(this.data(g), !this.zoom);
  }

  private fit(): void {
    for (const p of this.plots.values()) p.setSize({ width: Math.max(200, this.clientWidth), height: CHART_H });
    this.drawRows();
    this.drawCursor();
  }

  /* ---- lanes canvas ---- */

  private drawRows(): void {
    for (const cv of Array.from(this.renderRoot.querySelectorAll<HTMLCanvasElement>("canvas.rows"))) this.drawTable(cv, cv.dataset.tid ?? "");
    this.drawCursor();
  }

  private drawTable(cv: HTMLCanvasElement, tid: string): void {
    const b = this.block;
    const p = this.payload;
    if (!b || !p) return;
    const rows = this.rowsOf(tid);
    const w = Math.max(200, this.clientWidth);
    const h = rows.length * ROW + 4;
    const dpr = devicePixelRatio || 1;
    const [sv0, sv1] = this.view();
    const d = this.rowsDrawn.get(cv);
    if (d && d.ev === p.events && d.sun === p.sun && d.b === b && d.rows === rows && d.v0 === sv0 && d.v1 === sv1 && d.w === w && d.dpr === dpr) return;
    this.rowsDrawn.set(cv, { ev: p.events, sun: p.sun, b, rows, v0: sv0, v1: sv1, w, dpr });
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    cv.style.height = `${h}px`;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const cs = getComputedStyle(this);
    const muted = cs.getPropertyValue("--yaac-muted").trim() || "#888";
    const accent = cs.getPropertyValue("--yaac-accent").trim() || "#e91e63";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const [v0, v1] = this.view();
    const pw = Math.max(1, w - LEFT - RIGHT);
    const X = (tm: number) => LEFT + ((tm - v0) / (v1 - v0)) * pw;
    const clipX = (a: number, c: number): [number, number] => [Math.max(LEFT, X(a)), Math.min(LEFT + pw, X(c))];
    const gaps = this.gaps();
    ctx.fillStyle = "rgba(120,130,160,0.14)";
    for (const n of nightBands(p.sun, v0, v1)) {
      const [a, c] = clipX(n.t0, n.t1);
      if (c > a) ctx.fillRect(a, 0, c - a, h);
    }
    ctx.fillStyle = "rgba(242,142,43,0.20)";
    for (const n of handBands(b, v0, v1, gaps)) {
      const [a, c] = clipX(n.t0, n.t1);
      if (c > a) ctx.fillRect(a, 0, c - a, h);
    }
    ctx.textBaseline = "middle";
    rows.forEach((r, i) => {
      const y = i * ROW + 2;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.font = FONT;
      let label = r.label;
      const maxW = LEFT - 10;
      if (ctx.measureText(label).width > maxW) {
        ctx.font = FONT_SMALL;
        const cut = label.indexOf(" (");
        if (ctx.measureText(label).width > maxW && cut > 0) {
          // still too long: the name on the first line, the units in brackets small on a second one
          ctx.fillText(clipPx(ctx, label.slice(0, cut), maxW), LEFT - 6, y + ROW / 2 - 4);
          ctx.font = FONT_TINY;
          ctx.fillText(clipPx(ctx, label.slice(cut + 1), maxW), LEFT - 6, y + ROW / 2 + 5);
          label = "";
        } else label = clipPx(ctx, label, maxW);
      }
      if (label) ctx.fillText(label, LEFT - 6, y + ROW / 2);
      ctx.font = FONT;
      const box = (a: number, c: number, fill: string, label?: string, outline = false) => {
        const [x0, x1] = clipX(a, c);
        if (x1 - x0 < 0.5) return;
        ctx.fillStyle = fill;
        ctx.fillRect(x0, y + 3, x1 - x0, ROW - 6);
        if (outline) {
          ctx.strokeStyle = muted;
          ctx.strokeRect(x0 + 0.5, y + 3.5, x1 - x0 - 1, ROW - 7);
        }
        if (label && x1 - x0 > 28) {
          ctx.fillStyle = "#fff";
          ctx.textAlign = "left";
          ctx.fillText(clipPx(ctx, label, x1 - x0 - 6), x0 + 3, y + ROW / 2);
        }
      };
      if (r.kind === "status") {
        for (const s of laneSegments(b.status.t, b.status.v, v0, v1, gaps)) {
          if (!s.value) continue;
          const note = s.value === "ok" ? null : statusNote(b, s.t0);
          const word = t(STATUS_TEXT[s.value] ?? s.value);
          box(s.t0, s.t1, note?.soft ? "#8a8f98" : STATUS_COLOUR[s.value] ?? muted, note?.reason ? `${word}: ${note.reason}` : word);
        }
      } else if (r.kind === "colour") {
        const tr = this.track(r.key);
        const bri = tr ? briFieldOf(b, tr) : null;
        if (tr) for (const s of colourBands(tr, bri, v0, v1, gaps)) box(s.t0, s.t1, s.value ?? "rgba(128,128,128,0.15)", undefined, s.value === null);
      } else if (r.kind === "lane") {
        const tr = this.track(r.key);
        if (tr) {
          const colour = this.laneColour(r.key);
          for (const s of laneSegments(tr.t, effectiveValues(tr) as (string | number | null)[], v0, v1, gaps)) {
            if (s.value === null || s.value === "") continue;
            if (typeof s.value === "string") box(s.t0, s.t1, LANE_PALETTE[hash(s.value) % LANE_PALETTE.length], laneText(tr, s.value));
            else if (s.value) box(s.t0, s.t1, colour, tr.type !== "BOOL" && (tr.fmt || tr.vmap || tr.enc === "text") ? laneText(tr, s.value) : undefined);
            else {
              const [x0, x1] = clipX(s.t0, s.t1);
              ctx.fillStyle = muted;
              ctx.globalAlpha = 0.5;
              ctx.fillRect(x0, y + ROW - 5, x1 - x0, 1);
              ctx.globalAlpha = 1;
            }
          }
          if (isConstantTrack(tr)) {
            // a row without change says its value instead of showing an empty line
            const cv0 = constantValue(tr);
            if (cv0 !== undefined && typeof cv0 !== "string") {
              ctx.font = FONT_SMALL;
              ctx.textAlign = "left";
              ctx.fillStyle = cv0 ? "#fff" : muted;
              ctx.fillText(laneText(tr, cv0), LEFT + 5, y + ROW / 2 - 1);
              ctx.font = FONT;
            }
          }
        }
      } else {
        ctx.fillStyle = accent;
        ctx.textAlign = "center";
        for (const m of this.marks()) {
          if (m.t < v0 || m.t > v1) continue;
          ctx.fillStyle = m.colour || accent;
          ctx.fillText(m.glyph, X(m.t), y + ROW / 2);
        }
      }
    });
  }

  /** The explanation of a row: the port description and the terms of its label (the tooltip of the row label). */
  private rowHelp(row: Row): string {
    return [row.desc, ...glossaryFor(row.label, row.raw)].filter(Boolean).join("\n");
  }

  /** ``keys``: the tracks of the chart (or the one row) under the pointer; the tooltip shows only these. */
  private showTip(clientX: number, clientY: number, tm: number, keys: string[], row?: Row, labelOnly = false): void {
    const r = this.getBoundingClientRect();
    const b = this.block;
    const note = row?.kind === "status" && b ? statusNote(b, tm) : null;
    const status = note?.state
      ? { word: t(STATUS_TEXT[note.state] ?? note.state), lines: statusLines(note, String(b?.errors.v[b.errors.v.length - 1] ?? "")), soft: note.soft }
      : undefined;
    let span: string | undefined;
    const tr = row?.kind === "lane" ? this.track(row.key) : undefined;
    if (tr && !labelOnly && this.payload) {
      const sp = laneSpan(tr.t, effectiveValues(tr), tm, this.payload.start, this.payload.end, this.gaps());
      if (sp) span = spanText(sp);
    }
    const detail = row && row.kind !== "status" && row.kind !== "events" ? { row: { label: row.label, units: row.units ?? [], raw: row.raw ?? row.key, desc: labelOnly ? this.rowHelp(row) : "" } } : {};
    this.tipAt = { x: clientX - r.left, y: clientY - r.top, cx: clientX, cy: clientY, t: tm, keys: labelOnly ? [] : keys, ...detail, ...(status ? { status } : {}), ...(span ? { span } : {}), ...(labelOnly ? { desc: "label" } : {}) };
  }

  private rowsPointer(e: PointerEvent): void {
    if (this.gesturing || this.touches.size > 1) return;
    const cv = e.currentTarget as HTMLCanvasElement;
    const r = cv.getBoundingClientRect();
    const [v0, v1] = this.view();
    const pw = Math.max(1, r.width - LEFT - RIGHT);
    const x = e.clientX - r.left;
    const row = this.rowsOf(cv.dataset.tid ?? "")[Math.floor((e.clientY - r.top - 2) / ROW)];
    cv.title = x < LEFT && row ? [row.raw && row.raw !== row.label ? `${row.label} (${row.raw})` : row.label, ...(row.stands?.length ? [`= ${row.stands.map((m) => m.raw).join(", ")}`] : []), ...(this.rowHelp(row) ? [this.rowHelp(row)] : [])].join("\n") : "";
    if (x < LEFT && row && e.pointerType === "touch" && e.type === "pointerdown" && row.kind !== "status" && row.kind !== "events") {
      // a tap on the label explains the row (there is no hover on touch)
      this.showTip(e.clientX, e.clientY, v0, [], row, true);
      return;
    }
    if (x < LEFT || x > r.width - RIGHT) {
      if (e.pointerType !== "touch") this.tipAt = null;
      return;
    }
    const tm = v0 + ((x - LEFT) / pw) * (v1 - v0);
    this.hovering = false;
    this.emit(tm);
    this.showTip(e.clientX, e.clientY, tm, row ? [row.key] : [], row);
  }

  private fmtTime(tm: number): string {
    const d = new Date(tm * 1000);
    const hm = d.toLocaleTimeString(lang(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    return d.toDateString() === new Date().toDateString() ? hm : `${d.toLocaleDateString(lang())} ${hm}`;
  }

  private renderTip() {
    const a = this.tipAt;
    const b = this.block;
    if (!a || !b || !this.payload) return "";
    const [v0, v1] = this.view();
    const pw = Math.max(1, this.clientWidth - LEFT - RIGHT);
    const tol = (6 / pw) * (v1 - v0);
    const vals = valuesAt(b, this.visible, a.t, this.gaps(), a.keys);
    const events = this.marks().filter((m) => m.t >= a.t - tol && m.t <= a.t + tol);
    const pos = `left:${a.x + 14}px;top:${Math.max(0, a.y - 10)}px`;
    let prev = "";
    return html`<div class="tip" style=${pos}>
      ${a.desc === "label" && a.row ? html`<div class="tt">${a.row.label}</div>${a.row.desc ? html`<div class="tr"><span class="k" style="white-space:pre-line">${a.row.desc}</span></div>` : html`<div class="tr"><span class="k">${a.row.raw}</span></div>`}` : html`<div class="tt">${this.fmtTime(a.t)}</div>`}
      ${vals.map((v) => {
        const sep = prev !== "" && prev !== v.group;
        prev = v.group;
        const row = v.kind !== "num" && a.row ? a.row : null; // a state row speaks with the name of the row; the technical names are in its title
        return html`<div class="tr ${sep ? "tg" : ""}"><span class="k">${v.kind === "num" ? html`<span class="sw" style="background:${this.colourOf(v.key)}"></span>` : ""}${row ? row.label : v.label}</span>
          <span class="v">${v.kind === "colour" ? html`<span class="sw" style="background:${v.css ?? "transparent"}"></span>` : ""}${v.text}</span></div>`;
      })}
      ${a.span ? html`<div class="tr"><span class="k">${a.span}</span></div>` : ""}
      ${a.status ? html`<div class="tr"><span class="k">${t("Status")}</span><span class="v">${a.status.word}</span></div>
        ${a.status.lines.map((l) => html`<div class="tr"><span class="k">${l}</span></div>`)}` : ""}
      ${a.row?.units.length ? html`<div class="tr tg"><span class="k">${t("Applies to {units}", { units: new Intl.ListFormat(lang(), { type: "conjunction" }).format(a.row.units) })}</span></div>` : ""}
      ${events.map((m) => html`<div class="tr ev ${vals.length ? "tg" : ""}"><span style=${m.colour ? `color:${m.colour}` : ""}>${m.glyph}</span> ${m.label}${m.detail ? ` (${m.detail})` : ""}</div>`)}
    </div>`;
  }

  render() {
    const b = this.block;
    if (!b || !this.payload) return html`<div class="empty">${t("No data recorded yet")}</div>`;
    const g = this.groups();
    const tb = this.tables();
    return html`
      ${g.charts.map(
        (c) => html`<div class="chart">
          <div class="title">${groupTitle(c, allTracks(b), "chart", b.adapter?.kind ?? null)}</div>
          <div class="head">
            ${c.series.map(
              (s) => html`<span title=${s.raw ?? s.key}><span class="sw" style="background:${this.colourOf(s.key)}"></span>${s.label}
                <span class="val">${this.valueAt(s.key)}</span></span>`,
            )}
          </div>
          <div data-plot=${c.id}></div>
        </div>`,
      )}
      <div class="title">${groupTitle(null, [], "lanes")}</div>
      <div class="tbl">${this.renderCanvas(STATUS_TABLE)}</div>
      ${tb.tables.map((tab) => {
        const open = tb.tables.length === 1 || tableIsOpen(this.open, tab.id);
        return html`<div class="tbl">
          ${tb.tables.length > 1
            ? html`<button class="th" data-anchor=${`h:${tab.id}`} aria-expanded=${open} title=${open ? t("Collapse") : t("Expand")} @click=${(e: Event) => this.toggleTable(tab.id, e)}><span class="chev">${open ? "▾" : "▸"}</span>${tab.title}<span class="n">${tab.rows.length}</span></button>`
            : ""}
          ${open ? this.renderCanvas(tab.id) : ""}
        </div>`;
      })}
      ${tb.consts.length ? this.renderConsts(tb.consts) : ""}
      ${this.legend()}
      <div class="hint">${matchMedia("(pointer: coarse)").matches ? t("Pinch with two fingers to zoom · Drag sideways to pan · Double-tap: whole range") : t("Drag to zoom · Shift+wheel zoom · Alt+drag pan · Double-click: whole range")}${this.zoom ? html`<button @click=${() => this.resetZoom()}>${t("Whole range")}</button>` : ""}</div>
      ${this.renderTip()}`;
  }

  /** What the marks of the status row and the shading mean. */
  private legend() {
    const b = this.block;
    const hand = !!b?.adapter?.fields.some((f) => fieldName(f) === "hand");
    return html`<div class="legend">
      <span><span class="gl">◆</span> ${t("Event (point to it for details)")}</span>
      <span><span class="sh night"></span> ${t("Night")}</span>
      ${hand ? html`<span><span class="sh hand"></span> ${t("Hand pause")}</span>` : ""}
      <span><span class="sh ok"></span> ${t("OK")} <span class="sh inv"></span> ${t("Invalid: a value is missing")} <span class="sh err"></span> ${t("Error")}</span>
    </div>`;
  }

  private renderCanvas(tid: string) {
    const rows = this.rowsOf(tid);
    return html`<div class="rowsbox">
      <canvas class="rows" data-tid=${tid} @pointermove=${(e: PointerEvent) => this.rowsPointer(e)}
        @pointerdown=${(e: PointerEvent) => { this.dragFrom = this.panning ? null : e.clientX; if (e.pointerType === "touch") this.rowsPointer(e); }}
        @pointerup=${(e: PointerEvent) => this.rowsUp(e)}
        @pointerleave=${(e: PointerEvent) => { if (e.pointerType !== "touch") this.tipAt = null; }}
        @dblclick=${() => this.resetZoom()}></canvas>
      <canvas class="cur rows-cur"></canvas>
      ${rows.map((r, i) => (r.pinned ? html`<button class="rm" style="top:${i * ROW + 2}px" title=${`${t("Remove this row")}: ${r.label}`} aria-label=${t("Remove this row")} @click=${(e: Event) => this.setKey(r.key, false, e)}>×</button>` : ""))}
    </div>`;
  }

  /** The quiet collapsed line "n without change (last 24 h)" with the compact list of tracks that never changed; a chip pins / unpins its row. */
  private renderConsts(list: ConstEntry[]) {
    const open = tableIsOpen(this.open, CONST_TABLE);
    const p = this.payload;
    const h = p ? Math.max(1, Math.round((p.end - p.start) / 3600)) : 24;
    return html`<div class="tbl">
      <button class="th quiet" data-anchor="h:${CONST_TABLE}" aria-expanded=${open} @click=${(e: Event) => this.toggleTable(CONST_TABLE, e)}><span class="chev">${open ? "▾" : "▸"}</span>${t("{n} without change (last {h} h)", { n: list.length, h })}</button>
      ${open
        ? html`<div class="clist">${list.map(
            (c) => html`<button class="ce ${c.pinned ? "pin" : ""}" data-anchor=${`c:${c.key}`} aria-pressed=${c.pinned ? "true" : "false"} title=${`${c.label} (${c.raw})${c.stands.length ? `\n= ${c.stands.map((m) => m.raw).join(", ")}` : ""}\n${c.pinned ? t("Remove this row") : t("Pin this row")}`} @click=${(e: Event) => this.setKey(c.key, !c.pinned, e)}>${c.pinned ? html`<span class="ck">✓</span>` : ""}<span>${c.label}</span><b>${c.value}</b></button>`,
          )}</div>`
        : ""}
    </div>`;
  }

  private rowsUp(e: PointerEvent): void {
    const from = this.dragFrom;
    this.dragFrom = null;
    if (e.pointerType === "touch") return;
    if (from === null || Math.abs(e.clientX - from) < 6) return;
    const r = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect();
    const [v0, v1] = this.view();
    const pw = Math.max(1, r.width - LEFT - RIGHT);
    const tm = (x: number) => v0 + ((x - r.left - LEFT) / pw) * (v1 - v0);
    this.zoomTo(tm(from), tm(e.clientX));
  }

  private data(g: ChartGroup): uPlotType["data"] {
    const p = this.payload!;
    return alignedData(this.block!, g, p.start, p.end, this.gaps()) as uPlotType["data"];
  }

  private valueAt(key: string): string {
    const tr = this.track(key);
    if (!tr) return "";
    const tm = this.cursor ?? (this.payload?.now ?? 0);
    const v = stepAt(tr.t, tr.v as unknown[], tm);
    return formatTrackValue(tr, v);
  }
}

function clipPx(ctx: CanvasRenderingContext2D, s: string, w: number): string {
  if (ctx.measureText(s).width <= w) return s;
  let n = s.length;
  while (n > 1 && ctx.measureText(`${s.slice(0, n)}…`).width > w) n--;
  return `${s.slice(0, n)}…`;
}

defineOnce("yaac-debug-timeline", YaacDebugTimeline);
