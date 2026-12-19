/**
 * Target selection of a central block (CENTRAL_SHADE): a table of all compatible blocks of all
 * plans with a checkbox, filter and sorting, the coverage of the functions of the chosen targets
 * and the links to blocks that no longer exist. Emits ``change`` with ``{value}`` (the new text of
 * the `targets` param, JSON) and ``jump`` with ``{plan, sheet, block}`` (open that block); all logic
 * is in model/central.ts.
 */

import { askApp } from "../dialogs/ask";
import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import {
  FEATURES,
  NO_FILTER,
  buildRows,
  coverage,
  diffTargets,
  featureLabel,
  filterRows,
  groupsOf,
  invertRows,
  keyOf,
  parseTargets,
  removeMissing,
  roomOf,
  setRows,
  sortRows,
  stateLabel,
  targetsText,
  toggleRow,
  type CentralCandidate,
  type CentralFilter,
  type SortKey,
} from "../model/central";

export class YaacCentralTargets extends LitElement {
  /** Text of the `targets` param (JSON list of plan / block). */
  @property() value = "";
  /** Domain of the central block (shading). */
  @property() domain = "shading";
  /** The plan and block being edited (left out of "also in"). */
  @property() planId = "";
  @property() blockId = "";
  /** Loads the candidates (``yaac/central/candidates``). */
  @property({ attribute: false }) load: ((domain: string, planId: string, blockId: string) => Promise<CentralCandidate[]>) | undefined;

  @state() private cands: CentralCandidate[] = [];
  @state() private error = "";
  @state() private loading = false;
  @state() private filter: CentralFilter = { ...NO_FILTER };
  @state() private sort: { key: SortKey; desc: boolean } = { key: "room", desc: false };
  /** Targets when the widget loaded (what a save changes). */
  private initial = "";

