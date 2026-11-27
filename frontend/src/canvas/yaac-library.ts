/** Block library sidebar: catalog grouped by category, drag onto the canvas. */

import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { glyphIcon } from "../blocks/glyph-view";
import { icon } from "../icons";
import { glyphOf } from "../model/glyphs";
import type { CatalogEntry } from "../model/types";
import { DRAG_MIME } from "./yaac-canvas";

const CATEGORY_LABELS: Record<string, string> = {
  io: "Ein-/Ausgänge",
  logic: "Logik",
  timer: "Zeit & Flanken",
  compare: "Vergleich",
  math: "Mathe",
  analog: "Analog",
  control: "Regler",
  note: "Notizen",
  select: "Auswahl",
  convert: "Umwandlung",
};

export function groupCatalog(entries: CatalogEntry[], filter = ""): [string, CatalogEntry[]][] {
  const f = filter.trim().toLowerCase();
  const groups = new Map<string, CatalogEntry[]>();
  for (const cat of Object.keys(CATEGORY_LABELS)) groups.set(cat, []);
  for (const e of entries) {
    const text = `${e.type} ${e.symbol} ${e.title} ${e.desc} ${CATEGORY_LABELS[e.category] ?? ""}`;
    if (f && !text.toLowerCase().includes(f)) continue;
    if (!groups.has(e.category)) groups.set(e.category, []);
    groups.get(e.category)!.push(e);
  }
  return [...groups].filter(([, list]) => list.length);
}

export class YaacLibrary extends LitElement {
  @property({ attribute: false }) catalog: CatalogEntry[] = [];
  @state() private filter = "";

  static styles = css`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    .search { position: relative; margin: 12px 12px 4px; color: var(--yaac-muted); }
    .search .icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); }
    input { width: 100%; box-sizing: border-box; padding: 8px 10px 8px 34px; border-radius: 10px;
      border: 1px solid transparent; background: var(--yaac-surface-2);
      color: var(--yaac-text); font: inherit; outline: none; transition: border-color 0.15s; }
    input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
    .list { overflow-y: auto; flex: 1; padding: 4px 8px 16px; scrollbar-width: thin; }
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
    .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .type { font-size: 10.5px; color: var(--yaac-muted); }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
  `;

  render() {
    const groups = groupCatalog(this.catalog, this.filter);
    return html`
      <label class="search">
        ${icon("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder="Baustein suchen" .value=${this.filter}
               @input=${(e: Event) => (this.filter = (e.target as HTMLInputElement).value)} />
      </label>
      <div class="list">
        ${groups.length ? "" : html`<div class="none">Nichts gefunden</div>`}
        ${groups.map(
          ([cat, list]) => html`
            <h4>${CATEGORY_LABELS[cat] ?? cat}<span>${list.length}</span></h4>
            ${list.map(
              (e) => html`
                <div class="item" draggable="true" title=${`${e.title} (${e.type})\n${e.desc}`}
                     @dragstart=${(ev: DragEvent) => {
                       ev.dataTransfer!.setData(DRAG_MIME, e.type);
                       ev.dataTransfer!.effectAllowed = "copy";
                     }}>
                  <span class="sym" style="background:${e.color}">${glyphOf(e.type) ? glyphIcon(e.type) : e.symbol}</span>
                  <span class="text"><span class="name">${e.title || e.type}</span><span class="type">${e.type}</span></span>
                </div>`,
            )}`,
        )}
      </div>`;
  }
}

customElements.define("yaac-library", YaacLibrary);
