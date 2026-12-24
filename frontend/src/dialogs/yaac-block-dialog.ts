/** Parameter dialog generated from the catalog: params, input constants, entity picker and comment. */

import { defineOnce } from "../define";
import { serverText, t } from "../i18n";
import { html, nothing } from "lit";
import { typeName } from "../model/type-label";
import { property, state } from "lit/decorators.js";
import { attributeNames, entityRole, forecastWarning, type HassStates } from "../model/entities";
import { parseDuration } from "../model/duration";
import { fieldApplies, formatValue, paramFields, parseField, parseNumber, type ParamField } from "../model/params";
import { portLabel } from "../model/geometry";
import { dataText, loadYaml, parseData } from "../model/data-text";
import { isInstance } from "../model/block-types";
import { docUrl, hasDoc, openDoc } from "../model/block-doc";
import { N_INPUTS, type BlockData, type CatalogEntry, type CfgSchema, type ExposeMeta, type HandEntry, type PlanData, type Value } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";
import "./yaac-entity-picker";
import "../widgets/yaac-combo";
import "../widgets/yaac-scale-chart";
import type { CalendarApi } from "../model/calendar-events";
import type { ScaleCfg } from "../model/scale";
import "../widgets/yaac-curve-editor";
import { canRedo, canUndo, historyKey, HistoryTracker } from "../model/dialog-history";
import "../widgets/yaac-blinds-editor";
import "../widgets/yaac-calendar-editor";
import type { YaacDatePlanEditor } from "../widgets/yaac-date-plan-editor";
import "../widgets/yaac-date-plan-editor";
import { listProblems, parseEvents } from "../model/date-plan";
import "../widgets/yaac-central-targets";
import "../widgets/yaac-scene-editor";
import "../widgets/yaac-scene-window";
import type { PreviewLevel } from "../model/scene-card";
import { LIGHT_SCENE_MGR } from "../model/scenes";
import { centralDomain, type CentralCandidate } from "../model/central";
import { blindProblems, blindRows, BLINDS, profileProblems, profileRows, textProblems, textRows } from "../model/blinds";
import { parsePoints } from "../model/curve";
import { flatCurve, isLearnCurve, learnAtPort, learnSlots, parseLearnCurve, shownCurve } from "../model/learn-curve";
import { DAY_PRESETS, formatProgram, parseProgram, sortProgram, timeInputValue, valueHint, type ProgramRow } from "../model/program";
import {
  addPort,
  BUNDLE_CHOICE,
  choicePatch,
  codeEntry,
  codeWithNewPort,
  renameInCode,
  withHeader,
  codeLength,
  defaultText,
  editPorts,
  effectiveLimits,
  errorLines,
  fitLimits,
  limitDeviations,
  limitProblems,
  movePort,
  needsLimitConfirm,
  parseDefault,
  portMap,
  portProblems,
  removePort,
  runtimeDeviations,
  setPort,
  softLimit,
  storedPorts,
  typeChoice,
  type EditPort,
  type InvalidMode,
  type Side,
} from "../model/code-block";
import { scalar, type PortMap } from "../model/code-edit";
import {
  CHANNELS,
  channelMax,
  contrastText,
  hexToRgb,
  mixerChannels,
  mixSpec,
  parseChannelText,
  RGBWW,
  rgbPart,
  rgbToHex,
  setChannel,
  setHex,
  swatchColor,
  swatchLabel,
  type Channel,
  type MixerRaw,
  type MixSpec,
} from "../model/color";
import type { CodePolicyInfo } from "../api/api";
import type { YaacCodeEditor } from "./yaac-code-editor";
import "./yaac-code-editor";
import { WEBHOOK, webhookUrl } from "../model/webhook";
import { blockHelp, helpRows, type HelpPort } from "../model/block-help";
import { helpStyles } from "./help-styles";
import "../widgets/yaac-facade-view";
import { getShowAdvanced, hiddenCount, isAdvanced, setShowAdvanced, simpleKeys, visibleKeys } from "../model/advanced";
import { baseValue, CFG, cfgEntry, cfgGroups, consumerGroups, settingDefault, settingKeys, deviation, groupDeviations, KIND, kindTitle, PRESET, presetTitle, schemaOf, type Deviation } from "../model/cfg";
import { FACADE, GEOMETRY, geometryFromRaw, nextWindow, parseWindows, windowLabel, windowProblems, windowsText, WINDOW_KEYS, type FacadeWindow, type WindowKey } from "../model/facade";

type Ports = { in: EditPort[]; out: EditPort[] };

/** Labels of the code block limits. */
const LIMIT_LABELS: Record<string, () => string> = {
  time_ms: () => t("Time per run [ms]"),
  strikes: () => t("Slow runs in a row before switching off"),
  off_ms: () => t("Switch off at once above [ms]"),
  loops: () => t("Loop iterations and calls per run"),
  chars: () => t("Code length [characters]"),
  ports: () => t("Inputs and outputs (each)"),
};

const INVALID_LABELS: Record<string, () => string> = {
  skip: () => t("skip the run (outputs invalid)"),
  none: () => t("run with None"),
  last: () => t("last valid value"),
  default: () => t("default value"),
};

const PORT_PROBLEMS: Record<string, () => string> = {
  name: () => t("A Python name, not starting with _ and not reserved"),
  twice: () => t("Name used twice"),
  default: () => t("Default does not fit the type"),
};

export interface BlockDialogResult {
  id: string;
  params: Record<string, Value>;
  comment: string;
  expose: Record<string, ExposeMeta>;
  hand: Record<string, HandEntry>;
  /** Block type sheets: the params offered as type parameters (param -> label). */
  tparams?: Record<string, string>;
  /** Only set for blocks with a state (catalog ``retain``). */
  retain?: boolean;
  /** Code blocks: old port name -> new name (null = removed), so wires follow. */
  portMap?: PortMap;
}

export class YaacBlockDialog extends YaacDialogBase {
  @property({ attribute: false }) block!: BlockData;
  @property({ attribute: false }) entry!: CatalogEntry;
  /** Inputs driven by a wire (their constant is shown disabled). */
  @property({ attribute: false }) wired: Set<string> = new Set();
  /** Known page reference names (suggestions for REF blocks). */
  @property({ attribute: false }) refNames: string[] = [];
  @property({ attribute: false }) states: HassStates = {};
  /** Home Assistant address for webhook URLs (empty: the page's origin). */
  @property({ attribute: false }) baseUrl = "";
  /** Checks a new block id (null = ok); missing = id not editable (online mode). */
  @property({ attribute: false }) idError?: (id: string) => string | null;
  /** Live values of the block inputs (online mode). */
  @property({ attribute: false }) liveInputs: Record<string, number | undefined> = {};
  /** Live values of the block outputs (online mode; e.g. the learned curves of SETPOINT_LEARN). */
  @property({ attribute: false }) liveOutputs: Record<string, Value | undefined> = {};
  /** Offer "Save as block type" (areas) and "Edit block type" (instances); off in online mode. */
  @property({ type: Boolean }) typeActions = false;
  /** The block is inside a block type: its params can be offered as type parameters. */
  @property({ type: Boolean }) typeSheet = false;
  /** Code blocks: integration options and the server check (``yaac/code/check``). */
  @property({ attribute: false }) codePolicy: CodePolicyInfo | null = null;
  @property({ attribute: false }) codeCheck?: (params: Record<string, Value>) => Promise<{ errors: string[] }>;
  /** Home Assistant location (FACADE sun preview); null = unknown. */
  @property({ attribute: false }) site: { lat: number; lon: number } | null = null;
  /** Block that reads a Settings block (``entry.cfg``): the schema of its kind (groups, defaults). */
  @property({ attribute: false }) cfgSchema?: CfgSchema;
  /** Id of the plan of the block (the central target selection leaves the block itself out of "also in"). */
  @property() planId = "";
  /** Loads the blocks a central block can address (``yaac/central/candidates``). */
  @property({ attribute: false }) centralLoad?: (domain: string, planId: string, blockId: string) => Promise<CentralCandidate[]>;

  /** CALENDAR: the websocket calls of the event editor and the quick-pick titles (house modes). */
  /** Loads a plan (the scene editor reads the LAMP blocks of its targets). */
  @property({ attribute: false }) planLoad?: (id: string) => Promise<PlanData>;
  /** LIGHT_SCENE_MGR, online: drops learned levels of the running block (scene / lamp narrow it down). */
  @property({ attribute: false }) sceneClearLearned?: (scene?: number, lamp?: string) => Promise<void>;
  /** LIGHT_SCENE_MGR scene editor window: live preview at a running LAMP, registry entry of a light, plan runs live, open the window at once (from the canvas button). */
  @property({ attribute: false }) scenePreview?: (plan: string, block: string, level: PreviewLevel | null) => Promise<void>;
  @property({ attribute: false }) regGet?: (entity: string) => Promise<unknown>;
  @property({ type: Boolean }) liveMode = false;
  /** The plan is locked: values are shown but nothing can be changed; "Unlock" asks the panel to lift the lock. */
  @property({ type: Boolean }) readOnly = false;
  @property({ type: Boolean }) openScenes = false;
  @state() private sceneWin = false;
  /** BLINDS editor: why Apply is blocked (an own-settings JSON that does not parse). */
  @state() private blindsReason = "";
  /** SCHEDULE: row whose day quick picks are shown. */
  @state() private progRow = -1;
  @property({ attribute: false }) calendarApi?: CalendarApi;
  @property({ attribute: false }) quickTitles: string[] = [];

  @state() private code = "";
  @state() private ports: Ports = { in: [], out: [] };
  @state() private limits: Record<string, string> = {};
  @state() private checkErrors: string[] | null = null;
  @state() private checking = false;
  @state() private confirmLimits = false;
  private portsBefore: Ports = { in: [], out: [] };

  @state() private raw: Record<string, string | boolean> = {};
  /** Curve params edited in this dialog (SETPOINT_LEARN): the editor shows them, not the live curve. */
  @state() private touchedCurves = new Set<string>();
  @state() private comment = "";
  @state() private blockId = "";
  @state() private expose: Record<string, ExposeMeta> = {};
  @state() private hand: Record<string, HandEntry> = {};
  @state() private retain = true;
  /** Params offered as type parameters (param -> label), only in a block type. */
  @state() private tp: Record<string, string> = {};
  /** Colour mixer: the hex text while it is typed (null = show the mixed colour). */
  @state() private hexDraft: string | null = null;
  @state() private copied = false;
  /** Help view ("?"): inputs, outputs and parameters with their descriptions. */
  @state() private help = false;
  /** FACADE: window cells while they are typed (``<row>:<key>`` -> text). */
  @state() private winDraft: Record<string, string> = {};
  /** Long descriptions (FACADE, CFG) start as two lines; a click shows them whole. */
  @state() private descOpen = false;
  /** The "Advanced" switch (one choice for the session, see model/advanced.ts). */
  @state() private showAdvanced = getShowAdvanced();
  private fields: ParamField[] = [];
  /** Undo/redo of the pending values (reset when the dialog opens); ``tick`` re-renders the buttons. */
  private tracker = new HistoryTracker("");
  @state() private tick = 0;

