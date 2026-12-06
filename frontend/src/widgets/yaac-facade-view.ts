/**
 * Balcony / facade drawing: top view, view from inside and side cut, plus a sun preview (date and time)
 * that shades the lit part of each window with the blind template's model (model/facade.ts).
 * Everything is SVG built from numbers; names are only used as text nodes.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import {
  dateText,
  DEFAULT_AZ,
  extent,
  facadeAz,
  localMs,
  relAzimuth,
  sunlitStrips,
  sunOnGlass,
  sunPosition,
  timeText,
  topViewDir,
  windowLabel,
  type FacadeWindow,
  type Geometry,
  type Sunlit,
} from "../model/facade";

/** Width of the drawings (px, scaled by the viewBox). */
const W = 360;
const PAD = 26;
/** Drawn thickness of the walls and the ceiling slab (m). */
const WALL = 0.14;
/** Room shown behind the glass in the top view (m). */
const ROOM = 0.55;

const f1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
const pct = (v: number) => `${Math.round(v * 100)} %`;

/** Fallback location when Home Assistant has none (Munich, as the template tests). */
const FALLBACK = { lat: 48.14, lon: 11.58 };

export type FacadeViewKind = "front" | "top" | "side";

export interface SunState {
  elev: number;
  az: number;
  /** Relative to the facade normal (< 0 = from the left). */
  g: number;
  on: boolean;
}

export class YaacFacadeView extends LitElement {
  @property({ attribute: false }) geo: Geometry = {};
  @property({ attribute: false }) windows: FacadeWindow[] = [];
  /** Home Assistant location (null: the fallback). */
  @property({ attribute: false }) lat: number | null = null;
  @property({ attribute: false }) lon: number | null = null;
  @state() date = dateText(new Date());
  @state() minutes = Math.round((new Date().getHours() * 60 + new Date().getMinutes()) / 5) * 5;
  /** The drawing shown (one at a time, tabs above it). */
  @state() view: FacadeViewKind = "front";

  static styles = css`
    :host { display: block; }
    .bar { display: flex; align-items: center; gap: 4px 10px; flex-wrap: wrap; margin-bottom: 6px; }
    .cap { font-size: 12px; color: var(--yaac-muted); }
    .tabs { display: flex; gap: 2px; padding: 2px; border-radius: 9px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
    .tabs button { font: inherit; font-size: 12px; padding: 4px 10px; border: 0; border-radius: 7px; background: none; color: var(--yaac-muted); cursor: pointer; white-space: nowrap; }
    .tabs button[aria-selected="true"] { background: var(--yaac-surface); color: var(--yaac-text); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); }
    .drawing { display: flex; justify-content: center; border-radius: 10px; background: var(--yaac-surface-2); }
    svg { width: 100%; max-width: 520px; height: auto; max-height: 250px; display: block; }
    .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
    .lbl.mid { text-anchor: middle; }
    .lbl.end { text-anchor: end; }
    .room { fill: var(--yaac-surface); }
    .glassline { stroke: var(--yaac-muted); stroke-width: 2; }
    .glass { fill: rgba(96, 165, 250, 0.28); stroke: #60a5fa; stroke-width: 1.2; }
    .glass-top { stroke: #60a5fa; stroke-width: 5; stroke-linecap: butt; }
    .lit { fill: rgba(250, 204, 21, 0.85); }
    .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .wall.low { fill-opacity: 0.25; stroke: var(--yaac-muted); stroke-dasharray: 3 2; stroke-width: 1; }
    .ceil { fill: var(--yaac-muted); fill-opacity: 0.14; stroke: var(--yaac-muted); stroke-dasharray: 5 3; stroke-width: 1; }
    .slab { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
    .ray { stroke: #eab308; stroke-width: 1.2; stroke-dasharray: 4 3; }
    .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
    .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
    .compass circle { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .needle { stroke: var(--yaac-error); stroke-width: 2; stroke-linecap: round; }
    .normal { stroke: var(--yaac-accent); stroke-width: 1.5; marker-end: none; }
    .preview { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; margin-top: 8px; font-size: 13px; }
    /* Date, time and slider on a row of their own: the chips change width with their values, and a
       slider sharing their row would resize under the pointer and jump. */
    .when { display: flex; flex: 1 1 100%; gap: 8px; align-items: center; min-width: 0; }
    .when .time { flex: 0 0 auto; min-width: 5ch; text-align: right; }
    .preview input[type="range"] { flex: 1 1 auto; min-width: 0; width: 100%; margin: 0; accent-color: #eab308; touch-action: none; }
    .preview input[type="date"] { font: inherit; padding: 3px 6px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-text); }
    .readout { flex: 1 1 100%; color: var(--yaac-muted); font-size: 12px; }
    .chips { display: contents; }
    .chip { padding: 3px 9px; border-radius: 999px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); font-size: 12px; }
    .chip b { font-variant-numeric: tabular-nums; display: inline-block; min-width: 4.5ch; text-align: right; }
    .chip.sunny { background: rgba(250, 204, 21, 0.25); border-color: #eab308; }
    .time { font-variant-numeric: tabular-nums; font-weight: 600; }
  `;

