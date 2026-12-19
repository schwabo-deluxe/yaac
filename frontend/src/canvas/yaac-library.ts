/** Block library sidebar: catalog grouped by category, drag onto the canvas. */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { glyphIcon } from "../blocks/glyph-view";
import { icon } from "../icons";
import { glyphOf } from "../model/glyphs";
import { badge, isInstance, USER_PREFIX } from "../model/block-types";
import { matchesSearch, fold } from "../model/search-keys";
import { hasDoc, openDoc } from "../model/block-doc";
import type { CatalogEntry, SnippetData } from "../model/types";
import { DRAG_MIME, SNIPPET_MIME } from "./yaac-canvas";

const CATEGORY_LABELS: Record<string, string> = {
  user: "My blocks",
  io: "Inputs/outputs",
  net: "Network",
  logic: "Logic",
  timer: "Time & edges",
  compare: "Compare",
  math: "Math",
  math_adv: "Advanced math",
  analog: "Analog",
  control: "Control",
  energy: "Energy",
  note: "Notes",
  select: "Selection",
  convert: "Conversion",
  random: "Random",
  code: "Code",
  ref: "Page references",
  jump: "Jump marks",
};

export function groupCatalog(entries: CatalogEntry[], filter = ""): [string, CatalogEntry[]][] {
  const f = filter.trim();
  const groups = new Map<string, CatalogEntry[]>();
  for (const cat of Object.keys(CATEGORY_LABELS)) groups.set(cat, []);
  for (const e of entries) {
    if (f && !matchesSearch(e, f, t(CATEGORY_LABELS[e.category] ?? ""))) continue;
    if (!groups.has(e.category)) groups.set(e.category, []);
    groups.get(e.category)!.push(e);
  }
  return [...groups].filter(([, list]) => list.length);
}

/** Sections collapsed until the user opens them (a search always shows every hit). */
export const COLLAPSED_BY_DEFAULT = ["math_adv", "templates"];

/** Snippets matching the search text, split into shipped templates and the user's own. */
export function splitSnippets(snippets: SnippetData[], filter: string): { templates: SnippetData[]; own: SnippetData[] } {
  const f = fold(filter.trim());
  const hit = snippets.filter((s) => !f || fold(`${s.name} ${s.desc ?? ""}`).includes(f));
  const byName = (a: SnippetData, b: SnippetData) => a.name.localeCompare(b.name);
  return { templates: hit.filter((s) => s.builtin).sort(byName), own: hit.filter((s) => !s.builtin) };
}

export function isCollapsed(cat: string, collapsed: ReadonlySet<string>, filter: string): boolean {
  return !filter.trim() && collapsed.has(cat);
}

export class YaacLibrary extends LitElement {
  @state() private collapsed = new Set(COLLAPSED_BY_DEFAULT);
  @property({ attribute: false }) catalog: CatalogEntry[] = [];
  @property({ attribute: false }) snippets: SnippetData[] = [];
  @state() private filter = "";
  /** Collapsed to a narrow strip (remembered in the browser). */
  @property({ type: Boolean, reflect: true }) closed = localStorage.getItem("yaac-lib") === "0";
  /** Shown as a drawer (phones): a tap on a block inserts it in the middle of the view, no drag and drop. */
  @property({ type: Boolean, reflect: true }) drawer = false;

  private toggleOpen(): void {
    this.closed = !this.closed;
    localStorage.setItem("yaac-lib", this.closed ? "0" : "1");
  }