  static styles = [dialogStyles, helpStyles];

  connectedCallback(): void {
    super.connectedCallback();
    this.fields = paramFields(this.entry, this.block.params);
    const p = this.block.params;
    const raw = this.rawFrom(p);
    this.raw = raw;
    const json = this.fields.filter((f) => f.kind === "json" && Object.prototype.hasOwnProperty.call(p, f.key));
    if (this.fields.some((f) => f.kind === "json"))
      loadYaml()
        .then(() => {
          // show dicts as YAML once the parser is there (only fields the user has not edited yet);
          // the new raw object also re-checks YAML typed before the parser arrived
          const next = { ...this.raw };
          for (const f of json) if (next[f.key] === JSON.stringify(p[f.key])) next[f.key] = dataText(p[f.key]);
          const before = this.snapshot();
          this.raw = next;
          this.tracker.adopt(before, this.snapshot());
        })
        .catch(() => undefined); // offline chunk: JSON still works
    this.comment = this.block.comment ?? "";
    this.blockId = this.block.id;
    this.expose = structuredClone(this.block.expose ?? {});
    this.hand = structuredClone(this.block.hand ?? {});
    this.retain = this.block.retain !== false;
    this.tp = { ...(this.block.tparams ?? {}) };
    const info = this.entry.code;
    if (info) {
      this.code = String(p.code ?? this.entry.params.code ?? "");
      this.portsBefore = editPorts("ports" in p ? p : this.entry.params, info.reserved);
      this.ports = this.portsBefore;
      // a block with more ports or longer code than its limit (e.g. from before the default
      // went down to 4 ports) gets the limit raised instead of an error; stored on apply
      const lim = fitLimits(effectiveLimits(info, p.limits), this.ports, this.code);
      this.limits = Object.fromEntries(Object.entries(lim).map(([k, v]) => [k, String(v)]));
      for (const port of this.portsBefore.in) if (port.name in p) raw[port.name] = this.rawConst(port, p[port.name]);
      this.raw = raw;
    }
    this.blindsReason = "";
    this.addEventListener("keydown", this.onKey);
    this.renderRoot.addEventListener("input", this.onFieldInput);
    this.renderRoot.addEventListener("change", this.onEditEnd);
    this.renderRoot.addEventListener("edit-begin", this.onEditBegin);
    this.renderRoot.addEventListener("edit-end", this.onEditEnd);
    this.tracker.reset(this.snapshot());
  }

  /** The pending values the undo covers (code, ports and limits of code blocks have their own editors). */
  private snapshot(): string {
    return JSON.stringify([this.raw, [...this.touchedCurves], this.comment, this.blockId, this.expose, this.hand, this.retain, this.tp]);
  }

  private restore(snap: string): void {
    const [raw, touched, comment, blockId, expose, hand, retain, tp] = JSON.parse(snap);
    this.raw = raw;
    this.touchedCurves = new Set(touched);
    this.comment = comment;
    this.blockId = blockId;
    this.expose = expose;
    this.hand = hand;
    this.retain = retain;
    this.tp = tp;
    this.hexDraft = null;
    this.winDraft = {};
  }