  private pendingMinutes: number | null = null;

  /** Time slider: at most one re-render per animation frame, so dragging stays smooth. */
  private onTime = (e: Event) => {
    const first = this.pendingMinutes === null;
    this.pendingMinutes = Number((e.target as HTMLInputElement).value);
    if (!first) return;
    requestAnimationFrame(() => {
      if (this.pendingMinutes !== null) this.minutes = this.pendingMinutes;
      this.pendingMinutes = null;
    });
  };

  /** Sun position of the preview time. */
  sun(): SunState {
    const lat = this.lat ?? FALLBACK.lat;
    const lon = this.lon ?? FALLBACK.lon;
    const { elev, az } = sunPosition(localMs(this.date, this.minutes), lat, lon);
    const g = relAzimuth(az, facadeAz(this.geo));
    return { elev, az, g, on: sunOnGlass(this.geo, elev, az) };
  }

  render() {
    const sun = this.sun();
    const lit = this.windows.map((w) => sunlitStrips(this.geo, w, sun.elev, sun.az));
    const tabs: [FacadeViewKind, string, string][] = [
      ["front", t("Inside"), t("View from inside")],
      ["top", t("Top"), t("Top view (outside up)")],
      ["side", t("Side"), t("Side cut (outside right)")],
    ];
    const drawing = this.view === "top" ? this.topView(sun, lit) : this.view === "side" ? this.sideView(sun) : this.frontView(lit);
    return html`<div class="bar"><div class="tabs" role="tablist" aria-label=${t("Drawing")}>
        ${tabs.map(
          ([k, label, full]) => html`<button type="button" role="tab" title=${full} aria-selected=${this.view === k ? "true" : "false"}
            @click=${() => (this.view = k)}>${label}</button>`,
        )}
        </div>
        <span class="cap">${tabs.find(([k]) => k === this.view)![2]}</span>
      </div>
      <div class="drawing" role="tabpanel">${drawing}</div>
      ${this.renderPreview(sun, lit)}`;
  }

