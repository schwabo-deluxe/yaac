/**
 * Python code editor: CodeMirror 6, loaded on demand as its own chunk. Until it is loaded (or if
 * loading fails) a plain text area is shown. Fires ``change`` with ``{ value }``.
 */

import { defineOnce } from "../define";
import { css, html, LitElement, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { t } from "../i18n";
import type { CodeEditor } from "../code/code-mirror";

export class YaacCodeEditor extends LitElement {
  /** Initial text (later edits stay in the editor). */
  @property() value = "";
  /** Lines to mark (1-based) with their error text. */
  @property({ attribute: false }) errors: { line: number; text: string }[] = [];
  @state() private loaded = false;
  @state() private failed = false;
  private editor: CodeEditor | null = null;

  static styles = css`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;

  protected firstUpdated(): void {
    import("../code/code-mirror")
      .then(({ createCodeEditor }) => {
        if (!this.isConnected) return;
        const host = this.renderRoot.querySelector<HTMLElement>(".host")!;
        this.editor = createCodeEditor(host, this.value, (v) => this.emit(v));
        this.editor.setErrors(this.errors);
        this.loaded = true;
      })
      .catch(() => (this.failed = true));
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("errors")) this.editor?.setErrors(this.errors);
    if (changed.has("value")) this.editor?.setValue(this.value); // e.g. ports renamed in the dialog
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.editor?.destroy();
    this.editor = null;
  }

  /** Put the cursor on ``line`` (from the error list). */
  goto(line: number): void {
    this.editor?.goto(line);
  }

  private emit(value: string): void {
    this.value = value;
    this.dispatchEvent(new CustomEvent("change", { detail: { value } }));
  }

  render() {
    if (this.failed)
      return html`<textarea spellcheck="false" .value=${this.value} @input=${(e: Event) => this.emit((e.target as HTMLTextAreaElement).value)}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key !== "Tab") return;
          e.preventDefault();
          const ta = e.target as HTMLTextAreaElement;
          ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end");
          this.emit(ta.value);
        }}></textarea>`;
    return html`<div class="host"></div>${this.loaded ? "" : html`<div class="loading">${t("Loading editor…")}</div>`}`;
  }
}

defineOnce("yaac-code-editor", YaacCodeEditor);
