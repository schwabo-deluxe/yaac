/** Plan settings: name, mode, cycle time, enabled. */

import { html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { parseNumber, validateSettings, type PlanSettings } from "../model/params";
import type { PlanData } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

export class YaacPlanDialog extends YaacDialogBase {
  @property({ attribute: false }) plan!: PlanData;
  /** Plan exists in the backend (new plans always start disabled). */
  @property({ type: Boolean }) saved = false;

  @state() private name = "";
  @state() private mode: PlanData["mode"] = "event";
  @state() private cycle = "";
  @state() private enabled = false;
  @state() private group = "";
  /** Existing group names for suggestions. */
  @property({ attribute: false }) groups: string[] = [];

  static styles = dialogStyles;

  connectedCallback(): void {
    super.connectedCallback();
    this.name = this.plan.name;
    this.mode = this.plan.mode;
    this.cycle = String(this.plan.cycle_ms);
    this.enabled = this.plan.enabled;
    this.group = this.plan.group ?? "";
    this.addEventListener("keydown", this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.dispatchEvent(new CustomEvent("close"));
    else if (e.key === "Enter") {
      e.preventDefault();
      this.apply();
    }
  };

  private get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: parseNumber(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }

  private apply(): void {
    const v = this.values;
    if (Object.keys(validateSettings(v)).length) return;
    const detail: PlanSettings = { ...v, enabled: this.saved && v.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail }));
  }

  render() {
    const errors = validateSettings(this.values);
    const text = (set: (v: string) => void) => (e: Event) => set((e.target as HTMLInputElement).value);
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label="Planeinstellungen" @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>Planeinstellungen</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>Name</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${errors.name ? "bad" : ""} .value=${this.name} @input=${text((v) => (this.name = v))} />
            ${errors.name ? html`<div class="err">${errors.name}</div>` : nothing}</div></div>
          <div class="row"><label>Gruppe</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" list="yaac-groups"
              placeholder="Allgemein" .value=${this.group} @input=${text((v) => (this.group = v))} />
            <datalist id="yaac-groups">${this.groups.map((g) => html`<option value=${g}></option>`)}</datalist></div></div>
          <div class="row"><label>Modus</label><div>
            <select .value=${this.mode} @change=${text((v) => (this.mode = v as PlanData["mode"]))}>
              <option value="event" ?selected=${this.mode === "event"}>Ereignis</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>Zyklus</option>
            </select>
            <div class="help">${this.mode === "event"
              ? "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt."
              : "Rechnet den ganzen Plan in festem Takt."}</div></div></div>
          ${this.mode === "cycle"
            ? html`<div class="row"><label>Zykluszeit <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${errors.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${text((v) => (this.cycle = v))} />
                ${errors.cycle_ms ? html`<div class="err">${errors.cycle_ms}</div>` : nothing}</div></div>`
            : nothing}
          <div class="row"><label>Aktiv</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(e: Event) => (this.enabled = (e.target as HTMLInputElement).checked)} />Plan läuft in Home Assistant</label>
            <div class="help">${this.saved
              ? "Wirkt beim nächsten Speichern."
              : "Neue Pläne starten deaktiviert. Nach dem ersten Speichern aktivierbar."}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>Abbrechen</button>
          <button class="primary" ?disabled=${Object.keys(errors).length > 0} @click=${() => this.apply()}>Übernehmen</button>
        </footer>
      </div>`;
  }

  protected firstUpdated(): void {
    this.renderRoot.querySelector<HTMLElement>("input")?.focus();
  }
}

customElements.define("yaac-plan-dialog", YaacPlanDialog);
