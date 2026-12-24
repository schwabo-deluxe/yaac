/**
 * Table editor of the BLINDS block: one row per blind (name, window number, door, own settings)
 * and the own texts. Works on the texts of the `blinds` and `texts` params and emits ``change``
 * with ``{key, value}`` (the new text, JSON); all logic is in model/blinds.ts.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import {
  addBlind,
  appliedWindowType,
  applyWindowType,
  addProfile,
  addSetting,
  changeSetting,
  moveProfile,
  parseSettingText,
  profileProblems,
  profileRows,
  profilesValue,
  removeProfile,
  removeSetting,
  setProfile,
  settingProblem,
  MAX_PROFILES,
  type ProfileRow,
  addText,
  badNames,
  blindProblems,
  blindRows,
  blindsValue,
  MAX_BLINDS,
  moveBlind,
  removeBlind,
  removeText,
  setBlind,
  setText,
  textProblems,
  textRows,
  TEXT_KEYS,
  textsValue,
  windowNumber,
  windowTypes,
  type BlindRow,
  type TextRow,
} from "../model/blinds";
import {
  applyUndo,
  defaultText,
  fieldDetail,
  fieldLabel,
  freeFields,
  hasOwn,
  ownKeys,
  parseOwnJson,
  pickerGroups,
  roomText,
  resetAllOwn,
  resetOwn,
  setOwn,
  settingFields,
  startValue,
  typedSetting,
  undoRemoveBlind,
  undoReset,
  undoResetAll,
  type SettingField,
  type Undo,
} from "../model/blind-settings";
import type { CfgSchema, Value } from "../model/types";

export class YaacBlindsEditor extends LitElement {
  /** Text of the `blinds` param (JSON or YAML list). */
  @property() blinds = "";
  /** Text of the `texts` param. */
  @property() texts = "";
  /** Text of the `profiles` param. */
  @property() profiles = "";
  /** Schema of the blind settings (field picker and checks of the profile settings). */
  @property({ attribute: false }) schema: CfgSchema | undefined;
  /** Default of `blinds` (shown while the text is empty). */
  @property({ attribute: false }) fallback: Value | undefined;
  /** Texts of override cells that do not parse yet, by row. */
  @state() private drafts: Record<number, { text: string; message: string }> = {};
  /** Text of the JSON field while it has focus (never reformatted under the caret), by blind name. */
  @state() private jsonText: Record<string, string> = {};
  /** Blind whose settings picker is open ("" = none) and its search text. */
  @state() private pickerOpen = "";
  @state() private pickerQ = "";
  private lastReason = "";
  /** Blinds whose own settings show as JSON ("Advanced: JSON"), by name. */
  @state() private jsonOpen: Record<string, boolean> = {};
  /** Texts of setting fields that do not parse (`<blind>:<key>`) with their problem. */
  @state() private bad: Record<string, { text: string; problem: string }> = {};
  /** Last removal with its undo ("<what> · Undo"). */
  @state() private toast: { undo: Undo } | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private rowsNow: BlindRow[] = [];

  static styles = css`
    :host { display: block; padding-bottom: 24px; }
    .grid { display: flex; flex-direction: column; gap: 4px; }
    .card { border: 1px solid var(--yaac-border); border-radius: 10px; padding: 8px; margin-bottom: 8px; background: var(--yaac-surface); }
    .chead { display: grid; grid-template-columns: 1.4em minmax(0, 1fr) auto; gap: 6px; align-items: center; }
    .cmeta { display: grid; grid-template-columns: 5.5em 3em minmax(0, 1fr); gap: 6px; align-items: end; margin-top: 6px; font-size: 12px; color: var(--yaac-muted); }
    .cmeta .cap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .cmeta .cap span { font-size: 11px; line-height: 1.1; }
    .cmeta .cap.door { align-items: center; }
    .own { margin-top: 8px; border-top: 1px solid var(--yaac-border); padding-top: 6px; }
    .own h5 { margin: 0 0 4px; font-size: 12px; display: flex; gap: 6px; align-items: center; justify-content: space-between; }
    .own h5 .links { display: flex; gap: 6px; }
    .frow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(5.5em, 8em) 2.6em 34px; gap: 4px 6px; align-items: start; margin-bottom: 4px; }
    .lbl { display: flex; flex-direction: column; gap: 1px; min-width: 0; padding-top: 2px; }
    .ltxt { font-size: 12.5px; line-height: 1.25; overflow-wrap: anywhere; }
    .ldet { font-size: 11px; color: var(--yaac-muted); line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
    .kname { font: 10px ui-monospace, Consolas, monospace; color: var(--yaac-muted); overflow-wrap: anywhere; }
    .room { font-size: 11px; color: var(--yaac-muted); }
    .frow .unit { padding-top: 8px; }
    .frow .unit { font-size: 11px; color: var(--yaac-muted); }
    .frow.unk .ltxt { color: var(--yaac-muted); font-style: italic; }
    .frow input[type="text"], .frow select { height: 32px; }
    .frow input[type="checkbox"] { width: 20px; height: 20px; justify-self: start; }
    .ferr { grid-column: 1 / -1; font-size: 11px; color: var(--yaac-error); margin: -2px 0 2px; }
    .add { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; margin-top: 6px; }
    .addbtn { height: 36px; padding: 0 12px; justify-self: start; }
    .picker, textarea { scroll-margin: 12px 0 90px; }
    .picker { margin-top: 6px; border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px; background: var(--yaac-surface-2); }
    .psearch { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; }
    .psearch input { box-sizing: border-box; width: 100%; height: 36px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-text); font: 14px var(--yaac-font, system-ui, sans-serif); }
    .psearch button { height: 36px; padding: 0 12px; }
    .plist { max-height: 260px; overflow-y: auto; margin-top: 6px; overscroll-behavior: contain; }
    .pgroup { position: sticky; top: 0; background: var(--yaac-surface-2); font-size: 11px; font-weight: 600; color: var(--yaac-muted); padding: 4px 2px 2px; }
    .pitem { display: flex; flex-direction: column; align-items: flex-start; gap: 0; width: 100%; height: auto; min-height: 40px; padding: 4px 8px; margin-bottom: 2px; text-align: left; background: var(--yaac-surface); }
    .ptxt { font-size: 12.5px; line-height: 1.25; }
    .pkey { font: 10px ui-monospace, Consolas, monospace; color: var(--yaac-muted); }
    textarea { box-sizing: border-box; width: 100%; min-height: 80px; margin-top: 6px; padding: 6px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface);
      color: var(--yaac-text); font: 12px ui-monospace, Consolas, monospace; }
    textarea.bad { border-color: var(--yaac-error); }
    .inh { font-size: 11px; color: var(--yaac-muted); margin: 2px 0 4px; }
    button.link { border: none; background: none; color: var(--yaac-accent); height: auto; min-width: 0; padding: 2px 0; cursor: pointer; text-decoration: underline; }
    .toast { position: sticky; bottom: 12px; z-index: 5; display: flex; gap: 10px; align-items: center; justify-content: space-between; padding: 6px 8px 6px 14px; margin-top: 6px;
      border-radius: 8px; background: var(--yaac-text); color: var(--yaac-surface); font-size: 13px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35); }
    .toast button { height: 32px; background: transparent; color: inherit; border-color: color-mix(in srgb, currentColor 50%, transparent); padding: 0 12px; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    select { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 12px var(--yaac-font, system-ui, sans-serif); }
    input[type="checkbox"] { accent-color: var(--yaac-accent); margin: 0 auto; }
    button { height: 28px; min-width: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .acts { display: flex; gap: 2px; }
    .tools { margin-top: 6px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; color: var(--yaac-muted); }
    .err { font-size: 12px; color: var(--yaac-error); margin-top: 4px; }
    h4 { margin: 14px 0 6px; font-size: 13px; }
    .trow { display: grid; grid-template-columns: minmax(8em, 12em) 1fr 28px; gap: 4px; align-items: center; margin-bottom: 4px; }
    .prof { border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px; margin-bottom: 6px; }
    .phead { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em auto; gap: 4px; align-items: center; margin-bottom: 4px; }
    .srow { display: grid; grid-template-columns: minmax(8em, 1fr) minmax(6em, 1fr) 28px; gap: 4px; align-items: center; margin: 0 0 3px 1.4em; }
    @media (pointer: coarse) {
      button, .acts button { min-width: 40px; height: 40px; }
      .acts { gap: 8px; }
      .frow { grid-template-columns: minmax(0, 1fr) minmax(5.5em, 8em) 2.4em 40px; }
      .frow input[type="text"], .frow select, input[type="text"], select { height: 40px; }
      button.link { height: 36px; padding: 0 4px; }
      .toast button { height: 40px; }
    }
    .none { padding: 6px 0; color: var(--yaac-muted); font-size: 12px; }
  `;

  /** Scroll the part just opened into view (the dialog's footer must not cover it). */
  private reveal(sel: string, block: ScrollLogicalPosition): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector(sel)?.scrollIntoView({ block, behavior: "smooth" }));
  }

  private rows(): BlindRow[] | null {
    const r = blindRows(this.blinds);
    if (!r.ok) return null;
    if (r.rows.length || this.blinds.trim()) return r.rows;
    const d = blindRows(JSON.stringify(this.fallback ?? []));
    return d.ok ? d.rows : [];
  }

  private emit(key: "blinds" | "texts" | "profiles", value: Value): void {
    this.dispatchEvent(new CustomEvent("change", { detail: { key, value: JSON.stringify(value) }, bubbles: true, composed: true }));
  }

  private putBlinds(rows: BlindRow[]): void {
    this.emit("blinds", blindsValue(rows));
  }

  private putTexts(rows: TextRow[]): void {
    this.emit("texts", textsValue(rows));
  }

  private onOverride(rows: BlindRow[], i: number, text: string): void {
    const r = parseOwnJson(text);
    const drafts = { ...this.drafts };
    this.jsonText = { ...this.jsonText, [rows[i].name]: text };
    if (r.ok) {
      delete drafts[i];
      this.drafts = drafts;
      this.putBlinds(setBlind(rows, i, { override: r.value }));
    } else {
      drafts[i] = { text, message: r.message };
      this.drafts = drafts;
    }
  }

  /** Blur of the JSON field: valid text is shown formatted again, invalid text stays (and blocks Apply). */
  private onJsonBlur(name: string, i: number): void {
    if (this.drafts[i] !== undefined) return;
    const j = { ...this.jsonText };
    delete j[name];
    this.jsonText = j;
  }

  /** Reason Apply is blocked (an own-settings JSON that does not parse), "" when none. */
  private reason(): string {
    const rows = this.rowsNow;
    for (const [i, d] of Object.entries(this.drafts)) return `${rows[Number(i)]?.name ?? i}: ${d.message}`;
    return "";
  }

  protected updated(): void {
    const r = this.reason();
    if (r === this.lastReason) return;
    this.lastReason = r;
    this.dispatchEvent(new CustomEvent("validity", { detail: { reason: r }, bubbles: true, composed: true }));
  }

  private flash(u: Undo | null): void {
    if (!u) return;
    this.toast = { undo: u };
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toast = null), 7000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
  }

  private doUndo(): void {
    if (!this.toast) return;
    const u = this.toast.undo;
    this.toast = null;
    this.putBlinds(applyUndo(this.rowsNow, u, MAX_BLINDS));
  }

  private clearBad(blind: string, key: string): void {
    const k = `${blind}:${key}`;
    if (!(k in this.bad)) return;
    const b = { ...this.bad };
    delete b[k];
    this.bad = b;
  }

  /** One own setting of a blind: label, input with the default as placeholder, unit, reset. */
  private renderOwn(rows: BlindRow[], i: number, key: string, f: SettingField | undefined) {
    const r = rows[i];
    const v = r.override![key];
    const bk = `${r.name}:${key}`;
    const bad = this.bad[bk];
    const reset = () => {
      this.clearBad(r.name, key);
      this.flash(undoReset(r, key));
      this.putBlinds(setBlind(rows, i, { override: resetOwn(r, key).override }));
    };
    const put = (value: Value) => {
      this.clearBad(r.name, key);
      this.putBlinds(setBlind(rows, i, { override: setOwn(r, key, value).override }));
    };
    const ph = f ? defaultText(f) : "";
    let input;
    if (!f) {
      input = html`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${JSON.stringify(v)} aria-label=${key} disabled title=${t("Unknown setting: kept as it is, edit it in the JSON")} />`;
    } else if (f.kind === "bool") {
      input = html`<input type="checkbox" .checked=${v === true} aria-label=${key} @change=${(e: Event) => put((e.target as HTMLInputElement).checked)} />`;
    } else if (f.kind === "select") {
      input = html`<select aria-label=${key} @change=${(e: Event) => put((e.target as HTMLSelectElement).value)}>
        ${f.options.map((o) => html`<option value=${o} ?selected=${o === v}>${o}</option>`)}</select>`;
    } else {
      input = html`<input type="text" inputmode=${f.kind === "number" ? "decimal" : "text"} autocomplete="off" data-1p-ignore data-lpignore="true" class=${bad ? "bad" : ""}
        .value=${bad ? bad.text : v === null ? "" : String(v)} placeholder=${ph} aria-label=${key}
        @change=${(e: Event) => {
          const text = (e.target as HTMLInputElement).value;
          const res = typedSetting(this.schema, key, text);
          if (res.kind === "reset") reset();
          else if (res.kind === "set") put(res.value);
          else this.bad = { ...this.bad, [bk]: { text, problem: res.problem } };
        }} />`;
    }
    const room = f ? roomText(f) : "";
    const detail = f ? fieldDetail(f) : "";
    return html`<div class="frow ${f ? "" : "unk"}">
      <span class="lbl" title=${f?.desc ?? ""}>
        <span class="ltxt">${f ? fieldLabel(f) : key}</span>
        ${f ? nothing : html`<span class="ldet">${t("Unknown setting")}</span>`}
        ${detail ? html`<span class="ldet">${detail}</span>` : nothing}
        ${f ? html`<span class="kname">${key}</span>` : nothing}
        ${room ? html`<span class="room">${room}</span>` : nothing}
      </span>${input}<span class="unit">${f?.unit ?? ""}</span>
      <button type="button" title=${f ? t("Back to the default ({value})", { value: ph || "-" }) : t("Remove")} aria-label=${t("Reset {key} to default", { key })} @click=${reset}>↺</button>
      ${bad ? html`<div class="ferr">${bad.problem}</div>` : nothing}
    </div>`;
  }

  /** Searchable list of the settings a blind does not set yet, grouped like the Settings block; a setting is added only by choosing it. */
  private renderPicker(rows: BlindRow[], i: number, free: SettingField[]) {
    const r = rows[i];
    if (this.pickerOpen !== r.name)
      return html`<div class="add"><button type="button" class="addbtn" @click=${() => { this.pickerOpen = r.name; this.pickerQ = ""; this.reveal(".picker", "start"); }}>+ ${t("Add setting")}…</button></div>`;
    const groups = pickerGroups(this.schema, free, this.pickerQ);
    return html`<div class="picker">
      <div class="psearch"><input type="search" class="pq" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${t("Search settings")} placeholder=${t("Search settings")}
        .value=${this.pickerQ} @input=${(e: Event) => (this.pickerQ = (e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter") e.preventDefault(); }} />
        <button type="button" class="pclose" @click=${() => (this.pickerOpen = "")}>${t("Close")}</button></div>
      <div class="plist" role="listbox" aria-label=${t("Add setting")}>
        ${groups.length ? nothing : html`<div class="none">${t("No setting found")}</div>`}
        ${groups.map(
          (g) => html`<div class="pgroup">${g.title}</div>${g.fields.map(
            (f) => html`<button type="button" class="pitem" role="option" title=${f.desc} @click=${() => {
              this.pickerOpen = "";
              if (!hasOwn(r, f.key)) this.putBlinds(setBlind(rows, i, { override: setOwn(r, f.key, startValue(f)).override }));
            }}><span class="ptxt">${fieldLabel(f)}</span><span class="pkey">${f.key}${f.unit ? ` [${f.unit}]` : ""}</span></button>`,
          )}`,
        )}
      </div>
    </div>`;
  }

  private renderCard(rows: BlindRow[], i: number, bad: Set<number>) {
    const r = rows[i];
    const text = (e: Event) => (e.target as HTMLInputElement).value;
    const w = Number.isInteger(r.window) && r.window >= 0;
    const own = ownKeys(r, this.schema);
    const fields = settingFields(this.schema);
    const free = freeFields(r, this.schema);
    const json = this.jsonOpen[r.name] === true;
    const draft = this.drafts[i];
    const count = own.known.length + own.unknown.length;
    return html`<div class="card">
      <div class="chead"><span class="n">${i + 1}</span>
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${bad.has(i) ? "bad" : ""} .value=${r.name} aria-label=${t("Name")}
          @change=${(e: Event) => this.putBlinds(setBlind(rows, i, { name: text(e).trim() }))} />
        <span class="acts">
          <button type="button" title=${t("Move up")} ?disabled=${i === 0} @click=${() => this.putBlinds(moveBlind(rows, i, -1))}>↑</button>
          <button type="button" title=${t("Move down")} ?disabled=${i === rows.length - 1} @click=${() => this.putBlinds(moveBlind(rows, i, 1))}>↓</button>
          <button type="button" title=${t("Delete row")} ?disabled=${rows.length <= 1} @click=${() => { this.flash(undoRemoveBlind(rows, i)); this.putBlinds(removeBlind(rows, i)); }}>✕</button>
        </span></div>
      <div class="cmeta">
        <label class="cap"><span>${t("Window no.")}</span><input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class="wnd ${w ? "" : "bad"}" .value=${String(r.window)} aria-label=${t("Window")}
          title=${t("Window number in the facade block, 0 = no glass geometry")}
          @change=${(e: Event) => {
            const n = windowNumber(text(e));
            this.putBlinds(setBlind(rows, i, { window: Number.isNaN(n) ? -1 : n }));
          }} /></label>
        <label class="cap door"><span>${t("Door")}</span><input type="checkbox" class="door" .checked=${r.door} aria-label=${t("Door")} title=${t("The door input blocks this blind")}
          @change=${(e: Event) => this.putBlinds(setBlind(rows, i, { door: (e.target as HTMLInputElement).checked }))} /></label>
        <label class="cap"><span>${t("Window type")}</span><select class="wtype" aria-label=${t("Window type")} title=${t("Fills the own settings with the values of a window type")}
          @change=${(e: Event) => {
            const name = (e.target as HTMLSelectElement).value;
            if (name) this.putBlinds(setBlind(rows, i, { override: applyWindowType(r, this.schema, name).override }));
          }}>
          <option value="" ?selected=${appliedWindowType(r, this.schema) === ""}>${t("Window type…")}</option>
          ${windowTypes(this.schema).map(({ name, title }) => html`<option value=${name} ?selected=${appliedWindowType(r, this.schema) === name}>${title}</option>`)}
        </select></label>
      </div>
      <div class="own">
        <h5><span>${t("Own settings")} (${count})</span>
          <span class="links">
            ${count ? html`<button type="button" class="link" @click=${() => { this.flash(undoResetAll(r)); this.putBlinds(setBlind(rows, i, { override: resetAllOwn(r).override })); }}>${t("Reset all")}</button>` : nothing}
            <button type="button" class="link" aria-pressed=${json} @click=${() => { this.jsonOpen = { ...this.jsonOpen, [r.name]: !json }; if (!json) this.reveal("textarea", "center"); }}>${t("Advanced: JSON")}</button>
          </span></h5>
        ${count ? nothing : html`<div class="inh">${t("Inherits the room settings. Add a setting to deviate for this blind.")}</div>`}
        ${own.known.map((k) => this.renderOwn(rows, i, k, fields.find((f) => f.key === k)))}
        ${own.unknown.map((k) => this.renderOwn(rows, i, k, undefined))}
        ${free.length ? this.renderPicker(rows, i, free) : nothing}
        ${json || draft !== undefined
          ? html`<textarea spellcheck="false" class=${draft !== undefined ? "bad" : ""} aria-label=${t("Own settings (JSON)")} placeholder='{"pos_shade": 20}'
              .value=${live(this.jsonText[r.name] ?? (r.override ? JSON.stringify(r.override, null, 1) : ""))}
              @input=${(e: Event) => this.onOverride(rows, i, (e.target as HTMLTextAreaElement).value)}
              @blur=${() => this.onJsonBlur(r.name, i)}></textarea>
            ${draft !== undefined ? html`<div class="err" role="alert">${draft.message} ${t("Apply stays disabled until this is fixed.")}</div>` : nothing}`
          : nothing}
      </div>
    </div>`;
  }

  private renderBlinds(rows: BlindRow[]) {
    this.rowsNow = rows;
    const bad = badNames(rows);
    const problems = blindProblems(rows);
    return html`${rows.map((_, i) => this.renderCard(rows, i, bad))}
      ${problems.map((p) => html`<div class="err">${p}</div>`)}
      <div class="tools"><button type="button" ?disabled=${rows.length >= MAX_BLINDS} @click=${() => this.putBlinds(addBlind(rows))}>+ ${t("Blind")}</button>
        <span>${rows.length} / ${MAX_BLINDS}</span></div>
      ${this.toast
        ? html`<div class="toast" role="status"><span>${this.toast.undo.label}</span><button type="button" @click=${() => this.doUndo()}>${t("Undo")}</button></div>`
        : nothing}`;
  }

  private putProfiles(rows: ProfileRow[]): void {
    this.emit("profiles", profilesValue(rows));
  }

  private renderSetting(rows: ProfileRow[], pi: number, key: string) {
    const row = rows[pi];
    const v = row.set[key];
    const f = this.schema?.fields[key];
    const bad = settingProblem(this.schema, key, v) !== undefined;
    const apply = (patch: { key?: string; value?: Value }) => this.putProfiles(setProfile(rows, pi, { set: changeSetting(row, key, patch).set }));
    const value =
      typeof f?.default === "boolean"
        ? html`<input type="checkbox" .checked=${v === true} aria-label=${t("Value")} @change=${(e: Event) => apply({ value: (e.target as HTMLInputElement).checked })} />`
        : f?.options?.length
          ? html`<select class=${bad ? "bad" : ""} aria-label=${t("Value")} @change=${(e: Event) => apply({ value: (e.target as HTMLSelectElement).value })}>
              ${f.options.map((o) => html`<option value=${o} ?selected=${o === v}>${o}</option>`)}
            </select>`
          : html`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${bad ? "bad" : ""} .value=${v === null ? "" : String(v)} aria-label=${t("Value")}
              title=${f?.unit ?? ""}
              @change=${(e: Event) => {
                const r = parseSettingText(this.schema, key, (e.target as HTMLInputElement).value);
                if (r.ok) apply({ value: r.value });
              }} />`;
    return html`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${f || !this.schema ? "" : "bad"} .value=${key} aria-label=${t("Setting")}
        @change=${(e: Event) => apply({ key: (e.target as HTMLInputElement).value.trim() })} />
      ${value}
      <button type="button" title=${t("Delete row")} @click=${() => this.putProfiles(setProfile(rows, pi, removeSetting(row, key)))}>✕</button>
    </div>`;
  }

  private renderProfiles() {
    const r = profileRows(this.profiles);
    if (!r.ok) return html`<div class="err">${t("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const rows = r.rows;
    const problems = profileProblems(rows, this.schema);
    return html`${rows.length ? nothing : html`<div class="none">${t("No profiles: only the base settings apply.")}</div>`}
      ${rows.map(
        (row, i) => html`<div class="prof">
          <div class="phead">
            <span class="n" title=${t("Profile index (input profile)")}>${i + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${row.name} aria-label=${t("Name")}
              @change=${(e: Event) => this.putProfiles(setProfile(rows, i, { name: (e.target as HTMLInputElement).value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(row.max_h)} aria-label=${t("Max. hours")}
              title=${t("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(e: Event) => this.putProfiles(setProfile(rows, i, { max_h: Number((e.target as HTMLInputElement).value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${t("Move up")} ?disabled=${i === 0} @click=${() => this.putProfiles(moveProfile(rows, i, -1))}>↑</button>
              <button type="button" title=${t("Move down")} ?disabled=${i === rows.length - 1} @click=${() => this.putProfiles(moveProfile(rows, i, 1))}>↓</button>
              <button type="button" title=${t("Delete row")} @click=${() => this.putProfiles(removeProfile(rows, i))}>✕</button>
            </span>
          </div>
          ${Object.keys(row.set).map((k) => this.renderSetting(rows, i, k))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(setProfile(rows, i, addSetting(row, this.schema)))}>+ ${t("Setting")}</button></div>
        </div>`,
      )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(this.schema?.fields ?? {}).map((k) => html`<option value=${k}></option>`)}</datalist>
      ${problems.map((p) => html`<div class="err">${p}</div>`)}
      <div class="tools"><button type="button" ?disabled=${rows.length >= MAX_PROFILES} @click=${() => this.putProfiles(addProfile(rows))}>+ ${t("Profile")}</button>
        <span>${rows.length} / ${MAX_PROFILES}</span></div>`;
  }

  private renderTexts() {
    const r = textRows(this.texts);
    if (!r.ok) return html`<div class="none">${t("The texts are not valid; fix them in the field below.")}</div>`;
    const rows = r.rows;
    const problems = textProblems(rows);
    return html`${rows.length ? nothing : html`<div class="none">${t("No own texts: the built-in texts of the language are used.")}</div>`}
      ${rows.map(
        (row, i) => html`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${TEXT_KEYS.includes(row.key) ? "" : "bad"} .value=${row.key}
            @change=${(e: Event) => this.putTexts(setText(rows, i, { key: (e.target as HTMLInputElement).value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${row.value} placeholder=${t("Text (placeholders in curly braces are filled in)")}
            @change=${(e: Event) => this.putTexts(setText(rows, i, { value: (e.target as HTMLInputElement).value }))} />
          <button type="button" title=${t("Delete row")} @click=${() => this.putTexts(removeText(rows, i))}>✕</button>
        </div>`,
      )}
      <datalist id="yaac-blind-text-keys">${TEXT_KEYS.map((k) => html`<option value=${k}></option>`)}</datalist>
      ${problems.map((p) => html`<div class="err">${p}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(addText(rows))}>+ ${t("Text")}</button></div>`;
  }

  render() {
    const rows = this.rows();
    return html`${rows ? this.renderBlinds(rows) : html`<div class="err">${t("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${t("Profiles")}</h4>${this.renderProfiles()}
      <h4>${t("Own texts")}</h4>${this.renderTexts()}`;
  }
}

defineOnce("yaac-blinds-editor", YaacBlindsEditor);
