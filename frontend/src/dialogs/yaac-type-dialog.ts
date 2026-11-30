/** Block type: save an area as a type (name, id, description, replace the area) or change name and description. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { TYPE_ID_RE, typeIdFor } from "../model/type-edit";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

export interface TypeDialogResult {
  id: string;
  name: string;
  desc: string;
  /** Area mode: replace the area with an instance of the new type. */
  replace: boolean;
}

export class YaacTypeDialog extends YaacDialogBase {
  /** "area": create a type from an area; "edit": name and description of an existing type. */
  @property() mode: "area" | "edit" = "area";
  @property() typeId = "";
  @property() typeName = "";
  @property() desc = "";
  /** Ids of the existing types (a new id must be free). */
  @property({ attribute: false }) taken: string[] = [];
  /** Area mode: why the area cannot become a type, for the current name and id. */
  @property({ attribute: false }) problems: (meta: { id: string; name: string }) => string[] = () => [];
  /** Plans using the type (edit mode, info). */
  @property({ attribute: false }) usedBy: string[] = [];

  @state() private name = "";
  @state() private newId = "";
  @state() private text = "";
  @state() private replace = true;
  /** The id follows the name until it is edited. */
  private idTouched = false;

  static styles = dialogStyles;

  connectedCallback(): void {
    super.connectedCallback();
    this.name = this.typeName;
    this.text = this.desc;
    this.newId = this.typeId || typeIdFor(this.typeName, this.taken);
    this.idTouched = this.mode === "edit";
    this.addEventListener("keydown", this.onKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.requestClose();
    else if (e.key === "Enter" && !(e.composedPath()[0] instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      this.apply();
    }
  };

  private idError(): string | null {
    if (this.mode === "edit") return null;
    if (!TYPE_ID_RE.test(this.newId)) return t("Only letters, digits and _");
    if (this.taken.includes(this.newId)) return t("A block type with this id exists");
    return null;
  }

  private errors(): string[] {
    const meta = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(meta) : meta.name ? [] : [t("Name missing")];
  }

  private apply(): void {
    if (this.idError() || this.errors().length) return;
    const detail: TypeDialogResult = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail }));
  }

  render() {
    const idErr = this.idError();
    const errors = this.errors();
    const area = this.mode === "area";
    const title = area ? t("Save area as block type") : t("Block type settings");
    return html`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${title} @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${title}</h2>${area ? nothing : html`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${t("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(e: Event) => {
                this.name = (e.target as HTMLInputElement).value;
                if (!this.idTouched) this.newId = typeIdFor(this.name, this.taken);
              }} />
            <div class="help">${t("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${area
            ? html`<div class="row"><label>${t("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${idErr ? "bad" : ""} .value=${this.newId}
                  @input=${(e: Event) => {
                    this.newId = (e.target as HTMLInputElement).value.trim();
                    this.idTouched = true;
                  }} />
                ${idErr ? html`<div class="err">${idErr}</div>` : html`<div class="help">${t("Cannot be changed later.")}</div>`}</div></div>`
            : nothing}
          <div class="row"><label>${t("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(e: Event) => (this.text = (e.target as HTMLTextAreaElement).value)}></textarea></div></div>
          ${area
            ? html`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(e: Event) => (this.replace = (e.target as HTMLInputElement).checked)} />${t("Replace the area with the new block")}</label>
                <div class="help">${t("The area's input and output connections become the block's ports.")}</div></div></div>`
            : this.usedBy.length
              ? html`<div class="row"><label>${t("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>`
              : nothing}
          ${errors.length ? html`<div class="err">${errors.map((e) => html`<div>• ${e}</div>`)}</div>` : nothing}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${t("Cancel")}</button>
          <button class="primary" ?disabled=${!!idErr || errors.length > 0} @click=${() => this.apply()}>${area ? t("Save") : t("Apply")}</button>
        </footer>
      </div>`;
  }

  protected firstUpdated(): void {
    this.renderRoot.querySelector<HTMLElement>("input")?.focus();
  }
}

defineOnce("yaac-type-dialog", YaacTypeDialog);
