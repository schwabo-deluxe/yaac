/** Combobox for a Home Assistant entity: free text plus a filtered suggestion list from ``hass.states``. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { entityOptions, type EntityRole, type HassStates } from "../model/entities";

export class YaacEntityPicker extends LitElement {
  @property() value = "";
  @property({ attribute: false }) states: HassStates = {};
  @property({ attribute: false }) entityRole: EntityRole | null = null;
  @state() private open = false;
  @state() private all = false;
  @state() private active = 0;

  static styles = css`
    :host { display: block; position: relative; }
    input[type="text"] { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.missing { border-color: var(--yaac-real); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; padding: 6px 10px; cursor: pointer; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .id { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name { grid-column: 1; font-size: 11.5px; color: var(--yaac-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .state { grid-row: 1 / span 2; grid-column: 2; align-self: center; font-size: 11.5px; color: var(--yaac-muted);
      font-variant-numeric: tabular-nums; }
    .foot { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; font-size: 11.5px;
      color: var(--yaac-muted); border-top: 1px solid var(--yaac-border); }
    .foot label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .foot input { width: 14px; height: 14px; margin: 0; accent-color: var(--yaac-accent); }
    .empty { padding: 10px; font-size: 12.5px; color: var(--yaac-muted); }
    .warn { margin-top: 4px; font-size: 12px; color: var(--yaac-real); }
  `;

  private get options() {
    // show everything while the field still holds the chosen id
    const q = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return entityOptions(this.states, this.entityRole, q, this.all, 100);
  }

  /** True once the user typed since focusing (then the text filters the list). */
  private typed = false;

  private choose(id: string): void {
    this.value = id;
    this.open = false;
    this.typed = false;
    this.dispatchEvent(new CustomEvent("change", { detail: { value: id } }));
  }

  private onInput(e: Event): void {
    this.value = (e.target as HTMLInputElement).value;
    this.typed = true;
    this.open = true;
    this.active = 0;
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value.trim() } }));
  }

  private onKey(e: KeyboardEvent): void {
    const opts = this.options;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      this.open = true;
      this.active = Math.max(0, Math.min(opts.length - 1, this.active + (e.key === "ArrowDown" ? 1 : -1)));
    } else if (e.key === "Enter" && this.open && opts[this.active]) {
      e.preventDefault();
      e.stopPropagation();
      this.choose(opts[this.active].id);
    } else if (e.key === "Escape" && this.open) {
      e.stopPropagation();
      this.open = false;
    }
  }

  /** The list is fixed (escapes the dialog body's scroll clipping) and as wide as its longest entry. */
  private place = () => {
    const list = this.renderRoot.querySelector<HTMLElement>(".list");
    const input = this.renderRoot.querySelector<HTMLElement>("input[type=text]");
    if (!list || !input) return;
    const r = input.getBoundingClientRect();
    list.style.left = list.style.top = "0px";
    const o = list.getBoundingClientRect(); // origin of the containing block (dialog may be transformed)
    list.style.left = `${r.left - o.left}px`;
    list.style.top = `${r.bottom + 4 - o.top}px`;
    list.style.minWidth = `${r.width}px`;
    list.style.maxWidth = `${Math.max(r.width, window.innerWidth - r.left - 12)}px`;
  };

  updated(): void {
    if (this.open) this.place();
  }

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("scroll", this.place, true);
  }

  disconnectedCallback(): void {
    window.removeEventListener("scroll", this.place, true);
    super.disconnectedCallback();
  }

  render() {
    const opts = this.open ? this.options : [];
    const known = !this.value || !!this.states[this.value] || !Object.keys(this.states).length;
    return html`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${known ? "" : "missing"} .value=${this.value} placeholder=${t("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => { this.open = true; this.typed = false; }}
        @blur=${() => setTimeout(() => (this.open = false), 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${known ? "" : html`<div class="warn">${t("Entity does not exist in Home Assistant")}</div>`}
      ${this.open
        ? html`<div class="list" @pointerdown=${(e: Event) => e.preventDefault()}>
            ${opts.length
              ? opts.map(
                  (o, i) => html`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(o.id)}>
                    <span class="id">${o.id}</span><span class="state">${o.state}${o.unit ? ` ${o.unit}` : ""}</span>
                    <span class="name">${o.name}</span></div>`,
                )
              : html`<div class="empty">${t("No matching entity")}</div>`}
            ${this.entityRole
              ? html`<div class="foot"><span>${opts.length >= 100 ? t("First 100 matches") : t("{n} matches", { n: opts.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(e: Event) => (this.all = (e.target as HTMLInputElement).checked)} />
                    ${t("all entities")}</label></div>`
              : ""}
          </div>`
        : ""}`;
  }
}

defineOnce("yaac-entity-picker", YaacEntityPicker);
