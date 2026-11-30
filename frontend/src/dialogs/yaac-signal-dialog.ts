/** Test signals: per input block a step, ramp, sine, pulse or constant instead of its history (backtest, simulation). */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import {
  fieldLabel,
  fieldUnit,
  kindLabel,
  parseSignal,
  previewSpan,
  rowsResult,
  rowWithKind,
  signalKinds,
  signalPreview,
  signalRows,
  sparkPath,
  type SignalInput,
  type SignalKind,
  type SignalRow,
} from "../model/signals";
import { formatElapsed } from "../model/sim";
import type { SignalSpec } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

const W = 140;
const H = 30;

export class YaacSignalDialog extends YaacDialogBase {
  @property({ attribute: false }) inputs: SignalInput[] = [];
  @property({ attribute: false }) signals: Record<string, SignalSpec> = {};
  /** "backtest" or "sim": only changes the help text. */
  @property() mode = "backtest";

  @state() private rows: Record<string, SignalRow> = {};

  static styles = [
    dialogStyles,
    css`
      .card { width: min(720px, calc(100% - 32px)); }
      .sig { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; border-bottom: 1px solid var(--yaac-border); }
      .sig:last-child { border-bottom: none; }
      .head { display: flex; align-items: center; gap: 10px; }
      .head .name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
      .head .name .src { color: var(--yaac-muted); font-weight: 400; }
      .head select { width: 140px; flex: 0 0 auto; }
      .head svg { flex: 0 0 auto; }
      .head svg path { fill: none; stroke: var(--yaac-accent); stroke-width: 1.5; }
      .head svg rect { fill: var(--yaac-surface-2); }
      .fields { display: flex; flex-wrap: wrap; gap: 6px 10px; padding-left: 2px; }
      .field { display: flex; flex-direction: column; gap: 2px; width: 110px; font-size: 12px; }
      .field input[type="text"] { height: 30px; }
      .field .check { height: 30px; }
      .field .hint { color: var(--yaac-muted); font-size: 11px; min-height: 13px; }
      .field .err { margin-top: 0; font-size: 11px; }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.rows = signalRows(this.inputs, this.signals);
    this.addEventListener("keydown", this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.requestClose();
  };

  private setRow(id: string, row: SignalRow): void {
    this.rows = { ...this.rows, [id]: row };
  }

  private setField(id: string, field: string, v: string | boolean): void {
    const row = this.rows[id];
    this.setRow(id, { ...row, raw: { ...row.raw, [field]: v } });
  }

  private apply(): void {
    const res = rowsResult(this.inputs, this.rows);
    if (Object.keys(res.errors).length) return;
    this.dispatchEvent(new CustomEvent("apply", { detail: res.signals }));
  }

  private renderInput(inp: SignalInput) {
    const row = this.rows[inp.id] ?? { kind: "", raw: {} };
    const parsed = row.kind ? parseSignal(row.kind, inp.type, row.raw) : null;
    const errors = parsed?.errors ?? {};
    const preview = parsed && !Object.keys(errors).length ? signalPreview(parsed.spec, inp.type, previewSpan(parsed.spec)) : null;
    return html`<div class="sig">
      <div class="head">
        <div class="name">${inp.id} <span class="src">${inp.source ? `(${inp.source})` : ""} · ${inp.type}</span></div>
        ${preview
          ? html`<svg width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="img"
              aria-label=${t("Preview over {span}", { span: formatElapsed(previewSpan(parsed!.spec)) })}>
              <title>${t("Preview over {span}", { span: formatElapsed(previewSpan(parsed!.spec)) })}</title>
              ${svg`<rect width=${W} height=${H} rx="4"></rect><path d=${sparkPath(preview, W, H)}></path>`}</svg>`
          : nothing}
        <select aria-label=${t("Signal of {id}", { id: inp.id })}
          @change=${(e: Event) => this.setRow(inp.id, rowWithKind(row, (e.target as HTMLSelectElement).value as SignalKind | "", inp.type))}>
          <option value="" ?selected=${!row.kind}>${this.mode === "sim" ? t("No signal (start value)") : t("No signal (history)")}</option>
          ${signalKinds(inp.type).map((k) => html`<option value=${k} ?selected=${row.kind === k}>${kindLabel(k)}</option>`)}
        </select>
      </div>
      ${row.kind
        ? html`<div class="fields">
            ${Object.entries(row.raw).map(([f, v]) => {
              const unit = fieldUnit(f);
              const secs = unit === "s" && typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
              return html`<label class="field">
                <span>${fieldLabel(f)}${unit ? html` <span class="hint">[${unit}]</span>` : nothing}</span>
                ${typeof v === "boolean"
                  ? html`<span class="check"><input type="checkbox" .checked=${v}
                      @change=${(e: Event) => this.setField(inp.id, f, (e.target as HTMLInputElement).checked)} />${v ? t("on") : t("off")}</span>`
                  : html`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${errors[f] ? "bad" : ""} .value=${v}
                      @input=${(e: Event) => this.setField(inp.id, f, (e.target as HTMLInputElement).value)} />`}
                ${errors[f]
                  ? html`<span class="err">${errors[f]}</span>`
                  : html`<span class="hint">${Number.isFinite(secs) && secs >= 60 ? formatElapsed(secs) : ""}</span>`}
              </label>`;
            })}
          </div>`
        : nothing}
    </div>`;
  }

  render() {
    const bad = Object.keys(rowsResult(this.inputs, this.rows).errors).length > 0;
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Test signals")} @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${t("Test signals")}</h2>
          <div class="sub">${t("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim"
            ? t("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.")
            : t("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length
            ? this.inputs.map((inp) => this.renderInput(inp))
            : html`<p class="desc">${t("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${t("Cancel")}</button>
          <button class="primary" ?disabled=${bad} @click=${() => this.apply()}>${t("Apply")}</button>
        </footer>
      </div>`;
  }
}

defineOnce("yaac-signal-dialog", YaacSignalDialog);
