/** Block library sidebar: catalog grouped by category, drag onto the canvas. */

import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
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
  select: "Auswahl",
  convert: "Umwandlung",
};

export function groupCatalog(entries: CatalogEntry[], filter = ""): [string, CatalogEntry[]][] {
  const f = filter.trim().toLowerCase();
  const groups = new Map<string, CatalogEntry[]>();
  for (const cat of Object.keys(CATEGORY_LABELS)) groups.set(cat, []);
  for (const e of entries) {
    if (f && !`${e.type} ${e.symbol} ${e.title} ${e.desc} ${CATEGORY_LABELS[e.category] ?? ""}`.toLowerCase().includes(f)) continue;
    if (!groups.has(e.category)) groups.set(e.category, []);
    groups.get(e.category)!.push(e);
  }
  return [...groups].filter(([, list]) => list.length);
}

export class YaacLibrary extends LitElement {
  @property({ attribute: false }) catalog: CatalogEntry[] = [];
  @state() private filter = "";

  static styles = css`
    :host { display: flex; flex-direction: column; width: 220px; border-right: 1px solid var(--divider-color, #ddd);
      background: var(--card-background-color, #fff); font: 13px var(--paper-font-body1_-_font-family, sans-serif);
      color: var(--primary-text-color, #222); }
    input { margin: 8px; padding: 6px; border: 1px solid var(--divider-color, #ccc); border-radius: 4px;
      background: transparent; color: inherit; }
    .list { overflow-y: auto; flex: 1; padding-bottom: 8px; }
    h4 { margin: 10px 8px 4px; font-size: 11px; text-transform: uppercase; color: var(--secondary-text-color, #777); }
    .item { display: flex; align-items: center; gap: 6px; padding: 3px 8px; cursor: grab; }
    .item:hover { background: var(--secondary-background-color, #f0f0f0); }
    .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sym { min-width: 30px; text-align: center; border-radius: 3px; color: #fff; font-size: 11px; padding: 2px 3px; }
  `;

  render() {
    return html`
      <input type="search" placeholder="Baustein suchen…" .value=${this.filter}
             @input=${(e: Event) => (this.filter = (e.target as HTMLInputElement).value)} />
      <div class="list">
        ${groupCatalog(this.catalog, this.filter).map(
          ([cat, list]) => html`
            <h4>${CATEGORY_LABELS[cat] ?? cat}</h4>
            ${list.map(
              (e) => html`
                <div class="item" draggable="true" title=${`${e.title} (${e.type})
${e.desc}`}
                     @dragstart=${(ev: DragEvent) => {
                       ev.dataTransfer!.setData(DRAG_MIME, e.type);
                       ev.dataTransfer!.effectAllowed = "copy";
                     }}>
                  <span class="sym" style="background:${e.color}">${e.symbol}</span><span class="name">${e.title || e.type}</span>
                </div>`,
            )}`,
        )}
      </div>`;
  }
}

customElements.define("yaac-library", YaacLibrary);
