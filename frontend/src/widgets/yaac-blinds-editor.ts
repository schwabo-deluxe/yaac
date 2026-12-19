/**
 * Table editor of the BLINDS block: one row per blind (name, window number, door, own settings)
 * and the own texts. Works on the texts of the `blinds` and `texts` params and emits ``change``
 * with ``{key, value}`` (the new text, JSON); all logic is in model/blinds.ts.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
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
  overrideResult,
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
  @state() private drafts: Record<number, string> = {};

  static styles = css`
    :host { display: block; }
    .grid { display: flex; flex-direction: column; gap: 4px; }
    .brow { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em 3.6em minmax(7em, 1fr) minmax(8em, 1.4fr) auto; gap: 4px; align-items: center; }
    @media (max-width: 640px) {
      .hrow { display: none; }
      .brow:not(.hrow) { grid-template-columns: 1.4em minmax(0, 1fr) 4.5em 2.4em; padding: 6px 0; border-top: 1px solid var(--yaac-border); }
      .brow .wtype { grid-column: 2 / 4; }
      .brow .acts { grid-column: 4; justify-self: end; }
      .brow .ovr { grid-column: 2 / 5; }
      .brow .acts button { min-width: 36px; height: 34px; }
    }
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
    .none { padding: 6px 0; color: var(--yaac-muted); font-size: 12px; }
  `;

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
    const r = overrideResult(text);
    const drafts = { ...this.drafts };
    if (r.ok) {
      delete drafts[i];
      this.drafts = drafts;
      this.putBlinds(setBlind(rows, i, { override: r.value }));
    } else {
      drafts[i] = text;
      this.drafts = drafts;
    }
  }

  private renderBlinds(rows: BlindRow[]) {
    const bad = badNames(rows);
    const problems = blindProblems(rows);
    const text = (e: Event) => (e.target as HTMLInputElement).value;
    return html`<div class="grid">
        <div class="brow hrow"><span></span><span class="head">${t("Name")}</span><span class="head">${t("Window")}</span><span class="head">${t("Door")}</span><span class="head" title=${t("Fills the own settings with the values of a window type")}>${t("Window type")}</span><span class="head">${t("Own settings (JSON)")}</span><span></span></div>
        ${rows.map((r, i) => {
          const draft = this.drafts[i];
          const w = Number.isInteger(r.window) && r.window >= 0;
          return html`<div class="brow"><span class="n">${i + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${bad.has(i) ? "bad" : ""} .value=${r.name} aria-label=${t("Name")}
              @change=${(e: Event) => this.putBlinds(setBlind(rows, i, { name: text(e).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class="wnd ${w ? "" : "bad"}" placeholder=${t("Window")} .value=${String(r.window)} aria-label=${t("Window")}
              title=${t("Window number in the facade block, 0 = no glass geometry")}
              @change=${(e: Event) => {
                const n = windowNumber(text(e));
                this.putBlinds(setBlind(rows, i, { window: Number.isNaN(n) ? -1 : n }));
              }} />
            <input type="checkbox" class="door" .checked=${r.door} aria-label=${t("Door")} title=${t("The door input blocks this blind")}
              @change=${(e: Event) => this.putBlinds(setBlind(rows, i, { door: (e.target as HTMLInputElement).checked }))} />
            <select class="wtype" aria-label=${t("Window type")} title=${t("Fills the own settings with the values of a window type")}
              @change=${(e: Event) => {
                const name = (e.target as HTMLSelectElement).value;
                if (name) this.putBlinds(setBlind(rows, i, { override: applyWindowType(r, this.schema, name).override }));
              }}>
              <option value="" ?selected=${appliedWindowType(r, this.schema) === ""}>${t("Choose…")}</option>
              ${windowTypes(this.schema).map(({ name, title }) => html`<option value=${name} ?selected=${appliedWindowType(r, this.schema) === name}>${title}</option>`)}
            </select>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class="ovr ${draft !== undefined ? "bad" : ""}" placeholder='{"pos_shade": 20}'
              .value=${draft ?? (r.override ? JSON.stringify(r.override) : "")} aria-label=${t("Own settings (JSON)")}
              @input=${(e: Event) => this.onOverride(rows, i, text(e))} />
            <span class="acts">
              <button type="button" title=${t("Move up")} ?disabled=${i === 0} @click=${() => this.putBlinds(moveBlind(rows, i, -1))}>↑</button>
              <button type="button" title=${t("Move down")} ?disabled=${i === rows.length - 1} @click=${() => this.putBlinds(moveBlind(rows, i, 1))}>↓</button>
              <button type="button" title=${t("Delete row")} ?disabled=${rows.length <= 1} @click=${() => this.putBlinds(removeBlind(rows, i))}>✕</button>
            </span></div>`;
        })}
      </div>
      ${Object.keys(this.drafts).length ? html`<div class="err">${t("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : nothing}
      ${problems.map((p) => html`<div class="err">${p}</div>`)}
      <div class="tools"><button type="button" ?disabled=${rows.length >= MAX_BLINDS} @click=${() => this.putBlinds(addBlind(rows))}>+ ${t("Blind")}</button>
        <span>${rows.length} / ${MAX_BLINDS}</span></div>`;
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
