/** SVG rendering of a block from catalog metadata. */

import { svg, type SVGTemplateResult } from "lit";
import { blockSize, HEADER, ROW } from "../model/geometry";
import type { BlockData, CatalogEntry } from "../model/types";

const R = 8;
const PORT_R = 3.5;

/** Short label shown under the block, e.g. the entity of IN/OUT blocks. */
function subtitle(b: BlockData): string {
  const e = b.params.entity_id;
  if (typeof e === "string" && e) return e.length > 26 ? `…${e.slice(-25)}` : e;
  const v = b.params.value;
  return v === undefined || v === null ? "" : String(v);
}

/** Rectangle path with rounded top corners only (block header). */
function headerPath(w: number): string {
  return `M0 ${HEADER}V${R}a${R} ${R} 0 0 1 ${R} -${R}H${w - R}a${R} ${R} 0 0 1 ${R} ${R}V${HEADER}Z`;
}

export function renderBlock(b: BlockData, entry: CatalogEntry | undefined, selected: boolean): SVGTemplateResult {
  const { w, h } = blockSize(entry);
  const color = entry?.color ?? "#9e9e9e";
  const ins = Object.entries(entry?.inputs ?? {});
  const outs = Object.entries(entry?.outputs ?? {});
  const neg = new Set(b.neg ?? []);
  const sub = subtitle(b);
  const tip = entry ? `${entry.title} (${b.type})\n${entry.desc}` : `Unbekannter Typ ${b.type}`;
  const py = (i: number) => HEADER + i * ROW + ROW / 2;
  return svg`
    <g class="block ${selected ? "selected" : ""} ${entry ? "" : "unknown"}" data-id=${b.id}
       transform="translate(${b.x} ${b.y})">
      <title>${tip}</title>
      ${selected ? svg`<rect class="halo" x="-4" y="-4" width=${w + 8} height=${h + 8} rx=${R + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${w} height=${h} rx=${R}></rect>
      <rect class="body" width=${w} height=${h} rx=${R}></rect>
      <path class="header" d=${headerPath(w)} fill=${color}></path>
      <text class="symbol" x=${w / 2} y="14.5">${entry?.symbol ?? b.type}</text>
      <text class="id" x="2" y="-5">${b.id}</text>
      ${sub ? svg`<text class="sub" x=${w / 2} y=${h + 13}>${sub}</text>` : ""}
      ${ins.map(
        ([name, type], i) => svg`
          <g class="port in ${type}" data-port=${name} data-dir="in">
            <title>${name} (${type}): ${entry?.port_desc[name] ?? ""}${type === "BOOL" ? "\nDoppelklick: negieren" : ""}</title>
            <circle class="hit" cx="0" cy=${py(i)} r="8"></circle>
            ${neg.has(name)
              ? svg`<circle class="neg" cx=${-PORT_R - 1} cy=${py(i)} r=${PORT_R + 0.5}></circle>`
              : svg`<circle class="dot" cx="0" cy=${py(i)} r=${PORT_R}></circle>`}
            <text x="8" y=${py(i) + 3.5}>${name}</text>
          </g>`,
      )}
      ${outs.map(
        ([name, type], i) => svg`
          <g class="port out ${type}" data-port=${name} data-dir="out">
            <title>${name} (${type}): ${entry?.port_desc[name] ?? ""}</title>
            <circle class="hit" cx=${w} cy=${py(i)} r="8"></circle>
            <circle class="dot" cx=${w} cy=${py(i)} r=${PORT_R}></circle>
            <text x=${w - 8} y=${py(i) + 3.5} text-anchor="end">${name}</text>
          </g>`,
      )}
    </g>`;
}
