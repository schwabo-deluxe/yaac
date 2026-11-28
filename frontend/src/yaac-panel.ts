/** Root panel: plan selection, toolbar, library and canvas. */

import { localizeCatalog, localizeSnippets, setLang, t } from "./i18n";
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
import { LiveState, formatLoad, loadTooltip, type LiveMessage } from "./model/live";
import { countMissingEntities, type PlanSettings } from "./model/params";
import { catalogMap } from "./model/plan-model";
import { planTree, refLinks, refNames, sheetOf, sheetsOf } from "./model/sheets";
import { snippetFrom, snippetId } from "./model/clipboard";
import { duplicatePlan, exportFileName, exportPlan, importPlan } from "./model/plans";
import { emptyPlan, type RefInfo, type SnippetData, type CatalogEntry, type PlanSummary, type Value } from "./model/types";
import { loadMode, nextMode, resolveTheme, storeMode, themeStyles, type ThemeMode } from "./theme";

interface Hass {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  connection?: { subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void> };
  themes?: { darkMode?: boolean };
  states?: HassStates;
  language?: string;
  locale?: { language?: string };
}

type Dialog = { kind: "block"; id: string } | { kind: "plan" } | null;

const STATUS_TEXT: Record<string, string> = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  new: "Not saved",
};
const MODE_TEXT: Record<ThemeMode, string> = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" };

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
  @state() private navOpen = localStorage.getItem("yaac-nav") !== "0";
  @state() private dropSheet = "";
  private refs: RefInfo[] = [];
  @state() private snippets: SnippetData[] = [];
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
      .work { display: flex; flex-direction: column; flex: 1; min-width: 0; }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .nav { width: 210px; flex-shrink: 0; overflow: auto; padding: 8px 6px; font-size: 13px;
        border-right: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .nav.closed { width: 28px; padding: 6px 0; display: flex; flex-direction: column; align-items: center; gap: 10px; overflow: hidden; }
      .navlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
        color: var(--yaac-muted); cursor: default; }
      .navhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 6px 6px; font-weight: 700; }
      .navbtn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; }
      .nav details { margin-bottom: 4px; }
      .nav summary { cursor: pointer; padding: 4px 6px; font-weight: 600; color: var(--yaac-muted); font-size: 12px;
        text-transform: uppercase; letter-spacing: 0.04em; list-style: none; }
      .nav { interpolate-size: allow-keywords; }
      .nav summary { list-style: none; }
      .nav summary::-webkit-details-marker { display: none; }
      .nav summary::before { content: "▸"; display: inline-block; width: 1em; transition: transform 0.2s ease; }
      .nav details[open] > summary::before { transform: rotate(90deg); }
      .nav details::details-content { block-size: 0; opacity: 0; overflow: hidden;
        transition: block-size 0.25s ease, opacity 0.25s ease, content-visibility 0.25s allow-discrete; }
      .nav details[open]::details-content { block-size: auto; opacity: 1; }
      .nav .sheet { animation: yaac-slide 0.2s ease; }
      @keyframes yaac-slide { from { opacity: 0; transform: translateY(-4px); } }
      @media (prefers-reduced-motion: reduce) {
        .nav details::details-content, .nav summary::before, .nav .sheet { transition: none; animation: none; }
      }
      .nav .plan { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 8px; cursor: pointer; }
      .nav .plan:hover { background: var(--yaac-surface-2); }
      .nav .plan.on { background: color-mix(in srgb, var(--yaac-accent) 15%, transparent); font-weight: 600; }
      .nav .led { width: 7px; height: 7px; border-radius: 50%; background: var(--yaac-muted); flex-shrink: 0; }
      .nav .led.running { background: var(--yaac-ok); }
      .nav .led.error { background: var(--yaac-error); }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .tabs { display: flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px; flex-shrink: 0; overflow-x: auto;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); font-size: 13px; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      @media (max-width: 760px) {
        yaac-library, .nav { display: none; }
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
    if (this.hass && setLang(this.hass.locale?.language ?? this.hass.language)) this.relocalize();
    if (!this.api && this.hass) this.api = new HassApi(this.hass);
    if (this.api && !this.loaded) {
      this.loaded = true;
      void this.init();
    }
    this.setAttribute("theme", resolveTheme(this.themeMode, this.hass?.themes?.darkMode, !!this.media?.matches));
  }

  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  private relocalize(): void {
    this.catalog = localizeCatalog(this.catalog);
    for (const e of this.catalog) this.editor?.model.catalog.set(e.type, e);
    this.snippets = localizeSnippets(this.snippets);
  }

  private toggleTheme(): void {
    this.themeMode = nextMode(this.themeMode);
    storeMode(this.themeMode);
  }

  private async init(): Promise<void> {
    try {
      this.catalog = localizeCatalog(await this.api!.catalog());
      await this.refresh();
      if (this.plans.length) await this.open(this.plans[0].id);
      else this.newPlan();
    } catch (err) {
      this.fail(err);
    }
  }

  private async refresh(): Promise<void> {
    this.plans = await this.api!.listPlans();
    try {
      this.refs = await this.api!.refs();
    } catch {
      this.refs = [];
    }
    if (this.editor) this.editor.serverRefs = this.refs;
    try {
      this.snippets = localizeSnippets(await this.api!.snippets());
    } catch {
      this.snippets = [];
    }
  }

  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  private async saveSnippet(): Promise<void> {
    const ed = this.editor;
    const ids = ed?.selection.list() ?? [];
    if (!ed || !ids.length) return this.notify(t("Select blocks first"), "error");
    const name = prompt(t("Snippet from {n} blocks – name:", { n: ids.length }), "")?.trim();
    if (!name) return;
    const same = this.snippets.find((s) => !s.builtin && s.name.toLowerCase() === name.toLowerCase());
    if (same && !confirm(t("Overwrite snippet “{name}”?", { name: same.name }))) return;
    const snip = snippetFrom(ed.model, ids, name, same?.id ?? snippetId(name, this.snippets.map((s) => s.id)));
    try {
      await this.api!.saveSnippet(snip);
      this.snippets = localizeSnippets(await this.api!.snippets());
      this.notify(t("Snippet “{name}” saved", { name }));
    } catch (err) {
      this.fail(err);
    }
  }

  private insertSnippet(id: string): void {
    const ed = this.editor;
    const snip = this.snippets.find((s) => s.id === id);
    if (!ed || !snip || this.live) return;
    const r = this.renderRoot.querySelector("yaac-canvas")?.getBoundingClientRect();
    const ids = ed.insertSnippet(snip, r ? { x: r.width / 3, y: r.height / 3 } : undefined);
    this.snippetInserted(snip.name, ids);
  }

  /** Toast after inserting a snippet: how many blocks still need an entity. */
  private snippetInserted(name: string, ids: string[]): void {
    const ed = this.editor;
    if (!ed || !ids.length) return;
    const blocks = ids.map((id) => ed.model.block(id)).filter((b) => b !== undefined);
    const n = countMissingEntities(blocks, ed.model.catalog);
    this.notify(
      n
        ? t("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name, n })
        : t("Snippet “{name}” inserted – wire its inputs/outputs", { name }),
    );
  }

  private async deleteSnippet(id: string): Promise<void> {
    const snip = this.snippets.find((s) => s.id === id);
    if (!snip || !confirm(t("Delete snippet “{name}” permanently?", { name: snip.name }))) return;
    try {
      await this.api!.deleteSnippet(id);
      this.snippets = await this.api!.snippets();
    } catch (err) {
      this.fail(err);
    }
  }

  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  private async jumpRef(id: string): Promise<void> {
    const ed = this.editor;
    const link = ed && refLinks(ed.refs, ed.model.plan).get(id);
    const tgt = link?.targets[0];
    if (!ed || !tgt) return this.notify(t("No counterpart for this reference"), "error");
    if (tgt.plan_id !== ed.model.plan.id && ed.history.dirty && !this.live)
      return this.notify(t("Unsaved changes: save first"), "error");
    const wasLive = !!this.live;
    await this.gotoSheet(tgt.plan_id, tgt.sheet, tgt.block_id);
    if (wasLive && !this.live) await this.goOnline();
  }

  private setEditor(ed: Editor): void {
    this.stopLive();
    this.unsub?.();
    this.dialog = null;
    ed.serverRefs = this.refs;
    this.editor = ed;
    this.unsub = ed.onChange(() => this.requestUpdate());
    void this.updateComplete.then(() => this.canvas?.fit());
  }

  private async open(id: string): Promise<void> {
    if (this.editor?.history.dirty && !confirm(t("Discard unsaved changes?"))) return;
    const plan = await this.api!.getPlan(id);
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.notify("");
  }

  private loadUnsaved(plan: ReturnType<typeof duplicatePlan>, text: string): void {
    if (this.editor?.history.dirty && !confirm(t("Discard unsaved changes?"))) return;
    this.setEditor(new Editor(plan, catalogMap(this.catalog)));
    this.notify(text);
  }

  private duplicate(): void {
    const ed = this.editor;
    if (ed) this.loadUnsaved(duplicatePlan(ed.model.toJSON(), this.plans.map((p) => p.id)), t("Copy created – save to create it"));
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
        this.loadUnsaved(plan, t("“{name}” imported – save to create it", { name: plan.name }));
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
    if (!confirm(saved ? t("Delete plan “{name}” permanently?", { name: ed.model.plan.name || id }) : t("Discard unsaved plan?"))) return;
    try {
      if (saved) await this.api!.deletePlan(id);
      ed.history.markSaved();
      await this.refresh();
      if (this.plans.length) await this.open(this.plans[0].id);
      else this.newPlan();
      this.notify(saved ? t("Plan deleted") : "");
    } catch (err) {
      this.fail(err);
    }
  }

  private newPlan(): void {
    const id = `plan_${Date.now().toString(36)}`;
    this.setEditor(new Editor(emptyPlan(id, t("New plan")), catalogMap(this.catalog)));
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
      this.notify(t("Saved (revision {rev})", { rev: res.rev }));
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
    if (!this.plans.some((p) => p.id === id)) return this.notify(t("Save the plan first"), "error");
    const live = new LiveState();
    this.dialog = null;
    try {
      const unsub = await this.api!.subscribeLive(id, (msg: LiveMessage) => {
        live.apply(msg);
        if (this.live !== live) return;
        this.liveVersion = live.version;
        if (live.deleted) {
          this.stopLive();
          this.notify(t("Plan was deleted"), "error");
        }
      });
      if (this.editor !== ed) return unsub();
      this.liveUnsub = unsub;
      this.live = live;
      this.liveVersion = live.version;
      if (ed.history.dirty) this.notify(t("Unsaved changes: live values show the saved version"), "error");
      else if (live.status !== "running") this.notify(t("Plan is not running – no live values"));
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
    if (ed.history.dirty) return this.notify(t("Save first: manual mode changes the saved plan"), "error");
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
      this.notify(res.hand?.on ? t("{port} in manual mode", { port: `${block}.${port}` }) : t("{port} back to automatic", { port: `${block}.${port}` }));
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
      this.notify(res.live ? t("{id}: applied (live)", { id }) : t("{id}: applied, plan restarted", { id }));
      await this.refresh();
    } catch (err) {
      ed.undo();
      ed.history.markSaved();
      this.fail(err);
    }
    this.requestUpdate();
  }

  private editBlock(id: string | null): void {
    if (this.live && this.editor?.history.dirty) return this.notify(t("Unsaved changes: switch to edit mode and save first"), "error");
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
      return html`<yaac-plan-dialog .plan=${ed.model.plan} .groups=${[...new Set(this.plans.map((p) => p.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((p) => p.id === ed.model.plan.id)}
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
    return html`<yaac-block-dialog .block=${b} .refNames=${refNames(ed.refs)} .entry=${entry} .wired=${wired} .states=${this.hass?.states ?? {}} .liveInputs=${liveInputs}
      @close=${() => this.closeDialog()}
      @apply=${(e: CustomEvent<BlockDialogResult>) => {
        const changed = ed.updateBlock(b.id, e.detail);
        this.closeDialog();
        if (changed && this.live) void this.tuneBlock(b.id);
      }}></yaac-block-dialog>`;
  }

  /** Left navigator: Gruppe > Plan > Blätter. */
  private renderNav() {
    const ed = this.editor;
    const cur = ed?.model.plan.id;
    const list = [...this.plans];
    if (ed && !list.some((p) => p.id === cur))
      list.push({ id: cur!, name: `${ed.model.plan.name} (${t("new")})`, group: ed.model.plan.group, enabled: false, rev: 0, status: "new", error: null, warnings: [] });
    if (!this.navOpen)
      return html`<nav class="nav closed"><button class="navbtn" title=${t("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${t("Plans")}</span></nav>`;
    return html`<nav class="nav">
      <div class="navhead"><span>${t("Plans")}</span><button class="navbtn" title=${t("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      ${planTree(list).map(
        (g) => html`<details open><summary>${t(g.group)}</summary>
          ${g.plans.map((p) => {
            const on = p.id === cur;
            const sheets = on ? ed!.sheets : sheetsOf(p);
            return html`<div class="plan ${on ? "on" : ""}" title=${p.error ?? p.status} @click=${() => !on && this.open(p.id)}>
                <span class="led ${p.status}"></span>${(on ? ed!.model.plan.name : p.name) || p.id}</div>
              ${sheets.length > 1 || on
                ? sheets.map(
                    (s) => html`<div class="sheet ${on && ed!.sheet === s.id ? "on" : ""}"
                      @click=${() => this.gotoSheet(p.id, s.id)}>${s.name}</div>`,
                  )
                : ""}`;
          })}</details>`,
      )}
    </nav>`;
  }

  private toggleNav(): void {
    this.navOpen = !this.navOpen;
    localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }

  private async gotoSheet(plan: string, sheet: string, block?: string): Promise<void> {
    if (this.editor?.model.plan.id !== plan) await this.open(plan);
    const ed = this.editor;
    if (!ed || ed.model.plan.id !== plan) return;
    ed.setSheet(sheet);
    if (block) ed.selection.set([block]);
    this.fitSoon();
  }

  private fitSoon(): void {
    requestAnimationFrame(() => this.renderRoot.querySelector<YaacCanvas>("yaac-canvas")?.fit());
  }

  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  private renderTabs(ed: Editor, online: boolean) {
    const counts = new Map<string, number>();
    for (const b of ed.model.plan.blocks) counts.set(sheetOf(ed.model.plan, b), (counts.get(sheetOf(ed.model.plan, b)) ?? 0) + 1);
    return html`<div class="tabs">
      ${ed.sheets.map(
        (s, i) => html`<div class="tab ${ed.sheet === s.id ? "on" : ""} ${this.dropSheet === s.id ? "drop" : ""}"
          title=${online ? s.name : t("Click: show · double-click: rename")}
          @click=${() => {
            ed.setSheet(s.id);
            this.fitSoon();
          }}
          @dblclick=${() => !online && this.renameSheet(ed, s.id)}>
          ${s.name}<span class="n">${counts.get(s.id) ?? 0}</span>
          ${!online && ed.sheet === s.id && ed.sheets.length > 1
            ? html`<span class="tb" title=${t("Move left")} @click=${(e: Event) => this.sheetOp(e, () => i > 0 && ed.moveSheet(s.id, -1))}>‹</span>
                <span class="tb" title=${t("Move right")} @click=${(e: Event) => this.sheetOp(e, () => ed.moveSheet(s.id, 1))}>›</span>
                <span class="tb" title=${t("Delete empty sheet")} @click=${(e: Event) => this.sheetOp(e, () => {
                  const err = ed.removeSheet(s.id);
                  if (err) this.notify(err, "error");
                })}>×</span>`
            : ""}</div>`,
      )}
      ${online ? "" : html`<button title=${t("Add sheet")} @click=${() => {
        ed.addSheet();
        this.requestUpdate();
      }}>+</button>`}
      ${!online && ed.selection.size && ed.sheets.length > 1
        ? html`<select title=${t("Move selection to another sheet")} @change=${(e: Event) => {
            const t = (e.target as HTMLSelectElement).value;
            (e.target as HTMLSelectElement).value = "";
            const err = t && ed.moveSelectionToSheet(t);
            if (err) this.notify(err, "error");
            this.requestUpdate();
          }}>
            <option value="">${t("Move selection to …")}</option>
            ${ed.sheets.filter((s) => s.id !== ed.sheet).map((s) => html`<option value=${s.id}>${s.name}</option>`)}
          </select>`
        : ""}
    </div>`;
  }

  private renameSheet(ed: Editor, id: string): void {
    const cur = ed.sheets.find((s) => s.id === id);
    const name = prompt(t("Sheet name"), cur?.name ?? "");
    if (name !== null) ed.renameSheet(id, name);
    this.requestUpdate();
  }

  private arrange(): void {
    const r = this.editor?.arrange();
    if (!r) return this.notify(t("Nothing to arrange"), "error");
    this.notify(t("Arrangement {i}/{n}: {name}", { i: r.i + 1, n: r.n, name: t(r.name) }));
    this.fitSoon();
  }

  private sheetOp(e: Event, fn: () => unknown): void {
    e.stopPropagation();
    fn();
    this.requestUpdate();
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
        ? t("Conflict: the plan was changed elsewhere – please reload")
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
          <select title=${t("Choose plan")} @change=${(e: Event) => this.open((e.target as HTMLSelectElement).value)}>
            ${this.plans.map(
              (p) => html`<option value=${p.id} ?selected=${p.id === id}>${(p.id === id ? ed!.model.plan.name : p.name) || p.id}</option>`,
            )}
            ${ed && !summary ? html`<option selected value="">${ed.model.plan.name} (${t("new")})</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${t("New plan")} ?disabled=${online} @click=${() => this.newPlan()}>${icon("file")}<span class="label">${t("New")}</span></button>
          <button title=${t("Duplicate")} ?disabled=${!ed || online} @click=${() => this.duplicate()}>${icon("copy")}</button>
          <button title=${t("Export as JSON")} ?disabled=${!ed} @click=${() => this.exportCurrent()}>${icon("download")}</button>
          <button title=${t("Import JSON")} ?disabled=${online} @click=${() => this.importFile()}>${icon("upload")}</button>
          <button title=${t("Delete plan")} ?disabled=${!ed || online} @click=${() => this.deleteCurrent()}>${icon("trash")}</button>
          <button title=${t("Plan settings")} ?disabled=${!ed || online} @click=${() => (this.dialog = { kind: "plan" })}>${icon("gear")}</button>
        </div>
        <div class="group">
          <button title=${t("Undo (Ctrl+Z)")} ?disabled=${online || !ed?.history.canUndo} @click=${() => ed?.undo()}>${icon("undo")}</button>
          <button title=${t("Redo (Ctrl+Y)")} ?disabled=${online || !ed?.history.canRedo} @click=${() => ed?.redo()}>${icon("redo")}</button>
          <button title=${t("Properties (double-click, Enter)")} ?disabled=${online || !ed?.singleBlock}
            @click=${() => this.editBlock(ed?.singleBlock ?? null)}>${icon("sliders")}</button>
          <button title=${t("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${online || !ed}
            @click=${() => this.arrange()}>${icon("layout")}<span class="label">${t("Arrange")}</span></button>
          <button title=${t("Save selection as snippet")} ?disabled=${online || !ed?.selection.size}
            @click=${() => this.saveSnippet()}>${icon("snippet")}</button>
          <button title=${t("Delete selection (Del)")} ?disabled=${online || !ed?.selection.size} @click=${() => ed?.deleteSelection()}>
            ${icon("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${online ? "" : "on"} title=${t("Edit")} ?disabled=${!ed} @click=${() => this.stopLive()}>
            ${icon("edit")}<span class="label">Edit</span></button>
          <button class="${online ? "on online" : ""}" ?disabled=${!ed || !summary}
            title=${summary ? t("Online: live values, click an output to force it") : t("Save the plan first")}
            @click=${() => this.goOnline()}>${icon("play")}<span class="label">Online</span></button>
        </div>
        ${online && summary
          ? html`<button title=${summary.enabled ? t("Stop plan") : t("Start plan")} @click=${() => this.toggleEnabled()}>
              ${summary.enabled ? t("Stop") : t("Start")}</button>`
          : ""}
        <span class="spacer"></span>
        ${nForces
          ? html`<span class="chip forces" title="${forceList}\n${t("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${nForces === 1 ? t("1 force active") : t("{n} forces active", { n: nForces })}</span>`
          : ""}
        ${ed
          ? html`<span class="chip ${status}" title=${summary?.error ?? ""}><span class="led"></span>${t(STATUS_TEXT[status] ?? status)}</span>
              ${online && this.live?.load
                ? html`<span class="chip count" title=${loadTooltip(this.live.load)}>${formatLoad(this.live.load)}</span>`
                : ""}
              <span class="chip count">${t("{n} blocks", { n: ed.model.plan.blocks.length })}</span>`
          : ""}
        <button title=${t(MODE_TEXT[this.themeMode])} @click=${() => this.toggleTheme()}>${icon(themeIcon)}</button>
        <span class="divider"></span>
        <button class="primary" title=${t("Save (Ctrl+S)")} ?disabled=${!ed} @click=${() => this.save()}>
          ${icon("save")}<span class="label">${t("Save")}</span>${ed?.history.dirty ? html`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${online ? "online" : ""}" @yaac-force=${(e: CustomEvent<{ id: string; port: string; value: Value }>) =>
          this.setForce(e.detail.id, e.detail.port, e.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(e: CustomEvent<{ id: string }>) => this.jumpRef(e.detail.id)}
        @yaac-tune=${(e: CustomEvent<{ id: string }>) => this.tuneBlock(e.detail.id)}
        @yaac-hand=${(e: CustomEvent<{ id: string; port: string; change: HandChange }>) =>
          this.setHand(e.detail.id, e.detail.port, e.detail.change)} @yaac-edit-block=${(e: CustomEvent<{ id: string }>) => this.editBlock(e.detail.id)}
        @keydown=${(e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && !online) {
          e.preventDefault();
          void this.save();
        }
      }}>
        ${this.renderNav()}
        ${online ? "" : html`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(e: CustomEvent<{ id: string }>) => this.insertSnippet(e.detail.id)}
          @yaac-snippet-delete=${(e: CustomEvent<{ id: string }>) => this.deleteSnippet(e.detail.id)}></yaac-library>`}
        <div class="work">
          <yaac-canvas .editor=${ed} .live=${this.live} .liveVersion=${this.liveVersion}
            @yaac-snippet-inserted=${(e: CustomEvent<{ name: string; ids: string[] }>) => this.snippetInserted(e.detail.name, e.detail.ids)}></yaac-canvas>
          ${ed ? this.renderTabs(ed, online) : ""}
        </div>
        ${this.renderDialog()}
        ${this.message ? html`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
}

customElements.define("yaac-panel", YaacPanel);
