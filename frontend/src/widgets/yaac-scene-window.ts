/**
 * Scene editor window of LIGHT_SCENE_MGR: a near full-screen dialog. Left the scene list (add, rename, duplicate, delete,
 * reorder, kind, priority, auto mapping per house mode), right the selected scene with one card per lamp (level,
 * colour wheel / white temperature / rgb, fades, "automation may override", colour cycle) or, for time scenes, a
 * graphical curve editor with colour per point over the clock or the sunset. A live preview shows the edited level at
 * the real lamp. All logic is in model/scenes.ts and model/scene-card.ts; this file only draws and wires.
 * Emits ``save`` with ``{scenes, auto_scene}`` (JSON texts, as the matrix editor writes them) and ``close``.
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
  addPoint,
  anchorOf,
  cardOf,
  colourCss,
  colourOf,
  curvePath,
  drawBri,
  duplicateScene,
  favColours,
  hsToRgb,
  hsToWheel,
  movePoint,
  normalizeShort,
  windowToSun,
  parseTimeText,
  pointAt,
  patchCard,
  pointLevel,
  previewLevel,
  removeCycleColour,
  removePoint,
  rgbToHs,
  sameColour,
  sceneSummary,
  setAnchor,
  setCard,
  setCycleColour,
  setCyclePeriod,
  setPointClock,
  setPointColour,
  setPointKeep,
  setSceneKey,
  setWindow,
  startCycle,
  timeText,
  viewRange,
  windowOf,
  wheelToHs,
  type Anchor,
  type Card,
  type Colour,
  type PreviewLevel,
} from "../model/scene-card";
import {
  DEFAULT_PRIO,
  HOUSE_MODES,
  KEEP,
  KINDS,
  addScene,
  autoScenes,
  autoText,
  columns,
  ctColor,
  isCurve,
  isLearned,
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
  setAuto,
  setCellState,
  setKind,
  setPrio,
  swatch,
  type Kind,
  type LampInfo,
  type Level,
  type Scene,
  type SceneSet,
} from "../model/scenes";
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

type ColourMode = "none" | "ct" | "hs" | "rgb";
const modeOf = (c: Colour | null): ColourMode => (!c ? "none" : "ct" in c ? "ct" : "hs" in c ? "hs" : "rgb");

/** Plot box of the curve editor (SVG user units). */
const PW = 640;
const PH = 180;
const PAD = { l: 34, r: 12, t: 10, b: 24 };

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
  @state() private pick: { lamp: string; i: number } | null = null;
  @state() private livePreview = false;
  @state() private plans: Record<string, PlanData | undefined> = {};
  @state() private favs: Record<string, ReturnType<typeof favColours>> = {};
  @state() private error = "";
  @state() private previewError = "";
  private loadedFor = "";
  private opened = false;
  private throttles = new Map<string, PreviewThrottle>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private drag: { lamp: string; i: number; pid: number } | null = null;

  static styles = css`
    :host { position: fixed; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center;
      background: color-mix(in srgb, #000 40%, transparent); font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .win { display: flex; flex-direction: column; width: calc(100% - 24px); height: calc(100% - 24px - var(--yaac-sab, 0px)); border-radius: 14px;
      background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); overflow: hidden; }
    header { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--yaac-border); }
    header h2 { margin: 0; font-size: 16px; font-weight: 650; flex: 1; }
    .main { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(250px, 320px) 1fr; }
    .left { border-right: 1px solid var(--yaac-border); overflow: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0; }
    .right { overflow: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 12px; min-height: 0; }
    footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 14px calc(10px + var(--yaac-sab, 0px)); border-top: 1px solid var(--yaac-border); }
    footer .grow { flex: 1; min-width: 0; }
    input[type="text"], input[type="number"], select { box-sizing: border-box; height: 30px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); min-width: 0; }
    input[type="number"] { width: 5.5em; }
    input[type="color"] { width: 42px; height: 30px; padding: 0; border: 1px solid var(--yaac-border); border-radius: 6px; background: none; }
    input[type="range"] { accent-color: var(--yaac-accent); flex: 1 1 8em; min-width: 6em; height: 28px; }
    input[type="range"].ct { background: linear-gradient(90deg, var(--ct0), var(--ct1)); border-radius: 8px; height: 14px; appearance: none; }
    input[type="range"].ct::-webkit-slider-thumb { appearance: none; width: 18px; height: 22px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    input[type="range"].ct::-moz-range-thumb { width: 14px; height: 18px; border-radius: 6px; background: var(--yaac-surface); border: 2px solid var(--yaac-accent); }
    button { height: 30px; padding: 0 10px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    button.on, button.primary { background: var(--yaac-accent); color: #fff; border-color: var(--yaac-accent); }
    button.icon { padding: 0; width: 30px; }
    .seg { display: inline-flex; }
    .seg button { border-radius: 0; margin-left: -1px; }
    .seg button:first-child { border-radius: 6px 0 0 6px; margin-left: 0; }
    .seg button:last-child { border-radius: 0 6px 6px 0; }
    .muted { color: var(--yaac-muted); font-size: 12px; }
    .err { color: var(--yaac-error); font-size: 12px; }
    .row { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; }
    .row > label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    .slist { display: flex; flex-direction: column; gap: 4px; }
    .sitem { border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px 8px; cursor: pointer; background: var(--yaac-surface); }
    .sitem.sel { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .sitem .t { display: flex; gap: 6px; align-items: center; }
    .sitem .name { flex: 1; font-weight: 600; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tag { font-size: 10px; padding: 0 6px; border-radius: 8px; background: color-mix(in srgb, var(--yaac-accent) 22%, transparent); }
    .sitem .sub { color: var(--yaac-muted); font-size: 11px; margin-top: 2px; }
    .card { border: 1px solid var(--yaac-border); border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; background: var(--yaac-surface); }
    .card.act { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .card h4 { margin: 0; font-size: 14px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 12px; align-items: start; }
    .sw { display: inline-block; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--yaac-border); flex: none; }
    button.sw { padding: 0; height: 22px; width: 22px; }
    button.sw.cur { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    .favs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .wheelrow { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .wheel { position: relative; width: var(--sz, 140px); height: var(--sz, 140px); border-radius: 50%; touch-action: none; cursor: crosshair; flex: none;
      background: radial-gradient(circle closest-side, #fff, rgba(255,255,255,0)), conic-gradient(from 90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
    .wheel .mk { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px #000, inset 0 0 0 1px #000; pointer-events: none; }
    .cyc { display: flex; flex-direction: column; gap: 6px; padding-left: 8px; border-left: 3px solid var(--yaac-border); }
    .cyc .item { display: flex; gap: 6px; align-items: flex-start; }
    .plot { width: 100%; max-height: 260px; touch-action: none; user-select: none; background: var(--yaac-surface-2); border-radius: 8px; }
    .plot .axis { stroke: var(--yaac-border); stroke-width: 1; }
    .plot text { fill: var(--yaac-muted); font-size: 10px; }
    .plot .line { fill: none; stroke: var(--yaac-accent); stroke-width: 2; }
    .plot .pt { stroke: var(--yaac-text); stroke-width: 1.5; cursor: grab; }
    .plot .pt.sel { stroke: var(--yaac-accent); stroke-width: 3; }
    .auto { display: flex; flex-direction: column; gap: 4px; }
    .auto label { display: flex; gap: 6px; align-items: center; justify-content: space-between; font-size: 12px; color: var(--yaac-muted); }
    h3 { margin: 4px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
    .badge { display: inline-block; padding: 0 6px; border-radius: 8px; font-size: 10px; background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); }
    .probs { max-height: 60px; overflow: auto; flex: 1 1 100%; }
    @media (max-width: 800px) {
      .win { width: 100%; height: 100%; border-radius: 0; }
      .main { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .left { border-right: 0; border-bottom: 1px solid var(--yaac-border); max-height: 38vh; }
      .cards { grid-template-columns: 1fr; }
    }
    @media (pointer: coarse) {
      input[type="text"], input[type="number"], select { font-size: 16px; height: 40px; }
      button { min-height: 38px; }
      button.sw { min-height: 30px; width: 30px; height: 30px; }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.timer = setInterval(() => this.throttles.get(this.active)?.refresh(), PREVIEW_REFRESH_MS);
    this.addEventListener("pointerdown", this.onBackdrop);
    void this.ensurePlans();
  }

  disconnectedCallback(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.removeEventListener("pointerdown", this.onBackdrop);
    this.releaseAll();
    super.disconnectedCallback();
  }

  private onBackdrop = (e: PointerEvent) => {
    if (e.composedPath()[0] === this) this.dispatchEvent(new CustomEvent("close"));
  };

  protected willUpdate(): void {
    if (this.opened) return;
    this.opened = true;
    const set = parseSet(this.scenes, this.auto);
    this.bad = set === null;
    this.draft = set ? normalizeShort(set) : null;
    this.selId = this.draft?.scenes[0]?.id ?? 0;
    this.livePreview = this.live && !!this.preview;
  }

  protected updated(): void {
    if (this.loadedFor !== this.targets) void this.ensurePlans();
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

  private edit(next: SceneSet, lamp?: string, level?: PreviewLevel | null): void {
    this.draft = next;
    if (lamp) this.show(lamp, level);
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
    this.selId = id;
  }

  // -- list ------------------------------------------------------------------------------------------------

  private renderList(set: SceneSet) {
    return html`<div class="row">
        <button type="button" @click=${() => this.addNew(set)}>+ ${t("Scene")}</button>
        <span class="muted">${t("{n} scenes, {m} lamps", { n: set.scenes.length, m: this.lamps().length })}</span>
      </div>
      <div class="slist">
        ${set.scenes.map((s, i) => {
          const sum = sceneSummary(s);
          const prio = s.prio ?? DEFAULT_PRIO[s.kind];
          return html`<div class="sitem ${s.id === this.selId ? "sel" : ""}" tabindex="0" @click=${() => this.selectScene(s.id)}
              @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this.selectScene(s.id)}>
            <div class="t"><span class="name">${s.name || `#${s.id}`}</span><span class="tag">${KIND_LABEL[s.kind]?.() ?? s.kind}</span></div>
            <div class="sub">${t("{n} lamps", { n: sum.lamps })}${prio !== undefined ? ` · ${t("priority")} ${prio}` : ""}${sum.yields ? ` · ${t("{n} may be overridden", { n: sum.yields })}` : ""}</div>
            ${s.id === this.selId
              ? html`<div class="row" style="margin-top:6px" @click=${(e: Event) => e.stopPropagation()}>
                  <button type="button" class="icon" title=${t("Move up")} aria-label=${t("Move up")} ?disabled=${i === 0} @click=${() => this.edit(moveScene(set, i, -1))}>↑</button>
                  <button type="button" class="icon" title=${t("Move down")} aria-label=${t("Move down")} ?disabled=${i === set.scenes.length - 1} @click=${() => this.edit(moveScene(set, i, 1))}>↓</button>
                  <button type="button" title=${t("Duplicate scene")} @click=${() => this.duplicate(set, s.id)}>${t("Duplicate")}</button>
                  <button type="button" title=${t("Remove scene")} @click=${() => this.dropScene(set, s.id)}>${t("Delete")}</button>
                </div>`
              : nothing}
          </div>`;
        })}
      </div>
      ${this.renderAuto(set)}`;
  }

  private addNew(set: SceneSet): void {
    const next = addScene(set);
    this.edit(next);
    this.selectScene(next.scenes[next.scenes.length - 1].id);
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
  }

  private renderAuto(set: SceneSet) {
    const autos = autoScenes(set);
    return html`<div class="auto"><h3>${t("Automatic scene per house mode")}</h3>
      ${HOUSE_MODES.map(
        (m) => html`<label>${HOUSE_LABEL[m]()}
          <select @change=${(e: Event) => this.edit(setAuto(set, m, Number((e.target as HTMLSelectElement).value)))}>
            <option value="0" ?selected=${(set.auto_scene[m] ?? 0) === 0}>${t("none")}</option>
            ${autos.map((a) => html`<option value=${a.id} ?selected=${set.auto_scene[m] === a.id}>${a.name || `#${a.id}`}</option>`)}
          </select></label>`,
      )}</div>`;
  }

  // -- selected scene --------------------------------------------------------------------------------------

  private renderScene(set: SceneSet, s: Scene, lamps: LampInfo[], learned: ReturnType<typeof learnedOf>) {
    const prio = s.prio ?? DEFAULT_PRIO[s.kind];
    return html`
      <div class="row">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" style="min-width:10em;flex:1 1 10em" aria-label=${t("Scene name")} .value=${s.name ?? ""}
          @change=${(e: Event) => this.edit(renameScene(set, s.id, (e.target as HTMLInputElement).value))} />
        <select aria-label=${t("Kind")} @change=${(e: Event) => { this.releaseAll(); this.edit(setKind(set, s.id, (e.target as HTMLSelectElement).value as Kind)); }}>
          ${KINDS.map((k) => html`<option value=${k} ?selected=${s.kind === k}>${KIND_LABEL[k]()}</option>`)}
        </select>
        ${s.kind !== "base"
          ? html`<label>${t("Priority")}<input type="number" step="1" .value=${prio === undefined ? "" : String(prio)} title=${t("Priority (empty: default of the kind)")}
              @change=${(e: Event) => {
                const v = (e.target as HTMLInputElement).value.trim();
                this.edit(setPrio(set, s.id, v === "" ? null : Number(v)));
              }} /></label>`
          : nothing}
        <span class="muted">#${s.id}</span>
      </div>
      ${s.kind === "time" ? this.renderTimeHead(set, s) : nothing}
      ${s.kind === "base" ? html`<div class="muted">${t("A base scene sends no claims; its lamp entries are ignored.")}</div>` : nothing}
      ${lamps.length === 0 ? html`<div class="muted">${t("No LAMP blocks among the targets yet; link them above.")}</div>` : nothing}
      <div class="cards">${lamps.map((l) => this.renderCard(set, s, l, learned))}</div>`;
  }

  private renderTimeHead(set: SceneSet, s: Scene) {
    const anchor = anchorOf(s);
    return html`<div class="row">
      <label>${t("Time axis")}
        <select @change=${(e: Event) => this.edit(setAnchor(set, s.id, (e.target as HTMLSelectElement).value as Anchor))}>
          ${ANCHORS.map((a) => html`<option value=${a} ?selected=${anchor === a}>${a === "clock" ? t("Clock time") : a === "sunset" ? t("Relative to sunset") : t("After a start trigger")}</option>`)}
        </select></label>
      ${anchor === "trigger"
        ? html`<label title=${t("The curve starts at the first rising edge of the START input inside this window, once per day.")}>${t("Start window from")}
            <input type="text" placeholder="00:00" style="width:5em" .value=${windowOf(s).from}
              @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...windowOf(s), from: (e.target as HTMLInputElement).value }))} /></label>
          <label>${t("to")}
            <input type="text" placeholder="24:00" style="width:5em" .value=${windowToSun(windowOf(s).to) ? "" : windowOf(s).to} ?disabled=${windowToSun(windowOf(s).to)}
              @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...windowOf(s), to: (e.target as HTMLInputElement).value }))} /></label>
          <label title=${t("Wire the sunrise to the RISE input of the manager.")}><input type="checkbox" .checked=${windowToSun(windowOf(s).to)}
            @change=${(e: Event) => this.edit(setWindow(set, s.id, { ...windowOf(s), to: (e.target as HTMLInputElement).checked ? "sunrise" : "" }))} /> ${t("until sunrise (RISE input)")}</label>`
        : nothing}
      <label>${t("Days")}<input type="text" placeholder="Mo-Fr" style="width:7em" .value=${typeof s.days === "string" ? s.days : ""}
        @change=${(e: Event) => this.edit(setSceneKey(set, s.id, "days", (e.target as HTMLInputElement).value.trim()))} /></label>
      <label><input type="checkbox" .checked=${s.active !== false} @change=${(e: Event) => this.edit(setSceneKey(set, s.id, "active", (e.target as HTMLInputElement).checked))} /> ${t("Active")}</label>
    </div>`;
  }

  private renderCard(set: SceneSet, s: Scene, l: LampInfo, learned: ReturnType<typeof learnedOf>) {
    const e = s.lamps[l.lamp];
    const curve = s.kind === "time";
    const card = cardOf(curve && isCurve(e) ? undefined : e);
    const state = e ? (isCurve(e) ? "level" : card.state) : "none";
    const cur = l.entity ? levelFromState(this.states[l.entity]) : null;
    const col = swatch(e);
    const setState = (st: "none" | "off" | "level") => {
      if (curve) {
        this.edit(setCellState(set, s.id, l.lamp, st === "level" ? "curve" : st), l.lamp, st === "off" ? { bri: 0 } : null);
        this.pick = null;
      } else {
        const fresh = setCellState(set, s.id, l.lamp, st);
        this.edit(fresh, l.lamp, previewLevel(fresh.scenes.find((x) => x.id === s.id)?.lamps[l.lamp]));
      }
    };
    return html`<div class="card ${this.active === l.lamp ? "act" : ""}" @pointerdown=${() => this.activate(s, l.lamp)} @focusin=${() => this.activate(s, l.lamp)}>
      <h4>${col ? html`<span class="sw" style="background:${col}"></span>` : nothing}${l.name}
        ${l.known ? nothing : html`<span class="err">${t("This lamp is not among the targets")}</span>`}
        ${isLearned(learned, s.id, l.lamp) ? html`<span class="badge" title=${levelText(learned[String(s.id)]?.[l.lamp] as Level)}>${t("learned")}</span>` : nothing}
        ${isLearned(learned, s.id, l.lamp) && this.clearLearned
          ? html`<button type="button" @click=${() => void this.clearLearned!(s.id, l.lamp)}>${t("Reset learned")}</button>` : nothing}</h4>
      <div class="row">
        <span class="seg">
          <button type="button" class=${state === "none" ? "on" : ""} @click=${() => setState("none")}>${t("Not in scene")}</button>
          <button type="button" class=${state === "off" ? "on" : ""} @click=${() => setState("off")}>${t("Off")}</button>
          <button type="button" class=${state === "level" ? "on" : ""} @click=${() => setState("level")}>${curve ? t("Curve") : t("Level")}</button>
        </span>
        ${s.kind === "base" ? nothing : html`<button type="button" ?disabled=${!cur} title=${cur ? t("Take the lamp's current brightness and colour") : t("The lamp's state is not available (no entity or unavailable)")}
          @click=${() => cur && this.likeNow(set, s, l.lamp, cur)}>${t("Like now")}</button>`}
      </div>
      ${state === "off" ? html`<div class="muted">${t("The scene switches the lamp off.")}</div>` : nothing}
      ${state === "none" ? html`<div class="muted">${t("The lamp is not touched by this scene.")}</div>` : nothing}
      ${curve && e && isCurve(e) ? this.renderCurve(set, s, l, cur) : nothing}
      ${!curve && state === "level" ? this.renderLevel(set, s, l, card) : nothing}
      ${!curve && (state === "off" || state === "level") && s.kind === "manual"
        ? html`<div class="row"><label title=${t("An automatic scene (for example motion) of any manager wins over this lamp while it is active; afterwards this level returns.")}>
            <input type="checkbox" .checked=${card.yield} @change=${(ev: Event) => this.setCardOf(set, s, l.lamp, patchCard(card, { yield: (ev.target as HTMLInputElement).checked }))} /> ${t("Automation may override")}</label></div>`
        : nothing}
    </div>`;
  }

  /** The card of a lamp was touched: it is the one that is previewed. */
  private activate(s: Scene, lamp: string): void {
    if (this.active === lamp) return;
    const e = s.lamps[lamp];
    this.active = lamp;
    if (s.kind === "time") this.show(lamp, this.pick?.lamp === lamp ? pointLevel(isCurve(e) ? e.curve[this.pick.i] : undefined) : null);
    else this.show(lamp, previewLevel(e));
  }

  private setCardOf(set: SceneSet, s: Scene, lamp: string, card: Card): void {
    this.edit(setCard(set, s.id, lamp, card), lamp, previewLevel(card));
  }

  private likeNow(set: SceneSet, s: Scene, lamp: string, cur: Level): void {
    if (s.kind === "time") {
      const e = s.lamps[lamp];
      if (!isCurve(e) || !this.pick || this.pick.lamp !== lamp) return;
      const p = e.curve[this.pick.i];
      if (!p) return;
      let next = movePoint(set, s.id, lamp, this.pick.i, null, p.bri === null ? null : cur.bri);
      next = setPointColour(next, s.id, lamp, this.pick.i, colourOf(cur));
      this.edit(next, lamp, pointLevel(pointAt(next, s.id, lamp, this.pick.i)));
      return;
    }
    const old = cardOf(s.lamps[lamp]);
    const card = patchCard(old, { state: cur.bri === 0 ? "off" : "level", bri: cur.bri || old.bri, colour: cur.bri === 0 ? old.colour : colourOf(cur) });
    this.setCardOf(set, s, lamp, card);
  }

  // -- level card ------------------------------------------------------------------------------------------

  private renderLevel(set: SceneSet, s: Scene, l: LampInfo, card: Card) {
    const num = (e: Event) => Number((e.target as HTMLInputElement).value);
    const put = (patch: Partial<Card>) => this.setCardOf(set, s, l.lamp, patchCard(card, patch));
    const fade = (key: "up_s" | "down_s", label: string) => html`<label>${label}
      <input type="number" min="0" step="any" placeholder=${t("lamp default")} .value=${card[key] === undefined ? "" : String(card[key])}
        @change=${(e: Event) => {
          const v = (e.target as HTMLInputElement).value.trim();
          put({ [key]: v === "" || !Number.isFinite(Number(v)) ? undefined : Math.max(0, Number(v)) });
        }} /> s</label>`;
    const favs = this.favs[l.entity] ?? [];
    return html`
      <div class="row"><label style="flex:1 1 100%">${t("Brightness")}
        <input type="range" min="0" max="100" .value=${String(card.bri)} @input=${(e: Event) => put({ bri: num(e) })} />
        <input type="number" min="1" max="100" step="1" .value=${String(card.bri)} @change=${(e: Event) => put({ bri: Math.max(1, num(e)) })} /> %</label></div>
      ${card.cycle
        ? nothing
        : this.renderColour(card.colour, (c) => put({ colour: c }), true, favs)}
      <div class="row"><label><input type="checkbox" .checked=${!!card.cycle}
        @change=${(e: Event) => this.setCardOf(set, s, l.lamp, (e.target as HTMLInputElement).checked ? startCycle(card) : patchCard(card, { cycle: null }))} /> ${t("Colour cycle")}</label></div>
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
        <label>${t("Seconds per colour")}<input type="number" min="5" step="1" .value=${String(card.period_s ?? 30)}
          @change=${(e: Event) => apply((x) => setCyclePeriod(x, Number((e.target as HTMLInputElement).value)))} /></label>
      </div>
    </div>`;
  }

  // -- colour editor ---------------------------------------------------------------------------------------

  /** Mode buttons, wheel / temperature slider / rgb and the recent colours of one colour. */
  private renderColour(colour: Colour | null, change: (c: Colour | null) => void, allowNone: boolean, favs: Colour[], size = 140) {
    const mode = modeOf(colour);
    const to = (m: ColourMode) => {
      if (m === mode) return;
      if (m === "none") change(null);
      else if (m === "ct") change({ ct: 2700 });
      else if (m === "hs") change(colour && "rgb" in colour ? { hs: rgbToHs(colour.rgb) } : { hs: [30, 80] });
      else change(colour && "hs" in colour ? { rgb: hsToRgb(colour.hs[0], colour.hs[1]) } : { rgb: [255, 255, 255] });
    };
    return html`<div style="display:flex;flex-direction:column;gap:6px">
      <span class="seg">
        ${allowNone ? html`<button type="button" class=${mode === "none" ? "on" : ""} @click=${() => to("none")}>${t("Lamp colour")}</button>` : nothing}
        <button type="button" class=${mode === "ct" ? "on" : ""} @click=${() => to("ct")}>${t("White")}</button>
        <button type="button" class=${mode === "hs" ? "on" : ""} @click=${() => to("hs")}>${t("Colour wheel")}</button>
        <button type="button" class=${mode === "rgb" ? "on" : ""} @click=${() => to("rgb")}>RGB</button>
      </span>
      ${colour && "ct" in colour
        ? html`<div class="row"><input type="range" class="ct" min="1500" max="6500" step="50" style="--ct0:${ctColor(1500)};--ct1:${ctColor(6500)}" .value=${String(colour.ct)}
              @input=${(e: Event) => change({ ct: Number((e.target as HTMLInputElement).value) })} />
            <input type="number" min="1000" max="20000" step="50" .value=${String(colour.ct)} @change=${(e: Event) => change({ ct: Number((e.target as HTMLInputElement).value) })} /> K</div>`
        : nothing}
      ${colour && "hs" in colour ? this.renderWheel(colour.hs, (hs) => change({ hs }), size) : nothing}
      ${colour && "rgb" in colour
        ? html`<div class="row"><input type="color" .value=${rgbHex(colour.rgb)} @input=${(e: Event) => {
            const h = (e.target as HTMLInputElement).value;
            change({ rgb: [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] });
          }} /><span class="muted">${rgbHex(colour.rgb)}</span></div>`
        : nothing}
      ${favs.length
        ? html`<div class="favs" title=${t("Recent colours of this lamp")}><span class="muted">${t("Recent")}</span>
            ${favs.map((f) => html`<button type="button" class="sw ${sameColour(f, colour) ? "cur" : ""}" style="background:${colourCss(f, ctColor)}" aria-label=${t("Use this colour")}
              title=${t("Use this colour")} @click=${() => change(f)}></button>`)}</div>`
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
        @pointerdown=${(e: PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); at(e); }}
        @pointermove=${(e: PointerEvent) => { if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) at(e); }}>
        <span class="mk" style="left:${r + pos.x}px;top:${r + pos.y}px;background:${rgbHex(hsToRgb(hs[0], hs[1]))}"></span>
      </div>
      <div class="row" style="flex-direction:column;align-items:flex-start">
        <label>${t("Hue")}<input type="number" min="0" max="360" .value=${String(Math.round(hs[0]))} @change=${(e: Event) => change([Number((e.target as HTMLInputElement).value), hs[1]])} />°</label>
        <label>${t("Saturation")}<input type="number" min="0" max="100" .value=${String(Math.round(hs[1]))} @change=${(e: Event) => change([hs[0], Number((e.target as HTMLInputElement).value)])} />%</label>
      </div>
    </div>`;
  }

  // -- time curve ------------------------------------------------------------------------------------------

  private renderCurve(set: SceneSet, s: Scene, l: LampInfo, cur: Level | null) {
    const e = s.lamps[l.lamp];
    if (!isCurve(e)) return nothing;
    const anchor = anchorOf(s);
    const [x0, x1] = viewRange(e.curve, anchor);
    const iw = PW - PAD.l - PAD.r;
    const ih = PH - PAD.t - PAD.b;
    const X = (tt: number) => PAD.l + ((tt - x0) / (x1 - x0)) * iw;
    const Y = (b: number) => PAD.t + ih - (b / 100) * ih;
    const unX = (px: number) => x0 + ((px - PAD.l) / iw) * (x1 - x0);
    const step = (x1 - x0) > 720 ? 180 : (x1 - x0) > 240 ? 60 : (x1 - x0) > 90 ? 30 : 10;
    const ticks: number[] = [];
    for (let v = Math.ceil(x0 / step) * step; v <= x1; v += step) ticks.push(v);
    const sel = this.pick?.lamp === l.lamp ? this.pick.i : -1;
    const local = (ev: PointerEvent) => {
      const svgEl = (ev.currentTarget as Element).closest("svg") as SVGSVGElement;
      const b = svgEl.getBoundingClientRect();
      return { x: ((ev.clientX - b.left) / b.width) * PW, y: ((ev.clientY - b.top) / b.height) * PH };
    };
    const moveTo = (i: number, ev: PointerEvent) => {
      const p = local(ev);
      const next = movePoint(set, s.id, l.lamp, i, unX(p.x), 100 - ((p.y - PAD.t) / ih) * 100);
      this.edit(next, l.lamp, pointLevel(pointAt(next, s.id, l.lamp, i)));
    };
    const bg = (ev: MouseEvent) => {
      const svgEl = ev.currentTarget as SVGSVGElement;
      const b = svgEl.getBoundingClientRect();
      const px = ((ev.clientX - b.left) / b.width) * PW;
      const py = ((ev.clientY - b.top) / b.height) * PH;
      const r = addPoint(set, s.id, l.lamp, unX(px), 100 - ((py - PAD.t) / ih) * 100);
      if (r) {
        this.pick = { lamp: l.lamp, i: r.index };
        this.edit(r.set, l.lamp, pointLevel(pointAt(r.set, s.id, l.lamp, r.index)));
      }
    };
    const p = sel >= 0 ? e.curve[sel] : undefined;
    return html`
      <svg class="plot" viewBox="0 0 ${PW} ${PH}" @dblclick=${bg} role="img" aria-label=${t("Curve of the lamp over the time axis")}>
        ${[0, 50, 100].map((b) => svg`<line class="axis" x1=${PAD.l} x2=${PW - PAD.r} y1=${Y(b)} y2=${Y(b)}></line><text x=${PAD.l - 4} y=${Y(b) + 3} text-anchor="end">${b}</text>`)}
        ${ticks.map((v) => svg`<line class="axis" x1=${X(v)} x2=${X(v)} y1=${PAD.t} y2=${PH - PAD.b}></line><text x=${X(v)} y=${PH - 8} text-anchor="middle">${timeText(v, anchor)}</text>`)}
        <path class="line" transform="translate(${PAD.l} ${PAD.t})" d=${curvePath(e.curve, x0, x1, iw, ih)}></path>
        ${e.curve.map((q, i) => svg`<circle class="pt ${i === sel ? "sel" : ""}" cx=${X(q.t)} cy=${Y(drawBri(e.curve, i))} r="9"
          fill=${q.bri === null ? "none" : colourCss(colourOf(q), ctColor) === "transparent" ? "var(--yaac-surface)" : colourCss(colourOf(q), ctColor)}
          stroke-dasharray=${q.bri === null ? "3 2" : ""}
          @dblclick=${(ev: Event) => ev.stopPropagation()}
          @pointerdown=${(ev: PointerEvent) => {
            ev.stopPropagation();
            (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
            this.drag = { lamp: l.lamp, i, pid: ev.pointerId };
            this.pick = { lamp: l.lamp, i };
            this.active = l.lamp;
            this.show(l.lamp, pointLevel(q));
          }}
          @pointermove=${(ev: PointerEvent) => { if (this.drag && this.drag.pid === ev.pointerId && this.drag.i === i) moveTo(i, ev); }}
          @pointerup=${() => (this.drag = null)}></circle>`)}
      </svg>
      <div class="muted">${t("Drag a point; double-click the plot to add one.")}</div>
      ${p ? this.renderPoint(set, s, l, sel, anchor, cur) : html`<div class="muted">${t("Select a point to edit its time, brightness and colour.")}</div>`}`;
  }

  private renderPoint(set: SceneSet, s: Scene, l: LampInfo, i: number, anchor: Anchor, _cur: Level | null) {
    const e = s.lamps[l.lamp];
    if (!isCurve(e)) return nothing;
    const p = e.curve[i];
    const [lo, hi] = T_RANGE[anchor];
    const favs = this.favs[l.entity] ?? [];
    const lev = (n: SceneSet, k: number) => pointLevel(pointAt(n, s.id, l.lamp, k));
    return html`<div style="display:flex;flex-direction:column;gap:8px">
      <div class="row">
        <label>${anchor === "clock" ? t("Time") : anchor === "trigger" ? t("Minutes after the start") : t("Minutes from sunset")}
          <input type="text" style="width:7em" ?disabled=${p.at !== undefined && anchor !== "clock"} .value=${timeText(p.t, anchor)} title=${`${timeText(lo, anchor)} .. ${timeText(hi, anchor)}`}
            @change=${(ev: Event) => {
              const v = parseTimeText((ev.target as HTMLInputElement).value, anchor);
              if (v !== null) { const n = movePoint(set, s.id, l.lamp, i, v, null); this.edit(n, l.lamp, lev(n, i)); }
              else (ev.target as HTMLInputElement).value = timeText(p.t, anchor);
            }} /></label>
        ${anchor === "sunset"
          ? html`<label title=${t("The point is at this clock time every day, whatever the sunset is.")}><input type="checkbox" .checked=${p.at !== undefined}
              @change=${(ev: Event) => { const n = setPointClock(set, s.id, l.lamp, i, (ev.target as HTMLInputElement).checked ? "22:00" : null); this.edit(n, l.lamp, lev(n, i)); }} /> ${t("Clock time")}</label>
            ${p.at !== undefined
              ? html`<input type="text" style="width:5em" aria-label=${t("Clock time")} .value=${p.at}
                  @change=${(ev: Event) => { const n = setPointClock(set, s.id, l.lamp, i, (ev.target as HTMLInputElement).value); this.edit(n, l.lamp, lev(n, i)); }} />`
              : nothing}`
          : nothing}
        <label>${t("Brightness")}<input type="number" min="0" max="100" step="1" ?disabled=${typeof p.bri !== "number"} .value=${typeof p.bri === "number" ? String(p.bri) : ""}
          @change=${(ev: Event) => { const n = movePoint(set, s.id, l.lamp, i, null, Number((ev.target as HTMLInputElement).value)); this.edit(n, l.lamp, lev(n, i)); }} /> %</label>
        ${i === 0
          ? html`<label><input type="checkbox" .checked=${p.bri === null} @change=${(ev: Event) => {
              const on = (ev.target as HTMLInputElement).checked;
              const e2 = structuredClone(set);
              const pt = (e2.scenes.find((x) => x.id === s.id)!.lamps[l.lamp] as { curve: { bri: number | null; ct?: number; hs?: unknown; rgb?: unknown }[] }).curve[0];
              if (on) { pt.bri = null; delete pt.ct; delete pt.hs; delete pt.rgb; } else if (pt.bri === null) pt.bri = 50;
              this.edit(e2, l.lamp, lev(e2, 0));
            }} /> ${t("Start from the current level")}</label>`
          : nothing}
        ${p.bri !== null
          ? html`<label title=${t("Only the colour changes; the lamp keeps its brightness and is not switched on.")}><input type="checkbox" .checked=${p.bri === KEEP}
              @change=${(ev: Event) => { const n = setPointKeep(set, s.id, l.lamp, i, (ev.target as HTMLInputElement).checked); this.edit(n, l.lamp, lev(n, i)); }} /> ${t("Keep brightness")}</label>`
          : nothing}
        <button type="button" ?disabled=${e.curve.length <= 2} @click=${() => { this.pick = null; this.edit(removePoint(set, s.id, l.lamp, i), l.lamp, null); }}>${t("Remove point")}</button>
      </div>
      ${p.bri === null
        ? nothing
        : this.renderColour(colourOf(p), (c) => { const n = setPointColour(set, s.id, l.lamp, i, c); this.edit(n, l.lamp, lev(n, i)); }, true, favs, 120)}
    </div>`;
  }

  // -- main ------------------------------------------------------------------------------------------------

  private save(set: SceneSet): void {
    this.releaseAll();
    this.dispatchEvent(new CustomEvent("save", { detail: { scenes: scenesText(set), auto_scene: autoText(set) } }));
  }

  private close(): void {
    this.releaseAll();
    this.dispatchEvent(new CustomEvent("close"));
  }

  render() {
    const set = this.draft;
    return html`<div class="win" role="dialog" aria-label=${t("Scene editor")} @pointerdown=${(e: Event) => e.stopPropagation()}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this.close()}>
      <header>
        <h2>${t("Scene editor")}</h2>
        <button type="button" class="icon" aria-label=${t("Close")} @click=${() => this.close()}>✕</button>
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
        <button type="button" @click=${() => this.close()}>${t("Cancel")}</button>
        <button type="button" class="primary" ?disabled=${!set || problems(set).length > 0} @click=${() => set && this.save(set)}>${t("Save")}</button>
      </footer>
    </div>`;
  }

  private renderProblems(set: SceneSet) {
    const p = problems(set);
    return p.length ? html`<div class="err probs">${p.map((x) => html`<div>${x}</div>`)}</div>` : nothing;
  }

  private renderMain(set: SceneSet) {
    const sel = set.scenes.find((s) => s.id === this.selId);
    const lamps = this.lamps();
    const learned = learnedOf(this.status);
    return html`<div class="main">
      <div class="left">${this.renderList(set)}</div>
      <div class="right">
        ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
        ${sel ? this.renderScene(set, sel, lamps, learned) : html`<div class="muted">${t("Add a scene to start.")}</div>`}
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
