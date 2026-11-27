/** Root panel: plan selection, toolbar, library and canvas. */

import { css, html, LitElement, type PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ApiError, HassApi, type YaacApi } from "./api/api";
import "./canvas/yaac-canvas";
import type { YaacCanvas } from "./canvas/yaac-canvas";
import "./canvas/yaac-library";
import { Editor } from "./model/editor";
import { catalogMap } from "./model/plan-model";
import { emptyPlan, type CatalogEntry, type PlanSummary } from "./model/types";

export class YaacPanel extends LitElement {
  @property({ attribute: false }) hass?: { callWS<T>(msg: Record<string, unknown>): Promise<T> };
  @property({ type: Boolean }) narrow = false;
  /** Injected backend (dev page uses the mock); defaults to HassApi once ``hass`` is set. */
  @property({ attribute: false }) api?: YaacApi;

  @state() private catalog: CatalogEntry[] = [];
  @state() private plans: PlanSummary[] = [];
  @state() private editor?: Editor;
  @state() private message = "";
  @query("yaac-canvas") private canvas?: YaacCanvas;
  private loaded = false;
  private unsub?: () => void;

  static styles = css`
    :host { display: flex; flex-direction: column; height: 100%; color: var(--primary-text-color, #222);
      font: 14px var(--paper-font-body1_-_font-family, sans-serif); background: var(--primary-background-color); }
    .toolbar { display: flex; align-items: center; gap: 6px; padding: 6px 10px; flex-wrap: wrap;
      border-bottom: 1px solid var(--divider-color, #ddd); background: var(--app-header-background-color, #03a9f4);
      color: var(--app-header-text-color, #fff); }
    .toolbar .title { font-weight: 500; margin-right: 8px; }
    button, select { font: inherit; padding: 3px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,.5);
      background: rgba(255,255,255,.15); color: inherit; cursor: pointer; }
    select option { color: #222; }
    button:disabled { opacity: 0.4; cursor: default; }
    .spacer { flex: 1; }
    .msg { font-size: 12px; opacity: .9; }
    .main { display: flex; flex: 1; min-height: 0; }
    yaac-canvas { flex: 1; }
  `;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!this.api && this.hass) this.api = new HassApi(this.hass);
    if (this.api && !this.loaded) {
      this.loaded = true;
      void this.init();
    }
  }

  private async init(): Promise<void> {
    try {
      this.catalog = await this.api!.catalog();
      await this.refresh();
      if (this.plans.length) await this.open(this.plans[0].id);
      else this.newPlan();
    } catch (err) {
      this.fail(err);
    }
  }

  private async refresh(): Promise<void> {
    this.plans = await this.api!.listPlans();
  }

  private setEditor(ed: Editor): void {
    this.unsub?.();
    this.editor = ed;
    this.unsub = ed.onChange(() => this.requestUpdate());
    void this.updateComplete.then(() => this.canvas?.fit());
  }

  private async open(id: string): Promise<void> {
    if (this.editor?.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const plan = await this.api!.getPlan(id);
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.message = "";
  }

  private newPlan(): void {
    const id = `plan_${Date.now().toString(36)}`;
    this.setEditor(new Editor(emptyPlan(id, "Neuer Plan"), catalogMap(this.catalog)));
  }

  private async save(): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    try {
      const data = ed.model.toJSON();
      const res = await this.api!.savePlan(data, data.rev);
      ed.model.plan.rev = res.rev;
      ed.model.plan.enabled = res.enabled;
      ed.history.markSaved();
      this.message = `Gespeichert (rev ${res.rev})`;
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  private fail(err: unknown): void {
    if (err instanceof ApiError) {
      this.message = err.code === "conflict"
        ? "Konflikt: Plan wurde anderswo geändert – neu laden"
        : `${err.message}${err.errors.length ? `: ${err.errors.join("; ")}` : ""}`;
    } else {
      this.message = String(err);
    }
  }

  render() {
    const ed = this.editor;
    const id = ed?.model.plan.id;
    return html`
      <div class="toolbar">
        <span class="title">YAAC</span>
        <select @change=${(e: Event) => this.open((e.target as HTMLSelectElement).value)}>
          ${this.plans.map((p) => html`<option value=${p.id} ?selected=${p.id === id}>${p.name || p.id}</option>`)}
          ${ed && !this.plans.some((p) => p.id === id)
            ? html`<option selected value="">${ed.model.plan.name} (neu)</option>`
            : ""}
        </select>
        <button @click=${() => this.newPlan()}>Neu</button>
        <button @click=${() => this.save()} ?disabled=${!ed}>Speichern${ed?.history.dirty ? " *" : ""}</button>
        <button @click=${() => ed?.undo()} ?disabled=${!ed?.history.canUndo} title="Strg+Z">↶</button>
        <button @click=${() => ed?.redo()} ?disabled=${!ed?.history.canRedo} title="Strg+Y">↷</button>
        <button @click=${() => ed?.deleteSelection()} ?disabled=${!ed?.selection.size} title="Entf">Löschen</button>
        <button @click=${() => this.canvas?.fit()} title="F">Einpassen</button>
        <span class="spacer"></span>
        <span class="msg">${this.message}</span>
        <span class="msg">${ed ? `${ed.model.plan.blocks.length} Bausteine · ${Math.round(ed.viewport.scale * 100)} %` : ""}</span>
      </div>
      <div class="main">
        <yaac-library .catalog=${this.catalog}></yaac-library>
        <yaac-canvas .editor=${ed}></yaac-canvas>
      </div>`;
  }
}

customElements.define("yaac-panel", YaacPanel);
