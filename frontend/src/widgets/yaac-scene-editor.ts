/**
 * Scene editor of LIGHT_SCENE_MGR: a matrix with the scenes as rows and the lamps (the LAMP blocks of the targets) as
 * columns. A cell is "not in the scene", "off" or a level (brightness, colour, fade times); time scenes use a
 * curve. Below: the mapping of the house modes to automatic scenes. Emits ``change`` with ``{key, value}`` (the new
 * text of the `scenes` or `auto_scene` param, JSON); all logic is in model/scenes.ts.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import "./yaac-curve-editor";
import {
  DEFAULT_PRIO,
  HOUSE_MODES,
  KINDS,
  addScene,
  applyState,
  autoScenes,
  autoText,
  cellState,
  colorModeOf,
  columns,
  ctColor,
  curveText,
  isCurve,
  isLanes,
  isLearned,
  isLevel,
  lampsOf,
  learnedOf,
  levelFromState,
  levelText,
  moveScene,
  parseSet,
  parseTargetList,
  pointMode,
  problems,
  removeScene,
  renameScene,
  rgbHex,
  scenesText,
  setAuto,
  setBrightness,
  setCellState,
  setColor,
  setColorMode,
  setCurve,
  setCurveCt,
  setFade,
  setYield,
  setPoint, setPointFromCurrent,
  setPointColor,
  setPointColorMode,
  setKind,
  setPrio,
  swatch,
  type CellState,
  type ColorMode,
  type Kind,
  type LampInfo,
  type Level,
  type CurveEntry,
  type Scene,
  type SceneSet,
} from "../model/scenes";
import type { HassStates } from "../model/entities";
import type { PlanData, Value } from "../model/types";

const KIND_LABEL: Record<string, () => string> = {
  base: () => t("Base (no claim)"),
  auto: () => t("Automatic"),
  manual: () => t("Manual"),
  time: () => t("Time"),
};

const HOUSE_LABEL: Record<string, () => string> = {
  present: () => t("Present"),
  sleep: () => t("Sleeping"),
  guests: () => t("Guests"),
  away: () => t("Away"),
  vacation: () => t("Vacation"),
};

export class YaacSceneEditor extends LitElement {
  /** Text of the `scenes` param (JSON). */
  @property() scenes = "";
  /** Text of the `auto_scene` param (JSON). */
  @property() auto = "";
  /** Text of the `targets` param (JSON list of plan / block). */
  @property() targets = "";
  /** Loads a plan (to read the LAMP blocks of the targets). */
  @property({ attribute: false }) loadPlan: ((id: string) => Promise<PlanData>) | undefined;
  /** HA states (the current state of a lamp's light entity). */
  @property({ attribute: false }) states: HassStates = {};
  /** Live STATUS of the block (learned levels), when the dialog is online. */
  @property({ attribute: false }) status: Value | undefined;
  /** Drops learned levels of the running block (scene / lamp = narrow it down); set only when the dialog is online. */
  @property({ attribute: false }) clearLearned: ((scene?: number, lamp?: string) => Promise<void>) | undefined;

  @state() private plans: Record<string, PlanData | undefined> = {};
  @state() private error = "";
  @state() private sel: { id: number; lamp: string } | null = null;
  /** Active point of the curve editor (its x = minutes), highlighted in the point list. */
  @state() private curveAct: { x: number | null; pick: number | null } = { x: null, pick: null };
  @state() private asJson = false;
  private loadedFor = "";

  private async reset(scene?: number, lamp?: string): Promise<void> {
    if (!this.clearLearned) return;
    this.error = "";
    try {
      await this.clearLearned(scene, lamp);
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    }
  }

  static styles = css`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 4px 0 8px; font-size: 12px; }
    input[type="text"], input[type="number"], select { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); min-width: 0; }
    input[type="number"] { width: 5.5em; }
    input[type="color"] { width: 38px; height: 28px; padding: 0; border: 1px solid var(--yaac-border); border-radius: 6px; background: none; }
    input[type="range"] { accent-color: var(--yaac-accent); flex: 1 1 8em; min-width: 6em; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    button.on { background: var(--yaac-accent); color: #fff; border-color: var(--yaac-accent); }
    button.icon { padding: 0; width: 28px; }
    .wrap { overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; max-height: 50vh; }
    table { border-collapse: collapse; width: 100%; font-size: 12px; }
    th { position: sticky; top: 0; background: var(--yaac-surface-2); text-align: left; font-weight: 600; padding: 4px 6px; white-space: nowrap; z-index: 1; }
    th.unknown { color: var(--yaac-error); }
    td { padding: 3px 6px; border-top: 1px solid var(--yaac-border); vertical-align: middle; }
    td.scene { white-space: nowrap; }
    td.scene input[type="text"] { width: 9em; }
    td.scene .ctl { display: inline-flex; gap: 2px; margin-left: 2px; }
    td.cell { cursor: pointer; text-align: center; min-width: 6.5em; }
    td.cell:hover { background: var(--yaac-surface-2); }
    td.cell.sel { outline: 2px solid var(--yaac-accent); outline-offset: -2px; }
    td.cell.none { color: var(--yaac-muted); }
    td.cell.off { color: var(--yaac-muted); font-style: italic; }
    .sw { display: inline-block; width: 10px; height: 10px; border-radius: 50%; border: 1px solid var(--yaac-border); margin-right: 4px; vertical-align: -1px; }
    .badge { display: inline-block; margin-left: 4px; padding: 0 5px; border-radius: 8px; font-size: 10px; background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); }
    .detail { margin-top: 8px; padding: 8px; border: 1px solid var(--yaac-border); border-radius: 8px; display: flex; flex-direction: column; gap: 6px; }
    .detail h4 { margin: 0; font-size: 13px; }
    .line { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; }
    .line > label { color: var(--yaac-muted); display: inline-flex; gap: 4px; align-items: center; }
    .points .line.act { border-left: 3px solid var(--yaac-accent); padding-left: 5px; border-radius: 2px; }
    .seg { display: inline-flex; gap: 0; }
    .seg button { border-radius: 0; margin-left: -1px; }
    .seg button:first-child { border-radius: 6px 0 0 6px; margin-left: 0; }
    .seg button:last-child { border-radius: 0 6px 6px 0; }
    .muted { color: var(--yaac-muted); }
    .err { color: var(--yaac-error); font-size: 12px; margin: 2px 0; }
    .auto { margin-top: 10px; }
    .auto h4 { margin: 0 0 4px; font-size: 13px; }
    .auto .grid { display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 12px; }
    .auto label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    void this.ensurePlans();
  }

  protected updated(): void {
    if (this.loadedFor !== this.targets) void this.ensurePlans();
  }

  /** Load the plans of the targets (once per change of the target list). */
  private async ensurePlans(): Promise<void> {
    this.loadedFor = this.targets;
    const list = parseTargetList(this.targets) ?? [];
    const ids = [...new Set(list.map((x) => x.plan))].filter((id) => !(id in this.plans));
    if (!ids.length || !this.loadPlan) return;
    this.error = "";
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
  }

  private set(): SceneSet | null {
    return parseSet(this.scenes, this.auto);
  }

  private emit(next: SceneSet): void {
    const scenes = scenesText(next);
    if (scenes !== scenesText(this.set() ?? { scenes: [], auto_scene: {} })) this.dispatchEvent(new CustomEvent("change", { detail: { key: "scenes", value: scenes }, bubbles: true, composed: true }));
    const auto = autoText(next);
    if (auto !== autoText(this.set() ?? { scenes: [], auto_scene: {} })) this.dispatchEvent(new CustomEvent("change", { detail: { key: "auto_scene", value: auto }, bubbles: true, composed: true }));
  }

  private lampList(set: SceneSet): LampInfo[] {
    const targets = parseTargetList(this.targets) ?? [];
    return columns(lampsOf(this.plans as Record<string, PlanData | undefined>, targets), set);
  }

  render() {
    const set = this.set();
    if (!set) return html`<div class="err">${t("The scenes are not a valid list; fix them in the field below.")}</div>`;
    if (this.asJson)
      return html`<div class="bar"><button type="button" @click=${() => (this.asJson = false)}>${t("Back to the editor")}</button>
        <span class="muted">${t("Edit the scenes in the fields below.")}</span></div>`;
    const lamps = this.lampList(set);
    const learned = learnedOf(this.status);
    const probs = problems(set);
    const sel = this.sel && set.scenes.some((s) => s.id === this.sel!.id) ? this.sel : null;
    return html`
      <div class="bar">
        <button type="button" @click=${() => this.emit(addScene(set))}>+ ${t("Scene")}</button>
        <button type="button" @click=${() => (this.asJson = true)} title=${t("Edit the scenes as JSON or YAML text")}>${t("Edit as text")}</button>
        ${this.clearLearned && Object.keys(learned).length
          ? html`<button type="button" @click=${() => this.reset()} title=${t("Drop all learned levels of this block")}>${t("Reset all learned")}</button>`
          : nothing}
        <span class="muted">${t("{n} scenes, {m} lamps", { n: set.scenes.length, m: lamps.length })}</span>
      </div>
      ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
      ${lamps.length === 0 ? html`<div class="muted">${t("No LAMP blocks among the targets yet; link them above.")}</div>` : nothing}
      <div class="wrap">
        <table>
          <thead>
            <tr>
              <th>${t("Scene")}</th>
              ${lamps.map((l) => html`<th class=${l.known ? "" : "unknown"} title=${l.known ? `${l.lamp} · ${l.entity}` : t("This lamp is not among the targets")}>${l.name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${set.scenes.map((s, i) => this.renderRow(set, s, i, lamps, learned, sel))}
          </tbody>
        </table>
      </div>
      ${probs.length ? html`<div class="err">${probs.map((p) => html`<div>${p}</div>`)}</div>` : nothing}
      ${sel ? this.renderDetail(set, sel, lamps, learned) : html`<div class="muted" style="margin-top:6px;font-size:12px">${t("Click a cell to edit the level of the lamp in that scene.")}</div>`}
      ${this.renderAuto(set)}
    `;
  }

  private renderRow(set: SceneSet, s: Scene, i: number, lamps: LampInfo[], learned: ReturnType<typeof learnedOf>, sel: { id: number; lamp: string } | null) {
    const prio = s.prio ?? DEFAULT_PRIO[s.kind];
    return html`<tr>
      <td class="scene">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${s.name ?? ""} aria-label=${t("Scene name")}
          @change=${(e: Event) => this.emit(renameScene(set, s.id, (e.target as HTMLInputElement).value))} />
        <select aria-label=${t("Kind")} @change=${(e: Event) => this.emit(setKind(set, s.id, (e.target as HTMLSelectElement).value as Kind))}>
          ${KINDS.map((k) => html`<option value=${k} ?selected=${s.kind === k}>${KIND_LABEL[k]()}</option>`)}
        </select>
        ${s.kind !== "base"
          ? html`<input type="number" step="1" .value=${prio === undefined ? "" : String(prio)} title=${t("Priority (empty: default of the kind)")} aria-label=${t("Priority")}
              @change=${(e: Event) => {
                const v = (e.target as HTMLInputElement).value.trim();
                this.emit(setPrio(set, s.id, v === "" ? null : Number(v)));
              }} />`
          : nothing}
        <span class="ctl">
          <button type="button" class="icon" title=${t("Move up")} aria-label=${t("Move up")} ?disabled=${i === 0} @click=${() => this.emit(moveScene(set, i, -1))}>↑</button>
          <button type="button" class="icon" title=${t("Move down")} aria-label=${t("Move down")} ?disabled=${i === set.scenes.length - 1} @click=${() => this.emit(moveScene(set, i, 1))}>↓</button>
          <button type="button" class="icon" title=${t("Remove scene")} aria-label=${t("Remove scene")} @click=${() => this.emit(removeScene(set, s.id))}>✕</button>
        </span>
        <span class="muted"> #${s.id}</span>
      </td>
      ${lamps.map((l) => {
        const st = cellState(s, l.lamp);
        const e = s.lamps[l.lamp];
        const col = swatch(e);
        const on = sel?.id === s.id && sel.lamp === l.lamp;
        return html`<td class="cell ${st === "none" ? "none" : st === "off" ? "off" : ""} ${on ? "sel" : ""}" tabindex="0"
          @click=${() => (this.sel = { id: s.id, lamp: l.lamp })}
          @keydown=${(ev: KeyboardEvent) => ev.key === "Enter" && (this.sel = { id: s.id, lamp: l.lamp })}>
          ${st === "none" ? "–" : st === "off" ? t("Off") : html`${col ? html`<span class="sw" style="background:${col}"></span>` : nothing}${levelText(e)}`}
          ${isLearned(learned, s.id, l.lamp) ? html`<span class="badge" title=${t("Learned from a change at the lamp")}>${t("learned")}</span>` : nothing}
        </td>`;
      })}
    </tr>`;
  }

  private renderDetail(set: SceneSet, sel: { id: number; lamp: string }, lamps: LampInfo[], learned: ReturnType<typeof learnedOf>) {
    const s = set.scenes.find((x) => x.id === sel.id)!;
    const lamp = lamps.find((l) => l.lamp === sel.lamp);
    const st = cellState(s, sel.lamp);
    const e = s.lamps[sel.lamp];
    const lev = isLevel(e) ? e : null;
    const cur = lamp?.entity ? levelFromState(this.states[lamp.entity]) : null;
    const setState = (state: CellState) => this.emit(setCellState(set, s.id, sel.lamp, state));
    const learnedLevel = learned[String(s.id)]?.[sel.lamp];
    const base = s.kind === "base";
    return html`<div class="detail">
      <h4>${s.name} · ${lamp?.name ?? sel.lamp}</h4>
      ${base ? html`<div class="muted">${t("A base scene sends no claims; its lamp entries are ignored.")}</div>` : nothing}
      <div class="line">
        <span class="seg">
          <button type="button" class=${st === "none" ? "on" : ""} @click=${() => setState("none")}>${t("Not in scene")}</button>
          <button type="button" class=${st === "off" ? "on" : ""} @click=${() => setState("off")}>${t("Off")}</button>
          <button type="button" class=${st === "level" || st === "curve" ? "on" : ""} @click=${() => setState(s.kind === "time" ? "curve" : "level")}>${s.kind === "time" ? t("Curve") : t("Level")}</button>
        </span>
        <button type="button" ?disabled=${!cur} title=${cur ? t("Take the lamp's current state into this cell") : t("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => cur && this.emit(applyState(set, s.id, sel.lamp, cur))}>${t("Apply current lamp state")}</button>
        ${isLearned(learned, s.id, sel.lamp)
          ? html`<span class="badge" title=${levelText(learnedLevel as Level)}>${t("learned")}: ${levelText(learnedLevel as Level)}</span>
              ${this.clearLearned ? html`<button type="button" class="reset" title=${t("Drop the learned level; the scene's own level is used again")} @click=${() => this.reset(s.id, sel.lamp)}>${t("Reset learned")}</button>` : nothing}`
          : nothing}
      </div>
      ${st === "none" ? html`<div class="muted">${t("The lamp is not touched by this scene.")}</div>` : nothing}
      ${st === "off" ? html`<div class="muted">${t("The scene switches the lamp off.")}</div>` : nothing}
      ${s.kind === "manual" && lev && (st === "level" || st === "off")
        ? html`<div class="line"><label title=${t("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${lev.yield === true} @change=${(e: Event) => this.emit(setYield(set, s.id, sel.lamp, (e.target as HTMLInputElement).checked))} /> ${t("Automation may override")}</label></div>`
        : nothing}
      ${lev && st === "level" ? this.renderLevel(set, s, sel.lamp, lev) : nothing}
      ${e && isCurve(e) ? this.renderCurve(set, s, sel.lamp, e.curve[0]?.ct) : nothing}
      ${isLanes(e) ? html`<div class="muted">${t("This lamp has separate brightness and colour curves; edit them in the scene window (Scenes…).")}</div>` : nothing}
    </div>`;
  }

  private renderLevel(set: SceneSet, s: Scene, lamp: string, lev: Level) {
    const mode = colorModeOf(lev);
    const num = (e: Event) => Number((e.target as HTMLInputElement).value);
    const fade = (key: "up_s" | "down_s", label: string) => html`<label>${label}
      <input type="number" min="0" step="any" placeholder=${t("lamp default")} .value=${lev[key] === undefined ? "" : String(lev[key])}
        @change=${(e: Event) => {
          const v = (e.target as HTMLInputElement).value.trim();
          this.emit(setFade(set, s.id, lamp, key, v === "" ? null : Number(v)));
        }} /> s</label>`;
    return html`
      <div class="line"><label>${t("Brightness")}
        <input type="range" min="0" max="100" .value=${String(lev.bri)} @input=${(e: Event) => this.emit(setBrightness(set, s.id, lamp, num(e)))} />
        <input type="number" min="0" max="100" step="1" .value=${String(lev.bri)} @change=${(e: Event) => this.emit(setBrightness(set, s.id, lamp, num(e)))} /> %</label></div>
      <div class="line"><label>${t("Colour")}
        <select @change=${(e: Event) => this.emit(setColorMode(set, s.id, lamp, (e.target as HTMLSelectElement).value as ColorMode))}>
          <option value="none" ?selected=${mode === "none"}>${t("None (lamp colour)")}</option>
          <option value="ct" ?selected=${mode === "ct"}>${t("White (colour temperature)")}</option>
          <option value="hs" ?selected=${mode === "hs"}>${t("Hue / saturation")}</option>
          <option value="rgb" ?selected=${mode === "rgb"}>RGB</option>
        </select></label>
        ${mode === "ct"
          ? html`<span class="sw" style="background:${ctColor(lev.ct ?? 2700)}"></span>
              <input type="range" min="1500" max="6500" step="50" .value=${String(lev.ct ?? 2700)} @input=${(e: Event) => this.emit(setColor(set, s.id, lamp, { ct: num(e) }))} />
              <input type="number" min="1000" max="20000" step="50" .value=${String(lev.ct ?? 2700)} @change=${(e: Event) => this.emit(setColor(set, s.id, lamp, { ct: num(e) }))} /> K`
          : nothing}
        ${mode === "hs"
          ? html`<label>${t("Hue")}<input type="number" min="0" max="360" .value=${String(lev.hs?.[0] ?? 0)} @change=${(e: Event) => this.emit(setColor(set, s.id, lamp, { hs: [num(e), lev.hs?.[1] ?? 100] }))} />°</label>
              <label>${t("Saturation")}<input type="number" min="0" max="100" .value=${String(lev.hs?.[1] ?? 0)} @change=${(e: Event) => this.emit(setColor(set, s.id, lamp, { hs: [lev.hs?.[0] ?? 0, num(e)] }))} />%</label>
              <span class="sw" style="background:${swatch(lev) ?? "none"}"></span>`
          : nothing}
        ${mode === "rgb"
          ? html`<input type="color" .value=${rgbHex(lev.rgb ?? [255, 255, 255])} @input=${(e: Event) => {
              const h = (e.target as HTMLInputElement).value;
              this.emit(setColor(set, s.id, lamp, { rgb: [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] }));
            }} />`
          : nothing}
      </div>
      <div class="line">${fade("up_s", t("Fade up"))}${fade("down_s", t("Fade down"))}</div>`;
  }

  private renderCurve(set: SceneSet, s: Scene, lamp: string, ct: number | undefined) {
    const e = s.lamps[lamp];
    if (!isCurve(e)) return nothing;
    return html`
      <div class="muted">${s.anchor === "sunset"
        ? t("x: minutes from sunset (negative = before), y: brightness in %. Linear between the points.")
        : s.anchor === "trigger"
          ? t("x: minutes after the start, y: brightness in %. Linear between the points.")
          : t("x: minutes after midnight (clock time), y: brightness in %. Linear between the points.")}</div>
      <yaac-curve-editor .value=${curveText(e)} .outside=${"hold"} .picked=${this.curveAct.pick}
        @active=${(ev: CustomEvent<{ index: number | null; x: number | null }>) => (this.curveAct = { x: ev.detail.x, pick: ev.detail.index })}
        @change=${(ev: CustomEvent<{ value: string }>) => this.emit(setCurve(set, s.id, lamp, ev.detail.value))}></yaac-curve-editor>
      ${this.renderPoints(set, s, lamp, e)}
      <div class="line"><label>${t("Colour temperature of all points")}
        <input type="number" min="1000" max="20000" step="50" placeholder=${t("none")} .value=${ct === undefined ? "" : String(ct)}
          @change=${(ev: Event) => {
            const v = (ev.target as HTMLInputElement).value.trim();
            this.emit(setCurveCt(set, s.id, lamp, v === "" ? null : Number(v)));
          }} /> K</label></div>`;
  }

  /** The points of a curve as a list: minutes, brightness, colour mode and value per point. */
  private renderPoints(set: SceneSet, s: Scene, lamp: string, e: CurveEntry) {
    const num = (ev: Event) => Number((ev.target as HTMLInputElement).value);
    return html`<div class="points">
      <div class="muted">${t("Points: minutes, brightness and colour of each curve point")}</div>
      ${e.curve.map((p, i) => {
        const mode = pointMode(p);
        // index in the editor's sorted points (it sorts by minutes)
        const sorted = e.curve.filter((q) => q.t < p.t).length;
        return html`<div class="line ${this.curveAct.x === p.t ? "act" : ""}" @focusin=${() => (this.curveAct = { x: p.t, pick: sorted })}>
          <label>${t("Minutes")}<input type="number" step="any" .value=${String(p.t)} @change=${(ev: Event) => this.emit(setPoint(set, s.id, lamp, i, { t: num(ev) }))} /></label>
          <label>${t("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${p.bri === null} .value=${p.bri === null ? "" : String(p.bri)} @change=${(ev: Event) => this.emit(setPoint(set, s.id, lamp, i, { bri: num(ev) }))} /> %</label>
          ${i === 0
            ? html`<label><input type="checkbox" .checked=${p.bri === null} @change=${(ev: Event) => this.emit(setPointFromCurrent(set, s.id, lamp, (ev.target as HTMLInputElement).checked))} /> ${t("Start from the current level")}</label>`
            : nothing}
          <select aria-label=${t("Colour")} @change=${(ev: Event) => this.emit(setPointColorMode(set, s.id, lamp, i, (ev.target as HTMLSelectElement).value as ColorMode))}>
            <option value="none" ?selected=${mode === "none"}>${t("None (lamp colour)")}</option>
            <option value="ct" ?selected=${mode === "ct"}>${t("White (colour temperature)")}</option>
            <option value="hs" ?selected=${mode === "hs"}>${t("Hue / saturation")}</option>
            <option value="rgb" ?selected=${mode === "rgb"}>RGB</option>
          </select>
          ${mode === "ct"
            ? html`<span class="sw" style="background:${ctColor(p.ct ?? 2700)}"></span><input type="number" min="1000" max="20000" step="50" .value=${String(p.ct ?? 2700)} @change=${(ev: Event) => this.emit(setPointColor(set, s.id, lamp, i, { ct: num(ev) }))} /> K`
            : nothing}
          ${mode === "hs"
            ? html`<input type="number" min="0" max="360" aria-label=${t("Hue")} .value=${String(p.hs?.[0] ?? 0)} @change=${(ev: Event) => this.emit(setPointColor(set, s.id, lamp, i, { hs: [num(ev), p.hs?.[1] ?? 100] }))} />°
              <input type="number" min="0" max="100" aria-label=${t("Saturation")} .value=${String(p.hs?.[1] ?? 0)} @change=${(ev: Event) => this.emit(setPointColor(set, s.id, lamp, i, { hs: [p.hs?.[0] ?? 0, num(ev)] }))} />%
              <span class="sw" style="background:${swatch({ bri: typeof p.bri === "number" ? p.bri : 100, hs: p.hs }) ?? "none"}"></span>`
            : nothing}
          ${mode === "rgb"
            ? html`<input type="color" .value=${rgbHex(p.rgb ?? [255, 255, 255])} @input=${(ev: Event) => {
                const h = (ev.target as HTMLInputElement).value;
                this.emit(setPointColor(set, s.id, lamp, i, { rgb: [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] }));
              }} />`
            : nothing}
        </div>`;
      })}
    </div>`;
  }

  private renderAuto(set: SceneSet) {
    const autos = autoScenes(set);
    return html`<div class="auto">
      <h4>${t("Automatic scene per house mode")}</h4>
      <div class="grid">
        ${HOUSE_MODES.map(
          (m) => html`<label>${HOUSE_LABEL[m]()}
            <select @change=${(e: Event) => this.emit(setAuto(set, m, Number((e.target as HTMLSelectElement).value)))}>
              <option value="0" ?selected=${(set.auto_scene[m] ?? 0) === 0}>${t("none")}</option>
              ${autos.map((a) => html`<option value=${a.id} ?selected=${set.auto_scene[m] === a.id}>${a.name || `#${a.id}`}</option>`)}
            </select></label>`,
        )}
      </div>
    </div>`;
  }
}

defineOnce("yaac-scene-editor", YaacSceneEditor);
