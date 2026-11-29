/** Parameter dialog generated from the catalog: params, input constants, entity picker and comment. */

import { t } from "../i18n";
import { html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { attributeNames, entityRole, forecastWarning, type HassStates } from "../model/entities";
import { formatValue, paramFields, parseField, type ParamField } from "../model/params";
import { portLabel } from "../model/geometry";
import { isInstance } from "../model/block-types";
import { N_INPUTS, type BlockData, type CatalogEntry, type ExposeMeta, type HandEntry, type Value } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";
import "./yaac-entity-picker";
import "../widgets/yaac-combo";
import "../widgets/yaac-scale-chart";
import type { ScaleCfg } from "../model/scale";
import { formatProgram, parseProgram, type ProgramRow } from "../model/program";

export interface BlockDialogResult {
  id: string;
  params: Record<string, Value>;
  comment: string;
  expose: Record<string, ExposeMeta>;
  hand: Record<string, HandEntry>;
  /** Only set for blocks with a state (catalog ``retain``). */
  retain?: boolean;
}

export class YaacBlockDialog extends YaacDialogBase {
  @property({ attribute: false }) block!: BlockData;
  @property({ attribute: false }) entry!: CatalogEntry;
  /** Inputs driven by a wire (their constant is shown disabled). */
  @property({ attribute: false }) wired: Set<string> = new Set();
  /** Known page reference names (suggestions for REF blocks). */
  @property({ attribute: false }) refNames: string[] = [];
  @property({ attribute: false }) states: HassStates = {};
  /** Checks a new block id (null = ok); missing = id not editable (online mode). */
  @property({ attribute: false }) idError?: (id: string) => string | null;
  /** Live values of the block inputs (online mode). */
  @property({ attribute: false }) liveInputs: Record<string, number | undefined> = {};
  /** Offer "Save as block type" (areas) and "Edit block type" (instances); off in online mode. */
  @property({ type: Boolean }) typeActions = false;

  @state() private raw: Record<string, string | boolean> = {};
  @state() private comment = "";
  @state() private blockId = "";
  @state() private expose: Record<string, ExposeMeta> = {};
  @state() private hand: Record<string, HandEntry> = {};
  @state() private retain = true;
  private fields: ParamField[] = [];

  static styles = dialogStyles;

  connectedCallback(): void {
    super.connectedCallback();
    this.fields = paramFields(this.entry, this.block.params);
    const p = this.block.params;
    const raw: Record<string, string | boolean> = {};
    for (const f of this.fields) {
      const has = Object.prototype.hasOwnProperty.call(p, f.key);
      const v = has ? p[f.key] : f.default;
      if (f.kind === "bool") raw[f.key] = !!v;
      else if (f.kind === "optional") raw[f.key] = v === null || v === undefined ? "" : f.type === "BOOL" ? String(!!v) : formatValue(v);
      else if (f.kind === "number") raw[f.key] = has ? formatValue(v) : "";
      else raw[f.key] = String(v ?? "");
    }
    this.raw = raw;
    this.comment = this.block.comment ?? "";
    this.blockId = this.block.id;
    this.expose = structuredClone(this.block.expose ?? {});
    this.hand = structuredClone(this.block.hand ?? {});
    this.retain = this.block.retain !== false;
    this.addEventListener("keydown", this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.close();
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || !(e.composedPath()[0] instanceof HTMLTextAreaElement))) {
      e.preventDefault();
      this.apply();
    }
  };

  private parsed() {
    return this.fields.map((f) => ({ f, r: parseField(f, this.raw[f.key]) }));
  }

  private apply(): void {
    const res = this.parsed();
    if (res.some(({ r }) => !r.ok) || this.idProblem()) return;
    // input count of variadic blocks is changed on the canvas, not here
    const params: Record<string, Value> = N_INPUTS in this.block.params ? { [N_INPUTS]: this.block.params[N_INPUTS] } : {};
    for (const { f, r } of res) {
      if (f.input && this.wired.has(f.key)) {
        // keep a constant hidden by a wire as it was
        if (f.key in this.block.params) params[f.key] = this.block.params[f.key];
      } else if (r.ok && r.value !== undefined) params[f.key] = r.value;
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
    this.dispatchEvent(new CustomEvent("apply", { detail }));
  }

  private idProblem(): string | null {
    const id = this.blockId.trim();
    return id === this.block.id || !this.idError ? null : this.idError(id);
  }

  private renderId() {
    if (!this.idError) return html`${this.block.id}`;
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
  }

  private renderInput(f: ParamField, error: string | undefined) {
    const v = this.raw[f.key];
    const disabled = f.input && this.wired.has(f.key);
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
        ${f.meta.options!.map((o) => html`<option value=${o} ?selected=${o === String(v)}>${o}</option>`)}</select>`;
    }
    if (f.kind === "optional" && f.type === "BOOL") {
      return html`<select .value=${String(v)} @change=${text}>
        <option value="" ?selected=${v === ""}>${t("empty: hold last value")}</option>
        <option value="false" ?selected=${v === "false"}>${t("0 (off)")}</option>
        <option value="true" ?selected=${v === "true"}>${t("1 (on)")}</option></select>`;
    }
    if (this.entry.category === "ref" && f.key === "name") {
      return html`<yaac-combo placeholder=${t("e.g. setpoint_living")} .value=${String(v)} .options=${this.refNames} @change=${combo}></yaac-combo>`;
    }
    if (f.kind === "text" && f.meta.suggest?.length) {
      return html`<yaac-combo .value=${String(v)} .options=${f.meta.suggest} @change=${combo}></yaac-combo>`;
    }
    if (f.kind === "text" && f.key === "PROGRAM") {
      const rows = parseProgram(String(v));
      const put = (i: number, k: keyof ProgramRow, val: string) =>
        this.set(f.key, formatProgram(rows.map((r, j) => (j === i ? { ...r, [k]: val } : r))));
      const cell = (i: number, k: keyof ProgramRow, ph: string, w: string) => html`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${w}" placeholder=${ph} .value=${rows[i][k]} @change=${(e: Event) => put(i, k, (e.target as HTMLInputElement).value)} />`;
      return html`<div class="program">
        ${rows.map(
          (_, i) => html`<div class="prow">
            ${cell(i, "days", t("daily"), "7em")} ${cell(i, "time", "06:00", "4.5em")} = ${cell(i, "value", "0", "4em")}
            <button type="button" title=${t("Delete row")} @click=${() => this.set(f.key, formatProgram(rows.filter((_, j) => j !== i)))}>✕</button>
          </div>`,
        )}
        <button type="button" @click=${() => this.set(f.key, formatProgram([...rows, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${t("Switch point")}</button>
        ${error ? html`<input type="text" class="bad" .value=${String(v)} @input=${text} />` : nothing}
      </div>`;
    }
    if (f.kind === "text" && f.key === "attribute") {
      const entity = String(this.raw.entity_id ?? "");
      return html`<yaac-combo .value=${String(v)} placeholder=${t("empty = state")} .options=${attributeNames(this.states, entity)} @change=${combo}></yaac-combo>`;
    }
    const placeholder =
      f.kind === "optional" ? t("empty: hold last value") : f.kind === "number" ? t("Default {value}", { value: formatValue(f.default) }) : "";
    return html`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${error ? "bad" : ""} inputmode=${f.kind === "text" ? "text" : "decimal"}
      .value=${String(v)} placeholder=${disabled ? t("wired") : placeholder} ?disabled=${disabled} @input=${text} />`;
  }

  private renderField(f: ParamField, error: string | undefined) {
    const unit = f.meta.unit ? html` <span class="unit">[${f.meta.unit}]</span>` : nothing;
    return html`<div class="row">
      <label title=${f.key}>${portLabel(this.entry, f.key)}${unit}</label>
      <div>
        ${this.renderInput(f, error)}
        ${error ? html`<div class="err">${error}</div>` : nothing}
        ${f.desc ? html`<div class="help">${f.desc}${f.input && this.wired.has(f.key) ? ` · ${t("wired")}` : ""}</div>` : nothing}
      </div>
    </div>`;
  }

  private setExpose(port: string, meta: ExposeMeta | null): void {
    const next = { ...this.expose };
    if (meta) next[port] = meta;
    else delete next[port];
    this.expose = next;
  }

  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  private renderExpose() {
    const outs = Object.entries(this.entry.outputs);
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
              : html`<div class="help">${type}</div>`}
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
    const outs = Object.entries(this.entry.outputs);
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

  private warning(): string | null {
    return this.entry.type === "FORECAST" ? forecastWarning(this.states, this.raw) : null;
  }

  render() {
    const e = this.entry;
    const res = this.parsed();
    const err = new Map(res.map(({ f, r }) => [f.key, r.ok ? undefined : r.error]));
    const params = this.fields.filter((f) => !f.input);
    const inputs = this.fields.filter((f) => f.input);
    const idErr = this.idProblem();
    const invalid = !!idErr || res.some(({ f, r }) => !r.ok && !(f.input && this.wired.has(f.key)));
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Properties {id}", { id: this.block.id })} @pointerdown=${(ev: Event) => ev.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${e.color}">${e.symbol}</span>
          <div><h2>${e.title}</h2><div class="sub">${this.renderId()} · ${e.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${e.desc ? html`<p class="desc">${e.desc}</p>` : nothing}
          ${idErr ? html`<p class="err">${idErr}</p>` : nothing}
          ${this.blockId.trim() !== this.block.id && !idErr && Object.keys(this.block.expose ?? {}).length
            ? html`<p class="warn">${t("Exposed outputs of this block become new HA entities after renaming.")}</p>`
            : nothing}
          ${this.warning() ? html`<p class="warn">${this.warning()}</p>` : nothing}
          ${params.length ? html`<h3>${t("Parameters")}</h3>${params.map((f) => this.renderField(f, err.get(f.key)))}` : nothing}
          ${inputs.length ? html`<h3>${t("Constants at inputs")}</h3>${inputs.map((f) => this.renderField(f, err.get(f.key)))}` : nothing}
          ${e.type === "SCALE" ? this.renderScale() : nothing}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${e.type === "NOTE" ? t("Text") : e.type === "FRAME" ? t("Title") : t("Comment")}</h3>
          <textarea rows=${e.type === "NOTE" ? 6 : 2}
            placeholder=${e.type === "NOTE" ? t("Text of the note") : e.type === "FRAME" ? t("e.g. Outdoor temperature") : t("Shown below the block")} .value=${this.comment}
            @input=${(ev: Event) => (this.comment = (ev.target as HTMLTextAreaElement).value)}></textarea>
        </div>
        <footer>
          ${this.typeActions && e.type === "FRAME"
            ? html`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${t("Save as block type…")}</button>`
            : nothing}
          ${this.typeActions && isInstance(e.type)
            ? html`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${t("Edit block type")}</button>`
            : nothing}
          <button @click=${() => this.close()}>${t("Cancel")}</button>
          <button class="primary" ?disabled=${invalid} @click=${() => this.apply()}>${t("Apply")}</button>
        </footer>
      </div>`;
  }

  protected firstUpdated(): void {
    this.renderRoot.querySelector<HTMLElement>(".card")?.focus();
  }
}

customElements.define("yaac-block-dialog", YaacBlockDialog);