  private emit(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  static styles = css`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    :host([closed]) { width: 28px; align-items: center; padding: 6px 0; gap: 10px; overflow: hidden; }
    .top { display: flex; align-items: center; gap: 4px; margin: 12px 6px 4px 12px; }
    .search { position: relative; flex: 1; min-width: 0; color: var(--yaac-muted); }
    .fold-btn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; border: none; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; }
    .fold-btn:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .vlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--yaac-muted); cursor: pointer; }
    .search .icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); }
    input { width: 100%; box-sizing: border-box; padding: 8px 10px 8px 34px; border-radius: 10px;
      border: 1px solid transparent; background: var(--yaac-surface-2);
      color: var(--yaac-text); font: inherit; outline: none; transition: border-color 0.15s; }
    input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
    .list { overflow-y: auto; flex: 1; padding: 4px 8px 16px; scrollbar-width: thin; }
    h4.fold { justify-content: flex-start; cursor: pointer; user-select: none; }
    h4.fold > span:last-child { margin-left: auto; }
    .caret { display: inline-block; width: 12px; transition: transform 0.15s; }
    .caret.shut { transform: rotate(-90deg); }
    h4 { display: flex; justify-content: space-between; margin: 14px 6px 6px; font-size: 11px; font-weight: 600;
      letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
    h4 span { font-weight: 400; opacity: 0.7; }
    .item { display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: 10px; cursor: grab;
      transition: background 0.12s; }
    .item:hover { background: var(--yaac-surface-hover); }
    .item:active { cursor: grabbing; }
    .sym { flex: 0 0 auto; display: grid; place-items: center; min-width: 34px; height: 26px; padding: 0 4px;
      box-sizing: border-box; border-radius: 7px; color: #fff; font-size: 11px; font-weight: 600; }
    .text { min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
    .name { overflow-wrap: anywhere; }
    .type { font-size: 10.5px; color: var(--yaac-muted); overflow-wrap: anywhere; }
    .snipsym { background: var(--yaac-surface-2); color: var(--yaac-text); border: 1px dashed var(--yaac-muted); }
    .snipsym.tpl { border-style: solid; border-color: var(--yaac-accent); }
    .item .del { margin-left: auto; padding: 0 6px; border-radius: 6px; opacity: 0; color: var(--yaac-muted); cursor: pointer; }
    .item:hover .del { opacity: 1; }
    .item .del:hover { color: var(--yaac-error); background: var(--yaac-surface-2); }
    .item .doc { margin-left: auto; flex: 0 0 auto; width: 20px; height: 20px; padding: 0; border: none; border-radius: 50%;
      background: var(--yaac-surface-2); color: var(--yaac-muted); font: 600 12px/20px var(--yaac-font, system-ui, sans-serif);
      text-align: center; cursor: pointer; opacity: 0; }
    .item:hover .doc, .item .doc:focus-visible { opacity: 1; }
    .item .doc:hover { color: var(--yaac-accent); }
    @media (pointer: coarse) { .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; } }
    :host([drawer]) .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
    :host([drawer]) .item { padding: 9px 6px; cursor: pointer; }
    :host([drawer]) .item .del { opacity: 1; padding: 4px 10px; }
    :host([drawer]) .fold-btn { height: 36px; min-width: 36px; }
    :host([drawer]) h4.fold { padding: 6px 0; }
    @media (pointer: coarse) { input { font-size: 16px; } }
  `;

  /** Where the last touch went down: a click only counts when it follows a press on the same row (no ghost taps after the sheet moved). */
  private down: { key: string; x: number; y: number; at: number } | null = null;

  private pressed(key: string) {
    return (ev: PointerEvent) => (this.down = { key, x: ev.clientX, y: ev.clientY, at: Date.now() });
  }

  /** A click on row ``key``: in the sheet it needs a press on that row shortly before, that did not travel (scroll). */
  private genuine(key: string, ev: MouseEvent): boolean {
    if (!this.drawer) return true;
    const d = this.down;
    this.down = null;
    return !!d && d.key === key && Date.now() - d.at < 1500 && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 12;
  }

  private toggle(cat: string): void {
    const next = new Set(this.collapsed);
    if (!next.delete(cat)) next.add(cat);
    this.collapsed = next;
  }

  /** Library row of a snippet; shipped templates cannot be deleted. */
  private snippetItem(s: SnippetData) {
    return html`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${s.name}
${s.desc ?? ""}
${t("{n} blocks – drag or click to insert", { n: s.blocks.length })}`}
        @pointerdown=${this.pressed(`s:${s.id}`)}
        @click=${(ev: MouseEvent) => this.genuine(`s:${s.id}`, ev) && this.emit("yaac-snippet-insert", { id: s.id })}
        @dragstart=${(ev: DragEvent) => {
          ev.dataTransfer!.setData(SNIPPET_MIME, JSON.stringify(s));
          ev.dataTransfer!.effectAllowed = "copy";
        }}>
        <span class="sym snipsym ${s.builtin ? "tpl" : ""}">${s.blocks.length}</span>
        <span class="text"><span class="name">${s.name}</span><span class="type">${s.desc || "Snippet"}</span></span>
        ${s.builtin
          ? ""
          : html`<span class="del" title=${t("Delete snippet")} @click=${(ev: Event) => {
              ev.stopPropagation();
              this.emit("yaac-snippet-delete", { id: s.id });
            }}>×</span>`}
      </div>`;
  }

  render() {
    if (this.closed && !this.drawer)
      return html`<button class="fold-btn" title=${t("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${t("Blocks")}</span>`;
    const groups = groupCatalog(this.catalog, this.filter);
    const { templates, own: snips } = splitSnippets(this.snippets, this.filter);
    const tplShut = isCollapsed("templates", this.collapsed, this.filter);
    return html`
      <div class="top"><label class="search">
        ${icon("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${t("Search blocks")} .value=${this.filter}
               @input=${(e: Event) => (this.filter = (e.target as HTMLInputElement).value)} />
      </label>${this.drawer
        ? html`<button class="fold-btn" title=${t("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>`
        : html`<button class="fold-btn" title=${t("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${templates.length
          ? html`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${tplShut ? "shut" : ""}">▾</span>${t("Templates")}<span>${templates.length}</span>
            </h4>
            ${(tplShut ? [] : templates).map((s) => this.snippetItem(s))}`
          : ""}
        ${snips.length
          ? html`<h4>Snippets<span>${snips.length}</span></h4>
            ${snips.map((s) => this.snippetItem(s))}`
          : ""}
        ${groups.length || snips.length || templates.length ? "" : html`<div class="none">${t("Nothing found")}</div>`}
        ${groups.map(
          ([cat, list]) => html`
            <h4 class="fold" @click=${() => this.toggle(cat)}>
              <span class="caret ${isCollapsed(cat, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${t(CATEGORY_LABELS[cat] ?? cat)}<span>${list.length}</span>
            </h4>
            ${(isCollapsed(cat, this.collapsed, this.filter) ? [] : list).map(
              (e) => html`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${e.title} (${e.type})\n${e.desc}\n${t("Click or drag onto the canvas to add")}${isInstance(e.type) ? `\n${t("Double-click: edit block type")}` : ""}`}
                     @pointerdown=${this.pressed(e.type)}
                     @click=${(ev: MouseEvent) => this.genuine(e.type, ev) && (this.drawer || (!isInstance(e.type) && ev.detail < 2)) && this.emit("yaac-block-insert", { type: e.type })}
                     @dblclick=${() => isInstance(e.type) && this.emit("yaac-type-open", { id: e.type.slice(USER_PREFIX.length) })}
                     @dragstart=${(ev: DragEvent) => {
                       ev.dataTransfer!.setData(DRAG_MIME, e.type);
                       ev.dataTransfer!.effectAllowed = "copy";
                     }}>
                  <span class="sym" style="background:${e.color}">${glyphOf(e.type) ? glyphIcon(e.type) : badge(e)}</span>
                  <span class="text"><span class="name">${e.title || e.type}</span><span class="type">${e.type}</span></span>
                  ${hasDoc(e.type)
                    ? html`<button class="doc" title=${t("Documentation of this block (opens a new tab)")} aria-label=${t("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(ev: Event) => { ev.stopPropagation(); openDoc(e.type); }}>?</button>`
                    : ""}
                </div>`,
            )}`,
        )}
      </div>`;
  }
}

defineOnce("yaac-library", YaacLibrary);