  static styles = css`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 12px; }
    input[type="text"], select { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input[type="text"] { flex: 1 1 10em; min-width: 8em; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    input[type="checkbox"] { accent-color: var(--yaac-accent); }
    .cov { display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 12px; margin: 4px 0 8px; }
    .cov span { padding: 1px 6px; border-radius: 10px; background: var(--yaac-surface-2); }
    .cov .part { color: var(--yaac-warn, #b26a00); }
    .cov .none { color: var(--yaac-error); }
    .wrap { max-height: 46vh; overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; }
    table { border-collapse: collapse; width: 100%; font-size: 12px; }
    th { position: sticky; top: 0; background: var(--yaac-surface-2); text-align: left; font-weight: 600; padding: 4px 6px; cursor: pointer; white-space: nowrap; user-select: none; }
    td { padding: 3px 6px; border-top: 1px solid var(--yaac-border); vertical-align: middle; white-space: nowrap; }
    td.name { white-space: normal; min-width: 16em; max-width: 30em; }
    td.name span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    td.go button { height: 22px; padding: 0 6px; }
    tr.missing td { background: color-mix(in srgb, var(--yaac-error) 14%, transparent); }
    tr.off td.state { color: var(--yaac-muted); }
    td.state.error, td.state.missing { color: var(--yaac-error); }
    .feat { display: inline-flex; gap: 2px; flex-wrap: wrap; }
    .feat b { font-size: 10px; font-weight: 600; padding: 0 4px; border-radius: 8px; background: var(--yaac-surface-2); }
    .muted { color: var(--yaac-muted); }
    .err { color: var(--yaac-error); font-size: 12px; margin: 4px 0; }
    .sum { font-size: 12px; color: var(--yaac-muted); margin-top: 6px; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.initial = this.value;
    void this.reload();
  }

  /** Load the candidates again (the plans may have changed). */
  async reload(): Promise<void> {
    if (!this.load) return;
    this.loading = true;
    this.error = "";
    try {
      this.cands = await this.load(this.domain, this.planId, this.blockId);
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.loading = false;
    }
  }

  private emit(list: { plan: string; block: string }[]): void {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: targetsText(list) }, bubbles: true, composed: true }));
  }

  private async jump(r: { plan: string; sheet: string; block: string }): Promise<void> {
    const diff = diffTargets(parseTargets(this.initial) ?? [], parseTargets(this.value) ?? []);
    if ((diff.added.length || diff.removed.length) && !(await askApp(this, { title: t("Jump anyway?"), body: t("The target changes are not saved and will be lost. Jump anyway?"), ok: t("Jump") }, true))) return;
    this.dispatchEvent(new CustomEvent("jump", { detail: { plan: r.plan, sheet: r.sheet, block: r.block }, bubbles: true, composed: true }));
  }

  private head(key: SortKey, label: string) {
    const on = this.sort.key === key;
    return html`<th @click=${() => (this.sort = { key, desc: on ? !this.sort.desc : false })} title=${t("Sort by this column")}>${label}${on ? (this.sort.desc ? " ▼" : " ▲") : ""}</th>`;
  }

  render() {
    const targets = parseTargets(this.value);
    if (targets === null) return html`<div class="err">${t("The targets are not a valid list; fix them in the field below.")}</div>`;
    const all = buildRows(this.cands, targets);
    const shown = sortRows(filterRows(all, this.filter), this.sort.key, this.sort.desc);
    const sel = new Set(targets.map(keyOf));
    const features = FEATURES[this.domain] ?? [];
    const cov = coverage(all, sel, features);
    const missing = all.filter((r) => r.missing).length;
    const diff = diffTargets(parseTargets(this.initial) ?? [], targets);
    const groups = groupsOf(all);
    return html`
      <div class="bar">
        <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" placeholder=${t("Filter: name, room, plan, sheet, type")} .value=${this.filter.text}
          @input=${(e: Event) => (this.filter = { ...this.filter, text: (e.target as HTMLInputElement).value })} />
        ${groups.length > 1
          ? html`<select @change=${(e: Event) => (this.filter = { ...this.filter, group: (e.target as HTMLSelectElement).value })} title=${t("Plan group")}>
              <option value="">${t("All groups")}</option>
              ${groups.map((g) => html`<option value=${g} ?selected=${this.filter.group === g}>${g}</option>`)}
            </select>`
          : nothing}
        <select @change=${(e: Event) => (this.filter = { ...this.filter, feature: (e.target as HTMLSelectElement).value })} title=${t("Function")}>
          <option value="">${t("All functions")}</option>
          ${features.map((f) => html`<option value=${f} ?selected=${this.filter.feature === f}>${featureLabel(f)}</option>`)}
        </select>
        <label><input type="checkbox" .checked=${this.filter.onlyFree} @change=${(e: Event) => (this.filter = { ...this.filter, onlyFree: (e.target as HTMLInputElement).checked })} />${t("Not linked yet")}</label>
        <label><input type="checkbox" .checked=${this.filter.onlyRunning} @change=${(e: Event) => (this.filter = { ...this.filter, onlyRunning: (e.target as HTMLInputElement).checked })} />${t("Running plans only")}</label>
      </div>
      <div class="bar">
        <button type="button" @click=${() => this.emit(setRows(targets, shown, true))}>${t("All")}</button>
        <button type="button" @click=${() => this.emit(setRows(targets, shown, false))}>${t("None")}</button>
        <button type="button" @click=${() => this.emit(invertRows(targets, shown))}>${t("Invert")}</button>
        ${missing ? html`<button type="button" @click=${() => this.emit(removeMissing(targets, all))}>${t("Remove missing links")}</button>` : nothing}
        <button type="button" @click=${() => void this.reload()}>${t("Reload")}</button>
        <span class="muted">${this.loading ? t("Loading…") : t("{n} of {total} selected", { n: sel.size, total: all.filter((r) => !r.missing).length })}</span>
      </div>
      <div class="cov" title=${t("How many of the selected blocks support each function")}>
        ${cov.map((c) => html`<span class=${c.total === 0 ? "" : c.have === 0 ? "none" : c.have < c.total ? "part" : ""}>${featureLabel(c.feature)} ${c.have}/${c.total}</span>`)}
      </div>
      ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
      <div class="wrap"><table>
        <thead><tr><th></th>${this.head("name", t("Name"))}${this.head("room", t("Room"))}${this.head("plan", t("Plan"))}${this.head("sheet", t("Sheet"))}${this.head("type", t("Type"))}<th>${t("Functions")}</th>${this.head("state", t("Status"))}<th>${t("Also in")}</th><th></th></tr></thead>
        <tbody>
          ${shown.map(
            (r) => html`<tr class=${r.missing ? "missing" : r.state === "ok" ? "" : "off"}>
              <td><input type="checkbox" .checked=${sel.has(r.key)} ?disabled=${r.missing} @change=${() => this.emit(toggleRow(targets, r))} /></td>
              <td class="name" title=${r.name}><span>${r.name}</span></td><td>${r.missing ? "" : roomOf(r)}</td><td>${r.missing ? r.plan : r.plan_name}</td><td>${r.sheet_name}</td><td>${r.type}</td>
              <td><span class="feat">${r.features.map((f) => html`<b title=${featureLabel(f)}>${featureLabel(f).slice(0, 3)}</b>`)}</span></td>
              <td class="state ${r.state}">${stateLabel(r.state)}</td>
              <td class="muted">${r.also_in.map((a) => a.name).join(", ")}</td>
              <td class="go">${r.missing ? nothing : html`<button type="button" title=${t("Jump to block")} aria-label=${t("Jump to block")} @click=${() => this.jump(r)}>→</button>`}</td>
            </tr>`,
          )}
          ${shown.length ? nothing : html`<tr><td colspan="10" class="muted">${this.loading ? t("Loading…") : t("No compatible blocks found.")}</td></tr>`}
        </tbody>
      </table></div>
      ${diff.added.length || diff.removed.length
        ? html`<div class="sum">${t("Not saved yet: {added} added, {removed} removed.", { added: diff.added.length, removed: diff.removed.length })}</div>`
        : nothing}`;
  }
}

defineOnce("yaac-central-targets", YaacCentralTargets);
