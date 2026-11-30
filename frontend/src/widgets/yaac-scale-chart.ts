/** SCALE characteristic: axes, curve, support points, crosshair with x → y, live point. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, svg } from "lit";
import { property, state } from "lit/decorators.js";
import { formatLive } from "../model/live";
import { niceTicks, scaleView, scaleY, type ScaleCfg } from "../model/scale";

const W = 460;
const H = 230;
const L = 44;
const R = 12;
const T = 10;
const B = 26;

export class YaacScaleChart extends LitElement {
  @property({ attribute: false }) cfg!: ScaleCfg;
  /** Current IN value (online mode). */
  @property({ attribute: false }) live?: number;
  @state() private hoverX: number | null = null;

  static styles = css`
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); cursor: crosshair; touch-action: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .pt { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .cross { stroke: var(--yaac-accent); stroke-width: 1; stroke-dasharray: 4 3; }
    .hit { fill: var(--yaac-accent); }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .none { padding: 12px; color: var(--yaac-error); font-size: 12px; }
  `;

  render() {
    const c = this.cfg;
    if (!c || c.x0 === c.x1) return html`<div class="none">${t("IN_MIN and IN_MAX must differ.")}</div>`;
    const v = scaleView(c, this.live);
    const px = (x: number) => L + ((x - v.xmin) / (v.xmax - v.xmin)) * (W - L - R);
    const py = (y: number) => T + (1 - (y - v.ymin) / (v.ymax - v.ymin)) * (H - T - B);
    const xs = [v.xmin, Math.min(c.x0, c.x1), Math.max(c.x0, c.x1), v.xmax];
    const pts = xs.map((x) => `${px(x)},${py(scaleY(c, x)!)}`).join(" ");
    const fmt = (n: number) => formatLive(n, "REAL");
    const label = (x: number, y: number, text: string) => {
      const w = text.length * 6.2 + 10;
      const lx = Math.min(Math.max(x + 8, L), W - R - w);
      const ly = Math.max(y - 22, T);
      return svg`<g class="lbl"><rect x=${lx} y=${ly} width=${w} height="17" rx="5"></rect><text x=${lx + 5} y=${ly + 12.5}>${text}</text></g>`;
    };
    const hx = this.hoverX;
    const hy = hx === null ? null : scaleY(c, hx);
    const ly = this.live === undefined ? null : scaleY(c, this.live);
    return html`<svg viewBox="0 0 ${W} ${H}"
      @pointermove=${(e: PointerEvent) => {
        const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const sx = ((e.clientX - r.left) / r.width) * W;
        this.hoverX = sx < L || sx > W - R ? null : v.xmin + ((sx - L) / (W - L - R)) * (v.xmax - v.xmin);
      }}
      @pointerleave=${() => (this.hoverX = null)}>
      ${niceTicks(v.xmin, v.xmax, 6).map((t) => svg`<line class="grid" x1=${px(t)} x2=${px(t)} y1=${T} y2=${H - B}></line>
        <text class="tick" x=${px(t)} y=${H - B + 14} text-anchor="middle">${fmt(t)}</text>`)}
      ${niceTicks(v.ymin, v.ymax, 5).map((t) => svg`<line class="grid" x1=${L} x2=${W - R} y1=${py(t)} y2=${py(t)}></line>
        <text class="tick" x=${L - 5} y=${py(t) + 3.5} text-anchor="end">${fmt(t)}</text>`)}
      <line class="axis" x1=${L} x2=${W - R} y1=${H - B} y2=${H - B}></line>
      <line class="axis" x1=${L} x2=${L} y1=${T} y2=${H - B}></line>
      <text class="tick" x=${W - R} y=${H - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${T + 8}>OUT</text>
      <polyline class="curve" points=${pts}></polyline>
      <circle class="pt" cx=${px(c.x0)} cy=${py(c.y0)} r="4"></circle>
      <circle class="pt" cx=${px(c.x1)} cy=${py(c.y1)} r="4"></circle>
      ${ly !== null && this.live !== undefined
        ? svg`<circle class="live" cx=${px(this.live)} cy=${py(ly)} r="5.5"><title>${t("current")}</title></circle>
            ${hx === null ? label(px(this.live), py(ly), `IN ${fmt(this.live)} → ${fmt(ly)}`) : ""}`
        : ""}
      ${hx !== null && hy !== null
        ? svg`<line class="cross" x1=${px(hx)} x2=${px(hx)} y1=${T} y2=${H - B}></line>
            <line class="cross" x1=${L} x2=${W - R} y1=${py(hy)} y2=${py(hy)}></line>
            <circle class="hit" cx=${px(hx)} cy=${py(hy)} r="3.5"></circle>
            ${label(px(hx), py(hy), `${fmt(hx)} → ${fmt(hy)}`)}`
        : ""}
    </svg>`;
  }
}

defineOnce("yaac-scale-chart", YaacScaleChart);
