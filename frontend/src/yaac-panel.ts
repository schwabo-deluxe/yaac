/** Root panel: plan selection, toolbar, library and canvas. */

import { css, html, LitElement, type PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ApiError, HassApi, type YaacApi , type HandChange } from "./api/api";
import "./canvas/yaac-canvas";
import type { YaacCanvas } from "./canvas/yaac-canvas";
import "./canvas/yaac-library";
import "./dialogs/yaac-block-dialog";
import type { BlockDialogResult } from "./dialogs/yaac-block-dialog";
import "./dialogs/yaac-plan-dialog";
import { icon } from "./icons";
import { Editor } from "./model/editor";
import type { HassStates } from "./model/entities";
import { LiveState, type LiveMessage } from "./model/live";
import type { PlanSettings } from "./model/params";
import { catalogMap } from "./model/plan-model";
import { duplicatePlan, exportFileName, exportPlan, importPlan } from "./model/plans";
import { emptyPlan, type CatalogEntry, type PlanSummary, type Value } from "./model/types";
import { loadMode, nextMode, resolveTheme, storeMode, themeStyles, type ThemeMode } from "./theme";

interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  connection?: { subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void> };
  themes?: { darkMode?: boolean };
  states?: HassStates;
}

type Dialog = { kind: "block"; id: string } | { kind: "plan" } | null;

const STATUS_TEXT: Record<string, string> = {
  running: "Läuft",
  stopped: "Gestoppt",
  error: "Fehler",
  new: "Nicht gespeichert",
};
const MODE_TEXT: Record<ThemeMode, string> = { auto: "Design: automatisch", light: "Design: hell", dark: "Design: dunkel" };

