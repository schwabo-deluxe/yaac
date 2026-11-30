/** Simulation scenarios of the plan: save the hand changes of the running simulation under a name, delete scenarios. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html } from "lit";
import { property, state } from "lit/decorators.js";
import { nextScenarioName, scenarioLines, scenarioNameError, scenarioSummary } from "../model/scenarios";
import type { Scenario } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

export class YaacScenarioDialog extends YaacDialogBase {
  @property({ attribute: false }) scenarios: Scenario[] = [];
  /** A simulation runs: its hand changes can be saved. */
  @property({ type: Boolean }) canSave = false;
  @state() private name = "";

  static styles = [
    dialogStyles,
    css`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.name = nextScenarioName(this.scenarios);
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

  private save(): void {
    const name = this.name.trim();
    if (!this.canSave || scenarioNameError(this.scenarios, name)) return;
    this.dispatchEvent(new CustomEvent("save", { detail: { name } }));
  }

  render() {
    const name = this.name.trim();
    const error = scenarioNameError(this.scenarios, name);
    const replaces = this.scenarios.some((s) => s.name === name);
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Scenarios")} @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${t("Scenarios")}</h2>
          <div class="sub">${t("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${t("Save the simulation as a scenario")}</h3>
          ${this.canSave
            ? html`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${t("Name")} class=${error ? "bad" : ""}
                    @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        this.save();
                      }
                    }} />
                  <button class="primary" ?disabled=${!!error} @click=${() => this.save()}>${replaces ? t("Replace") : t("Save")}</button>
                </div>
                ${error ? html`<div class="err">${error}</div>` : ""}
                <div class="help">${t("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>`
            : html`<div class="help">${t("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${t("Scenarios of the plan")}</h3>
          ${this.scenarios.length
            ? this.scenarios.map(
                (s) => html`<div class="item" title=${scenarioLines(s).join("\n")}>
                  <div class="what"><b>${s.name}</b><span>${scenarioSummary(s)}</span></div>
                  <button title=${t("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${t("Delete")}</button>
                </div>`,
              )
            : html`<div class="help">${t("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${t("Close")}</button></footer>
      </div>`;
  }
}

defineOnce("yaac-scenario-dialog", YaacScenarioDialog);
