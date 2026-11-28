/** SVG rendering of a block from catalog metadata. */

import { t } from "../i18n";
import { svg, type SVGTemplateResult } from "lit";
import { blockSize, glyphCenter, HEADER, inputCount, inputsOf, NOTE, noteLines, noteSize, ROW, VAR_BAR } from "../model/geometry";
import { renderGlyph } from "./glyph-view";
import { formatValue, missingEntity, typeDefault } from "../model/params";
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

/** Comment lines under the block (at most 3, shortened). */
function commentLines(c: string | undefined): string[] {
  if (!c) return [];
  const lines = c.split(/\r?\n/).map((l) => (l.length > 40 ? `${l.slice(0, 39)}…` : l));
  return lines.length > 3 ? [...lines.slice(0, 2), `${lines[2]} …`] : lines;
}

/** Rectangle path with rounded top corners only (block header). */
function headerPath(w: number): string {
  return `M0 ${HEADER}V${R}a${R} ${R} 0 0 1 ${R} -${R}H${w - R}a${R} ${R} 0 0 1 ${R} ${R}V${HEADER}Z`;
}

/** Small +/− buttons at the bottom left of variadic blocks (``data-inputs`` = new count). */
function inputButtons(v: { min: number; max: number }, n: number, h: number): SVGTemplateResult {
  const y = h - VAR_BAR + 2;
  const btn = (x: number, to: number, plus: boolean, tip: string) => svg`
    <g class="vbtn" data-inputs=${to} transform="translate(${x} ${y})">
      <title>${tip}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${plus ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return svg`${n < v.max ? btn(5, n + 1, true, t("Add input (max. {n})", { n: v.max })) : ""}${
    n > v.min ? btn(n < v.max ? 19 : 5, n - 1, false, t("Remove last input")) : ""}`;
}

/**
 * ``open``: unwired inputs, which show their constant left of the port (click to edit).
 */
/** Sticky note: comment text, word-wrapped, no ports. */
function renderNote(b: BlockData, selected: boolean): SVGTemplateResult {
  const { w, h } = noteSize(b.params, b.comment);
  const lines = b.comment ? noteLines(b.comment, w) : [t("Note – double-click to edit")];
  return svg`
    <g class="block note ${selected ? "selected" : ""} ${b.comment ? "" : "empty-note"}" data-id=${b.id} transform="translate(${b.x} ${b.y})">
      ${selected ? svg`<rect class="halo" x="-4" y="-4" width=${w + 8} height=${h + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${w} height=${h} rx="4"></rect>
      <text class="note-text">${lines.map((l, i) => svg`<tspan x="10" y=${20 + i * 14}>${l}</tspan>`)}</text>
    </g>`;
}

/** Page reference, compact: REF_OUT  ---|>  , REF_IN  |>---; name above, jump target below. */
function renderRef(b: BlockData, entry: CatalogEntry, selected: boolean, link?: { label: string; ok: boolean }): SVGTemplateResult {
  const { w, h } = blockSize(entry, b.params);
  const out = Object.keys(entry.inputs).length > 0;
  const y = h / 2;
  const tl = 16; // triangle length
  const tx = out ? w - tl - 4 : 4;
  const tri = `M${tx} ${y - 9} L${tx + tl} ${y} L${tx} ${y + 9} Z`;
  const line = out ? `M0 ${y} H${tx}` : `M${tx + tl} ${y} H${w}`;
  const bar = `M${tx} ${y - 11} V${y + 11}`;
  const [port, type] = Object.entries(out ? entry.inputs : entry.outputs)[0];
  const px = out ? 0 : w;
  const name = String(b.params.name ?? "") || "?";
  return svg`
    <g class="block ref ${selected ? "selected" : ""}" data-id=${b.id} transform="translate(${b.x} ${b.y})">
      <title>${entry.title} (${b.type}) – ${b.id}
${entry.desc}
${t("Double-click: rename · click target: jump")}</title>
      ${selected ? svg`<rect class="halo" x="-4" y="2" width=${w + 8} height=${h - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${w} height=${h - 8} fill="transparent"></rect>
      <path class="ref-line" d=${line} style="stroke:${entry.color}"></path>
      <path class="ref-line" d=${bar} style="stroke:${entry.color}"></path>
      <path class="body ref-body" d=${tri} style="stroke:${entry.color};fill:${entry.color}"></path>
      <text class="ref-name" x=${out ? 0 : w} y=${y - 12} style="text-anchor:${out ? "start" : "end"}">${name}</text>
      ${link
        ? svg`<g class="ref-jump ${link.ok ? "" : "bad"}" data-refjump="1"><text x=${out ? 0 : w} y=${y + 22} style="text-anchor:${out ? "start" : "end"}">${link.label}</text></g>`
        : ""}
      <g class="port ${out ? "in" : "out"} ${type}" data-port=${port} data-dir=${out ? "in" : "out"}>
        <title>${port} (${type})</title>
        <circle class="hit" cx=${px} cy=${y} r="8"></circle>
        <circle class="dot" cx=${px} cy=${y} r=${PORT_R}></circle>
      </g>
    </g>`;
}

export function renderBlock(
  b: BlockData,
  entry: CatalogEntry | undefined,
  selected: boolean,
  open: Set<string> = new Set(),
  link?: { label: string; ok: boolean },
): SVGTemplateResult {
  if (b.type === NOTE) return renderNote(b, selected);
  if (entry?.category === "ref") return renderRef(b, entry, selected, link);
  const { w, h } = blockSize(entry, b.params);
  const color = entry?.color ?? "#9e9e9e";
  const ins = Object.entries(inputsOf(entry, b.params));
  const outs = Object.entries(entry?.outputs ?? {});
  const neg = new Set(b.neg ?? []);
  const noEntity = missingEntity(b, entry);
  const sub = noEntity ? t("no entity") : subtitle(b);
  const tip = entry
    ? `${entry.title} (${b.type})\n${entry.desc}${noEntity ? `\n${t("No entity chosen yet – double-click to pick one")}` : ""}`
    : t("Unknown type {type}", { type: b.type });
  const py = (i: number) => HEADER + i * ROW + ROW / 2;
  const notes = commentLines(b.comment);
  const noteY = h + (sub ? 26 : 13);
  return svg`
    <g class="block ${selected ? "selected" : ""} ${entry ? "" : "unknown"} ${noEntity ? "noentity" : ""}" data-id=${b.id} data-type=${b.type}
       transform="translate(${b.x} ${b.y})">
      <title>${tip}</title>
      ${selected ? svg`<rect class="halo" x="-4" y="-4" width=${w + 8} height=${h + 8} rx=${R + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${w} height=${h} rx=${R}></rect>
      <rect class="body" width=${w} height=${h} rx=${R}></rect>
      <path class="header" d=${headerPath(w)} fill=${color}></path>
      <text class="symbol" x=${w / 2} y="14.5">${entry?.symbol ?? b.type}</text>
      ${entry ? (() => { const c = glyphCenter(entry); return renderGlyph(b.type, c.x, c.y, color, c.scale); })() : ""}
      <text class="id" x="2" y="-5">${b.id}</text>
      ${entry?.variadic ? inputButtons(entry.variadic, inputCount(entry, b.params), h) : ""}
      ${sub ? svg`<text class="sub" x=${w / 2} y=${h + 13}>${sub}</text>` : ""}
      ${notes.length
        ? svg`<text class="comment" x=${w / 2} y=${noteY}>${notes.map(
            (l, i) => svg`<tspan x=${w / 2} dy=${i ? 12 : 0}>${l}</tspan>`,
          )}</text>`
        : ""}
      ${ins.map(([name, type], i) => {
        if (!open.has(name)) return "";
        const explicit = Object.prototype.hasOwnProperty.call(b.params, name);
        const v = explicit ? b.params[name] : (entry?.input_defaults[name] ?? typeDefault(type));
        const text = formatValue(v);
        const x = neg.has(name) ? -11 : -7;
        return svg`<g class="const ${type} ${explicit ? "explicit" : ""}" data-const=${name}>
            <title>${t("Constant {name} = {value}", { name, value: text })}${explicit ? "" : ` (${t("default")})`}
${type === "BOOL" ? t("Click: toggle") : t("Click: change")}</title>
            <rect x=${x - text.length * 6 - 6} y=${py(i) - 7} width=${text.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${x - 3} y=${py(i) + 3.5} text-anchor="end">${text}</text>
          </g>`;
      })}
      ${ins.map(
        ([name, type], i) => svg`
          <g class="port in ${type}" data-port=${name} data-dir="in">
            <title>${name} (${type}): ${entry?.port_desc[name] ?? ""}${type === "BOOL" ? `\n${t("Double-click: negate")}` : ""}</title>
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