  /** Text-like fields: their changes count as one step when the field is left or Enter is pressed. */
  private onFieldInput = (e: Event): void => {
    const el = e.target;
    if (el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(el.type))) this.tracker.begin();
  };

  private onEditBegin = (): void => this.tracker.begin();

  /** A native ``change`` or a widget's ``edit-end``: the running edit is one step. */
  private onEditEnd = (): void => {
    this.tracker.end(this.snapshot());
    this.tick++;
  };

  private doHistory(act: "undo" | "redo"): void {
    const snap = act === "undo" ? this.tracker.undo(this.snapshot()) : this.tracker.redo(this.snapshot());
    if (snap !== null) this.restore(snap);
    this.tick++;
  }

  protected updated(): void {
    super.updated();
    const before = this.tracker.history;
    this.tracker.change(this.snapshot());
    if (this.tracker.history !== before) this.tick++;
  }

  /** Dialog texts of the param fields for stored params (missing ones show the default). */
  private rawFrom(p: Record<string, Value>): Record<string, string | boolean> {
    const raw: Record<string, string | boolean> = {};
    for (const f of this.fields) {
      const has = Object.prototype.hasOwnProperty.call(p, f.key);
      const v = has ? p[f.key] : f.default;
      if (f.kind === "bool") raw[f.key] = !!v;
      else if (f.kind === "json") raw[f.key] = has ? dataText(v) : "";
      else if (f.kind === "optional") raw[f.key] = v === null || v === undefined ? "" : f.type === "BOOL" ? String(!!v) : formatValue(v);
      else if (f.kind === "number") raw[f.key] = has ? formatValue(v) : "";
      else raw[f.key] = String(v ?? "");
    }
    return raw;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation(); // keys in the dialog never reach the canvas (plan undo)
    const act = historyKey(e);
    if (act && !this.isTextField(e.composedPath()[0])) {
      // undo/redo of the pending values; text fields keep the browser's own undo
      e.preventDefault();
      this.doHistory(act);
      return;
    }
    if (e.key === "Escape") this.close();
    else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && e.composedPath().some((n) => n instanceof HTMLElement && (n.localName === "yaac-blinds-editor" || n.localName === "yaac-date-plan-editor"))) {
      // Enter inside the blinds form only ends the entry, it never applies and closes the dialog
      if (!(e.composedPath()[0] instanceof HTMLButtonElement)) e.preventDefault();
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || !this.multiline(e.composedPath()[0]))) {
      e.preventDefault();
      this.apply();
    }
  };

  private isTextField(target: EventTarget | undefined): boolean {
    return target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(target.type)) || (target instanceof HTMLElement && target.isContentEditable);
  }

  /** Enter inserts a line break here instead of applying (text areas, the code editor). */
  private multiline(target: EventTarget | undefined): boolean {
    return target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable);
  }

  /** Fields shown now: for code blocks the constants of the edited inputs. */
  private currentFields(): ParamField[] {
    if (this.entry.type === CFG) {
      // a setting left empty takes the preset's value: typing exactly that stores nothing
      const preset = String(this.raw[PRESET] ?? "");
      return this.fields.map((f) => (f.meta.group ? { ...f, default: baseValue(this.entry, preset, f.key) } : f));
    }
    if (!this.entry.code) return this.fields;
    const e = codeEntry(this.entry, { ports: storedPorts(this.ports) as unknown as Value });
    return paramFields(e, {}).filter((f) => f.input);
  }

  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  private wiredNow(): Set<string> {
    if (!this.entry.code) return this.wired;
    return new Set(this.ports.in.filter((p) => p.from !== undefined && this.wired.has(p.from)).map((p) => p.name));
  }

  private rawConst(port: EditPort, v: Value | undefined): string | boolean {
    if (port.type === "BOOL") return !!v;
    if (v === undefined || v === null) return "";
    return port.type === "DATA" ? JSON.stringify(v) : port.type === "TEXT" ? String(v) : formatValue(v);
  }

  private parsed() {
    return this.currentFields().map((f) => ({ f, r: isLearnCurve(this.entry, f.key) ? parseLearnCurve(String(this.rawOf(f)), String(f.default ?? "")) : this.isCurve(f) ? parsePoints(String(this.rawOf(f)), String(f.default)) : this.checkDatePlan(f, this.checkBlinds(f, parseField(f, this.rawOf(f)))) }));
  }

  /** DATE_PLAN: the events are checked like the engine (dates, times, count), so Apply is blocked while one is faulty. */
  private checkDatePlan(f: ParamField, r: ReturnType<typeof parseField>): ReturnType<typeof parseField> {
    if (this.entry.type !== "DATE_PLAN" || f.key !== "EVENTS") return r;
    const list = parseEvents(String(this.rawOf(f)));
    if (list === null) return { ok: false, error: t("Not valid JSON or YAML") };
    const problems = listProblems(list);
    return problems.length ? { ok: false, error: problems.join(" ") } : r;
  }

  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  private checkBlinds(f: ParamField, r: ReturnType<typeof parseField>): ReturnType<typeof parseField> {
    if (this.entry.type !== BLINDS || !r.ok || r.value === undefined) return r;
    const problems =
      f.key === "blinds"
        ? (() => {
            const rows = blindRows(JSON.stringify(r.value));
            return rows.ok ? blindProblems(rows.rows) : [t("Not valid JSON or YAML")];
          })()
        : f.key === "profiles"
          ? (() => {
              const rows = profileRows(JSON.stringify(r.value));
              return rows.ok ? profileProblems(rows.rows, this.cfgSchema) : [t("Not valid JSON or YAML")];
            })()
          : f.key === "texts"
            ? (() => {
              const rows = textRows(JSON.stringify(r.value));
              return rows.ok ? textProblems(rows.rows) : [t("Not valid JSON or YAML")];
            })()
          : [];
    return problems.length ? { ok: false, error: problems.join(" ") } : r;
  }

  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  private isCurve(f: ParamField): boolean {
    return this.entry.type === "INTERP" && f.key === "POINTS";
  }

  private apply(confirmed = false): void {
    if (this.readOnly) return;
    if (this.entry.type === "DATE_PLAN" && this.renderRoot.querySelector<YaacDatePlanEditor>("yaac-date-plan-editor")?.flush() === false) return;
    const res = this.parsed();
    if (res.some(({ r }) => !r.ok) || this.idProblem() || this.codeProblems()) return;
    const info = this.entry.code;
    const limits = info ? this.limitValues() : {};
    if (info && !confirmed && needsLimitConfirm(info, this.block.params.limits, limits)) {
      this.confirmLimits = true;
      return;
    }
    // input count of variadic blocks is changed on the canvas, not here
    const params: Record<string, Value> = N_INPUTS in this.block.params ? { [N_INPUTS]: this.block.params[N_INPUTS] } : {};
    if (info) {
      params.code = this.code;
      params.ports = storedPorts(this.ports) as unknown as Value;
      params.limits = limitDeviations(info, limits);
    }
    const wired = this.wiredNow();
    for (const { f, r } of res) {
      if (f.input && wired.has(f.key)) {
        // keep a constant hidden by a wire as it was
        if (f.key in this.block.params) params[f.key] = this.block.params[f.key];
      } else if (r.ok && r.value !== undefined) params[f.key] = f.kind === "text" && f.key === "PROGRAM" && typeof r.value === "string" ? sortProgram(r.value) : r.value;
    }
    const expose: Record<string, ExposeMeta> = {};
    for (const [port, m] of Object.entries(this.expose)) {
      const meta: ExposeMeta = {};
      if (m.name?.trim()) meta.name = m.name.trim();
      if (m.unit?.trim()) meta.unit = m.unit.trim();
      expose[port] = meta;
    }
    const hand: Record<string, HandEntry> = {};
    for (const [port, h] of Object.entries(this.hand)) if (h.on || h.ha) hand[port] = { on: h.on, value: h.value, ha: !!h.ha };
    const detail: BlockDialogResult = { id: this.blockId.trim(), params, comment: this.comment.trim(), expose, hand };
    if (this.entry.retain) detail.retain = this.retain;
    if (this.typeSheet) detail.tparams = this.tparamsNow();
    if (info) detail.portMap = portMap(this.ports, this.portsBefore);
    this.dispatchEvent(new CustomEvent("apply", { detail }));
  }

  private idProblem(): string | null {
    const id = this.blockId.trim();
    return id === this.block.id || !this.idError ? null : this.idError(id);
  }

  private renderId() {
    if (!this.idError || this.readOnly) return html`${this.block.id}`;
    const err = this.idProblem();
    return html`<input type="text" class="id ${err ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${err ?? t("Block id (click to rename)")} aria-label=${t("Block id (click to rename)")}
      @pointerdown=${(ev: Event) => ev.stopPropagation()} @input=${(ev: Event) => (this.blockId = (ev.target as HTMLInputElement).value)} />`;
  }

  private close(): void {
    this.dispatchEvent(new CustomEvent("close"));
  }

  private set(key: string, v: string | boolean): void {
    this.raw = { ...this.raw, [key]: v };
    if (isLearnCurve(this.entry, key)) this.touchedCurves = new Set([...this.touchedCurves, key]);
  }

  /** On commit, a duration like "15m" in a time-unit number field becomes the number in the field's unit. */
  private commitDuration(f: ParamField, e: Event): void {
    if (f.kind !== "number" && f.kind !== "optional") return;
    const input = e.target as HTMLInputElement;
    if (parseNumber(input.value) !== null) return;
    const n = parseDuration(input.value, f.meta.unit);
    if (n === null) return;
    input.value = formatValue(n);
    this.set(f.key, input.value);
  }

  private renderInput(f: ParamField, error: string | undefined) {
    const v = this.rawOf(f);
    const disabled = f.input && this.wiredNow().has(f.key);
    const text = (e: Event) => this.set(f.key, (e.target as HTMLInputElement).value);
    const combo = (e: CustomEvent<{ value: string }>) => this.set(f.key, e.detail.value);
    if (f.kind === "entity") {
      return html`<yaac-entity-picker .value=${String(v)} .states=${this.states} .entityRole=${entityRole(this.entry, f.key)}
        @change=${(e: CustomEvent<{ value: string }>) => this.set(f.key, e.detail.value)}></yaac-entity-picker>`;
    }
    if (f.kind === "bool") {
      return html`<label class="check"><input type="checkbox" .checked=${!!v} ?disabled=${disabled}
        @change=${(e: Event) => this.set(f.key, (e.target as HTMLInputElement).checked)} />${v ? t("1 (on)") : t("0 (off)")}</label>`;
    }
    if (f.kind === "choice") {
      return html`<select .value=${String(v)} @change=${text}>
        ${f.meta.options!.map((o) => html`<option value=${o} ?selected=${o === String(v)}>${t(o)}</option>`)}</select>`;
    }
    const fromCfg = this.entry.cfg && f.meta.group ? this.cfgPlaceholder(f) : null;
    if (f.kind === "optional" && f.type === "BOOL") {
      return html`<select .value=${String(v)} @change=${text}>
        <option value="" ?selected=${v === ""}>${fromCfg ?? t("empty: hold last value")}</option>
        <option value="false" ?selected=${v === "false"}>${t("0 (off)")}</option>
        <option value="true" ?selected=${v === "true"}>${t("1 (on)")}</option></select>`;
    }
    if ((this.entry.category === "ref" || this.entry.category === "jump") && f.key === "name") {
      return html`<yaac-combo placeholder=${this.entry.category === "jump" ? t("e.g. sun_shading") : t("e.g. setpoint_living")} .value=${String(v)} .options=${this.refNames} @change=${combo}></yaac-combo>`;
    }
    if (f.kind === "text" && f.meta.suggest?.length) {
      return html`<yaac-combo .value=${String(v)} .options=${f.meta.suggest} @change=${combo}></yaac-combo>`;
    }
    if (f.kind === "text" && f.key === "PROGRAM") {
      const rows = parseProgram(String(v));
      // rows keep their place while typing (the text is sorted when the dialog is confirmed)
      const save = (list: ProgramRow[]) => this.set(f.key, formatProgram(list, false));
      const put = (i: number, k: keyof ProgramRow, val: string) => save(rows.map((r, j) => (j === i ? { ...r, [k]: val } : r)));
      const cell = (i: number, k: keyof ProgramRow, ph: string, w: string) => html`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${w}" placeholder=${ph} aria-label=${k === "days" ? t("Days") : k === "value" ? t("Value") : t("Time")} .value=${rows[i][k]}
        @focus=${() => (this.progRow = i)} @change=${(e: Event) => put(i, k, (e.target as HTMLInputElement).value)} />`;
      const touch = matchMedia("(pointer: coarse)").matches;
      const timeCell = (i: number) => {
        const tv = touch ? timeInputValue(rows[i].time) : null;
        return tv === null
          ? cell(i, "time", "06:00", "4.5em")
          : html`<input type="time" style="width:6.5em" aria-label=${t("Time")} .value=${tv} @focus=${() => (this.progRow = i)}
              @change=${(e: Event) => put(i, "time", (e.target as HTMLInputElement).value)} />`;
      };
      return html`<div class="program">
        <div class="prow phead"><span style="width:7em">${t("Days")}</span><span style="width:6.5em">${t("Time")}</span><span>${t("Value")}</span></div>
        ${rows.map((r, i) => {
          const hint = valueHint(r.value);
          return html`<div class="prow">
            ${cell(i, "days", t("daily"), "7em")} ${timeCell(i)} = ${cell(i, "value", "0", "4em")}
            ${hint ? html`<span class="vhint">${hint === "on" ? t("On") : t("Off")}</span>` : nothing}
            <button type="button" title=${t("Delete row")} @click=${() => save(rows.filter((_, j) => j !== i))}>✕</button>
          </div>
          ${this.progRow === i
            ? html`<div class="prow chips">${DAY_PRESETS.map((d) => html`<button type="button" class=${r.days.trim() === d.days ? "on" : ""}
                @pointerdown=${(e: Event) => e.preventDefault()} @click=${() => put(i, "days", d.days)}>${d.days || t("daily")}</button>`)}</div>`
            : nothing}`;
        })}
        <button type="button" @click=${() => save([...rows, { days: "Mo-Fr", time: "12:00", value: "0" }])}>+ ${t("Switch point")}</button>
        ${error ? html`<input type="text" class="bad" .value=${String(v)} @input=${text} />` : nothing}
      </div>`;
    }
    if (f.kind === "text" && f.key === "attribute") {
      const entity = String(this.raw.entity_id ?? "");
      return html`<yaac-combo .value=${String(v)} placeholder=${t("empty = state")} .options=${attributeNames(this.states, entity)} @change=${combo}></yaac-combo>`;
    }
    const placeholder = fromCfg ??
      (f.kind === "optional" ? t("empty: hold last value") : f.kind === "number" || f.kind === "json" ? t("Default {value}", { value: formatValue(f.default) }) : "");
    if (f.kind === "json")
      return html`<textarea rows=${Math.min(10, Math.max(2, String(v).split("\n").length + 1))} spellcheck="false" class=${error ? "bad" : ""} .value=${String(v)} placeholder=${disabled ? t("wired") : placeholder}
        ?disabled=${disabled} @input=${text}></textarea>`;
    return html`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${error ? "bad" : ""} inputmode=${f.kind === "text" ? "text" : "decimal"}
      .value=${String(v)} placeholder=${disabled ? t("wired") : placeholder} ?disabled=${disabled} @input=${text} @change=${(e: Event) => this.commitDuration(f, e)} />`;
  }

  /** The type parameters as they are edited now: only params this block still has. */
  private tparamsNow(): Record<string, string> {
    const keys = new Set(this.fields.filter((f) => !f.input).map((f) => f.key));
    return Object.fromEntries(Object.entries(this.tp).filter(([k]) => keys.has(k)).map(([k, v]) => [k, v.trim()]));
  }

  /** Block type sheet: checkbox that offers the param to the instances, with its label. */
  private renderTypeParam(f: ParamField) {
    const on = f.key in this.tp;
    const set = (label: string | null) => {
      const next = { ...this.tp };
      if (label === null) delete next[f.key];
      else next[f.key] = label;
      this.tp = next;
    };
    return html`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${on}
        @change=${(ev: Event) => set((ev.target as HTMLInputElement).checked ? "" : null)} />${t("Type parameter")}</label>
      ${on
        ? html`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[f.key]}
            placeholder=${t("Label on the block (empty = {name})", { name: f.key })} @input=${(ev: Event) => set((ev.target as HTMLInputElement).value)} />`
        : nothing}
    </div>`;
  }

  private renderField(f: ParamField, error: string | undefined) {
    const unit = f.meta.unit ? html` <span class="unit">[${f.meta.unit}]</span>` : nothing;
    // the title filter of both calendar blocks: a plain label and one line of help instead of the raw key
    const plain = f.key === "match" && (this.entry.type === "CALENDAR" || this.entry.type === "DATE_PLAN");
    return html`<div class="row">
      <label title=${f.key}>${plain ? t("Title filter") : this.entry.labels?.[f.key] ?? t(f.key)}${unit}</label>
      <div>
        ${this.renderInput(f, error)}
        ${error ? html`<div class="err">${error}</div>` : nothing}
        ${plain ? html`<div class="help">${t("Only events whose title contains this word count. Empty = all events.")}</div>` : f.desc || f.type === "DATA" || f.type === "TEXT"
          ? html`<div class="help">${f.desc || (f.type === "DATA" ? t("JSON or YAML value, e.g. brightness_pct: 40") : t("Text"))}${f.input && this.wiredNow().has(f.key) ? ` · ${t("wired")}` : ""}</div>`
          : nothing}
        ${this.entry.type === WEBHOOK && f.key === "webhook_id" ? this.renderWebhookUrl() : nothing}
        ${this.typeSheet && !f.input ? this.renderTypeParam(f) : nothing}
      </div>
    </div>`;
  }

  /** Full URL of a webhook block with a copy button (from the id as typed). */
  private renderWebhookUrl() {
    const id = String(this.raw.webhook_id ?? "").trim();
    if (!id) return html`<div class="help">${t("The id is made when the plan is saved.")}</div>`;
    const url = webhookUrl(id, this.baseUrl || location.origin);
    const copy = () => void navigator.clipboard?.writeText(url).then(() => (this.copied = true)).catch(() => undefined);
    return html`<div class="webhook-url">
      <code>${url}</code>
      <button type="button" title=${t("Copy URL")} @click=${copy}>${this.copied ? t("Copied") : t("Copy")}</button>
    </div>
    <div class="help">${t("Anyone who knows this URL can send to the block: share it like a password.")}</div>`;
  }

  private setExpose(port: string, meta: ExposeMeta | null): void {
    const next = { ...this.expose };
    if (meta) next[port] = meta;
    else delete next[port];
    this.expose = next;
  }

  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  private renderExpose() {
    const outs = Object.entries(this.entry.outputs).filter(([, type]) => scalar(type));
    if (!outs.length || this.entry.type.startsWith("OUT_")) return nothing;
    const field = (port: string, key: "name" | "unit", ph: string) => html`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${this.expose[port]?.[key] ?? ""} placeholder=${ph}
      @input=${(ev: Event) => this.setExpose(port, { ...this.expose[port], [key]: (ev.target as HTMLInputElement).value })} />`;
    return html`<h3>${t("Expose as HA sensor")}</h3>
      ${outs.map(([port, type]) => {
        const on = port in this.expose;
        return html`<div class="row">
          <label class="check"><input type="checkbox" .checked=${on}
            @change=${(ev: Event) => this.setExpose(port, (ev.target as HTMLInputElement).checked ? {} : null)} />${portLabel(this.entry, port)}</label>
          <div>
            ${on
              ? html`${field(port, "name", t("Name (empty = plan, block, output)"))}
                  ${type === "BOOL" ? nothing : field(port, "unit", t("Unit, e.g. °C"))}
                  <div class="help">${type === "BOOL" ? "binary_sensor" : "sensor"}, ${t("entity ID follows the name")}</div>`
              : html`<div class="help" title=${type}>${typeName(type)}</div>`}
          </div>
        </div>`;
      })}`;
  }

  private setHand(port: string, change: Partial<HandEntry>): void {
    const type = this.entry.outputs[port];
    const cur: HandEntry = this.hand[port] ?? { on: false, value: type === "BOOL" ? false : 0, ha: false };
    this.hand = { ...this.hand, [port]: { ...cur, ...change } };
  }

  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  private renderRetain() {
    if (!this.entry.retain) return nothing;
    return html`<h3>${t("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(ev: Event) => (this.retain = (ev.target as HTMLInputElement).checked)} />${t("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? t("Continues where it stopped (time while HA is off does not count)") : t("Starts from scratch after a restart")}</div>`;
  }

  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  private renderHand() {
    const outs = Object.entries(this.entry.outputs).filter(([, type]) => scalar(type));
    if (!outs.length) return nothing;
    return html`<h3>${t("Manual mode")}</h3>
      ${outs.map(([port, type]) => {
        const h = this.hand[port];
        const value =
          type === "BOOL"
            ? html`<label class="check"><input type="checkbox" .checked=${!!h?.value}
                @change=${(ev: Event) => this.setHand(port, { value: (ev.target as HTMLInputElement).checked })} />${t("Manual value 1")}</label>`
            : html`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${h?.value === null || h?.value === undefined ? "" : String(h.value)} placeholder=${t("Manual value")}
                @input=${(ev: Event) => {
                  const n = parseFloat((ev.target as HTMLInputElement).value);
                  this.setHand(port, { value: Number.isFinite(n) ? n : 0 });
                }} />`;
        return html`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!h?.on}
            @change=${(ev: Event) => this.setHand(port, { on: (ev.target as HTMLInputElement).checked })} />${portLabel(this.entry, port)}</label>
          <div>
            ${value}
            <label class="check"><input type="checkbox" .checked=${!!h?.ha}
              @change=${(ev: Event) => this.setHand(port, { ha: (ev.target as HTMLInputElement).checked })} />${t("Controllable in HA")}</label>
            <div class="help">${h?.on ? t("Output is at the manual value") : t("Automatic")}${h?.ha ? ` · ${t("switch “… Manual” + {kind} “… Manual value”", { kind: type === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
      })}`;
  }

  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  private scaleCfg(): ScaleCfg {
    const num = (k: string): number => {
      const live = this.liveInputs[k];
      if (this.wired.has(k) && typeof live === "number") return live;
      const f = this.fields.find((x) => x.key === k);
      const r = f ? parseField(f, this.raw[k]) : null;
      const v = r?.ok && typeof r.value === "number" ? r.value : Number(f?.default ?? 0);
      return Number.isFinite(v) ? v : 0;
    };
    return { x0: num("IN_MIN"), x1: num("IN_MAX"), y0: num("OUT_MIN"), y1: num("OUT_MAX"), clamp: !!this.raw.clamp };
  }

  private renderScale() {
    const live = this.liveInputs.IN;
    return html`<h3>${t("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof live === "number" ? live : undefined}></yaac-scale-chart>
      <div class="help">${t("Hover over the chart: IN → OUT.")} ${typeof live === "number" ? t("Green dot: current value.") : ""}</div>`;
  }

  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  private renderBlinds() {
    const f = this.fields.find((x) => x.key === "blinds");
    return html`<h3>${t("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${f?.default}
        @validity=${(ev: CustomEvent<{ reason: string }>) => (this.blindsReason = ev.detail.reason)}
        @change=${(ev: CustomEvent<{ key: string; value: string }>) => {
          const { key, value } = ev.detail;
          const v = parseData(value);
          this.set(key, v.ok ? dataText(v.value) : value);
        }}></yaac-blinds-editor>
      <div class="help">${t("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: true, composed: true, detail: { id: this.block.id } }))}>${t("Blinds demo…")}</button>
        <span class="help">${t("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
  }

  /** LIGHT_SCENE_MGR: scene matrix (scenes x lamps), synced with the `scenes` and `auto_scene` fields below. */
  private renderScenes() {
    return html`<h3>${t("Scenes")}</h3>
      <yaac-scene-editor .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
        .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
        @change=${(ev: CustomEvent<{ key: string; value: string }>) => {
          const { key, value } = ev.detail;
          const v = parseData(value);
          this.set(key, v.ok ? dataText(v.value) : value);
        }}></yaac-scene-editor>
      <div class="help">${t("A lamp that is not in a scene is left as it is; Off switches it off. A change at a lamp is learned into the active scene (badge “learned”).")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => (this.sceneWin = true)}>${t("Scenes…")}</button>
        <span class="help">${t("Large editor with colour wheel, time curves and live preview at the lamp.")}</span></div>`;
  }

  /** The scene editor window (over the dialog); Save writes the two params like the matrix editor, from the canvas button it also applies. */
  private renderSceneWindow() {
    return html`<yaac-scene-window .scenes=${String(this.raw.scenes ?? "")} .auto=${String(this.raw.auto_scene ?? "")} .targets=${String(this.raw.targets ?? "")}
      .loadPlan=${this.planLoad} .states=${this.states} .status=${this.liveOutputs.STATUS} .clearLearned=${this.sceneClearLearned}
      .preview=${this.scenePreview} .regGet=${this.regGet} ?live=${this.liveMode}
      @close=${() => {
        this.sceneWin = false;
        if (this.openScenes) this.close();
      }}
      @save=${(ev: CustomEvent<{ scenes: string; auto_scene: string }>) => {
        for (const [key, value] of [["scenes", ev.detail.scenes], ["auto_scene", ev.detail.auto_scene]] as const) {
          const v = parseData(value);
          this.set(key, v.ok ? dataText(v.value) : value);
        }
        this.sceneWin = false;
        if (this.openScenes) this.apply();
      }}></yaac-scene-window>`;
  }

  /** DATE_PLAN: the events of the block (list, add, edit, duplicate, switch off, delete). */
  private renderDatePlan(err: Map<string, string | undefined>) {
    const bad = err.get("EVENTS");
    return html`<h3>${t("Calendar events")}</h3>
      <yaac-date-plan-editor .value=${String(this.raw.EVENTS ?? "")} @change=${(ev: CustomEvent<{ value?: string }>) => { if (typeof ev.detail?.value === "string") this.set("EVENTS", ev.detail.value); }}></yaac-date-plan-editor>
      ${bad ? html`<div class="err">${bad}</div>` : nothing}
      <div class="help">${t("The events are saved with the plan when you apply the dialog. Times are local time of the Home Assistant time zone.")}</div>`;
  }

  /** CALENDAR: the events of the chosen calendar (list, add, edit, delete). */
  private renderCalendar() {
    const entity = String(this.raw.entity_id ?? "");
    return html`<h3>${t("Events")}</h3>
      <yaac-calendar-editor .entityId=${entity} .api=${this.calendarApi} .quick=${this.quickTitles}></yaac-calendar-editor>
      <div class="help">${t("Changes are written to the calendar at once. A local calendar (Home Assistant integration Local Calendar) can be edited here; calendars that do not support writing are read-only.")}</div>`;
  }

  /** CENTRAL_*: the target selection (all compatible blocks of all plans), synced with the `targets` field. */
  private renderCentral() {
    return html`<h3>${t("Targets")}</h3>
      <yaac-central-targets .value=${String(this.raw.targets ?? "")} domain=${centralDomain(this.entry.bus_domain)} .planId=${this.planId} .blockId=${this.block.id} .load=${this.centralLoad}
        @change=${(ev: CustomEvent<{ value: string }>) => this.set("targets", ev.detail.value)}
        @jump=${(ev: CustomEvent<{ plan: string; sheet: string; block: string }>) =>
          this.dispatchEvent(new CustomEvent("central-jump", { detail: ev.detail }))}></yaac-central-targets>
      <div class="help">${t("The plans of the targets are not changed; only this plan is saved. Commands run once in every running target, states reach a target again whenever its plan starts.")}</div>`;
  }

  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  private renderCurve() {
    const live = this.liveInputs.IN;
    return html`<h3>${t("Characteristic")}</h3>
      <yaac-curve-editor .value=${String(this.raw.POINTS ?? "")} .outside=${String(this.raw.OUTSIDE ?? "hold")}
        .live=${typeof live === "number" ? live : undefined}
        @change=${(ev: CustomEvent<{ value: string }>) => this.set("POINTS", ev.detail.value)}></yaac-curve-editor>
      <div class="help">${t("Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.")} ${typeof live === "number" ? t("Green dot: current value.") : ""}</div>`;
  }

  /**
   * SETPOINT_LEARN: the heating and cooling offset curves over the outdoor temperature in the
   * curve editor (online the learned ones); an edit goes to ``curve_heat``/``curve_cool`` and the
   * block takes it over.
   */
  private renderLearnCurves() {
    const at = learnAtPort(this.entry);
    const live = at ? this.liveInputs[at] : undefined;
    const slots = learnSlots(this.entry);
    // empty field = the default: the instance's type value (e.g. grid -16…32 by 4), not the block default
    const own = (k: string) => (String(this.raw[k] ?? "").trim() !== "" ? this.raw[k] : this.entry.params[k]);
    const unitKey = slots[0]?.ofs.replace(/ofs_heat$/, "unit") ?? "unit";
    const kelvin = ["K", "°C", "°K", ""].includes(String(this.raw[unitKey] ?? this.entry.params[unitKey] ?? "K").trim());
    const online = slots.some((c) => c.output !== undefined && typeof this.liveOutputs[c.output] === "string");
    return html`${slots.map((c) => {
        const value = shownCurve({
          param: String(this.raw[c.key] ?? ""),
          touched: this.touchedCurves.has(c.key),
          live: c.output === undefined ? undefined : this.liveOutputs[c.output],
          flat: flatCurve(own(c.grid.min), own(c.grid.max), own(c.grid.step), own(c.ofs)),
        });
        return html`<h3>${c.key.endsWith("curve_cool") ? t("Cooling offset curve") : t("Heating offset curve")}</h3>
          <yaac-curve-editor .value=${value} .outside=${"hold"} .live=${typeof live === "number" ? live : undefined}
            .yRange=${[-3, 3]} .ySnap=${kelvin ? 0.1 : undefined} .follow=${c.key.endsWith("curve_cool") ? "right" : "left"}
            @change=${(ev: CustomEvent<{ value: string }>) => this.set(c.key, ev.detail.value)}></yaac-curve-editor>`;
      })}
      <div class="help">${online
        ? t("Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.")
        : t("Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.")}
        ${typeof live === "number" ? t("Green dot: current value.") : ""}</div>`;
  }

  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  private renderMixer(err: Map<string, string | undefined>, spec: MixSpec) {
    const wired = this.wiredNow();
    const defaults = this.entry.input_defaults;
    const ch = mixerChannels(this.raw, wired, this.liveInputs, defaults, spec);
    const color = swatchColor(ch, spec);
    const label = swatchLabel(ch, spec);
    const known = rgbToHex(ch.slice(0, 3).map((c) => c ?? 0));
    const allWired = spec.channels.every((c) => wired.has(c));
    const rgbWired = CHANNELS.every((c) => wired.has(c));
    const hex = this.hexDraft ?? (rgbPart(ch) ?? "");
    const badHex = this.hexDraft !== null && !hexToRgb(this.hexDraft);
    const setRaw = (next: MixerRaw | null, draft: string | null = null) => {
      this.hexDraft = draft;
      if (next) this.raw = next as Record<string, string | boolean>;
    };
    const row = (c: Channel, i: number) => {
      const isWired = wired.has(c);
      const v = ch[i];
      const e = isWired ? undefined : err.get(c);
      return html`<div class="mix-row">
        <label for="mix-${c}" title=${c}>${portLabel(this.entry, c)}</label>
        <input id="mix-${c}" type="range" min="0" max=${channelMax(c, spec)} step="1" class="ch-${c}" .value=${String(v ?? 0)} ?disabled=${isWired}
          aria-label=${portLabel(this.entry, c)} @input=${(ev: Event) => setRaw(setChannel(this.raw, wired, c, Number((ev.target as HTMLInputElement).value), spec))} />
        <input type="text" inputmode="numeric" class="num ${e ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${portLabel(this.entry, c)} ?disabled=${isWired}
          .value=${isWired ? (v === null ? "" : String(v)) : String(this.raw[c] ?? "")}
          placeholder=${isWired ? "–" : formatValue(defaults[c])} title=${isWired ? t("wired") : t("Default {value}", { value: formatValue(defaults[c]) })}
          @input=${(ev: Event) => setRaw(parseChannelText(this.raw, wired, c, (ev.target as HTMLInputElement).value, spec))} />
        <span class="help">${isWired ? (v === null ? t("wired") : `${t("wired")} · ${t("live")}`) : nothing}</span>
        ${e ? html`<div class="err">${e}</div>` : nothing}
      </div>`;
    };
    return html`<h3>${t("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${color ? "" : "unknown"}" style=${color ? `background:${color};color:${contrastText(color)}` : ""}
            title=${spec.type === RGBWW ? t("Approximation of the light (RGB, white channels and brightness)") : ""}>${label ?? "?"}</div>
          <input type="color" .value=${known} ?disabled=${rgbWired} title=${t("Pick a color")} aria-label=${t("Pick a color")}
            @input=${(ev: Event) => setRaw(setHex(this.raw, wired, (ev.target as HTMLInputElement).value))} />
          <input type="text" class="hex ${badHex ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${t("Hex code")} placeholder="#rrggbb" .value=${hex} ?disabled=${rgbWired}
            @input=${(ev: Event) => {
              const text = (ev.target as HTMLInputElement).value;
              setRaw(setHex(this.raw, wired, text), text);
            }}
            @change=${() => {
              if (!badHex) this.hexDraft = null;
            }} />
        </div>
        <div class="mix-rows">${spec.channels.map(row)}</div>
        <div class="help">${allWired
          ? t("All channels are wired: the color comes from the inputs.")
          : spec.channels.some((c) => wired.has(c))
            ? t("Only the unwired channels are set here; wired channels follow their wire.")
            : spec.type === RGBWW
              ? t("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).")
              : t("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }

  // -- Balcony / facade -------------------------------------------------------------

  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  private facadeWindows(): FacadeWindow[] {
    return parseWindows(String(this.raw.windows ?? "")) ?? [];
  }

  private setWindows(list: FacadeWindow[], draft: Record<string, string> = {}): void {
    this.winDraft = draft;
    this.set("windows", windowsText(list));
  }

  /** One window cell typed: kept as text, the window takes the number when it parses. */
  private typeWindowCell(list: FacadeWindow[], i: number, key: WindowKey | "name", text: string): void {
    const next = list.map((w) => ({ ...w }));
    if (key === "name") next[i].name = text;
    else {
      const n = parseNumber(text);
      if (n !== null) next[i][key] = n;
    }
    this.setWindows(next, key === "name" ? this.winDraft : { ...this.winDraft, [`${i}:${key}`]: text });
  }

  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  private facadeProblems(): boolean {
    if (Object.values(this.winDraft).some((v) => parseNumber(v) === null || parseNumber(v)! < 0)) return true;
    return this.facadeWindows().some((w) => windowProblems(w).length > 0);
  }

  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  private renderFacade(err: Map<string, string | undefined>) {
    const list = this.facadeWindows();
    const badList = parseWindows(String(this.raw.windows ?? "")) === null;
    const byKey = new Map(this.fields.map((f) => [f.key, f]));
    const field = (key: string) => {
      const f = byKey.get(key);
      if (!f) return nothing;
      const e = err.get(key);
      return html`<div class="fac-field">
        <label title=${f.desc || key}>${this.labelOf(key)}${f.meta.unit ? html` <span class="unit">[${f.meta.unit}]</span>` : nothing}</label>
        ${this.renderInput(f, e)}
        ${e ? html`<div class="err">${e}</div>` : nothing}
      </div>`;
    };
    const az = byKey.get("facade_az");
    const azErr = err.get("facade_az");
    const tilt = byKey.get("tilt_deg");
    const geo = geometryFromRaw(this.raw);
    const m = (k: keyof typeof geo) => Number(geo[k]) || 0;
    const parts = [
      m("ovh_depth") > 0 ? `${t("ceiling")} ${formatValue(m("ovh_depth"))} m` : "",
      m("wall_l_depth") > 0 ? `${t("left")} ${formatValue(m("wall_l_depth"))} m` : "",
      m("wall_r_x") > 0 && m("wall_r_depth") > 0 ? `${t("right")} ${formatValue(m("wall_r_depth"))} m` : "",
    ].filter(Boolean);
    const geoErr = GEOMETRY.some((k) => err.get(k));
    return html`<h3>${t("Balcony / facade")}</h3>
      ${az
        ? html`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${azErr ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${t("empty")} @input=${(ev: Event) => this.set("facade_az", (ev.target as HTMLInputElement).value)} />
            <div class="help">${az.desc}</div>
            ${azErr ? html`<div class="err">${azErr}</div>` : nothing}
          </div>`
        : nothing}
      ${tilt
        ? html`<div class="fac-az">
            <label for="fac-tilt">tilt_deg <span class="unit">[°]</span></label>
            <input id="fac-tilt" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${err.get("tilt_deg") ? "bad" : ""}
              .value=${String(this.raw.tilt_deg ?? "")} placeholder=${t("empty = vertical wall (90)")} @input=${(ev: Event) => this.set("tilt_deg", (ev.target as HTMLInputElement).value)} />
            <div class="help">${tilt.desc}</div>
            ${err.get("tilt_deg") ? html`<div class="err">${err.get("tilt_deg")}</div>` : nothing}
          </div>`
        : nothing}
      <yaac-facade-view .geo=${geo} .windows=${list} .lat=${this.site?.lat ?? null} .lon=${this.site?.lon ?? null}></yaac-facade-view>
      <details class="grp" ?open=${geoErr}>
        <summary>${t("Balcony: ceiling and side walls")}<span class="sum">${parts.length ? parts.join(" · ") : t("none")}</span></summary>
        <div class="help">${t("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${GEOMETRY.map(field)}</div>
      </details>
      ${this.renderFacadeWindows(list, badList)}`;
  }

  /** FACADE window table: number, name, the four lengths, delete. */
  private renderFacadeWindows(list: FacadeWindow[], badList: boolean) {
    const cell = (i: number, w: FacadeWindow, key: WindowKey) => {
      const draft = this.winDraft[`${i}:${key}`];
      const bad = draft !== undefined && (parseNumber(draft) === null || parseNumber(draft)! < 0);
      return html`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${bad ? "bad" : ""}
        aria-label="${windowLabel(w, i)} ${key}" .value=${draft ?? String(w[key])}
        @input=${(ev: Event) => this.typeWindowCell(list, i, key, (ev.target as HTMLInputElement).value)} />`;
    };
    return html`<h3>${t("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${t("Window number: the window input of the blind template")}>#</span><span class="hd wname">${t("Name")}</span>${WINDOW_KEYS.map((k) => html`<span class="hd">${k} [m]</span>`)}<span></span>
        ${list.map((w, i) => {
          const probs = windowProblems(w);
          return html`<span class="wnum" title=${t("Window number: the window input of the blind template")}>${i + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${w.name}
              aria-label=${t("Name of window {n}", { n: i + 1 })} @input=${(ev: Event) => this.typeWindowCell(list, i, "name", (ev.target as HTMLInputElement).value)} />
            ${WINDOW_KEYS.map((k) => cell(i, w, k))}
            <button type="button" title=${t("Delete window")} aria-label=${t("Delete window")} @click=${() => this.setWindows(list.filter((_, j) => j !== i))}>✕</button>
            ${probs.length ? html`<div class="err">${probs.includes("top") ? t("win_top must be above win_bottom") : t("Lengths must be numbers ≥ 0")}</div>` : nothing}`;
        })}
      </div>
      ${badList ? html`<div class="err">${t("Not valid JSON or YAML")}</div>` : nothing}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${list.length >= 20}
          @click=${() => this.setWindows([...list, nextWindow(list, "")])}>+ ${t("Window")}</button>
        <div class="help">${t("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }

  // -- Basic / advanced -----------------------------------------------------------------

  /** The parameters: the basic ones (and those with a value), all of them with the Advanced switch on. */
  private renderParams(params: ParamField[], err: Map<string, string | undefined>) {
    const keys = params.map((f) => f.key);
    const opts = { isSet: this.setKeys() };
    const shown = new Set(visibleKeys(keys, this.entry.meta, { ...opts, showAdvanced: this.showAdvanced }));
    const hidden = hiddenCount(keys, this.entry.meta, opts);
    return html`<h3>${t("Parameters")} ${this.renderAdvancedSwitch(keys, hidden)}</h3>${params.filter((f) => shown.has(f.key)).map((f) => this.renderField(f, err.get(f.key)))}`;
  }

  /** Keys that have a value of their own: stored in the plan or typed here (they show without the switch). */
  private setKeys(): (key: string) => boolean {
    const base = this.rawFrom({});
    return (k) => Object.prototype.hasOwnProperty.call(this.block.params, k) || (this.raw[k] !== undefined && this.raw[k] !== base[k]);
  }

  /** The switch between the basic and all parameters; nothing when none of ``keys`` is advanced. */
  private renderAdvancedSwitch(keys: string[], hidden: number) {
    if (!keys.some((k) => isAdvanced(this.entry.meta[k]))) return nothing;
    const toggle = () => {
      this.showAdvanced = !this.showAdvanced;
      setShowAdvanced(this.showAdvanced);
    };
    return html`<button type="button" class="link adv-switch" aria-pressed=${this.showAdvanced ? "true" : "false"}
      title=${t("Advanced parameters are rarely needed; one with a value always shows.")} @click=${toggle}>${this.showAdvanced ? t("Basic only") : t("Advanced ({n})", { n: hidden })}</button>`;
  }

  // -- Settings block -------------------------------------------------------------------

  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  private changeKind(kind: string): void {
    if (kind === this.raw[KIND]) return;
    this.entry = cfgEntry(this.entry, { [KIND]: kind });
    this.fields = paramFields(this.entry, { [KIND]: kind });
    this.raw = this.rawFrom({ [KIND]: kind });
  }

  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  private cfgPlaceholder(f: ParamField): string {
    const def = settingDefault(this.cfgSchema, f.key);
    if (def === undefined || def === null) return t("from CFG");
    const value = typeof def === "boolean" ? (def ? t("1 (on)") : t("0 (off)")) : formatValue(def);
    return t("from CFG / default: {value}", { value });
  }

  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  private renderSettings(err: Map<string, string | undefined>) {
    const byKey = new Map(this.fields.map((f) => [f.key, f]));
    const isSet = (k: string) => this.raw[k] !== "" && this.raw[k] !== undefined;
    const all = settingKeys(this.entry);
    const opts = { isSet };
    return html`<h3>${t("Settings (override)")} ${this.renderAdvancedSwitch(all, hiddenCount(all, this.entry.meta, opts))}</h3>
      <div class="help">${t("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${consumerGroups(this.entry, this.cfgSchema).map(({ title, keys: groupKeys }) => {
        const keys = visibleKeys(groupKeys, this.entry.meta, { ...opts, showAdvanced: this.showAdvanced });
        if (!keys.length) return nothing;
        const set = keys.filter(isSet);
        return html`<details class="grp cfg-group" ?open=${set.length > 0 || keys.some((k) => err.get(k))}>
          <summary>${title || t("Settings")}${set.length ? html`<span class="dev-badge">${t("{n} changed", { n: set.length })}</span>` : nothing}
            <span class="sum">${set.map((k) => this.labelOf(k)).join(", ")}</span></summary>
          ${keys.map((k) => byKey.get(k)).filter((f): f is ParamField => !!f).map((f) => this.renderField(f, err.get(f.key)))}
        </details>`;
      })}`;
  }

  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  private renderCfg(err: Map<string, string | undefined>) {
    const e = this.entry;
    const params = this.currentParams();
    const preset = String(this.raw[PRESET] ?? "");
    const kind = String(this.raw[KIND] ?? "");
    const fields = new Map(this.currentFields().map((f) => [f.key, f]));
    const kinds = e.meta[KIND]?.options ?? [];
    const presets = e.meta[PRESET]?.options ?? [""];
    const schema = schemaOf(e, { [KIND]: kind });
    const simple = simpleKeys(schema, preset);
    return html`<h3>${t("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${t("Kind")}</label>
        <select id="cfg-kind" class=${err.get(KIND) ? "bad" : ""} @change=${(ev: Event) => this.changeKind((ev.target as HTMLSelectElement).value)}>
          ${(kinds.includes(kind) ? kinds : [...kinds, kind]).map((o) => html`<option value=${o} ?selected=${o === kind}>${kindTitle(e, o)}</option>`)}
        </select>
      </div>
      ${schema ? html`<div class="help">${schema.texts.text}</div>` : html`<div class="err">${t("Unknown kind {kind}", { kind })}</div>`}
      ${presets.length > 1
        ? html`<div class="cfg-preset">
            <label for="cfg-preset">${schema?.texts.preset || t("Preset")}</label>
            <select id="cfg-preset" @change=${(ev: Event) => this.set(PRESET, (ev.target as HTMLSelectElement).value)}>
              ${presets.map((o) => html`<option value=${o} ?selected=${o === preset}>${presetTitle(e, o)}</option>`)}
            </select>
          </div>`
        : nothing}
      <div class="help">${t("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${this.renderCfgSwitch(e, params, simple)}
      ${cfgGroups(e).map(({ title, keys: groupKeys }) => {
        const keys = visibleKeys(groupKeys, e.meta, { showAdvanced: this.showAdvanced, simple, isSet: (k) => deviation(e, params, k) === "set" });
        if (!keys.length) return nothing;
        const dev = groupDeviations(e, params, groupKeys);
        return html`<details class="grp cfg-group" ?open=${keys.some((k) => err.get(k))}>
          <summary>${title}${dev.length ? html`<span class="dev-badge">${t("{n} changed", { n: dev.length })}</span>` : nothing}
            <span class="sum">${dev.map((k) => this.labelOf(k)).join(", ")}</span></summary>
          <div class="cfg-grid">${keys.map((k) => this.renderCfgField(fields.get(k)!, err.get(k), deviation(e, params, k)))}</div>
        </details>`;
      })}`;
  }

  /** The Advanced switch of a Settings block (all keys of all groups; simple mode narrows the basic list). */
  private renderCfgSwitch(e: CatalogEntry, params: Record<string, Value>, simple: readonly string[] | null) {
    const keys = cfgGroups(e).flatMap((g) => g.keys);
    const hidden = hiddenCount(keys, e.meta, { simple, isSet: (k) => deviation(e, params, k) === "set" });
    const intro = simple ? html`<span class="help">${t("Simple mode: only the essential settings show.")}</span> ` : nothing;
    return hidden > 0 || this.showAdvanced ? html`<div class="cfg-preset">${intro}${this.renderAdvancedSwitch(keys, hidden)}</div>` : nothing;
  }

  /** Name of a setting for the form (its full name when the catalog has one, else the key). */
  private labelOf(key: string): string {
    return this.entry.labels?.[key] ?? key;
  }

  private renderCfgField(f: ParamField, error: string | undefined, dev: Deviation | null) {
    const unit = f.meta.unit ? html` <span class="unit">[${f.meta.unit}]</span>` : nothing;
    const id = `cfg-${f.key}`;
    const v = this.rawOf(f);
    const input =
      f.kind === "bool"
        ? html`<input id=${id} type="checkbox" .checked=${!!v} @change=${(ev: Event) => this.set(f.key, (ev.target as HTMLInputElement).checked)} />`
        : html`<input id=${id} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${error ? "bad" : ""}
            .value=${String(v)} placeholder=${f.default === null ? t("auto") : formatValue(f.default)}
            @input=${(ev: Event) => this.set(f.key, (ev.target as HTMLInputElement).value)} @change=${(ev: Event) => this.commitDuration(f, ev)} />`;
    const title = dev === "set" ? t("Changed here") : dev === "preset" ? t("Changed by the preset") : t("Default");
    return html`<div class="cfg-field ${dev ?? ""}" title=${title}>
      <label for=${id} title=${f.key}>${this.labelOf(f.key)}${unit}${this.entry.labels?.[f.key] ? html`<span class="key">${f.key}</span>` : nothing}</label>
      ${input}
      ${error ? html`<div class="err">${error}</div>` : nothing}
      ${f.desc ? html`<div class="help">${f.desc}</div>` : nothing}
    </div>`;
  }

  private warning(): string | null {
    return this.entry.type === "FORECAST" ? forecastWarning(this.states, this.raw) : null;
  }

  render() {
    const e = this.entry;
    const res = this.parsed();
    const err = new Map(res.map(({ f, r }) => [f.key, r.ok ? undefined : r.error]));
    const settings = new Set(settingKeys(e));
    const params = this.fields.filter((f) => !f.input && !settings.has(f.key) && fieldApplies(f, this.raw) && !(e.type === "DATE_PLAN" && f.key === "EVENTS"));
    const inputs = this.fields.filter((f) => f.input);
    const idErr = this.idProblem();
    const wired = this.wiredNow();
    const invalid = !!idErr || !!(e.type === BLINDS && this.blindsReason) || this.codeProblems() || (e.type === FACADE && this.facadeProblems()) || res.some(({ f, r }) => !r.ok && !(f.input && wired.has(f.key)));
    return html`
      <div class="card ${e.code || e.type === FACADE || e.type === CFG || e.type === "INTERP" || learnSlots(e).length ? "wide" : ""} ${e.central === undefined && e.type.startsWith("CENTRAL_") ? "xwide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Properties {id}", { id: this.block.id })} @pointerdown=${(ev: Event) => ev.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${e.color}">${e.symbol}</span>
          <div><h2>${e.title}</h2><div class="sub">${this.renderId()} · ${e.type}</div></div>
        <span class="grow"></span>
          ${hasDoc(e.type)
            ? html`<button class="ghost-btn" title=${t("Documentation of this block (opens a new tab)")} @click=${() => openDoc(e.type)}>?</button>`
            : nothing}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${t("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => (this.help = !this.help)}>${hasDoc(e.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : html`<div class="body">
          ${this.readOnly ? html`<p class="warn ro-note" role="status">${t("The plan is locked: values are shown, nothing can be changed.")}</p>` : nothing}
          <div class="ro" ?inert=${this.readOnly}>
          ${e.desc
            ? (e.type === FACADE || e.type === CFG) && !this.descOpen
              ? html`<p class="desc clamp" title=${t("Show the whole description")} @click=${() => (this.descOpen = true)}>${e.desc}</p>`
              : html`<p class="desc">${e.desc}</p>`
            : nothing}
          ${idErr ? html`<p class="err">${idErr}</p>` : nothing}
          ${this.blockId.trim() !== this.block.id && !idErr && Object.keys(this.block.expose ?? {}).length
            ? html`<p class="warn">${t("Exposed outputs of this block become new HA entities after renaming.")}</p>`
            : nothing}
          ${this.warning() ? html`<p class="warn">${this.warning()}</p>` : nothing}
          ${e.code ? this.renderCode() : nothing}
          ${e.type === "INTERP" ? this.renderCurve() : nothing}
          ${e.type === "CALENDAR" ? this.renderCalendar() : nothing}
          ${e.type === "DATE_PLAN" ? this.renderDatePlan(err) : nothing}
          ${e.type === BLINDS ? this.renderBlinds() : nothing}
          ${e.type === LIGHT_SCENE_MGR ? this.renderScenes() : nothing}
          ${e.central === undefined && e.type.startsWith("CENTRAL_") ? this.renderCentral() : nothing}
          ${learnSlots(e).length ? this.renderLearnCurves() : nothing}
          ${params.length && e.type !== FACADE && e.type !== CFG ? this.renderParams(params, err) : nothing}
          ${e.type === FACADE ? this.renderFacade(err) : nothing}
          ${e.type === CFG ? this.renderCfg(err) : nothing}
          ${settings.size ? this.renderSettings(err) : nothing}
          ${mixSpec(e.type) ? this.renderMixer(err, mixSpec(e.type)!) : nothing}
          ${inputs.length && !mixSpec(e.type) ? html`<h3>${t("Constants at inputs")}</h3>${inputs.map((f) => this.renderField(f, err.get(f.key)))}` : nothing}
          ${e.type === "SCALE" ? this.renderScale() : nothing}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${e.type === "NOTE" ? t("Text") : e.type === "FRAME" ? t("Title") : t("Comment")}</h3>
          <textarea rows=${e.type === "NOTE" ? 6 : 2}
            placeholder=${e.type === "NOTE" ? t("Text of the note") : e.type === "FRAME" ? t("e.g. Outdoor temperature") : t("Shown below the block")} .value=${this.comment}
            @input=${(ev: Event) => (this.comment = (ev.target as HTMLTextAreaElement).value)}></textarea>
          </div>
        </div>`}
        ${this.readOnly
          ? html`<footer>
              <button type="button" @click=${() => this.close()}>${t("Close")}</button>
              <button type="button" class="primary" @click=${() => this.dispatchEvent(new CustomEvent("unlock"))}>${t("Unlock")}</button>
            </footer>`
          : html`<footer>
          <span style="margin-right:auto;display:flex;gap:6px" data-tick=${this.tick}>
            <button type="button" title=${t("Undo (Ctrl+Z)")} aria-label=${t("Undo (Ctrl+Z)")} ?disabled=${!canUndo(this.tracker.history)} @click=${() => this.doHistory("undo")}>↶</button>
            <button type="button" title=${t("Redo (Ctrl+Y)")} aria-label=${t("Redo (Ctrl+Y)")} ?disabled=${!canRedo(this.tracker.history)} @click=${() => this.doHistory("redo")}>↷</button>
          </span>
          ${this.typeActions && e.type === "FRAME"
            ? html`<button @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${t("Save as block type…")}</button>`
            : nothing}
          ${this.typeActions && isInstance(e.type)
            ? html`<button @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${t("Edit block type")}</button>`
            : nothing}
          <button @click=${() => this.close()}>${t("Cancel")}</button>
          ${e.type === BLINDS && this.blindsReason ? html`<span class="why" role="alert">${this.blindsReason}</span>` : nothing}
          <button class="primary" ?disabled=${invalid} title=${this.blindsReason} @click=${() => this.apply()}>${t("Apply")}</button>
        </footer>`}
        ${this.confirmLimits ? this.renderLimitConfirm() : nothing}
      </div>
      ${this.sceneWin ? this.renderSceneWindow() : nothing}`;
  }

  // -- Help view ---------------------------------------------------------------------

  /** Params as they are edited now (unparseable fields keep their saved value). */
  private currentParams(): Record<string, Value> {
    const params: Record<string, Value> = { ...this.block.params };
    for (const { f, r } of this.parsed()) {
      if (!r.ok) continue;
      if (r.value === undefined) delete params[f.key];
      else params[f.key] = r.value;
    }
    return params;
  }

  private renderHelpPort(p: HelpPort | null, side: "in" | "out") {
    if (!p) return html`<div class="bh-txt ${side}"></div>`;
    const live = side === "in" ? this.liveInputs[p.name] : undefined;
    return html`<div class="bh-txt ${side}">
      <div class="bh-name"><span class="bh-dir">${side === "in" ? t("Input") : t("Output")}</span><b>${p.label}</b> <span class="bh-type t-${p.type} ${p.bundle ? "bundle" : ""}" title=${p.type}>${typeName(p.type, p.bundle)}</span>
        ${p.wired ? html`<span class="bh-val">${t("wired")}${typeof live === "number" ? ` · ${formatValue(live)}` : ""}</span>`
          : side === "in" ? html`<span class="bh-val ${p.changed ? "set" : ""}">= ${p.value || "—"}</span>` : nothing}</div>
      ${p.desc ? html`<div class="help">${p.desc}</div>` : nothing}</div>`;
  }

  private renderHelp() {
    const e = this.entry;
    const params = this.currentParams();
    const entry = e.code ? codeEntry(e, { ports: storedPorts(this.ports) as unknown as Value }) : e;
    const h = blockHelp(entry, params, this.wiredNow());
    const rows = helpRows(h);
    const n = rows.length;
    // long port names do not fit beside the block drawing: the help shows lists instead
    const longNames = [...h.inputs, ...h.outputs].some((p) => p.label.length > 14);
    return html`<div class="body bh ${longNames ? "bh-list" : ""}">
      ${e.desc ? html`<p class="desc">${e.desc}</p>` : nothing}
      ${n
        ? html`<div class="bh-cols"><h3 class="in">${h.inputs.length ? t("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${h.outputs.length ? t("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${e.color}">
            ${rows.map(([i, o], k) => html`
              ${this.renderHelpPort(i, "in")}
              <div class="bh-pin in ${i ? `t-${i.type}` : "none"} ${i?.bundle ? "bundle" : ""} ${i?.wired ? "wired" : ""}"></div>
              <div class="bh-body ${k === 0 ? "top" : ""} ${k === n - 1 ? "bottom" : ""}">
                <span class="pn">${i?.label ?? ""}</span>
                ${k === 0 ? html`<span class="bh-sym" style="background:${e.color}">${e.symbol}</span>` : html`<span></span>`}
                <span class="pn r">${o?.label ?? ""}</span></div>
              <div class="bh-pin out ${o ? `t-${o.type}` : "none"} ${o?.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(o, "out")}`)}
          </div>`
        : nothing}
      ${h.params.length
        ? html`<h3>${t("Parameters")}</h3>
          <div class="bh-params">
            ${h.params.map((p) => html`<div class="bh-param">
              <div class="bh-name"><b>${p.key}</b>${p.unit ? html` <span class="unit">[${p.unit}]</span>` : nothing}</div>
              <div><span class="bh-val ${p.changed ? "set" : ""}">= ${p.value || "—"}</span>
                ${p.changed ? html`<span class="help"> · ${t("Default {value}", { value: p.def || "—" })}</span>` : nothing}
                <div class="help">${p.desc || t("No description")}</div></div></div>`)}
          </div>`
        : nothing}
      <p class="help">${t("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${hasDoc(e.type) ? html`<p class="help"><a href=${docUrl(e.type) ?? ""} target="_blank" rel="noopener">${t("Full documentation of this block")} ↗</a></p>` : nothing}
    </div>`;
  }

  // -- Python code block ---------------------------------------------------------

  private limitValues(): Record<string, number> {
    return Object.fromEntries(Object.entries(this.limits).map(([k, v]) => [k, Number(v.trim().replace(",", "."))]));
  }

  /** Ports, limits or code length are not acceptable (Apply is disabled). */
  private codeProblems(): boolean {
    const info = this.entry.code;
    if (!info) return false;
    const lim = this.limitValues();
    if (limitProblems(info, lim).size || portProblems(this.ports, info.reserved).size) return true;
    if (this.ports.in.length > lim.ports || this.ports.out.length > lim.ports) return true;
    return codeLength(this.code) > lim.chars;
  }

  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  private setPorts(next: Ports): void {
    this.ports = next;
    this.code = withHeader(this.code, storedPorts(next));
  }

  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  private addPortTo(side: Side, max: number): void {
    const next = addPort(this.ports, side, max);
    if (next === this.ports) return;
    this.ports = next;
    this.code = codeWithNewPort(this.code, storedPorts(next), side, next[side][next[side].length - 1].name);
  }

  /** Name of the port whose name field has the focus, as it was before editing. */
  private nameBefore: string | null = null;

  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  private finishRename(side: Side, i: number): void {
    const from = this.nameBefore;
    this.nameBefore = null;
    const to = this.ports[side][i]?.name;
    if (!from || !to || from === to || portProblems(this.ports, this.entry.code!.reserved).has(`${side}:${i}`)) return;
    this.code = renameInCode(this.code, from, to);
  }

  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  private changePort(side: Side, i: number, patch: Partial<EditPort>): void {
    const p = this.ports[side][i];
    if (side === "in" && p.name in this.raw && ((patch.name !== undefined && patch.name !== p.name) || (patch.type && patch.type !== p.type))) {
      const raw = { ...this.raw };
      if (!patch.type || patch.type === p.type) raw[patch.name!] = raw[p.name];
      delete raw[p.name];
      this.raw = raw;
    }
    this.setPorts(setPort(this.ports, side, i, patch));
  }

  /** Raw text of a field; inputs added in the dialog have none yet. */
  private rawOf(f: ParamField): string | boolean {
    return this.raw[f.key] ?? (f.kind === "bool" ? false : "");
  }

  private async runCheck(): Promise<void> {
    if (!this.codeCheck) return;
    this.checking = true;
    try {
      const params = { code: this.code, ports: storedPorts(this.ports) as unknown as Value, limits: limitDeviations(this.entry.code!, this.limitValues()) };
      this.checkErrors = (await this.codeCheck(params)).errors;
    } catch (err) {
      this.checkErrors = [String((err as Error).message ?? err)];
    } finally {
      this.checking = false;
    }
  }

  private renderPortRow(side: Side, p: EditPort, i: number, problem: string | undefined) {
    const info = this.entry.code!;
    const list = this.ports[side];
    const set = (patch: Partial<EditPort>) => this.changePort(side, i, patch);
    const def = side === "in" && p.invalid === "default";
    const parsedDefault = (text: string) => {
      const r = parseDefault(p.type, text);
      set({ default: r.ok ? r.value : (text as Value) });
    };
    return html`<div class="prow port-row">
      <input type="text" class="pname ${problem === "name" || problem === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${t("Name")} .value=${p.name} @input=${(ev: Event) => set({ name: (ev.target as HTMLInputElement).value.trim() })}
        @focus=${() => (this.nameBefore = p.name)} @change=${() => this.finishRename(side, i)} />
      <select aria-label=${t("Type")} .value=${typeChoice(p)} @change=${(ev: Event) => set(choicePatch((ev.target as HTMLSelectElement).value))}>
        ${info.types.map((ty) => html`<option value=${ty} ?selected=${ty === typeChoice(p)}>${ty}</option>`)}
        ${info.types.includes("DATA")
          ? html`<option value=${BUNDLE_CHOICE} ?selected=${typeChoice(p) === BUNDLE_CHOICE} title=${t("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${t("DATA bundle")}</option>`
          : nothing}
      </select>
      ${side === "in"
        ? html`<select aria-label=${t("Invalid value")} title=${t("What an invalid input value does")} .value=${p.invalid ?? "skip"}
            @change=${(ev: Event) => set({ invalid: (ev.target as HTMLSelectElement).value as InvalidMode })}>
            ${info.invalid.map((m) => html`<option value=${m} ?selected=${m === (p.invalid ?? "skip")}>${INVALID_LABELS[m]?.() ?? m}</option>`)}
          </select>`
        : nothing}
      ${def
        ? html`<input type="text" class="pdef ${problem === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${t("Default value")} placeholder=${t("Default value")} .value=${defaultText(p.type, p.default)}
            @change=${(ev: Event) => parsedDefault((ev.target as HTMLInputElement).value)} />`
        : nothing}
      <button type="button" title=${t("Move up")} ?disabled=${i === 0} @click=${() => this.setPorts(movePort(this.ports, side, i, -1))}>↑</button>
      <button type="button" title=${t("Move down")} ?disabled=${i === list.length - 1} @click=${() => this.setPorts(movePort(this.ports, side, i, 1))}>↓</button>
      <button type="button" title=${t("Remove")} @click=${() => this.setPorts(removePort(this.ports, side, i))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${t("Description")}
        placeholder=${t("Description (tooltip)")} .value=${p.desc ?? ""} @change=${(ev: Event) => set({ desc: (ev.target as HTMLInputElement).value })} />
      ${problem ? html`<div class="err">${PORT_PROBLEMS[problem]?.() ?? problem}</div>` : nothing}
    </div>`;
  }

  private renderPorts(side: Side) {
    const info = this.entry.code!;
    const max = this.limitValues().ports || info.limits.ports;
    const problems = portProblems(this.ports, info.reserved);
    const list = this.ports[side];
    return html`<h3>${side === "in" ? t("Inputs") : t("Outputs")}</h3>
      ${list.map((p, i) => this.renderPortRow(side, p, i, problems.get(`${side}:${i}`)))}
      ${list.length > max ? html`<div class="err">${t("At most {n}", { n: max })}</div>` : nothing}
      <button type="button" class="port-add" ?disabled=${list.length >= max} @click=${() => this.addPortTo(side, max)}>
        + ${side === "in" ? t("Input") : t("Output")}</button>
      ${list.length === max ? html`<div class="help">${t("At most {n}: raise the limit under Limits for more.", { n: max })}</div>` : nothing}`;
  }

  private renderLimits() {
    const info = this.entry.code!;
    const lim = this.limitValues();
    const problems = limitProblems(info, lim);
    const changed = Object.keys(limitDeviations(info, lim)).length;
    return html`<details class="limits" ?open=${changed > 0 || problems.size > 0}>
      <summary>${t("Limits")}${changed ? ` (${t("{n} changed", { n: changed })})` : ""}</summary>
      ${Object.keys(info.limits).map((k) => {
        const prob = problems.get(k);
        return html`<div class="row">
          <label>${LIMIT_LABELS[k]?.() ?? k}</label>
          <div>
            <input type="text" inputmode="numeric" class=${prob ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[k] ?? ""}
              @input=${(ev: Event) => (this.limits = { ...this.limits, [k]: (ev.target as HTMLInputElement).value })} />
            ${prob ? html`<div class="err">${this.limitProblemText(k, prob)}</div>` : nothing}
            <div class="help">${t("Default {value}", { value: info.limits[k] })} · ${softLimit(info, k) ? t("no maximum") : t("max. {n}", { n: info.max[k] ?? "" })}</div>
          </div>
        </div>`;
      })}
      <button type="button" @click=${() => (this.limits = Object.fromEntries(Object.entries(info.limits).map(([k, v]) => [k, String(v)])))}>${t("Reset to defaults")}</button>
    </details>`;
  }

  private limitProblemText(k: string, prob: string): string {
    const info = this.entry.code!;
    if (prob === "below") return t("Must not be below the time per run");
    if (prob === "min") return t("A whole number of at least {min}", { min: info.min[k] });
    return t("{min} to {max}", { min: info.min[k], max: info.max[k] ?? "" });
  }

  private renderCode() {
    const info = this.entry.code!;
    const policy = this.codePolicy;
    const lim = this.limitValues();
    const len = codeLength(this.code);
    const marks = errorLines(this.checkErrors ?? []);
    const editor = () => this.renderRoot.querySelector<YaacCodeEditor>("yaac-code-editor");
    return html`
      ${policy && !policy.code
        ? html`<p class="warn">${t("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>`
        : nothing}
      ${policy?.imports ? html`<p class="warn">${t("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : nothing}
      <h3>${t("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${marks.filter((m) => m.line > 0)}
        @change=${(ev: CustomEvent<{ value: string }>) => {
          this.code = ev.detail.value;
          this.checkErrors = null;
        }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${len > (lim.chars || info.limits.chars) ? "err" : "help"}>${t("{n} of {max} characters", { n: len, max: lim.chars || info.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? html`<span class="ok">${t("No problems found")}</span>` : nothing}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? t("Checking…") : t("Check")}</button>
      </div>
      ${marks.length
        ? html`<ul class="code-errors">${marks.map(
            (m) => html`<li class="err">${m.line ? html`<a href="#" @click=${(ev: Event) => {
              ev.preventDefault();
              editor()?.goto(m.line);
            }}>${t("line {n}", { n: m.line })}</a>: ${serverText(m.text)}` : serverText(m.text)}</li>`,
          )}</ul>`
        : nothing}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }

  private renderLimitConfirm() {
    const info = this.entry.code!;
    const dev = runtimeDeviations(info, this.limitValues());
    const list = Object.entries(dev).map(([k, v]) => `${LIMIT_LABELS[k]?.() ?? k}: ${v} (${t("default")} ${info.limits[k]})`);
    return html`<div class="confirm" role="alertdialog" aria-label=${t("Change the limits?")}>
      <div class="confirm-card">
        <h3>${t("Change the limits?")}</h3>
        <ul>${list.map((l) => html`<li>${l}</li>`)}</ul>
        <p>${t("Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.")}</p>
        <footer>
          <button @click=${() => (this.confirmLimits = false)}>${t("Back")}</button>
          <button class="primary" @click=${() => {
            this.confirmLimits = false;
            this.apply(true);
          }}>${t("Apply with these limits")}</button>
        </footer>
      </div>
    </div>`;
  }

  protected firstUpdated(): void {
    this.renderRoot.querySelector<HTMLElement>(".card")?.focus();
    if (this.openScenes && this.entry.type === LIGHT_SCENE_MGR) this.sceneWin = true;
  }
}

defineOnce("yaac-block-dialog", YaacBlockDialog);
