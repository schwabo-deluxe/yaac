/**
 * Debug view (replaces the plan editor in the panel): pick a block or entity, see the last 24 h of its ports, adapter state
 * (lamp claims, scene manager, blinds, hand override), neighbours and events, live. Logic lives in ``model/debug.ts``.
 */
import { askApp } from "../dialogs/ask";
import { defineOnce } from "../define";
import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import type { YaacApi } from "../api/api";
import { lang, localizeCatalog, t } from "../i18n";
import { icon } from "../icons";
import {
  adapterHeading, addToSubject, statusLines, allTracks, defaultVisible, exportName, mergeDelta, parseSubject, RANGES_H, reconcileVisible, removeFromSubject, stateAt, statusNote, STATUS_TEXT, buildPickTree, filterPickTree, subjectKey, pickKey, pickRows, selectedPath,
  type BlockTrace, type DebugDelta, type DebugIndex, type DebugPayload, type Subject, type SubjectItem,
} from "../model/debug";
import type { HandState, LampState } from "../model/debug-adapters";
import { applyManual, loadManual, saveManual } from "../model/debug-tables";
import { ratchet } from "../model/debug-stable";
import { centreOffset, cursorInRange, stripFade, subjectLabel } from "../model/debug-header";
import { mergeSegments } from "../model/debug-segments";
import "./yaac-debug-adapters";
import "./yaac-debug-neighbours";
import "./yaac-debug-ports";
import "./yaac-debug-timeline";

const KEY = "yaac-debug-subject";
const RANGE_KEY = "yaac-debug-range";
const NO_KEYS = new Set<string>();

