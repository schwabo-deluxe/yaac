/** SVG rendering of a block from catalog metadata. */

import { svg, type SVGTemplateResult } from "lit";
import { blockSize, HEADER, ROW } from "../model/geometry";
import type { BlockData, CatalogEntry } from "../model/types";

const PORT_R = 3.5;

/** Short label shown under the symbol, e.g. the entity of IN/OUT blocks. */
function subtitle(b: BlockData): string {
  const e = b.params.entity_id;
  if (typeof e === "string" && e) return e.length > 22 ? `…${e.slice(-21)}` : e;
  const v = b.params.value;
  return v === undefined || v === null ? "" : String(v);
}

export function renderBlock(b: BlockData, entry: CatalogEntry | undefined, selected: boolean): SVGTemplateResult {
  const { w, h } = blockSize(entry);
  const color = entry?.color ?? "#9e9e9e";
  const ins = Object.entries(entry?.inputs ?? {});
  const outs = Object.entries(entry?.outputs ?? {});
  const neg = new Set(b.neg ?? []);
  const sub = subtitle(b);
  return svg`
    <g class="block ${selected ? "selected" : ""} ${entry ? "" : "unknown"}" data-id=${b.id}
       transform="translate(${b.x} ${b.y})">
      <title>${entry ? `${entry.title} (${b.type})
${entry.desc}` : `Unbekannter Typ ${b.type}`}</title>
      <rect class="body" width=${w} height=${h} rx="3"></rect>
      <rect class="header" width=${w} height=${HEADER} rx="3" fill=${color}></rect>
      <rect width=${w} height="4" y=${HEADER - 4} fill=${color}></rect>
      <text class="symbol" x=${w / 2} y="14">${entry?.symbol ?? b.type}</text>
      <text class="id" x=${w - 3} y="-3">${b.id}</text>
      ${sub ? svg`<text class="sub" x=${w / 2} y=${h + 11}>${sub}</text>` : ""}
      ${ins.map(
        ([name, type], i) => svg`
          <g class="port in ${type}" data-port=${name}>
            <title>${name} (${type}): ${entry?.port_desc[name] ?? ""}</title>
            <line x1="-6" x2="0" y1=${HEADER + i * ROW + ROW / 2} y2=${HEADER + i * ROW + ROW / 2}></line>
            ${neg.has(name)
              ? svg`<circle class="neg" cx=${-PORT_R} cy=${HEADER + i * ROW + ROW / 2} r=${PORT_R}></circle>`
              : ""}
            <text x="4" y=${HEADER + i * ROW + ROW / 2 + 4}>${name}</text>
          </g>`,
      )}
      ${outs.map(
        ([name, type], i) => svg`
          <g class="port out ${type}" data-port=${name}>
            <title>${name} (${type}): ${entry?.port_desc[name] ?? ""}</title>
            <line x1=${w} x2=${w + 6} y1=${HEADER + i * ROW + ROW / 2} y2=${HEADER + i * ROW + ROW / 2}></line>
            <text x=${w - 4} y=${HEADER + i * ROW + ROW / 2 + 4} text-anchor="end">${name}</text>
          </g>`,
      )}
    </g>`;
}
