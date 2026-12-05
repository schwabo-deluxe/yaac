/**
 * Blinds demo dialog: a simulated day of the plan's own BLINDS automation, drawn as a sky arc with the sun, a
 * compass with the facade and the sun's side, and a side section with the blind, slats and the sun's ray. All numbers
 * come from model/blind-demo*.ts; this file only draws them and wires the controls to the ``BlindDemo`` session.
 */

import { defineOnce } from "../define";
import { icon } from "../icons";
import { t } from "../i18n";
import { css, html, nothing, svg, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { dialogStyles } from "../dialogs/dialog-styles";
import { YaacDialogBase } from "../dialogs/yaac-dialog-base";
import {
  clockText,
  compassPoint,
  cutoffAngle,
  dayDurationText,
  FALLBACK_SITE,
  facadeBand,
  PRESET_SPEEDS,
  profileAngle,
  sideScene,
  skyPoint,
  speedAt,
  speedIndex,
  sunAt,
  sunPath,
  sunSideText,
  type SideScene,
  type SkyBox,
  type Weather,
} from "../model/blind-demo";
import { BlindDemo, type DemoApi } from "../model/blind-demo-ctl";
import { staticKeys } from "../model/blind-demo-wiring";
import { relAzimuth, sunlit } from "../model/facade";
import { formatDuration } from "../model/live";
import type { CatalogEntry, PlanData } from "../model/types";

const f1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
const SKY: SkyBox = { x: 24, y: 150, w: 472, h: 118 };

export class YaacBlindDemo extends YaacDialogBase {
  @property({ attribute: false }) api!: DemoApi;
  @property({ attribute: false }) plan!: PlanData;
  @property({ attribute: false }) blindsId = "";
  @property({ attribute: false }) catalog!: Map<string, CatalogEntry>;
  /** Home Assistant location (null: the fallback). */
  @property({ attribute: false }) site: { lat: number; lon: number } | null = null;
  /** The plan is saved and unchanged: real devices can be driven through its outputs. */
  @property({ type: Boolean }) saved = false;
  @state() private scrub: number | null = null;
  @state() private speedPreview: number | null = null;
  @state() private goTime = "12:00";
  private demo?: BlindDemo;
  private failure = "";
  private frame = 0;
  private last = 0;
  private pathKey = "";
  private path: { minutes: number; elev: number; az: number }[] = [];

  static styles = [
    dialogStyles,
    css`
      .card { width: min(1020px, calc(100% - 24px)); }
      .grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 14px; align-items: start; }
      @media (max-width: 820px) { .grid { grid-template-columns: minmax(0, 1fr); } }
      .col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .panel { padding: 10px 12px; border-radius: 12px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
      .panel h3 { margin: 0 0 6px; }
      .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 10px; }
      @media (max-width: 560px) { .pair { grid-template-columns: minmax(0, 1fr); } }
      svg:not(.icon) { width: 100%; height: auto; display: block; }
      .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
      .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
      .lbl.mid { text-anchor: middle; }
      .lbl.end { text-anchor: end; }
      .sky { fill: color-mix(in srgb, #60a5fa 14%, var(--yaac-surface)); }
      .night { fill: color-mix(in srgb, #1e293b 30%, transparent); }
      .band { fill: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      .horizon { stroke: var(--yaac-muted); stroke-width: 1.2; }
      .path { fill: none; stroke: #eab308; stroke-width: 1.4; stroke-dasharray: 4 3; }
      .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
      .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
      .glow { stroke: #eab308; stroke-width: 1.3; stroke-linecap: round; }
      .ring { fill: var(--yaac-surface); stroke: var(--yaac-border); stroke-width: 1.2; }
      .facade { fill: var(--yaac-muted); }
      .normal { stroke: var(--yaac-accent); stroke-width: 1.6; fill: none; }
      .arc { fill: none; stroke: #eab308; stroke-width: 1.5; }
      .ray { stroke: #eab308; stroke-width: 1.6; stroke-dasharray: 5 3; fill: none; }
      .ray.through { stroke-dasharray: none; opacity: 0.55; }
      .room { fill: var(--yaac-surface); }
      .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
      .slab { fill: var(--yaac-muted); fill-opacity: 0.6; }
      .sidewall { fill: var(--yaac-muted); fill-opacity: 0.12; stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
      .glass { fill: rgba(96, 165, 250, 0.3); stroke: #60a5fa; stroke-width: 1; }
      .slat { stroke: var(--yaac-text); stroke-width: 2; stroke-linecap: round; }
      .rail { fill: var(--yaac-text); }
      .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
      .readout { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
      .readout b { color: var(--yaac-text); }
      .controls { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; }
      .controls .grow { flex: 1 1 100%; }
      .seg { display: inline-flex; border-radius: 9px; overflow: hidden; border: 1px solid var(--yaac-border); }
      .seg button { height: 30px; border-radius: 0; padding: 0 10px; background: var(--yaac-surface); }
      .seg button.on { background: var(--yaac-accent); color: var(--yaac-accent-text); }
      .clock { font: 600 18px ui-monospace, monospace; font-variant-numeric: tabular-nums; min-width: 5ch; }
      input[type="range"] { width: 100%; margin: 4px 0; accent-color: #eab308; }
      input[type="date"], input[type="time"], input[type="number"] { height: 30px; padding: 0 6px; border-radius: 8px; border: 1px solid var(--yaac-border);
        background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); box-sizing: border-box; }
      input[type="number"] { width: 5em; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .chip { padding: 2px 9px; border-radius: 999px; font-size: 12px; background: var(--yaac-surface); border: 1px solid var(--yaac-border); color: var(--yaac-muted); }
      .chip.on { color: var(--yaac-text); background: rgba(250, 204, 21, 0.28); border-color: #eab308; font-weight: 600; }
      .why { font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
      .real label.check { height: auto; padding: 4px 0; align-items: flex-start; }
      .real label.check input { margin-top: 2px; }
      .real .why-off { margin: 0 0 4px 24px; font-size: 12px; color: var(--yaac-muted); }
      .note { font-size: 12px; line-height: 1.4; color: var(--yaac-muted); margin: 4px 0 0; }
      .note.warn { color: var(--yaac-text); background: color-mix(in srgb, var(--yaac-real) 16%, transparent); padding: 6px 10px; border-radius: 8px; }
      .note.err { color: var(--yaac-error); }
      .busy { opacity: 0.6; }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("keydown", this.onKey);
    try {
      this.demo = new BlindDemo(this.api, this.plan, this.blindsId, this.catalog, this.site ?? FALLBACK_SITE, this.saved);
      this.demo.onChange = () => this.requestUpdate();
      if (this.demo.wiring.env.kind === "pack") void this.demo.start(0);
    } catch (err) {
      this.failure = (err as Error).message;
    }
    this.loop();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    void this.demo?.close();
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.requestClose();
  };

  /** Redraw at about 30 frames a second: the clock between the server's messages, the sun and the moving blind. */
  private loop = () => {
    const now = performance.now();
    if (now - this.last >= 33) {
      this.last = now;
      this.requestUpdate();
    }
    this.frame = requestAnimationFrame(this.loop);
  };

  private get loc() {
    return this.site ?? FALLBACK_SITE;
  }

  private dayPath() {
    const d = this.demo!;
    const key = `${d.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    if (key !== this.pathKey) {
      this.pathKey = key;
      this.path = sunPath(d.setup.date, this.loc, 10);
    }
    return this.path;
  }

  // -- drawings ---------------------------------------------------------------------------------------

  private skyView(minutes: number, faz: number): TemplateResult {
    const d = this.demo!;
    const sun = sunAt(d.setup.date, minutes, this.loc);
    const pts = this.dayPath()
      .filter((p) => p.elev >= -1)
      .map((p) => skyPoint(SKY, p.az, p.elev));
    const hours = this.dayPath().filter((p) => p.minutes % 180 === 0 && p.elev > 1);
    const at = skyPoint(SKY, sun.az, sun.elev);
    const up = sun.elev > 0;
    const marks: [number, string][] = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return svg`<svg viewBox="0 0 520 188" role="img" aria-label=${t("Sun on the sky arc")}>
      <rect class="sky" x=${SKY.x} y=${SKY.y - SKY.h - 4} width=${SKY.w} height=${SKY.h + 4} />
      <rect class="night" x=${SKY.x} y=${SKY.y} width=${SKY.w} height="28" />
      ${facadeBand(SKY, faz).map(([a, b]) => svg`<rect class="band" x=${a} y=${SKY.y - SKY.h - 4} width=${b - a} height=${SKY.h + 4} />`)}
      <line class="horizon" x1=${SKY.x} y1=${SKY.y} x2=${SKY.x + SKY.w} y2=${SKY.y} />
      <polyline class="path" points=${pts.map((p) => `${f1(p.x)},${f1(p.y)}`).join(" ")} />
      ${hours.map((p) => {
        const q = skyPoint(SKY, p.az, p.elev);
        return svg`<circle cx=${q.x} cy=${q.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${q.x} y=${q.y - 6}>${clockText(p.minutes).slice(0, 2)}</text>`;
      })}
      ${marks.map(([a, l]) => svg`<text class="lbl strong mid" x=${SKY.x + (a / 360) * SKY.w} y=${SKY.y + 14}>${l}</text>`)}
      <path d=${`M${SKY.x + (faz / 360) * SKY.w} ${SKY.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${SKY.x + (faz / 360) * SKY.w} y=${SKY.y + 24}>${t("facade {az}°", { az: Math.round(faz) })}</text>
      ${up
        ? svg`<g>${Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return svg`<line class="glow" x1=${at.x + Math.cos(a) * 12} y1=${at.y + Math.sin(a) * 12} x2=${at.x + Math.cos(a) * 17} y2=${at.y + Math.sin(a) * 17} />`;
            })}</g>`
        : nothing}
      <circle class="sun ${up ? "" : "off"}" cx=${at.x} cy=${at.y} r=${up ? 9 : 6} />
    </svg>`;
  }

  private compassView(minutes: number, faz: number): TemplateResult {
    const d = this.demo!;
    const sun = sunAt(d.setup.date, minutes, this.loc);
    const g = relAzimuth(sun.az, faz);
    const on = sun.elev > 0 && Math.abs(g) < 90;
    const c = 100;
    const r = 66;
    const tip = compassPoint(c, c, r, sun.az);
    const from = compassPoint(c, c, 30, faz);
    const to = compassPoint(c, c, 30, sun.az);
    const sweep = g >= 0 ? 1 : 0;
    return svg`<svg viewBox="0 0 200 200" role="img" aria-label=${t("Compass with facade and sun")}>
      <circle class="ring" cx=${c} cy=${c} r=${r} />
      ${[0, 90, 180, 270].map((a) => {
        const p = compassPoint(c, c, r + 13, a);
        return svg`<text class="lbl strong mid" x=${p.x} y=${p.y + 3.5}>${["N", "E", "S", "W"][a / 90]}</text>`;
      })}
      <g transform=${`rotate(${faz} ${c} ${c})`}>
        <rect class="facade" x=${c - 32} y=${c - r - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${c} ${c - r + 6}V${c - r - 26}M${c - 5} ${c - r - 20}L${c} ${c - r - 27}L${c + 5} ${c - r - 20}`} />
      </g>
      ${sun.elev > 0
        ? svg`<line class="ray" x1=${c} y1=${c} x2=${tip.x} y2=${tip.y} />
          <path class="arc" d=${`M${from.x} ${from.y}A30 30 0 ${Math.abs(g) > 180 ? 1 : 0} ${sweep} ${to.x} ${to.y}`} />
          <circle class="sun ${on ? "" : "off"}" cx=${tip.x} cy=${tip.y} r="7" />`
        : nothing}
      <circle cx=${c} cy=${c} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${c} y="196">${sun.elev > 0 ? sunSideText(g) : t("below the horizon")}</text>
    </svg>`;
  }

  private sideView(scene: SideScene, ground: { top: number; d1: number; d0: number }): TemplateResult {
    const W = 360;
    const PADX = 14;
    const PADY = 16;
    const { top, d0, d1 } = ground;
    const s = Math.min((W - 2 * PADX) / (d1 - d0), 230 / top);
    const H = Math.round(top * s + 2 * PADY);
    // outside is to the right: depth d = -x
    const X = (x: number) => PADX + (-x - d0) * s;
    const Y = (z: number) => PADY + (top - z) * s;
    const w = this.demo!.window;
    const wallW = 0.14;
    const sunSpot = scene.ray ? { x: X(scene.ray.x0), y: Y(scene.ray.y0) } : null;
    const r = scene.ray;
    const slope = r ? (r.y0 - r.y1) / (r.x1 - r.x0 || 1) : 0;
    // behind the blind the ray goes on into the room when the slats let it through
    const through = r && !scene.blocked ? { x: r.x1 + (r.x1 - r.x0) * 0.5, y: r.y1 - slope * (r.x1 - r.x0) * 0.5 } : null;
    return svg`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label=${t("Side section with blind and sun ray")}>
      <rect class="room" x=${PADX} y=${Y(top)} width=${-d0 * s} height=${top * s} />
      <rect class="wall" x=${X(0) - wallW * s} y=${Y(scene.glass.bottom)} width=${wallW * s} height=${scene.glass.bottom * s} />
      <rect class="wall" x=${X(0) - wallW * s} y=${Y(top)} width=${wallW * s} height=${(top - scene.glass.top) * s} />
      <rect class="glass" x=${X(0) - 3} y=${Y(scene.glass.top)} width="6" height=${(scene.glass.top - scene.glass.bottom) * s} />
      ${scene.wall
        ? svg`<rect class="sidewall" x=${X(0)} y=${Y(scene.wall.height || top)} width=${scene.wall.depth * s} height=${(scene.wall.height || top) * s} />`
        : nothing}
      ${scene.ceiling
        ? svg`<rect class="slab" x=${X(0)} y=${Y(scene.ceiling.height + wallW)} width=${scene.ceiling.depth * s} height=${wallW * s} />
          <text class="lbl" x=${X(0) + 4} y=${Y(scene.ceiling.height + wallW) - 4}>${t("ceiling")} ${f1(scene.ceiling.depth)} m</text>`
        : nothing}
      <line class="floor" x1=${PADX} y1=${Y(0)} x2=${X(-d1)} y2=${Y(0)} />
      <rect class="rail" x=${X(scene.blindX) - 6} y=${Y(w.win_top + 0.1)} width="12" height=${0.1 * s} rx="1" />
      ${scene.blind
        ? svg`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${X(scene.blindX)} y1=${Y(scene.blind.top)} x2=${X(scene.blindX)} y2=${Y(scene.blind.bottom)} />
          ${scene.slats.map((l) => svg`<line class="slat" x1=${X(l.x0)} y1=${Y(l.y0)} x2=${X(l.x1)} y2=${Y(l.y1)} />`)}
          <rect class="rail" x=${X(scene.blindX) - 5} y=${Y(scene.blind.bottom) - 1} width="10" height="3" rx="1" />`
        : nothing}
      ${r
        ? svg`<line class="ray" x1=${X(r.x0)} y1=${Y(r.y0)} x2=${X(r.x1)} y2=${Y(r.y1)} />
          ${through ? svg`<line class="ray through" x1=${X(r.x1)} y1=${Y(r.y1)} x2=${X(through.x)} y2=${Y(through.y)} />` : nothing}
          <circle class="sun" cx=${sunSpot!.x} cy=${sunSpot!.y} r="8" />`
        : nothing}
      <text class="lbl" x=${PADX + 4} y=${Y(top) + 12}>${t("inside")}</text>
      <text class="lbl end" x=${W - 6} y=${Y(0) - 5}>${t("outside")}</text>
    </svg>`;
  }

  // -- controls ----------------------------------------------------------------------------------------

  private seekFromSlider = (e: Event) => {
    const v = Number((e.target as HTMLInputElement).value);
    this.scrub = null;
    void this.demo?.seek(v);
  };

  private goToTime = () => {
    const [h, m] = this.goTime.split(":").map(Number);
    if (Number.isFinite(h) && Number.isFinite(m)) void this.demo?.seek(h * 60 + m);
  };

  private realText(reason: string): string {
    const map: Record<string, string> = {
      timeout: t("the safety time of 30 minutes ended"),
      disconnect: t("the connection was closed"),
      shutdown: t("Home Assistant stopped"),
      unload: t("YAAC was unloaded"),
      stopped: t("stopped"),
      wind: t("the wind guard wants the blind up"),
    };
    return map[reason] ?? reason;
  }

  private renderReal(d: BlindDemo) {
    const o = d.options;
    const on = d.slats || d.height;
    return html`<div class="panel real">
      <h3>${t("Real devices")}</h3>
      <label class="check"><input type="checkbox" .checked=${d.slats} ?disabled=${!o.slats.enabled || d.busy}
        @change=${(e: Event) => {
          const on = (e.target as HTMLInputElement).checked;
          void d.setReal(on, on && d.height);
        }} />
        <span>${t("Drive real slats")}</span></label>
      ${o.slats.enabled ? nothing : html`<p class="why-off">${o.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${d.height} ?disabled=${!o.height.enabled || d.busy}
        @change=${(e: Event) => {
          const on = (e.target as HTMLInputElement).checked;
          void d.setReal(on || d.slats, on);
        }} />
        <span>${t("Drive real height too")}</span></label>
      ${o.height.enabled ? nothing : html`<p class="why-off">${o.height.reason}</p>`}
      ${on
        ? html`<p class="note warn">${t("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${d.realRemaining !== null ? html` ${t("Time left: {time}", { time: formatDuration(d.realRemaining) })}` : nothing}</p>`
        : html`<p class="note">${t("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${d.realEnded
        ? html`<p class="note err">${t("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(d.realEnded) })}</p>`
        : nothing}
    </div>`;
  }

  render() {
    if (this.failure || !this.demo) {
      return html`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${t("Blinds demo")}>
        <header><div><h2>${t("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || t("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${t("Close")}</button></footer>
      </div>`;
    }
    const d = this.demo;
    const info = d.sim.info;
    const minutes = this.scrub ?? d.minutes();
    const clockMin = Math.max(0, Math.min(1440, minutes));
    const blind = d.blind;
    const name = blind?.name ?? "";
    const sun = sunAt(d.setup.date, clockMin, this.loc);
    const slat = d.slat;
    const faz = typeof d.wiring.geometry.facade_az === "number" ? d.wiring.geometry.facade_az : slat.facade_az;
    const motion = d.blindNow(name);
    const st = d.status(name);
    const win = d.window;
    const litModel = sunlit(d.wiring.geometry, win, sun.elev, sun.az, faz);
    const lit = st.lit ?? litModel;
    const top = Math.max(2.6, win.win_top + 0.5, (d.wiring.geometry.ovh_height ?? 0) + 0.4);
    const scene = sideScene(d.wiring.geometry, win, sun.elev, sun.az, motion.pos, motion.tilt, slat, lit, top - 0.15);
    const p = profileAngle(sun.elev, sun.az, faz);
    const ext = {
      top,
      d0: -0.9,
      d1: Math.max(2.8, (scene.ceiling?.depth ?? 0) + 1.0, (scene.wall?.depth ?? 0) + 0.6),
    };
    const shown = this.speedPreview ?? d.speed;
    const stat = staticKeys(d.wiring);
    const g = relAzimuth(sun.az, faz);
    return html`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${t("Blinds demo")} @pointerdown=${(e: Event) => e.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${t("Blinds demo")}</h2>
          <div class="sub">${t("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${d.wiring.env.kind !== "pack"
          ? html`<p class="note err">${t("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>`
          : nothing}
        ${d.error ? html`<p class="note err">${d.error}</p>` : nothing}
        ${stat.length ? html`<p class="note warn">${t("These values come from blocks the demo cannot change over the day: {keys}", { keys: stat.join(", ") })}</p>` : nothing}
        ${this.site === null ? html`<p class="note">${t("Location unknown: the sun is calculated for Munich.")}</p>` : nothing}
        <div class="grid ${d.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${t("Sun")}</h3>
              ${this.skyView(clockMin, faz)}
              <div class="readout">${t("Elevation")} <b>${f1(sun.elev)}°</b> · ${t("Azimuth")} <b>${f1(sun.az)}°</b>
                · ${sun.elev <= 0 ? t("below the horizon") : Math.abs(g) < 90 ? t("on the facade: {side}", { side: sunSideText(g) }) : t("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${t("From above")}</h3>${this.compassView(clockMin, faz)}</div>
              <div class="panel"><h3>${t("Side section")}</h3>${this.sideView(scene, ext)}
                <div class="readout">${p === null ? t("No direct sun on the facade") : html`${t("Profile angle")} <b>${f1(p)}°</b>${
                  scene.blind ? html` · ${t("Slats")} <b>${Math.round(scene.slatAngle)}°</b> (${t("cut-off")} ${f1(cutoffAngle(p, slat))}°) · ${scene.blocked ? t("sun blocked") : t("sun passes")}` : nothing}`}
                  · ${t("sunlit glass")} <b>${Math.round(lit * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${t("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${t("Date")} .value=${d.setup.date} @change=${(e: Event) => {
                  const v = (e.target as HTMLInputElement).value;
                  if (v) void d.reconfigure({ date: v });
                }} />
                <span class="seg" role="group" aria-label=${t("Weather")}>
                  ${(["sunny", "cloudy"] as Weather[]).map(
                    (w) => html`<button class=${d.setup.weather === w ? "on" : ""} @click=${() => void d.reconfigure({ weather: w })}>${w === "sunny" ? t("Sunny, hot") : t("Cloudy")}</button>`,
                  )}
                </span>
                <label class="check" style="height:30px"><input type="checkbox" .checked=${d.setup.presence}
                  @change=${(e: Event) => void d.reconfigure({ presence: (e.target as HTMLInputElement).checked })} />${t("Someone at home")}</label>
              </div>
              <div class="readout">${d.setup.weather === "sunny" ? t("30 °C maximum, clear sky") : t("17 °C maximum, a fifth of the sunshine")}</div>
            </div>
            <div class="panel">
              <h3>${t("Time")}</h3>
              <div class="controls">
                ${d.playing
                  ? html`<button title=${t("Pause")} @click=${() => void d.pause()}>${icon("pause", 16)}</button>`
                  : html`<button title=${t("Play")} @click=${() => void d.play()}>${icon("play", 16)}</button>`}
                <span class="clock">${clockText(clockMin)}</span>
                <span class="readout" style="margin:0">${info?.target ? t("Running…") : ""} ${d.busy ? t("Starting…") : ""}</span>
                <span style="flex:1"></span>
                <input type="time" aria-label=${t("Time of day")} .value=${this.goTime} @input=${(e: Event) => (this.goTime = (e.target as HTMLInputElement).value)} />
                <button @click=${this.goToTime}>${t("Go to")}</button>
              </div>
              <input type="range" min="0" max="1440" step="1" aria-label=${t("Timeline")} .value=${String(Math.round(clockMin))}
                @input=${(e: Event) => (this.scrub = Number((e.target as HTMLInputElement).value))} @change=${this.seekFromSlider} />
              <div class="controls">
                <span class="readout" style="margin:0">${t("Speed")}</span>
                <span class="seg" role="group" aria-label=${t("Speed")}>
                  ${PRESET_SPEEDS.map((v) => html`<button class=${d.speed === v ? "on" : ""} @click=${() => void d.setSpeed(v)}>${v}×</button>`)}
                </span>
                <b>${shown}×</b><span class="readout" style="margin:0">${t("a day in {time}", { time: dayDurationText(shown) })}</span>
                ${d.lagging !== null ? html`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${t("runs at {speed}×", { speed: d.lagging })}</span>` : nothing}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${t("Speed")} .value=${String(speedIndex(shown))}
                @input=${(e: Event) => (this.speedPreview = speedAt(Number((e.target as HTMLInputElement).value)))}
                @change=${(e: Event) => {
                  const v = speedAt(Number((e.target as HTMLInputElement).value));
                  this.speedPreview = null;
                  void d.setSpeed(v);
                }} />
            </div>
            <div class="panel">
              <h3>${t("Blind")}${d.wiring.blinds.length > 1
                ? html` <select aria-label=${t("Blind")} @change=${(e: Event) => d.setBlind(Number((e.target as HTMLSelectElement).value))}>
                    ${d.wiring.blinds.map((b, i) => html`<option value=${i} ?selected=${i === d.selected}>${b.name}</option>`)}</select>`
                : html` <span class="readout">${name}</span>`}</h3>
              <div class="why">${st.why || "–"}</div>
              <div class="chips">
                <span class="chip ${st.shade ? "on" : ""}">${t("Shading")}</span>
                <span class="chip ${st.privacy ? "on" : ""}">${t("Privacy")}</span>
                <span class="chip ${st.wind ? "on" : ""}">${t("Wind guard")}</span>
                <span class="chip ${st.hand ? "on" : ""}">${t("Manual")}</span>
              </div>
              <div class="readout">${t("Height")} <b>${Math.round(motion.pos)} %</b> · ${t("Slats")} <b>${Math.round(motion.tilt)} %</b>
                ${motion.moving ? html` · ${t("moving")}` : nothing}
                · ${t("Travel time")} <input type="number" min="1" max="300" step="1" .value=${String(d.travel)} aria-label=${t("Travel time (s)")}
                  @change=${(e: Event) => d.setTravel(Number((e.target as HTMLInputElement).value))} /> s</div>
            </div>
            ${this.renderReal(d)}
          </div>
        </div>
      </div>
      <footer><button class="primary" @click=${() => this.requestClose()}>${t("Close")}</button></footer>
    </div>`;
  }
}

defineOnce("yaac-blind-demo", YaacBlindDemo);

declare global {
  interface HTMLElementTagNameMap {
    "yaac-blind-demo": YaacBlindDemo;
  }
}