function saved(): Subject | null {
  try {
    return parseSubject(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    return null;
  }
}

export class YaacDebugView extends LitElement {
  @property({ attribute: false }) api?: YaacApi;
  @state() private index: DebugIndex | null = null;
  @state() private subject: Subject | null = saved();
  @state() private payload: DebugPayload | null = null;
  @state() private rangeH = Number(localStorage.getItem(RANGE_KEY)) || 24;
  @state() private cursor: number | null = null;
  @state() private filter = "";
  @state() private pick = false;
  /** Rows opened / closed by hand; wins over the defaults until the search text changes or the picker closes. */
  @state() private manualOpen = new Map<string, boolean>();
  @state() private activeRow: string | null = null;
  @state() private live = false;
  @state() private error = "";
  @state() private visibleBy = new Map<string, Set<string>>();
  /** Shared zoom of all timelines (seconds), ``null`` = whole window. */
  @state() private zoom: [number, number] | null = null;
  /** Phone layout: title row, menu and the header that scrolls away with the content (sticky, so nothing moves). */
  @state() private phone = matchMedia("(max-width: 800px)").matches;
  @state() private menu = false;
  /** Readable block type names (catalog) by raw type. */
  @state() private typeNames: Record<string, string> = {};
  /** Block (``plan/block``) whose status reason is open. */
  @state() private statusOpen: string | null = null;
  @state() private fade = { l: false, r: false };
  private blurTimer = 0;
  private scrolledRange = 0;
  private mq = matchMedia("(max-width: 800px)");
  private knownBy = new Map<string, Set<string>>();
  /** Tracks the user switched on or off by hand: they keep that choice, the rest follows the defaults (also while live). */
  private manualBy = new Map<string, Set<string>>();
  private unsub?: () => void;
  private token = 0;
  private shown?: { src: DebugPayload; h: number; out: DebugPayload };

  static styles = css`
    :host { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; height: 100%; background: var(--yaac-bg); color: var(--yaac-text);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 12px; border-bottom: 1px solid var(--yaac-border); background: var(--yaac-surface); }
    .bar h2 { margin: 0 8px 0 0; font-size: 15px; }
    .titlerow { display: contents; }
    .titlerow .spacer { display: none; }
    .titlerow button { order: 10; }
    @media (max-width: 800px) {
      .titlerow { display: flex; align-items: center; flex: 1 1 100%; gap: 6px; }
      .titlerow .spacer { display: block; }
      .titlerow button { order: 0; }
    }
    .bar { position: relative; }
    .bar.phone { flex-direction: column; align-items: stretch; flex-wrap: nowrap; gap: 6px; padding: 6px 8px; }
    /* the bar lives inside the scrolling body and sticks below its title row: the row scrolls away like content, no layout change on scroll or tap */
    .bar.phone { position: sticky; top: -42px; z-index: 25; margin: 0 -12px 8px; }
    .bar.phone .top { display: flex; align-items: center; gap: 6px; height: 36px; overflow: hidden; }
    .bar.phone .top h2 { margin: 0 4px 0 0; }
    .bar.phone .picker { flex: none; max-width: none; }
    .menu { position: absolute; z-index: 30; right: 8px; top: 44px; min-width: 190px; padding: 4px; border-radius: 10px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow); display: flex; flex-direction: column; }
    .menu button { justify-content: flex-start; height: 40px; width: 100%; }
    .rangewrap { position: relative; min-width: 0; max-width: 100%; }
    .rangewrap::before, .rangewrap::after { content: ""; position: absolute; top: 0; bottom: 0; width: 22px; pointer-events: none; opacity: 0; transition: opacity 0.15s; z-index: 1; }
    .rangewrap::before { left: 0; border-radius: 9px 0 0 9px; background: linear-gradient(to right, var(--yaac-surface-2), transparent); }
    .rangewrap::after { right: 0; border-radius: 0 9px 9px 0; background: linear-gradient(to left, var(--yaac-surface-2), transparent); }
    .rangewrap.fl::before, .rangewrap.fr::after { opacity: 1; }
    .picker { position: relative; flex: 1 1 220px; max-width: 420px; }
    .picker input { box-sizing: border-box; width: 100%; height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .picker input:focus { border-color: var(--yaac-accent); }
    .list { position: absolute; z-index: 20; left: 0; right: 0; top: 36px; max-height: min(60vh, 420px); overflow: auto; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow); }
    .list .row { display: flex; align-items: center; gap: 6px; min-height: 28px; padding: 2px 10px 2px calc(6px + (var(--lvl) - 1) * 16px); cursor: pointer;
      box-sizing: border-box; color: var(--yaac-text); font-size: 12.5px; }
    .list .row:hover, .list .row.active { background: var(--yaac-surface-hover); }
    .list .row.active { outline: 1px solid var(--yaac-accent); outline-offset: -1px; }
    .list .row.sel { color: var(--yaac-accent); }
    .list .row.grp { font-weight: 600; }
    .list .row.sheet { font-weight: 500; }
    .list .tw { flex: 0 0 20px; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 5px;
      border: 1px solid var(--yaac-border); color: var(--yaac-muted); font-size: 14px; line-height: 1; }
    .list .tw.none { border-color: transparent; }
    .list .lab { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .list .detail { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--yaac-muted); font-size: 11px; }
    .list .cnt { margin-left: auto; flex: 0 0 auto; color: var(--yaac-muted); font-size: 11px; }
    .list .more { padding: 4px 10px; color: var(--yaac-muted); font-size: 11px; }
    .list .empty { padding: 8px 10px; color: var(--yaac-muted); font-size: 12px; }
    button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; min-width: 30px;
      padding: 0 10px; border-radius: 8px; cursor: pointer; color: var(--yaac-muted); font: 500 12.5px var(--yaac-font, system-ui, sans-serif); }
    button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
    button:disabled { opacity: 0.35; cursor: default; }
    button.rm { height: 22px; min-width: 22px; padding: 0 4px; }
    button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
    .ranges { display: flex; flex-wrap: nowrap; gap: 2px; padding: 2px; border-radius: 9px; background: var(--yaac-surface-2); max-width: 100%; overflow-x: auto; scrollbar-width: none; }
    .ranges button { height: 26px; min-width: 0; padding: 0 8px; flex: none; white-space: nowrap; }
    @media (pointer: coarse) {
      button { height: 36px; min-width: 36px; }
      .ranges button { height: 36px; padding: 0 12px; }
      button.rm { height: 36px; min-width: 36px; }
      .list button.item { min-height: 36px; }
    }
    .spacer { flex: 1; }
    .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
    .live.on .dot { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
    .body { flex: 1; min-height: 0; overflow: auto; overflow-anchor: none; padding: 8px 12px calc(12px + var(--yaac-sab, 0px)); }
    .body.withbar { padding-top: 0; }
    .empty { padding: 32px 12px; color: var(--yaac-muted); text-align: center; }
    .err { padding: 8px 12px; color: var(--yaac-error); }
    section.blk { margin-bottom: 18px; }
    .main { min-width: 0; }
    .adapter h4.when { margin: 0 0 6px; font: 600 12px var(--yaac-font, system-ui, sans-serif); text-transform: none; letter-spacing: 0; color: var(--yaac-text); }
    /* one block: the main column and the ports column scroll independently inside the body */
    .body.single { overflow: hidden; display: flex; flex-direction: column; }
    .body.single > section.blk { flex: 1; min-height: 0; margin-bottom: 0; display: flex; flex-direction: column; }
    .body.single .grid { flex: 1; min-height: 0; align-items: stretch; }
    .body.single .main, .body.single .side { min-height: 0; overflow: auto; overscroll-behavior: contain; }
    .body.single .side { padding-bottom: calc(8px + var(--yaac-sab, 0px)); }
    section.blk > header { position: relative; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-bottom: 4px; }
    section.blk h3 { margin: 0; font-size: 14px; }
    section.blk .sub { color: var(--yaac-muted); font-size: 12px; }
    .st { padding: 0 8px; border-radius: 9px; font-size: 11px; background: var(--yaac-surface-2); }
    .st.error { color: var(--yaac-error); }
    .st.invalid { color: var(--yaac-warn); }
    .st.soft { color: var(--yaac-muted); }
    button.st { all: unset; box-sizing: border-box; cursor: pointer; padding: 0 8px; border-radius: 9px; font-size: 11px; background: var(--yaac-surface-2); }
    button.st:focus-visible { outline: 2px solid var(--yaac-accent); }
    button.st .chev { font-size: 9px; margin-left: 4px; }
    /* an overlay below the header: opening the reason never pushes the content down */
    .why { position: absolute; z-index: 6; left: 0; right: 0; top: 100%; margin: 2px 0 0; padding: 6px 10px; box-shadow: 0 6px 18px var(--yaac-shadow); border: 1px solid var(--yaac-border); border-radius: 8px; background: var(--yaac-surface-2); color: var(--yaac-text); font-size: 12px; white-space: pre-line; }
    .list .row.more-all { color: var(--yaac-muted); font-weight: 400; }
    @media (pointer: coarse) { .list .tw { flex-basis: 36px; width: 36px; height: 36px; } button.st { min-height: 28px; display: inline-flex; align-items: center; } }
    .grid { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 12px; align-items: start; }
    .side { box-sizing: border-box; min-width: 0; border-left: 1px solid var(--yaac-border); padding-left: 12px; }
    .adapter { box-sizing: border-box; margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: var(--yaac-surface); border: 1px solid var(--yaac-border); }
    h4.entity { margin: 0 0 8px; font-size: 12px; color: var(--yaac-muted); }
    @media (max-width: 800px) {
      .grid { grid-template-columns: minmax(0, 1fr); }
      .side { border-left: 0; padding-left: 0; }
      .body.single { overflow: auto; display: block; }
      .body.single .grid { display: grid; }
      .body.single .main, .body.single .side { overflow: visible; }
      .bar { padding: 6px 8px; }
      .picker { max-width: none; flex-basis: 100%; }
      .list .row { min-height: 36px; }
      .ranges { max-width: none; }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisible);
    this.mq.addEventListener("change", this.onMq);
    window.addEventListener("pointerdown", this.onOutside, true);
    void this.loadIndex();
    void this.subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this.onVisible);
    this.mq.removeEventListener("change", this.onMq);
    window.removeEventListener("pointerdown", this.onOutside, true);
    clearTimeout(this.blurTimer);
    this.stop();
  }

  protected willUpdate(changed: PropertyValues): void {
    this.holdHeights(changed.has("subject") || changed.has("rangeH"));
    if (changed.has("api") && this.isConnected && changed.get("api") !== undefined) {
      void this.loadIndex();
      void this.subscribe();
    }
  }

  /** Phone: the state blocks below the charts (adapter, ports) never get shorter while the same block is shown, so a cursor tap at the end of the page cannot clamp the scroll position. */
  private holdHeights(reset: boolean): void {
    if (!this.phone) return;
    for (const el of Array.from(this.renderRoot.querySelectorAll<HTMLElement>(".adapter, .side"))) {
      if (reset) el.style.minHeight = "";
      else el.style.minHeight = `${ratchet(parseFloat(el.style.minHeight) || 0, el.getBoundingClientRect().height)}px`;
    }
  }

  private onMq = () => {
    this.phone = this.mq.matches;
    if (!this.phone) this.menu = false;
  };

  /** A tap outside the ⋮ menu closes it. */
  private onOutside = (e: Event) => {
    if (this.statusOpen && !e.composedPath().some((n) => n instanceof HTMLElement && (n.classList.contains("why") || n.classList.contains("st")))) this.statusOpen = null;
    if (this.menu && !e.composedPath().some((n) => n instanceof HTMLElement && (n.classList.contains("menu") || n.classList.contains("morebtn")))) this.menu = false;
  };

  protected updated(): void {
    const box = this.renderRoot.querySelector<HTMLElement>(".ranges");
    if (!box) return;
    if (this.scrolledRange !== this.rangeH || !this.scrolledRange) {
      const on = box.querySelector<HTMLElement>("button.on");
      if (on) box.scrollLeft = centreOffset(on.offsetLeft, on.offsetWidth, box.clientWidth, box.scrollWidth);
      this.scrolledRange = this.rangeH;
    }
    this.syncFade(box);
  }

  private syncFade(box: HTMLElement): void {
    const f = stripFade(box.scrollLeft, box.clientWidth, box.scrollWidth);
    if (f.l !== this.fade.l || f.r !== this.fade.r) this.fade = f;
  }

  private onVisible = () => {
    if (document.hidden) this.stop();
    else void this.subscribe();
  };

  private stop(): void {
    this.token++;
    this.unsub?.();
    this.unsub = undefined;
    this.live = false;
  }

  private async loadIndex(): Promise<void> {
    try {
      this.index = (await this.api?.debugIndex()) ?? null;
    } catch (err) {
      this.error = String((err as Error).message ?? err);
    }
    void this.loadTypeNames();
  }

  /** Readable block type names for the search list (the raw type stays in the title). */
  private async loadTypeNames(): Promise<void> {
    try {
      const cat = await this.api?.catalog();
      if (!cat) return;
      this.typeNames = Object.fromEntries(localizeCatalog(cat).map((c) => [c.type, c.title || c.type]));
    } catch {
      /* the raw types are shown */
    }
  }

  /** Select a block or entity (also called by the panel, e.g. from the block context menu). */
  setSubject(s: Subject | null, keep = false): void {
    this.subject = s;
    this.pick = false;
    this.filter = "";
    this.manualOpen = new Map();
    this.activeRow = null;
    if (!keep) {
      this.cursor = null;
      this.visibleBy = new Map();
      this.knownBy = new Map();
      this.manualBy = new Map();
      this.zoom = null;
    }
    this.payload = null;
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
    void this.subscribe();
  }

  private async subscribe(): Promise<void> {
    this.stop();
    const api = this.api;
    const subject = this.subject;
    if (!api || !subject || document.hidden) return;
    const token = this.token;
    this.error = "";
    try {
      const unsub = await api.subscribeDebug(subject, (msg) => token === this.token && this.onMessage(msg));
      if (token !== this.token) return unsub();
      this.unsub = unsub;
      this.live = true;
    } catch (err) {
      this.error = String((err as Error).message ?? err);
    }
  }

  private onMessage(msg: DebugPayload | DebugDelta): void {
    if (!("delta" in msg)) {
      this.payload = msg;
      this.reconcile(msg);
      return;
    }
    if (msg.meta) return void this.reload();
    if (!this.payload) return;
    const old = this.payload;
    const next = mergeDelta(old, msg);
    this.payload = next;
    // a hidden track that starts to change appears by itself: only for blocks the delta touched
    if (next.blocks.some((b, i) => b !== old.blocks[i])) this.reconcile(next, old);
  }

  /** Keep the user's track selection, give new tracks their default visibility. */
  private reconcile(p: DebugPayload, old?: DebugPayload): void {
    const vis = new Map(this.visibleBy);
    let changed = false;
    p.blocks.forEach((raw, i) => {
      if (old && old.blocks[i] === raw) return;
      const b = mergeSegments(raw);
      const k = `${b.plan}/${b.block}`;
      let prev = vis.get(k);
      let known = this.knownBy.get(k);
      if (!prev || !known) {
        // first sight of this block: defaults with the choices stored for it applied
        const st = loadManual(k);
        const keys = new Set(allTracks(b).map((x) => x.key));
        const a = applyManual(defaultVisible(b), st, keys);
        this.manualBy.set(k, a.manual);
        prev = a.visible;
        known = keys;
      }
      const r = reconcileVisible(prev, known, b, this.manualBy.get(k) ?? new Set());
      if (r.visible !== vis.get(k)) changed = true;
      vis.set(k, r.visible);
      this.knownBy.set(k, r.known);
    });
    if (changed || !old) this.visibleBy = vis;
  }

  /** The wiring changed: load the payload again. */
  private async reload(): Promise<void> {
    const subject = this.subject;
    if (!subject || !this.api) return;
    try {
      const p = await this.api.debugGet(subject);
      if (subject === this.subject) {
        this.payload = p;
        this.reconcile(p);
      }
    } catch (err) {
      this.error = String((err as Error).message ?? err);
    }
  }

  private setRange(h: number): void {
    this.rangeH = h;
    // a cursor outside the new range would label a state that is not on screen
    const p = this.payload;
    if (p && this.cursor !== null && this.cursor < p.end - h * 3600) this.cursor = null;
    localStorage.setItem(RANGE_KEY, String(h));
  }

  /** The payload cut to the chosen range (cached, so charts only redraw when the data or the range changes). */
  private view(): DebugPayload | null {
    const p = this.payload;
    if (!p) return null;
    if (this.shown?.src === p && this.shown.h === this.rangeH) return this.shown.out;
    const out = { ...p, start: Math.max(p.start, p.end - this.rangeH * 3600), blocks: p.blocks.map(mergeSegments) };
    this.shown = { src: p, h: this.rangeH, out };
    return out;
  }

  private async export(): Promise<void> {
    if (!this.subject || !this.api) return;
    const data = await this.api.debugExport(this.subject);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = exportName(this.subject, new Date());
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private async clear(): Promise<void> {
    if (!this.api || !(await askApp(this, { title: `${t("Clear recording")}?`, body: t("This cannot be undone."), ok: t("Clear recording") }, true))) return;
    await this.api.debugClear(this.subject ?? undefined);
    void this.reload();
  }

  private label(s: Subject | null): string {
    return subjectLabel(s, this.payload, this.index);
  }

  private pickState() {
    const full = this.index ? buildPickTree(this.index, this.typeNames) : [];
    const { nodes, open } = filterPickTree(full, this.filter);
    const path = this.filter.trim() ? new Set<string>() : selectedPath(full, this.subject);
    const isOpen = (id: string) => this.manualOpen.get(id) ?? (open.has(id) || path.has(id));
    return { nodes, rows: pickRows(nodes, isOpen), selected: this.filter.trim() ? new Set<string>() : path };
  }

  private setFilter(v: string): void {
    // typing opens the list even when the field kept its focus after a pick (no focus event then)
    this.pick = true;
    this.filter = v;
    this.manualOpen = new Map();
    this.activeRow = null;
  }

  private closePicker(): void {
    clearTimeout(this.blurTimer);
    this.pick = false;
    this.manualOpen = new Map();
    this.activeRow = null;
  }

  /** Opens / closes a group; the clicked row keeps its place in the scrolled list. */
  private async toggleRow(id: string, open: boolean): Promise<void> {
    const list = this.renderRoot.querySelector<HTMLElement>(".list");
    const rowTop = () => Array.from(list?.querySelectorAll<HTMLElement>("[data-id]") ?? []).find((e) => e.dataset.id === id)?.getBoundingClientRect().top;
    const before = rowTop();
    this.manualOpen = new Map(this.manualOpen).set(id, open);
    await this.updateComplete;
    const after = rowTop();
    if (list && before !== undefined && after !== undefined) list.scrollTop += after - before;
  }

  private onPickKey(e: KeyboardEvent): void {
    if (e.key === "Escape") return this.closePicker();
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "Enter"].includes(e.key)) return;
    if (!this.pick) {
      if (e.key === "ArrowDown") this.pick = true;
      return;
    }
    const rows = this.pickState().rows;
    if (this.activeRow === null && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End")) return;
    const r = pickKey(rows, this.activeRow, e.key);
    e.preventDefault();
    this.activeRow = r.active;
    if (r.toggle) void this.toggleRow(r.toggle.id, r.toggle.open);
    if (r.pick) this.setSubject(r.pick);
    if (r.active)
      void this.updateComplete.then(() => Array.from(this.renderRoot.querySelectorAll<HTMLElement>(".list [data-id]")).find((x) => x.dataset.id === r.active)?.scrollIntoView({ block: "nearest" }));
  }

  private renderPicker() {
    const st = this.pick && this.index ? this.pickState() : null;
    return html`<div class="picker">
      <input type="search" role="combobox" aria-expanded=${this.pick ? "true" : "false"} aria-controls="picktree" aria-autocomplete="list"
        aria-activedescendant=${this.activeRow ? `pk-${this.activeRow}` : ""}
        .value=${this.pick ? this.filter : this.label(this.subject)} placeholder=${t("Search block or entity")}
        @focus=${(e: Event) => {
          clearTimeout(this.blurTimer);
          this.pick = true;
          (e.target as HTMLInputElement).select();
        }}
        @click=${() => {
          clearTimeout(this.blurTimer);
          this.pick = true;
        }}
        @input=${(e: Event) => {
          clearTimeout(this.blurTimer);
          this.setFilter((e.target as HTMLInputElement).value);
        }}
        @blur=${() => {
          clearTimeout(this.blurTimer);
          this.blurTimer = window.setTimeout(() => this.closePicker(), 150);
        }}
        @keydown=${(e: KeyboardEvent) => this.onPickKey(e)} />
      ${st
        ? html`<div class="list" id="picktree" role="tree" aria-label=${t("Search block or entity")}>${st.rows.length
            ? st.rows.map((r) => {
                if (r.more) return html`<div class="more" role="none" style="padding-left:${6 + (r.level - 1) * 16 + 26}px">${t("… {n} more, narrow the search", { n: r.more })}</div>`;
                const n = r.node;
                const group = r.open !== null;
                const full = n.detail ? `${n.label} · ${n.detail}${n.raw && !n.detail.includes(n.raw) ? ` (${n.raw})` : ""}` : n.label;
                return html`<div class="row ${r.id.startsWith("all:") ? "more-all" : n.kind === "plan" || n.kind === "group" ? "grp" : n.kind === "sheet" ? "sheet" : ""} ${this.activeRow === r.id ? "active" : ""} ${st.selected.has(r.id) || (!group && this.subjectHas(n.id)) ? "sel" : ""}"
                  role="treeitem" id="pk-${r.id}" data-id=${r.id} aria-level=${r.level} aria-expanded=${group ? String(r.open) : nothing}
                  style="--lvl:${r.level}" title=${full}
                  @pointerdown=${(e: Event) => e.preventDefault()}
                  @click=${() => (group ? void this.toggleRow(r.id, !r.open) : n.subject && this.setSubject(n.subject))}>
                  <span class="tw ${group ? "" : "none"}" aria-hidden="true">${group ? (r.open ? "\u2212" : "+") : ""}</span>
                  <span class="lab">${n.label}</span>
                  ${group ? html`<span class="cnt">${n.count}</span>` : html`<span class="detail">${n.detail}</span>`}
                </div>`;
              })
            : html`<div class="empty">${t("No match")}</div>`}</div>`
        : nothing}
    </div>`;
  }

  private subjectHas(id: string): boolean {
    const s = this.subject;
    if (!s) return false;
    return s.kind === "blocks" ? s.items.some((i) => `block:${i.plan}/${i.block}` === id) : subjectKey(s) === id;
  }

  private addBlock(add: SubjectItem): void {
    if (!this.subject) return this.setSubject({ kind: "block", ...add });
    const cur = (this.payload?.blocks ?? []).map((b) => ({ plan: b.plan, block: b.block }));
    this.setSubject(addToSubject(this.subject, cur, add), true);
  }

  private removeBlock(rm: SubjectItem): void {
    if (this.subject) this.setSubject(removeFromSubject(this.subject, rm), true);
  }

  /** Why the block is invalid or in error: the same text the status lane gives (the reason it states, else the ports without a value). */
  private statusTip(b: BlockTrace, p: DebugPayload): string {
    const note = statusNote(b, this.cursor ?? p.now);
    return statusLines(note, String(b.errors.v[b.errors.v.length - 1] ?? "")).join("\n");
  }

  /** The status badge: a button that opens the reason below the header (a title tooltip does not exist on touch). */
  private renderStatus(b: BlockTrace, p: DebugPayload, k: string, status: string) {
    const word = t(STATUS_TEXT[status] ?? status);
    if (status === "ok") return html`<span class="st ok">${word}</span>`;
    const soft = status === "invalid" && statusNote(b, this.cursor ?? p.now).soft;
    const open = this.statusOpen === k;
    return html`<button class="st ${status} ${soft ? "soft" : ""}" aria-expanded=${open} title=${this.statusTip(b, p)}
      @click=${() => (this.statusOpen = open ? null : k)}>${word}<span class="chev">${open ? "▴" : "▾"}</span></button>`;
  }

  private renderBlock(b: BlockTrace, p: DebugPayload) {
    const k = `${b.plan}/${b.block}`;
    const visible = this.visibleBy.get(k) ?? defaultVisible(b);
    const status = b.status.v[b.status.v.length - 1] ?? null;
    const a = b.adapter;
    return html`<section class="blk">
      <header>
        <h3>${b.title || b.block}</h3>
        <span class="sub">${b.type} · ${b.plan_name || b.plan}${b.sheet ? ` · ${b.sheet}` : ""}</span>
        ${status ? this.renderStatus(b, p, k, status) : nothing}
        ${this.subject?.kind === "blocks"
          ? html`<button class="rm" title=${t("Remove from view")} @click=${() => this.removeBlock({ plan: b.plan, block: b.block })}>${icon("close", 14)}</button>`
          : nothing}
        ${this.statusOpen === k && status && status !== "ok" ? html`<div class="why" role="status">${this.statusTip(b, p) || t(STATUS_TEXT[status] ?? status)}</div>` : nothing}
      </header>
      <div class="grid" @yaac-debug-visible=${(e: CustomEvent<{ visible: Set<string>; changed?: string[] }>) => {
          this.visibleBy = new Map(this.visibleBy).set(k, e.detail.visible);
          const man = new Set(this.manualBy.get(k));
          for (const c of e.detail.changed ?? []) man.add(c);
          this.manualBy = new Map(this.manualBy).set(k, man);
          saveManual(k, { on: [...man].filter((x) => e.detail.visible.has(x)), off: [...man].filter((x) => !e.detail.visible.has(x)) });
        }}>
        <div class="main">
          <yaac-debug-timeline .payload=${p} .block=${b} .visible=${visible} .pinned=${this.manualBy.get(k) ?? NO_KEYS} .cursor=${this.cursor} .zoom=${this.zoom}></yaac-debug-timeline>
          ${a ? html`<div class="adapter"><h4 class="when">${adapterHeading(this.cursor, this.live, lang())}</h4>${this.renderAdapter(b, p)}</div>` : nothing}
        </div>
        <div class="side">
          <yaac-debug-ports .block=${b} .visible=${visible} .cursor=${this.cursor} .now=${p.now}></yaac-debug-ports>
          <yaac-debug-neighbours .block=${b}></yaac-debug-neighbours>
        </div>
      </div>
    </section>`;
  }

  private renderAdapter(b: BlockTrace, p: DebugPayload) {
    const a = b.adapter!;
    const st = stateAt(a.state as { t: number[]; v: Record<string, unknown>[] }, this.cursor, a.current);
    if (a.kind === "lamp") return html`<yaac-debug-lamp .data=${st as LampState | null} .sources=${a.sources}></yaac-debug-lamp>`;
    if (a.kind === "scene_mgr") {
      const lb = p.blocks.find((x) => x.adapter?.kind === "lamp");
      const lamp = lb?.adapter ? (stateAt(lb.adapter.state as { t: number[]; v: Record<string, unknown>[] }, this.cursor, lb.adapter.current) as LampState | null) : null;
      return html`<yaac-debug-scenemgr .data=${st} .lamp=${lamp} .lampSources=${lb?.adapter?.sources}></yaac-debug-scenemgr>`;
    }
    if (a.kind === "blinds") return html`<yaac-debug-blinds .data=${st}></yaac-debug-blinds>`;
    if (a.kind === "hand_override") return html`<yaac-debug-hand .data=${st as HandState | null} .now=${this.cursor ?? p.now}></yaac-debug-hand>`;
    return html`<yaac-debug-json .data=${st}></yaac-debug-json>`;
  }

  private renderRanges() {
    return html`<div class="rangewrap ${this.fade.l ? "fl" : ""} ${this.fade.r ? "fr" : ""}">
      <div class="ranges" @scroll=${(e: Event) => this.syncFade(e.currentTarget as HTMLElement)}>${RANGES_H.map((h) => html`<button class=${h === this.rangeH ? "on" : ""} aria-pressed=${h === this.rangeH ? "true" : "false"} @click=${() => this.setRange(h)}>${t("Last {n} h", { n: h })}</button>`)}</div>
    </div>`;
  }

  private renderLive() {
    return html`<span class="live ${this.live ? "on" : ""}" title=${this.live ? t("Receiving live updates") : t("Not live: pick a block or entity to start receiving updates")} style="display:inline-flex;align-items:center;gap:5px"><span class="dot"></span>${t("Live")}</span>`;
  }

  /** The cursor time as a chip that clears the cursor; space stays reserved while there is none, so nothing moves. */
  private renderCursorChip() {
    const p = this.payload;
    const shown = this.cursor !== null && (!p || cursorInRange(this.cursor, p.end - this.rangeH * 3600, p.end));
    return html`<button style=${shown ? "" : "visibility:hidden"} tabindex=${shown ? 0 : -1} aria-hidden=${shown ? "false" : "true"} title=${t("Clear the cursor: show the current state")}
      @click=${() => (this.cursor = null)}>${t("At {time}", { time: new Date((this.cursor ?? 0) * 1000).toLocaleTimeString(lang(), { hourCycle: "h23" }) })} ✕</button>`;
  }

  private renderBar() {
    const open = (e: CustomEvent<{ subject: Subject }>) => this.setSubject(e.detail.subject);
    const close = html`<button title=${t("Close")} @click=${() => this.dispatchEvent(new CustomEvent("yaac-debug-close", { bubbles: true, composed: true }))}>${icon("close", 16)}</button>`;
    if (this.phone)
      return html`<div class="bar phone" @yaac-debug-open=${open}>
        <div class="top"><h2>${t("Debug")}</h2>${this.renderLive()}<span class="spacer"></span>${this.renderCursorChip()}
          <button class="morebtn" aria-haspopup="menu" aria-expanded=${this.menu} aria-label=${t("More")} title=${t("More")} ?disabled=${!this.subject} @click=${() => (this.menu = !this.menu)}>${icon("more", 18)}</button>${close}</div>
        ${this.renderPicker()}
        ${this.renderRanges()}
        ${this.menu
          ? html`<div class="menu" role="menu">
              <button role="menuitem" @click=${() => { this.menu = false; void this.export(); }}>${icon("download", 16)}${t("Export JSON")}</button>
              <button role="menuitem" @click=${() => { this.menu = false; void this.clear(); }}>${icon("trash", 16)}<span>${t("Clear recording")}</span></button>
            </div>`
          : nothing}
      </div>`;
    return html`<div class="bar" @yaac-debug-open=${open}>
      <div class="titlerow"><h2>${t("Debug")}</h2><span class="spacer"></span>${close}</div>
      ${this.renderPicker()}
      ${this.renderRanges()}
      ${this.renderLive()}
      ${this.renderCursorChip()}
      <span class="spacer"></span>
      <button ?disabled=${!this.subject} @click=${() => void this.export()}>${icon("download", 16)}${t("Export JSON")}</button>
      <button ?disabled=${!this.subject} @click=${() => void this.clear()}>${icon("trash", 16)}<span>${t("Clear recording")}</span></button>
    </div>`;
  }

  render() {
    const p = this.view();
    const hasRows = !!p?.blocks.some((b) => b.ports.some((x) => x.t.length) || b.adapter?.fields.some((x) => x.t.length));
    return html`
      ${this.phone ? nothing : this.renderBar()}
      ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
      <div class="body ${this.subject?.kind === "block" ? "single" : ""} ${this.phone ? "withbar" : ""}" @yaac-cursor=${(e: CustomEvent<{ t: number }>) => (this.cursor = e.detail.t)}
        @yaac-zoom=${(e: CustomEvent<{ range: [number, number] | null }>) => (this.zoom = e.detail.range)}
        @yaac-debug-add=${(e: CustomEvent<{ item: SubjectItem }>) => this.addBlock(e.detail.item)}>
        ${this.phone ? this.renderBar() : nothing}
        ${!this.subject
          ? html`<div class="empty">${t("Timeline of every block, also across restarts (24 h)")}<br />${t("Nothing selected: search for a block or entity above. If the list stays empty, no plan has been running and recording yet.")}</div>`
          : !p
            ? html`<div class="empty">${this.live ? t("No data recorded yet") : t("Waiting for the recording: it appears once a plan is running.")}</div>`
            : p.deleted
              ? html`<div class="empty">${t("(deleted)")}</div>`
              : html`${this.subject.kind === "entity" ? html`<h4 class="entity">${t("Blocks using this entity")}: ${this.subject.entity}</h4>` : nothing}
                ${hasRows ? nothing : html`<div class="empty">${t("No data recorded yet")}</div>`}
                ${p.blocks.map((b) => this.renderBlock(b, p))}`}
      </div>`;
  }
}

defineOnce("yaac-debug-view", YaacDebugView);