export class YaacPanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ type: Boolean }) narrow = false;
  /** Injected backend (dev page uses the mock); defaults to HassApi once ``hass`` is set. */
  @property({ attribute: false }) api?: YaacApi;

  @state() private catalog: CatalogEntry[] = [];
  @state() private plans: PlanSummary[] = [];
  @state() private editor?: Editor;
  @state() private message = "";
  @state() private messageKind: "ok" | "error" = "ok";
  @state() private dialog: Dialog = null;
  @property({ attribute: false }) themeMode: ThemeMode = loadMode();
  /** Online mode: live state of the open plan (undefined = edit mode). */
  @state() private live?: LiveState;
  @state() private liveVersion = 0;
  @query("yaac-canvas") private canvas?: YaacCanvas;
  private liveUnsub?: () => void;
  private loaded = false;
  private unsub?: () => void;
  private messageTimer = 0;
  private media = window.matchMedia?.("(prefers-color-scheme: dark)");
  private onMedia = () => this.requestUpdate();

  static styles = [
    themeStyles,
    css`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased; }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .logo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: #fff;
        background: linear-gradient(135deg, var(--yaac-accent), var(--yaac-accent-2));
        box-shadow: 0 2px 8px color-mix(in srgb, var(--yaac-accent) 35%, transparent); }
      .group { display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .divider { width: 1px; height: 24px; background: var(--yaac-border); margin: 0 4px; }
      button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
        gap: 6px; height: 32px; min-width: 32px; padding: 0 8px; border-radius: 8px; cursor: pointer;
        color: var(--yaac-muted); font: 500 13px var(--yaac-font); transition: background 0.12s, color 0.12s; }
      button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
      button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
      button:disabled { opacity: 0.35; cursor: default; }
      button.primary { height: 36px; padding: 0 14px; border-radius: 10px; color: var(--yaac-accent-text);
        background: var(--yaac-accent); box-shadow: 0 1px 2px var(--yaac-shadow); }
      button.primary:hover:not(:disabled) { background: var(--yaac-accent); color: var(--yaac-accent-text); filter: brightness(1.1); }
      .dirty { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
      .select { position: relative; display: flex; align-items: center; }
      select { appearance: none; height: 36px; max-width: 260px; padding: 0 32px 0 12px; border-radius: 10px;
        border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
        font: 500 14px var(--yaac-font); cursor: pointer; outline: none; }
      select:focus { border-color: var(--yaac-accent); }
      option { background: var(--yaac-surface); color: var(--yaac-text); }
      .select::after { content: ""; position: absolute; right: 13px; top: 13px; width: 6px; height: 6px; pointer-events: none;
        border-right: 2px solid var(--yaac-muted); border-bottom: 2px solid var(--yaac-muted); transform: rotate(45deg); }
      .spacer { flex: 1; }
      .chip { display: inline-flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px; border-radius: 14px;
        font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--yaac-muted); background: var(--yaac-surface-2); }
      .chip .led { width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
      .chip.running .led { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
      .chip.error { color: var(--yaac-error); }
      .chip.error .led { background: var(--yaac-error); }
      .toast { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .mode button.on.online { color: var(--yaac-ok); }
      .chip.forces { color: #fff; background: var(--yaac-force); cursor: pointer; }
      .chip.forces:hover { filter: brightness(1.1); }
      .main.online { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-ok) 55%, transparent); }
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      @media (max-width: 760px) {
        yaac-library { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.media?.addEventListener("change", this.onMedia);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopLive();
    this.media?.removeEventListener("change", this.onMedia);
  }

  protected willUpdate(_changed: PropertyValues<this>): void {
    if (!this.api && this.hass) this.api = new HassApi(this.hass);
    if (this.api && !this.loaded) {
      this.loaded = true;
      void this.init();
    }
    this.setAttribute("theme", resolveTheme(this.themeMode, this.hass?.themes?.darkMode, !!this.media?.matches));
  }

  private toggleTheme(): void {
    this.themeMode = nextMode(this.themeMode);
    storeMode(this.themeMode);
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
    this.stopLive();
    this.unsub?.();
    this.dialog = null;
    this.editor = ed;
    this.unsub = ed.onChange(() => this.requestUpdate());
    void this.updateComplete.then(() => this.canvas?.fit());
  }

  private async open(id: string): Promise<void> {
    if (this.editor?.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    const plan = await this.api!.getPlan(id);
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.notify("");
  }

  private loadUnsaved(plan: ReturnType<typeof duplicatePlan>, text: string): void {
    if (this.editor?.history.dirty && !confirm("Ungespeicherte Änderungen verwerfen?")) return;
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.notify(text);
  }

  private duplicate(): void {
    const ed = this.editor;
    if (ed) this.loadUnsaved(duplicatePlan(ed.model.toJSON(), this.plans.map((p) => p.id)), "Kopie erstellt – zum Anlegen speichern");
  }

  private exportCurrent(): void {
    const ed = this.editor;
    if (!ed) return;
    const plan = ed.model.toJSON();
    const url = URL.createObjectURL(new Blob([exportPlan(plan)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFileName(plan);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private importFile(): void {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const plan = importPlan(await file.text(), this.plans.map((p) => p.id));
        this.loadUnsaved(plan, `„${plan.name}“ importiert – zum Anlegen speichern`);
      } catch (err) {
        this.notify((err as Error).message, "error");
      }
    };
    input.click();
  }

  private async deleteCurrent(): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    const id = ed.model.plan.id;
    const saved = this.plans.some((p) => p.id === id);
    if (!confirm(saved ? `Plan „${ed.model.plan.name || id}“ endgültig löschen?` : "Ungespeicherten Plan verwerfen?")) return;
    try {
      if (saved) await this.api!.deletePlan(id);
      ed.history.markSaved();
      await this.refresh();
      if (this.plans.length) await this.open(this.plans[0].id);
      else this.newPlan();
      this.notify(saved ? "Plan gelöscht" : "");
    } catch (err) {
      this.fail(err);
    }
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
      this.notify(`Gespeichert (Revision ${res.rev})`);
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Switch to online mode: subscribe to live values of the saved plan. */
  private async goOnline(): Promise<void> {
    const ed = this.editor;
    if (!ed || this.live) return;
    const id = ed.model.plan.id;
    if (!this.plans.some((p) => p.id === id)) return this.notify("Plan zuerst speichern", "error");
    const live = new LiveState();
    this.dialog = null;
    try {
      const unsub = await this.api!.subscribeLive(id, (msg: LiveMessage) => {
        live.apply(msg);
        if (this.live !== live) return;
        this.liveVersion = live.version;
        if (live.deleted) {
          this.stopLive();
          this.notify("Plan wurde gelöscht", "error");
        }
      });
      if (this.editor !== ed) return unsub();
      this.liveUnsub = unsub;
      this.live = live;
      this.liveVersion = live.version;
      if (ed.history.dirty) this.notify("Ungespeicherte Änderungen: Live-Werte zeigen den gespeicherten Stand", "error");
      else if (live.status !== "running") this.notify("Plan läuft nicht – keine Live-Werte");
    } catch (err) {
      this.fail(err);
    }
  }

  private stopLive(): void {
    this.liveUnsub?.();
    this.liveUnsub = undefined;
    this.live = undefined;
  }

  private async setForce(block: string, port: string, value: Value): Promise<void> {
    const ed = this.editor;
    if (!ed || !this.live) return;
    try {
      const forces = await this.api!.force(ed.model.plan.id, block, port, value);
      // apply immediately, the next live diff confirms it
      const live = this.live;
      if (!live) return;
      live.apply({ forces, removed: { forces: [...live.forces.keys()].filter((k) => !(k in forces)) } });
      this.liveVersion = live.version;
    } catch (err) {
      this.fail(err);
    }
  }

  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  private async setHand(block: string, port: string, change: HandChange): Promise<void> {
    const ed = this.editor;
    if (!ed) return;
    if (ed.history.dirty) return this.notify("Erst speichern: Handbetrieb ändert den gespeicherten Plan", "error");
    try {
      const res = await this.api!.hand(ed.model.plan.id, block, port, change);
      const b = ed.model.block(block);
      ed.model.plan.rev = res.rev;
      if (b) {
        const hands = { ...b.hand };
        if (res.hand) hands[port] = res.hand;
        else delete hands[port];
        if (Object.keys(hands).length) b.hand = hands;
        else delete b.hand;
      }
      this.requestUpdate();
      (this.shadowRoot?.querySelector("yaac-canvas") as LitElement | null)?.requestUpdate();
      this.notify(res.hand?.on ? `${block}.${port} im Handbetrieb` : `${block}.${port} wieder Automatik`);
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  private async releaseAll(): Promise<void> {
    const live = this.live;
    if (!live) return;
    for (const key of [...live.forces.keys()]) {
      const i = key.lastIndexOf(".");
      await this.setForce(key.slice(0, i), key.slice(i + 1), null);
    }
  }

  private async toggleEnabled(): Promise<void> {
    const ed = this.editor;
    const summary = this.plans.find((p) => p.id === ed?.model.plan.id);
    if (!ed || !summary) return;
    try {
      const res = await this.api!.enablePlan(summary.id, !summary.enabled);
      ed.model.plan.enabled = res.enabled;
      await this.refresh();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  private async tuneBlock(id: string): Promise<void> {
    const ed = this.editor;
    const b = ed?.model.block(id);
    if (!ed || !b || !this.live) return;
    try {
      const res = await this.api!.tune(
        ed.model.plan.id,
        id,
        { params: b.params, comment: b.comment ?? "", expose: b.expose ?? {}, hand: b.hand ?? {} },
        ed.model.plan.rev,
      );
      ed.model.plan.rev = res.rev;
      ed.history.markSaved();
      this.notify(res.live ? `${id}: übernommen (live)` : `${id}: übernommen, Plan neu gestartet`);
      await this.refresh();
    } catch (err) {
      ed.undo();
      ed.history.markSaved();
      this.fail(err);
    }
    this.requestUpdate();
  }

  private editBlock(id: string | null): void {
    if (this.live && this.editor?.history.dirty) return this.notify("Ungespeicherte Änderungen: erst in den Bearbeiten-Modus und speichern", "error");
    if (id && this.editor?.model.block(id)) this.dialog = { kind: "block", id };
  }

  private closeDialog(): void {
    this.dialog = null;
    this.canvas?.focus();
  }

  private renderDialog() {
    const ed = this.editor;
    const d = this.dialog;
    if (!ed || !d) return "";
    if (d.kind === "plan") {
      return html`<yaac-plan-dialog .plan=${ed.model.plan} ?saved=${this.plans.some((p) => p.id === ed.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(e: CustomEvent<PlanSettings>) => {
          ed.setPlanSettings(e.detail);
          this.closeDialog();
        }}></yaac-plan-dialog>`;
    }
    const b = ed.model.block(d.id);
    const entry = b && ed.model.catalog.get(b.type);
    if (!b || !entry) return "";
    const wired = new Set(ed.model.plan.wires.filter((w) => w.to[0] === b.id).map((w) => w.to[1]));
    const liveInputs: Record<string, number | undefined> = {};
    if (this.live) {
      for (const w of ed.model.plan.wires.filter((x) => x.to[0] === b.id)) {
        const v = this.live.value(w.from[0], w.from[1]);
        if (typeof v === "number") liveInputs[w.to[1]] = v;
      }
    }
    return html`<yaac-block-dialog .block=${b} .entry=${entry} .wired=${wired} .states=${this.hass?.states ?? {}} .liveInputs=${liveInputs}
      @close=${() => this.closeDialog()}
      @apply=${(e: CustomEvent<BlockDialogResult>) => {
        const changed = ed.updateBlock(b.id, e.detail);
        this.closeDialog();
        if (changed && this.live) void this.tuneBlock(b.id);
      }}></yaac-block-dialog>`;
  }

  private notify(text: string, kind: "ok" | "error" = "ok"): void {
    this.message = text;
    this.messageKind = kind;
    clearTimeout(this.messageTimer);
    if (text) this.messageTimer = window.setTimeout(() => (this.message = ""), kind === "error" ? 8000 : 3000);
  }

  private fail(err: unknown): void {
    if (!(err instanceof ApiError)) return this.notify(String(err), "error");
    const text =
      err.code === "conflict"
        ? "Konflikt: Plan wurde anderswo geändert – bitte neu laden"
        : `${err.message}${err.errors.length ? `: ${err.errors.join("; ")}` : ""}`;
    this.notify(text, "error");
  }

  render() {
    const ed = this.editor;
    const id = ed?.model.plan.id;
    const summary = this.plans.find((p) => p.id === id);
    const status = summary?.status ?? "new";
    const online = !!this.live;
    const nForces = this.live?.forces.size ?? 0;
    const forceList = [...(this.live?.forces ?? new Map()).entries()].map(([k, v]) => `${k} = ${v}`).join("\n");
    const themeIcon = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return html`
      <div class="toolbar">
        <div class="brand"><span class="logo">${icon("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title="Plan wählen" @change=${(e: Event) => this.open((e.target as HTMLSelectElement).value)}>
            ${this.plans.map(
              (p) => html`<option value=${p.id} ?selected=${p.id === id}>${(p.id === id ? ed!.model.plan.name : p.name) || p.id}</option>`,
            )}
            ${ed && !summary ? html`<option selected value="">${ed.model.plan.name} (neu)</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title="Neuer Plan" ?disabled=${online} @click=${() => this.newPlan()}>${icon("file")}<span class="label">Neu</span></button>
          <button title="Duplizieren" ?disabled=${!ed || online} @click=${() => this.duplicate()}>${icon("copy")}</button>
          <button title="Als JSON exportieren" ?disabled=${!ed} @click=${() => this.exportCurrent()}>${icon("download")}</button>
          <button title="JSON importieren" ?disabled=${online} @click=${() => this.importFile()}>${icon("upload")}</button>
          <button title="Plan löschen" ?disabled=${!ed || online} @click=${() => this.deleteCurrent()}>${icon("trash")}</button>
          <button title="Planeinstellungen" ?disabled=${!ed || online} @click=${() => (this.dialog = { kind: "plan" })}>${icon("gear")}</button>
        </div>
        <div class="group">
          <button title="Rückgängig (Strg+Z)" ?disabled=${online || !ed?.history.canUndo} @click=${() => ed?.undo()}>${icon("undo")}</button>
          <button title="Wiederholen (Strg+Y)" ?disabled=${online || !ed?.history.canRedo} @click=${() => ed?.redo()}>${icon("redo")}</button>
          <button title="Eigenschaften (Doppelklick, Enter)" ?disabled=${online || !ed?.singleBlock}
            @click=${() => this.editBlock(ed?.singleBlock ?? null)}>${icon("sliders")}</button>
          <button title="Auswahl löschen (Entf)" ?disabled=${online || !ed?.selection.size} @click=${() => ed?.deleteSelection()}>
            ${icon("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${online ? "" : "on"} title="Bearbeiten" ?disabled=${!ed} @click=${() => this.stopLive()}>
            ${icon("edit")}<span class="label">Edit</span></button>
          <button class="${online ? "on online" : ""}" ?disabled=${!ed || !summary}
            title=${summary ? "Online: Live-Werte, Ausgang anklicken zum Forcen" : "Plan zuerst speichern"}
            @click=${() => this.goOnline()}>${icon("play")}<span class="label">Online</span></button>
        </div>
        ${online && summary
          ? html`<button title=${summary.enabled ? "Plan stoppen" : "Plan starten"} @click=${() => this.toggleEnabled()}>
              ${summary.enabled ? "Stoppen" : "Starten"}</button>`
          : ""}
        <span class="spacer"></span>
        ${nForces
          ? html`<span class="chip forces" title="${forceList}\nKlicken: alle freigeben" @click=${() => this.releaseAll()}>
              F ${nForces} ${nForces === 1 ? "Force" : "Forces"} aktiv</span>`
          : ""}
        ${ed
          ? html`<span class="chip ${status}" title=${summary?.error ?? ""}><span class="led"></span>${STATUS_TEXT[status] ?? status}</span>
              <span class="chip count">${ed.model.plan.blocks.length} Bausteine</span>`
          : ""}
        <button title=${MODE_TEXT[this.themeMode]} @click=${() => this.toggleTheme()}>${icon(themeIcon)}</button>
        <span class="divider"></span>
        <button class="primary" title="Speichern (Strg+S)" ?disabled=${!ed} @click=${() => this.save()}>
          ${icon("save")}<span class="label">Speichern</span>${ed?.history.dirty ? html`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${online ? "online" : ""}" @yaac-force=${(e: CustomEvent<{ id: string; port: string; value: Value }>) =>
          this.setForce(e.detail.id, e.detail.port, e.detail.value)}
        @yaac-tune=${(e: CustomEvent<{ id: string }>) => this.tuneBlock(e.detail.id)}
        @yaac-hand=${(e: CustomEvent<{ id: string; port: string; change: HandChange }>) =>
          this.setHand(e.detail.id, e.detail.port, e.detail.change)} @yaac-edit-block=${(e: CustomEvent<{ id: string }>) => this.editBlock(e.detail.id)}
        @keydown=${(e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !online) {
          e.preventDefault();
          void this.save();
        }
      }}>
        ${online ? "" : html`<yaac-library .catalog=${this.catalog}></yaac-library>`}
        <yaac-canvas .editor=${ed} .live=${this.live} .liveVersion=${this.liveVersion}></yaac-canvas>
        ${this.renderDialog()}
        ${this.message ? html`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
}

customElements.define("yaac-panel", YaacPanel);
