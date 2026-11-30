/** Free-text field with a filtered suggestion dropdown (same look as the entity picker). */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { comboOptions } from "../model/combo";

export class YaacCombo extends LitElement {
  @property() value = "";
  @property({ attribute: false }) options: string[] = [];
  @property() placeholder = "";
  /** Extra class on the input, e.g. "bad" for a validation error. */
  @property() inputClass = "";
  @state() private open = false;
  @state() private active = 0;
  /** True once the user typed since opening (then the text filters the list). */
  private typed = false;

  static styles = css`
    :host { display: block; position: relative; }
    .field { position: relative; }
    input { box-sizing: border-box; width: 100%; height: 34px; padding: 0 30px 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.bad { border-color: var(--yaac-error); }
    .caret { position: absolute; right: 4px; top: 4px; width: 26px; height: 26px; border: 0; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; font-size: 11px; }
    .caret:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto; padding: 4px;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { padding: 7px 10px; border-radius: 7px; cursor: pointer; font-size: 13px; white-space: nowrap; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .opt.cur { color: var(--yaac-accent); font-weight: 600; }
    .opt b { font-weight: 700; }
    .empty { padding: 8px 10px; font-size: 12.5px; color: var(--yaac-muted); }
  `;

  private get shown(): string[] {
    return comboOptions(this.options, this.value, this.typed);
  }

  private emit(): void {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value } }));
  }

  private choose(v: string): void {
    this.value = v;
    this.open = false;
    this.typed = false;
    this.emit();
  }

  private show(): void {
    this.typed = false;
    const i = this.shown.indexOf(this.value.trim());
    this.active = Math.max(0, i);
    this.open = true;
  }

  private onInput(e: Event): void {
    this.value = (e.target as HTMLInputElement).value;
    this.typed = true;
    this.open = true;
    this.active = 0;
    this.emit();
  }

  private onKey(e: KeyboardEvent): void {
    const opts = this.shown;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!this.open) return this.show();
      this.active = Math.max(0, Math.min(opts.length - 1, this.active + (e.key === "ArrowDown" ? 1 : -1)));
    } else if (e.key === "Enter" && this.open && opts[this.active] !== undefined) {
      e.preventDefault();
      e.stopPropagation();
      this.choose(opts[this.active]);
    } else if (e.key === "Escape" && this.open) {
      e.stopPropagation();
      this.open = false;
    }
  }

  /** Fixed list (escapes the dialog's scroll clipping), at least as wide as the field. */
  private place = () => {
    const list = this.renderRoot.querySelector<HTMLElement>(".list");
    const input = this.renderRoot.querySelector<HTMLElement>("input");
    if (!list || !input) return;
    const r = input.getBoundingClientRect();
    list.style.left = list.style.top = "0px";
    const o = list.getBoundingClientRect(); // origin of the containing block (dialog may be transformed)
    list.style.left = `${r.left - o.left}px`;
    list.style.top = `${r.bottom + 4 - o.top}px`;
    list.style.minWidth = `${r.width}px`;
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

  /** Option text with the query part in bold. */
  private label(o: string) {
    const q = this.typed ? this.value.trim() : "";
    const i = q ? o.toLocaleLowerCase().indexOf(q.toLocaleLowerCase()) : -1;
    return i < 0 ? o : html`${o.slice(0, i)}<b>${o.slice(i, i + q.length)}</b>${o.slice(i + q.length)}`;
  }

  render() {
    const opts = this.open ? this.shown : [];
    return html`
      <div class="field">
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" spellcheck="false"
          class=${this.inputClass} .value=${this.value} placeholder=${this.placeholder}
          @focus=${() => this.show()} @click=${() => !this.open && this.show()}
          @blur=${() => setTimeout(() => (this.open = false), 150)}
          @input=${this.onInput} @keydown=${this.onKey} />
        <button class="caret" type="button" tabindex="-1" title=${t("Show suggestions")}
          @pointerdown=${(e: Event) => e.preventDefault()}
          @click=${() => {
            if (this.open) this.open = false;
            else {
              this.renderRoot.querySelector("input")?.focus();
              this.show();
            }
          }}>▼</button>
      </div>
      ${this.open
        ? html`<div class="list" role="listbox" @pointerdown=${(e: Event) => e.preventDefault()}>
            ${opts.length
              ? opts.map(
                  (o, i) => html`<div class="opt ${i === this.active ? "active" : ""} ${o === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(o)}>${this.label(o)}</div>`,
                )
              : html`<div class="empty">${this.options.length ? t("No match – the text is used as typed") : t("No suggestions")}</div>`}
          </div>`
        : ""}`;
  }
}

defineOnce("yaac-combo", YaacCombo);