  private renderPreview(sun: SunState, lit: Sunlit[]) {
    const side = sun.g < 0 ? t("from the left") : t("from the right");
    const noAz = typeof this.geo.facade_az !== "number";
    return html`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${t("Date")} .value=${this.date} @change=${(e: Event) => (this.date = (e.target as HTMLInputElement).value || this.date)} />
        <label for="ft" class="time">${timeText(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${t("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length
          ? this.windows.map(
              (w, i) => html`<span class="chip ${lit[i].lit > 0 ? "sunny" : ""}" title=${t("sunlit")}>${windowLabel(w, i)} <b>${pct(lit[i].lit)}</b></span>`,
            )
          : html`<span class="readout">${t("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${t("Sun elevation {elev}°, azimuth {az}°", { elev: f1(sun.elev), az: f1(sun.az) })} ·
        ${sun.elev <= 0 ? t("below the horizon") : sun.on ? `${Math.round(Math.abs(sun.g))}° ${side}` : t("not on the facade")}
        ${noAz ? html` · ${t("facade azimuth empty: preview with {az}°", { az: DEFAULT_AZ })}` : nothing}
        ${this.lat === null ? html` · ${t("location unknown: preview for Munich")}` : nothing}
      </div>
    </div>`;
  }

  // -- top view: x to the right, outward up, room below the glass line ------------------

  private topView(sun: SunState, lit: Sunlit[]) {
    const g = this.geo;
    const ext = extent(g, this.windows);
    const x0 = ext.x0 - WALL - 0.3;
    const x1 = ext.x1 + WALL + 0.3;
    const s = (W - 2 * PAD) / (x1 - x0);
    const depth = ext.depth + 0.4;
    const TOP = PAD + 26; // band for the compass and the facade azimuth
    const h = Math.round((depth + ROOM) * s + TOP + PAD);
    const X = (x: number) => PAD + (x - x0) * s;
    const Y = (d: number) => TOP + (depth - d) * s; // d = metres out from the glass
    const n = (k: keyof Geometry) => Math.max(0, Number(g[k]) || 0);
    const right = n("wall_r_x") || ext.x1;
    const faz = facadeAz(g);
    const wall = (x: number, d: number, high: number, label: string) =>
      d > 0
        ? svg`<rect class="wall ${high > 0 ? "low" : ""}" x=${X(x)} y=${Y(d)} width=${WALL * s} height=${d * s} />
          <text class="lbl mid" x=${X(x + WALL / 2)} y=${Y(d) - 4}>${label} ${f1(d)} m</text>`
        : nothing;
    // compass: north and the facade normal
    const cx = W - 12;
    const cy = 6;
    const north = topViewDir(0, faz);
    // sun: its direction from the middle of the balcony, rays to the window centres
    const dir = topViewDir(sun.az, faz);
    const mid = { x: X((ext.x0 + right) / 2), y: Y(ext.depth / 2) };
    const r = Math.min(W, h) / 2 - 16;
    const sunXY = { x: mid.x + dir.dx * r, y: mid.y + dir.dy * r };
    return svg`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label=${t("Top view (outside up)")}>
      <rect class="room" x=${X(x0)} y=${Y(0)} width=${(x1 - x0) * s} height=${ROOM * s} />
      <text class="lbl" x=${X(x0) + 4} y=${Y(-ROOM) - 4}>${t("inside")}</text>
      ${n("ovh_depth") > 0
        ? svg`<rect class="ceil" x=${X(Math.min(0, ext.x0))} y=${Y(n("ovh_depth"))} width=${(right - Math.min(0, ext.x0)) * s} height=${n("ovh_depth") * s} />
          <text class="lbl end" x=${X(right) - 6} y=${Y(n("ovh_depth")) + 12}>${t("ceiling")} ${f1(n("ovh_depth"))} m</text>`
        : nothing}
      ${sun.on
        ? this.windows.map((w) => {
            const wx = X(w.win_x + w.win_w / 2);
            return svg`<line class="ray" x1=${wx} y1=${Y(0)} x2=${wx + dir.dx * 2 * r} y2=${Y(0) + dir.dy * 2 * r} />`;
          })
        : nothing}
      ${wall(-WALL, n("wall_l_depth"), n("wall_l_height"), t("left"))}
      ${n("wall_r_x") > 0 ? wall(n("wall_r_x"), n("wall_r_depth"), n("wall_r_height"), t("right")) : nothing}
      <line class="glassline" x1=${X(x0)} y1=${Y(0)} x2=${X(x1)} y2=${Y(0)} />
      ${this.windows.map((w, i) => {
        const a = X(w.win_x);
        const b = X(w.win_x + w.win_w);
        return svg`<line class="glass-top" x1=${a + 1} y1=${Y(0)} x2=${b - 1} y2=${Y(0)} />
          ${lit[i].lit > 0 ? svg`<line class="glass-top" style="stroke:#facc15" x1=${a + 1} y1=${Y(0)} x2=${a + 1 + (b - a - 2) * lit[i].lit} y2=${Y(0)} />` : nothing}
          <text class="lbl mid" x=${(a + b) / 2} y=${Y(0) + 14}>${windowLabel(w, i)}</text>`;
      })}
      <circle cx=${X(0)} cy=${Y(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${cx - 10} cy=${cy + 10} r="14" />
        <line class="needle" x1=${cx - 10} y1=${cy + 10} x2=${cx - 10 + north.dx * 11} y2=${cy + 10 + north.dy * 11} />
        <text class="lbl strong mid" x=${cx - 10 + north.dx * 22} y=${cy + 13 + north.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${t("facade")} ${Math.round(faz)}°</text>
      ${sun.elev > 0
        ? svg`<circle class="sun ${sun.on ? "" : "off"}" cx=${Math.min(W - 8, Math.max(8, sunXY.x))} cy=${Math.min(h - 8, Math.max(8, sunXY.y))} r="7" />`
        : nothing}
    </svg>`;
  }

  // -- view from inside: x to the right, height up --------------------------------------

  private frontView(lit: Sunlit[]) {
    const g = this.geo;
    const ext = extent(g, this.windows);
    const x0 = ext.x0 - WALL - 0.3;
    const x1 = ext.x1 + WALL + 0.3;
    const s = (W - 2 * PAD) / (x1 - x0);
    const top = ext.height + 0.35;
    const h = Math.round(top * s + 2 * PAD);
    const X = (x: number) => PAD + (x - x0) * s;
    const Y = (z: number) => PAD + (top - z) * s;
    const n = (k: keyof Geometry) => Math.max(0, Number(g[k]) || 0);
    const right = n("wall_r_x") || ext.x1;
    const wall = (x: number, d: number, high: number) =>
      d > 0 ? svg`<rect class="wall ${high > 0 ? "low" : ""}" x=${X(x)} y=${Y(high || top)} width=${WALL * s} height=${(high || top) * s} />` : nothing;
    const ovh = n("ovh_depth") > 0 ? n("ovh_height") || Math.max(0, ...this.windows.map((w) => w.win_top)) : 0;
    return svg`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label=${t("View from inside")}>
      ${ovh > 0
        ? svg`<rect class="slab" x=${X(Math.min(0, ext.x0))} y=${Y(ovh + WALL)} width=${(right - Math.min(0, ext.x0)) * s} height=${WALL * s} />
          <text class="lbl" x=${X(Math.min(0, ext.x0)) + 4} y=${Y(ovh + WALL) - 4}>${t("ceiling")} ${f1(ovh)} m</text>`
        : nothing}
      ${wall(-WALL, n("wall_l_depth"), n("wall_l_height"))}
      ${n("wall_r_x") > 0 ? wall(n("wall_r_x"), n("wall_r_depth"), n("wall_r_height")) : nothing}
      ${n("wall_l_depth") > 0 && n("wall_l_height") > 0 ? svg`<text class="lbl" x=${X(0) + 3} y=${Y(n("wall_l_height")) - 3}>${f1(n("wall_l_height"))} m</text>` : nothing}
      ${n("wall_r_x") > 0 && n("wall_r_depth") > 0 && n("wall_r_height") > 0
        ? svg`<text class="lbl end" x=${X(n("wall_r_x")) - 3} y=${Y(n("wall_r_height")) - 3}>${f1(n("wall_r_height"))} m</text>`
        : nothing}
      ${this.windows.map((w, i) => {
        const ok = w.win_top > w.win_bottom && w.win_w > 0;
        if (!ok) return nothing;
        return svg`<rect class="glass" x=${X(w.win_x)} y=${Y(w.win_top)} width=${w.win_w * s} height=${(w.win_top - w.win_bottom) * s} />
          ${lit[i].strips.map((st) => {
            const b = Math.max(st.bot, w.win_bottom);
            const tp = Math.min(st.top, w.win_top);
            return tp > b ? svg`<rect class="lit" x=${X(st.x0)} y=${Y(tp)} width=${(st.x1 - st.x0) * s + 0.4} height=${(tp - b) * s} />` : nothing;
          })}
          <text class="lbl strong mid" x=${X(w.win_x + w.win_w / 2)} y=${Y(w.win_top) + 12}>${windowLabel(w, i)}</text>
          <text class="lbl strong mid" x=${X(w.win_x + w.win_w / 2)} y=${Y(w.win_bottom) - 6}>${pct(lit[i].lit)}</text>`;
      })}
      <line class="floor" x1=${X(x0)} y1=${Y(0)} x2=${X(x1)} y2=${Y(0)} />
      <circle cx=${X(0)} cy=${Y(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${X(0) + 5} y=${Y(0) + 13}>x = 0</text>
      ${n("wall_r_x") > 0 ? svg`<text class="lbl end" x=${X(n("wall_r_x"))} y=${Y(0) + 13}>${f1(n("wall_r_x"))} m</text>` : nothing}
    </svg>`;
  }

  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------

  private sideView(sun: SunState) {
    const g = this.geo;
    const ext = extent(g, this.windows);
    const n = (k: keyof Geometry) => Math.max(0, Number(g[k]) || 0);
    const d1 = ext.depth + 0.6;
    const d0 = -ROOM;
    const top = ext.height + 0.35;
    const s = Math.min((W - 2 * PAD) / (d1 - d0), 150 / top);
    const h = Math.round(top * s + 2 * PAD);
    const X = (d: number) => PAD + (d - d0) * s + (W - 2 * PAD - (d1 - d0) * s) / 2;
    const Y = (z: number) => PAD + (top - z) * s;
    const winTop = Math.max(0, ...this.windows.map((w) => w.win_top));
    const winBot = this.windows.length ? Math.min(...this.windows.map((w) => w.win_bottom)) : 0;
    const ovhD = n("ovh_depth");
    const ovhH = ovhD > 0 ? n("ovh_height") || winTop : 0;
    // profile angle: tan p = tan(elev) / cos(g)
    const tp = sun.on ? Math.tan((sun.elev * Math.PI) / 180) / Math.cos((sun.g * Math.PI) / 180) : 0;
    const cut = ovhD > 0 && sun.on ? ovhH - ovhD * tp : winTop;
    const litTop = Math.min(winTop, cut);
    return svg`<svg viewBox="0 0 ${W} ${h}" role="img" aria-label=${t("Side cut (outside right)")}>
      <rect class="room" x=${X(d0)} y=${Y(top)} width=${-d0 * s} height=${top * s} />
      <text class="lbl" x=${X(d0) + 4} y=${Y(top) + 12}>${t("inside")}</text>
      ${ovhD > 0
        ? svg`<rect class="slab" x=${X(0)} y=${Y(ovhH + WALL)} width=${ovhD * s} height=${WALL * s} />
          <text class="lbl end" x=${X(ovhD)} y=${Y(ovhH) + 12}>${f1(ovhD)} m · ${f1(ovhH)} m</text>`
        : nothing}
      ${winTop > winBot ? svg`<rect class="glass" x=${X(0) - 3} y=${Y(winTop)} width="6" height=${(winTop - winBot) * s} />` : nothing}
      ${sun.on && litTop > winBot ? svg`<rect class="lit" x=${X(0) - 3} y=${Y(litTop)} width="6" height=${(litTop - winBot) * s} />` : nothing}
      ${sun.on
        ? svg`<line class="ray" x1=${X(0)} y1=${Y(Math.max(winBot, litTop))} x2=${X(d1)} y2=${Y(Math.max(winBot, litTop) + (d1 - 0) * tp)} />`
        : nothing}
      <line class="floor" x1=${X(d0)} y1=${Y(0)} x2=${X(d1)} y2=${Y(0)} />
      ${sun.on ? svg`<text class="lbl end" x=${X(d1) - 2} y=${Y(0) - 4}>${t("profile angle {p}°", { p: f1((Math.atan(tp) * 180) / Math.PI) })}</text>` : nothing}
    </svg>`;
  }
}

defineOnce("yaac-facade-view", YaacFacadeView);

declare global {
  interface HTMLElementTagNameMap {
    "yaac-facade-view": YaacFacadeView;
  }
}
