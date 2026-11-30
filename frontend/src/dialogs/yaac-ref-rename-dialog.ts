/** Asks which linked reference inputs get the new name when a reference output is renamed. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { html } from "lit";
import { property, state } from "lit/decorators.js";
import type { RefInfo } from "../model/types";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

export class YaacRefRenameDialog extends YaacDialogBase {
  @property() from = "";
  @property() to = "";
  /** Open plan (its links are named by sheet only). */
  @property() planId = "";
  @property({ attribute: false }) links: RefInfo[] = [];
  /** Keys (plan/block) of the links to rename; all by default. */
  @state() private picked = new Set<string>();

  static styles = dialogStyles;

  connectedCallback(): void {
    super.connectedCallback();
    this.picked = new Set(this.links.map(key));
    this.addEventListener("keydown", this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.requestClose();
    else if (e.key === "Enter") {
      e.preventDefault();
      this.apply(true);
    }
  };

  private apply(withLinks: boolean): void {
    const detail = withLinks ? this.links.filter((r) => this.picked.has(key(r))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail }));
  }

  private toggle(r: RefInfo, on: boolean): void {
    const next = new Set(this.picked);
    if (on) next.add(key(r));
    else next.delete(key(r));
    this.picked = next;
  }

  private where(r: RefInfo): string {
    const sheet = r.sheet_name || r.sheet;
    return r.plan_id === this.planId ? `${sheet} · ${r.block_id}` : `${r.plan_name} / ${sheet} · ${r.block_id}`;
  }

  render() {
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Rename reference")} @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${t("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${t("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
            (r) => html`<label class="check"><input type="checkbox" .checked=${this.picked.has(key(r))}
              @change=${(e: Event) => this.toggle(r, (e.target as HTMLInputElement).checked)} />${this.where(r)}</label>`,
          )}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${t("Cancel")}</button>
          <button @click=${() => this.apply(false)}>${t("Only this block")}</button>
          <button class="primary" ?disabled=${!this.picked.size} @click=${() => this.apply(true)}>${t("Rename selected")}</button>
        </footer>
      </div>`;
  }
}

const key = (r: RefInfo) => `${r.plan_id}/${r.block_id}`;

defineOnce("yaac-ref-rename-dialog", YaacRefRenameDialog);
