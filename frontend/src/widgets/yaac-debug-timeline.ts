/**
 * Debug timeline of one block: stacked uPlot charts (one per unit / adapter group, shared x, synced cursor, zoom by dragging),
 * below them one canvas with colour bands, bool / text lanes, the status lane and event markers. Night and hand-pause bands
 * lie behind everything. Hovering emits ``yaac-cursor {t}``.
 */
import { defineOnce } from "../define";
import { css, html, LitElement, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import type uPlotType from "uplot";
import type { Options } from "uplot";
import { lang, t } from "../i18n";
import {
  allTracks, alignedData, chartGroups, colourBands, eventMarkers, fieldName, gapTimes, handBands, laneSegments, nightBands, stepAt, trackLabel,
  STATUS_TEXT, type BlockTrace, type ChartGroup, type DebugPayload, type PortTrace,
} from "../model/debug";
import { formatLive } from "../model/live";
import { timeTicks } from "../model/trend";
import { loadUplot, PALETTE } from "./uplot-lazy";

const LEFT = 64;
const RIGHT = 12;
const ROW = 20;
const CHART_H = 150;
const STATUS_COLOUR: Record<string, string> = { ok: "#59a14f", invalid: "#f28e2b", error: "#e15759" };

interface Row {
  kind: "colour" | "lane" | "status" | "events";
  key: string;
  label: string;
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export class YaacDebugTimeline extends LitElement {
  @property({ attribute: false }) payload?: DebugPayload;
  @property({ attribute: false }) block?: BlockTrace;
  @property({ attribute: false }) visible: Set<string> = new Set();
  /** Time cursor (seconds) or ``null``. */
  @property({ attribute: false }) cursor: number | null = null;
  @state() private loaded = false;
  @state() private tip = "";
  @state() private zoomed = false;
  private zoom: [number, number] | null = null;
  private plots = new Map<string, uPlotType>();
  private built = "";
  private sheet?: string;
  private resize?: ResizeObserver;
  private hovering = false;
  private frame = 0;
  private hits: { x: number; y: number; text: string }[] = [];
  private dragFrom: number | null = null;

  static styles = css`
    :host { display: block; position: relative; }
    .chart { margin-bottom: 4px; }
    .head { display: flex; flex-wrap: wrap; gap: 4px 12px; padding: 2px 4px 2px ${LEFT}px; font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .head .sw { display: inline-block; width: 10px; height: 3px; margin-right: 4px; vertical-align: middle; border-radius: 2px; }
    .head .val { color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
    .head .unit { color: var(--yaac-muted); }
    canvas { display: block; width: 100%; cursor: crosshair; }
    .hint { padding: 2px 4px 0 ${LEFT}px; font-size: 11px; color: var(--yaac-muted); display: flex; gap: 8px; }
    .hint button { all: unset; cursor: pointer; color: var(--yaac-accent); }
    .tip { position: absolute; right: 8px; top: 0; padding: 2px 8px; font-size: 11px; border-radius: 6px; pointer-events: none;
      background: var(--yaac-surface-2); color: var(--yaac-text); box-shadow: 0 1px 4px var(--yaac-shadow); }
    .u-legend { display: none; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    loadUplot().then(() => (this.loaded = true)).catch(() => undefined);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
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
    return this.block ? chartGroups(this.block, this.visible) : { charts: [], lanes: [], colours: [] };
  }
  private colourOf(key: string): string {
    const i = this.block ? allTracks(this.block).findIndex((p) => p.key === key) : 0;
    return PALETTE[Math.max(0, i) % PALETTE.length];
  }
  private gaps(): number[] {
    return this.payload && this.block ? gapTimes(this.payload, this.block.plan) : [];
  }
  private track(key: string): PortTrace | undefined {
    return this.block ? allTracks(this.block).find((p) => p.key === key) : undefined;
  }

  private rows(): Row[] {
    const g = this.groups();
    const label = (k: string) => (this.track(k) ? trackLabel(this.track(k)!) : k);
    return [
      ...g.colours.map((k) => ({ kind: "colour" as const, key: k, label: label(k) })),
      ...g.lanes.map((k) => ({ kind: "lane" as const, key: k, label: label(k) })),
      { kind: "status", key: "status", label: t("Status") },
      { kind: "events", key: "events", label: "◆" },
    ];
  }

  protected updated(changed: PropertyValues): void {
    const sig = JSON.stringify([this.block?.plan, this.block?.block, this.groups().charts.map((c) => [c.id, c.series.map((s) => s.key)]), this.loaded]);
    if (sig !== this.built) {
      this.built = sig;
      this.zoom = null;
      void this.build();
    } else if (changed.has("payload") || changed.has("block")) this.refresh();
    this.drawRows();
    if (changed.has("cursor") && !this.hovering) for (const p of this.plots.values()) p.redraw(false, false);
  }

  private async build(): Promise<void> {
    for (const p of this.plots.values()) p.destroy();
    this.plots.clear();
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
      this.plots.set(g.id, new uPlot(this.options(uPlot, g, box), this.data(g), box));
    }
  }

  private options(uPlot: typeof uPlotType, g: ChartGroup, box: HTMLElement): Options {
    const muted = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888";
    const grid = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884";
    const axis = { stroke: muted, grid: { stroke: grid, width: 1 }, ticks: { stroke: grid, width: 1 } };
    return {
      width: Math.max(200, box.clientWidth),
      height: CHART_H,
      padding: [8, RIGHT, 0, 0],
      scales: { x: { time: true, range: () => this.view() }, y: {} },
      axes: [
        { ...axis, values: (u, ticks) => timeTicks(ticks, (u.scales.x.max ?? 0) - (u.scales.x.min ?? 0), lang()) },
        { ...axis, size: LEFT, scale: "y" },
      ],
      series: [
        {},
        ...g.series.map((s) => ({
          label: s.label,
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
        draw: [(u) => this.overlay(u, g)],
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
            this.hovering = left >= 0;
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
    if (this.hovering || this.cursor === null) return;
    const x = u.valToPos(this.cursor, "x", true);
    if (x < u.bbox.left || x > u.bbox.left + u.bbox.width) return;
    ctx.save();
    ctx.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63";
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.2 * devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(x, u.bbox.top);
    ctx.lineTo(x, u.bbox.top + u.bbox.height);
    ctx.stroke();
    ctx.restore();
  }

  private emit(tm: number): void {
    this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: tm }, bubbles: true, composed: true }));
  }

  private zoomTo(a: number, b: number): void {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    if (hi - lo < 5) return;
    this.zoom = [lo, hi];
    this.zoomed = true;
    for (const p of this.plots.values()) p.setScale("x", { min: lo, max: hi });
    this.drawRows();
  }

  private resetZoom(): void {
    this.zoom = null;
    this.zoomed = false;
    const [lo, hi] = this.win();
    for (const p of this.plots.values()) p.setScale("x", { min: lo, max: hi });
    this.drawRows();
  }

  /** New rows arrived: set the data of the charts again (the structure is unchanged). */
  private refresh(): void {
    for (const g of this.groups().charts) this.plots.get(g.id)?.setData(this.data(g), !this.zoom);
  }

  private fit(): void {
    for (const p of this.plots.values()) p.setSize({ width: Math.max(200, this.clientWidth), height: CHART_H });
    this.drawRows();
  }

  /* ---- lanes canvas ---- */

  private drawRows(): void {
    const cv = this.renderRoot.querySelector<HTMLCanvasElement>("canvas.rows");
    const b = this.block;
    const p = this.payload;
    if (!cv || !b || !p) return;
    const rows = this.rows();
    const w = Math.max(200, this.clientWidth);
    const h = rows.length * ROW + 4;
    const dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.height = `${h}px`;
    }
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
    this.hits = [];
    ctx.font = "10.5px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    rows.forEach((r, i) => {
      const y = i * ROW + 2;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.fillText(clip(r.label, 9), LEFT - 6, y + ROW / 2);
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
          ctx.fillText(clip(label, Math.floor((x1 - x0 - 6) / 6)), x0 + 3, y + ROW / 2);
        }
      };
      if (r.kind === "status") {
        for (const s of laneSegments(b.status.t, b.status.v, v0, v1, gaps)) if (s.value) box(s.t0, s.t1, STATUS_COLOUR[s.value] ?? muted, t(STATUS_TEXT[s.value] ?? s.value));
      } else if (r.kind === "colour") {
        const tr = this.track(r.key);
        const bri = tr && this.block ? allTracks(this.block).find((f) => fieldName(f) === fieldName(tr).replace("col", "bri")) ?? null : null;
        if (tr) for (const s of colourBands(tr, bri, v0, v1, gaps)) box(s.t0, s.t1, s.value ?? "rgba(128,128,128,0.15)", undefined, s.value === null);
      } else if (r.kind === "lane") {
        const tr = this.track(r.key);
        if (tr) {
          const colour = this.colourOf(r.key);
          for (const s of laneSegments(tr.t, tr.v as (string | number | null)[], v0, v1, gaps)) {
            if (s.value === null || s.value === "") continue;
            if (typeof s.value === "string") box(s.t0, s.t1, PALETTE[hash(s.value) % PALETTE.length], s.value);
            else if (s.value) box(s.t0, s.t1, colour);
            else {
              const [x0, x1] = clipX(s.t0, s.t1);
              ctx.fillStyle = muted;
              ctx.globalAlpha = 0.5;
              ctx.fillRect(x0, y + ROW - 5, x1 - x0, 1);
              ctx.globalAlpha = 1;
            }
          }
        }
      } else {
        ctx.fillStyle = accent;
        ctx.textAlign = "center";
        for (const m of eventMarkers(p, b, v0, v1)) {
          const x = X(m.t);
          ctx.fillText("◆", x, y + ROW / 2);
          this.hits.push({ x, y: i, text: `${m.label}${m.detail ? ` (${m.detail})` : ""}` });
        }
      }
    });
    if (this.cursor !== null && this.cursor >= v0 && this.cursor <= v1) {
      ctx.strokeStyle = accent;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(X(this.cursor), 0);
      ctx.lineTo(X(this.cursor), h);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  private rowsPointer(e: PointerEvent): void {
    const cv = e.currentTarget as HTMLCanvasElement;
    const r = cv.getBoundingClientRect();
    const [v0, v1] = this.view();
    const pw = Math.max(1, r.width - LEFT - RIGHT);
    const x = e.clientX - r.left;
    const tm = v0 + ((x - LEFT) / pw) * (v1 - v0);
    if (x < LEFT || x > r.width - RIGHT) return;
    this.hovering = false;
    this.emit(tm);
    const rows = this.rows();
    const row = Math.floor((e.clientY - r.top - 2) / ROW);
    const info = rows[row];
    let tip = new Date(tm * 1000).toLocaleTimeString(lang());
    if (info) {
      if (info.kind === "events") {
        const hit = this.hits.find((h) => Math.abs(h.x - x) < 6);
        if (hit) tip += ` · ${hit.text}`;
      } else {
        const tr = info.kind === "status" ? { t: this.block!.status.t, v: this.block!.status.v } : this.track(info.key);
        const val = tr ? stepAt(tr.t, tr.v as unknown[], tm) : undefined;
        if (val !== undefined && val !== null) tip += ` · ${info.label}: ${typeof val === "number" ? formatLive(val) : String(val)}`;
      }
    }
    this.tip = tip;
  }

  render() {
    const b = this.block;
    if (!b || !this.payload) return html`<div class="empty">${t("No data recorded yet")}</div>`;
    const g = this.groups();
    return html`
      ${g.charts.map(
        (c) => html`<div class="chart">
          <div class="head">
            ${c.series.map(
              (s) => html`<span><span class="sw" style="background:${this.colourOf(s.key)}"></span>${s.label}
                <span class="val">${this.valueAt(s.key)}</span></span>`,
            )}
            ${c.unit ? html`<span class="unit">${c.unit}</span>` : ""}
          </div>
          <div data-plot=${c.id}></div>
        </div>`,
      )}
      <canvas class="rows" @pointermove=${(e: PointerEvent) => this.rowsPointer(e)}
        @pointerdown=${(e: PointerEvent) => (this.dragFrom = e.clientX)}
        @pointerup=${(e: PointerEvent) => this.rowsUp(e)}
        @pointerleave=${() => (this.tip = "")}
        @dblclick=${() => this.resetZoom()}></canvas>
      <div class="hint">${t("Drag to zoom, double-click: whole range")}${this.zoomed ? html`<button @click=${() => this.resetZoom()}>${t("Whole range")}</button>` : ""}</div>
      ${this.tip ? html`<div class="tip">${this.tip}</div>` : ""}`;
  }

  private rowsUp(e: PointerEvent): void {
    const from = this.dragFrom;
    this.dragFrom = null;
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
    return v === undefined || v === null ? "–" : formatLive(v as number);
  }
}

function clip(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, Math.max(1, n - 1))}…` : s;
}

defineOnce("yaac-debug-timeline", YaacDebugTimeline);
