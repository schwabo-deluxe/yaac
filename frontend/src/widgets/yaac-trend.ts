/**
 * Backtest trend chart (uPlot, loaded lazily as its own chunk): numeric series on a common axis,
 * BOOL series as lanes below. Hovering moves the time cursor (``yaac-cursor``), dragging zooms,
 * a double-click shows the whole range again.
 */
import { defineOnce } from "../define";
import { css, html, LitElement, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import type uPlotType from "uplot";
import type { AlignedData, Options } from "uplot";
import { lang, t } from "../i18n";
import { formatLive } from "../model/live";
import { loadUplot, PALETTE } from "./uplot-lazy";
import { align, timeTicks, type ReplayResult } from "../model/trend";

export { PALETTE };
const LANE = 0.8;

export class YaacTrend extends LitElement {
  @property({ attribute: false }) result?: ReplayResult;
  @property({ attribute: false }) keys: string[] = [];
  /** Display names of the keys (e.g. "Kitchen temp · OUT"). */
  @property({ attribute: false }) labels: Record<string, string> = {};
  /** Time cursor (seconds), drawn while the mouse is outside the chart. */
  @property({ type: Number }) cursor = 0;
  @state() private loaded = false;
  @state() private failed = false;
  private plot?: uPlotType;
  private sheet?: string;
  private resize?: ResizeObserver;
  private frame = 0;
  private hovering = false;
  /** What the shown plot was built from (rebuild only when it changes). */
  private built: { result?: ReplayResult; sig: string } = { sig: "" };
  private token = 0;

  static styles = css`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .u-over { touch-action: none; }
    .u-legend { padding-bottom: 6px; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    loadUplot()
      .then(() => (this.loaded = true))
      .catch(() => (this.failed = true));
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
    this.plot?.destroy();
    this.plot = undefined;
    cancelAnimationFrame(this.frame);
  }

  protected updated(changed: PropertyValues): void {
    const sig = JSON.stringify([this.keys, this.keys.map((k) => this.labels[k] ?? k), this.loaded]);
    if (this.result !== this.built.result || sig !== this.built.sig || (this.keys.length && !this.plot)) {
      this.built = { result: this.result, sig };
      void this.build();
    } else if (changed.has("cursor") && !this.hovering) this.plot?.redraw(false, false);
  }

  private fit(): void {
    const box = this.renderRoot.querySelector<HTMLElement>(".box");
    if (this.plot && box) this.plot.setSize(this.size(box));
  }

  private size(box: HTMLElement): { width: number; height: number } {
    const legend = this.plot?.root.querySelector<HTMLElement>(".u-legend")?.offsetHeight ?? 24;
    return { width: Math.max(200, box.clientWidth), height: Math.max(80, this.clientHeight - legend - 8) };
  }

  private async build(): Promise<void> {
    const token = ++this.token;
    this.plot?.destroy();
    this.plot = undefined;
    const res = this.result;
    const box = this.renderRoot.querySelector<HTMLElement>(".box");
    if (!res || !this.keys.length || !box || !this.loaded) return;
    const { uPlot, css: style } = await loadUplot();
    if (token !== this.token) return; // a newer build started meanwhile
    if (this.sheet !== style) {
      this.sheet = style;
      const el = document.createElement("style");
      el.textContent = style;
      this.renderRoot.prepend(el);
    }
    const a = align(res, this.keys);
    const nBool = a.bool.filter(Boolean).length;
    let lane = 0;
    const lanes = a.bool.map((b) => (b ? lane++ : -1));
    const data: AlignedData = [a.x, ...a.ys.map((y, i) => (a.bool[i] ? y.map((v) => (v === null ? null : v * LANE + lanes[i])) : y))];
    const muted = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888";
    const grid = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884";
    const axis = { stroke: muted, grid: { stroke: grid, width: 1 }, ticks: { stroke: grid, width: 1 } };
    const hasNum = a.bool.some((b) => !b);
    const opts: Options = {
      ...this.size(box),
      scales: { x: { time: true }, y: {}, b: { range: [-0.2, Math.max(1, nBool)] } },
      axes: [
        { ...axis, values: (u, ticks) => timeTicks(ticks, (u.scales.x.max ?? 0) - (u.scales.x.min ?? 0), lang()) },
        { ...axis, scale: "y", show: hasNum, size: 50 },
        { ...axis, scale: "b", show: false },
      ],
      series: [
        { label: t("Time"), value: (_u, v) => (v === null ? "" : new Date(v * 1000).toLocaleString(lang())) },
        ...this.keys.map((k, i) => ({
          label: this.labels[k] ?? k,
          scale: a.bool[i] ? "b" : "y",
          stroke: PALETTE[i % PALETTE.length],
          width: 1.6,
          paths: uPlot.paths.stepped!({ align: 1 }),
          value: (_u: uPlotType, _v: number | null, _si: number, idx: number | null) =>
            idx === null ? "–" : formatLive(a.bool[i] ? (a.ys[i][idx] === null ? null : a.ys[i][idx] === 1) : a.ys[i][idx]),
        })),
      ],
      cursor: { drag: { x: true, y: false }, points: { size: 6 } },
      legend: { live: true },
      hooks: {
        setCursor: [
          (u) => {
            const left = u.cursor.left ?? -1;
            this.hovering = left >= 0;
            if (left < 0) return;
            const tx = u.posToVal(left, "x");
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(() =>
              this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: tx }, bubbles: true, composed: true })),
            );
          },
        ],
        draw: [
          (u) => {
            if (this.hovering || !this.cursor) return;
            const x = u.valToPos(this.cursor, "x", true);
            if (x < u.bbox.left || x > u.bbox.left + u.bbox.width) return;
            const ctx = u.ctx;
            ctx.save();
            ctx.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63";
            ctx.setLineDash([4, 3]);
            ctx.lineWidth = 1.2 * devicePixelRatio;
            ctx.beginPath();
            ctx.moveTo(x, u.bbox.top);
            ctx.lineTo(x, u.bbox.top + u.bbox.height);
            ctx.stroke();
            ctx.restore();
          },
        ],
      },
    };
    this.plot = new uPlot(opts, data, box);
    // touch: a drag scrubs the crosshair like a mouse move (uPlot only follows mouse events for the cursor)
    const over = this.plot.over;
    const scrub = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !this.plot) return;
      const r = over.getBoundingClientRect();
      const left = Math.min(Math.max(e.clientX - r.left, 0), r.width);
      this.plot.setCursor({ left, top: Math.min(Math.max(e.clientY - r.top, 0), r.height) });
    };
    over.addEventListener("pointerdown", scrub);
    over.addEventListener("pointermove", scrub);
    this.plot.over.addEventListener("dblclick", () => this.plot?.setScale("x", { min: res.t0, max: res.t1 }));
    requestAnimationFrame(() => this.fit()); // after layout: the host may just have got its size
  }

  render() {
    if (this.failed) return html`<div class="empty">${t("The chart could not be loaded.")}</div>`;
    if (!this.keys.length) return html`<div class="empty">${t("Click outputs or inputs on the canvas to chart them.")}</div>`;
    return html`<div class="box"></div>`;
  }
}

defineOnce("yaac-trend", YaacTrend);
