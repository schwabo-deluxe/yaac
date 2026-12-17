/** SVG rendering of a block from catalog metadata. */

import { linkActive, linkLines, type CentralLink } from "../model/central";
import { t } from "../i18n";
import { svg, type SVGTemplateResult } from "lit";
import { blockSize, commentLines, FRAME, FRAME_TITLE, frameSize, glyphCenter, HEADER, inputCount, inputsOf, NOTE, noteBaseline, noteFont, noteLineHeight, noteLines, noteSize, portLabel, portTip, ROW, subtitle, VAR_BAR } from "../model/geometry";
import { renderGlyph } from "./glyph-view";
import { curveGlyph } from "../model/curve";
import type { Glyph } from "../model/glyphs";
import { bundleClass, isBundle } from "../model/bundle";
import { constantBoxes, isActionOutput, missingEntity } from "../model/params";
import type { BlockData, CatalogEntry } from "../model/types";
import { jumpHue } from "../model/jumps";
import { constantChannels, contrastText, mixSpec, RGBWW, rgbPart, swatchColor, swatchLabel, swatchRect, type MixSpec } from "../model/color";

const R = 8;
const PORT_R = 3.5;

/** INTERP: sparkline of its own curve (none while the points are invalid). */
function interpGlyph(b: BlockData, entry: CatalogEntry): Glyph | undefined {
  const main = curveGlyph(String(b.params.POINTS ?? entry.params.POINTS ?? ""));
  return main ? { axes: true, main } : undefined;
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

/** LIGHT_SCENE_MGR: button in the header that opens the scene editor window (``data-scenes``). */
function scenesButton(w: number): SVGTemplateResult {
  return svg`<g class="scn-btn" data-scenes="1" transform="translate(${w - 24} 4)">
    <title>${t("Scenes…")}</title>
    <rect width="20" height="12" rx="3"></rect>
    <path d="M4 3.5h12M4 6h12M4 8.5h8"></path>
  </g>`;
}

/**
 * Colour swatch of a COLOR/RGBWW block at ``r`` (``x``/``y`` relative to ``(ox, oy)``); ``color`` null = not
 * known (dashed outline with "?"), ``invalid`` = the live value is invalid (crossed out); ``label``: text on
 * the swatch (default the colour code).
 */
export function renderSwatch(
  r: { x: number; y: number; w: number; h: number },
  color: string | null,
  tip: string,
  invalid = false,
  ox = 0,
  oy = 0,
  label: string | null = color,
): SVGTemplateResult {
  const x = ox + r.x;
  const y = oy + r.y;
  return svg`<g class="swatch ${color ? "" : invalid ? "invalid" : "unknown"}">
    <title>${tip}</title>
    <rect x=${x} y=${y} width=${r.w} height=${r.h} rx="4" style=${color ? `fill:${color}` : ""}></rect>
    ${color
      ? svg`<text x=${x + r.w / 2} y=${y + r.h - 4} style="fill:${contrastText(color)}">${label ?? color}</text>`
      : invalid
        ? svg`<path d="M${x + 4} ${y + 4}L${x + r.w - 4} ${y + r.h - 4}M${x + r.w - 4} ${y + 4}L${x + 4} ${y + r.h - 4}"></path>`
        : svg`<text class="q" x=${x + r.w / 2} y=${y + r.h / 2 + 4}>?</text>`}
  </g>`;
}

/** Tooltip of a known swatch: the colour code, for RGBWW the RGB part with white channels and brightness. */
export function swatchTip(ch: readonly (number | null)[], spec: MixSpec): string {
  if (spec.type !== RGBWW) return t("Color {hex}", { hex: swatchColor(ch, spec) ?? "" });
  return t("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: rgbPart(ch) ?? "",
    cw: ch[3] ?? "",
    ww: ch[4] ?? "",
    bri: ch[5] ?? "",
  });
}

/** COLOR/RGBWW in edit mode: swatch of the constants; wired channels are only known online. */
function colorFace(b: BlockData, entry: CatalogEntry, open: Set<string>, spec: MixSpec): SVGTemplateResult {
  const wired = new Set(spec.channels.filter((c) => !open.has(c)));
  const ch = constantChannels(b, entry, wired, spec);
  const color = swatchColor(ch, spec);
  const tip = color ? swatchTip(ch, spec) : t("Color from wired inputs (shown online)");
  return renderSwatch(swatchRect(entry), color, tip, false, 0, 0, swatchLabel(ch, spec));
}

/**
 * ``open``: unwired inputs, which show their constant left of the port (click to edit).
 */
/** Sticky note: comment text, word-wrapped, no ports. */
function renderNote(b: BlockData, selected: boolean): SVGTemplateResult {
  const { w, h } = noteSize(b.params, b.comment);
  const font = noteFont(b.params);
  const lines = b.comment ? noteLines(b.comment, w, font) : [t("Note – double-click to edit")];
  const lh = noteLineHeight(font);
  const y0 = noteBaseline(font);
  return svg`
    <g class="block note ${selected ? "selected" : ""} ${b.comment ? "" : "empty-note"}" data-id=${b.id} transform="translate(${b.x} ${b.y})">
      ${selected ? svg`<rect class="halo" x="-4" y="-4" width=${w + 8} height=${h + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${w} height=${h} rx="4"></rect>
      <text class="note-text" style=${font === 12 ? "" : `font-size:${font}px;font-weight:${font >= 16 ? 600 : 400}`}>${lines.map((l, i) => svg`<tspan x="10" y=${y0 + i * lh}>${l}</tspan>`)}</text>
    </g>`;
}

/**
 * Area (FRAME): transparent box with a large title to label a part of the sheet. Only the title band
 * and the border take the pointer, so blocks inside stay clickable and a marquee can start inside.
 */
export function renderFrame(b: BlockData, selected: boolean, size?: { w: number; h: number }): SVGTemplateResult {
  const { w, h } = size ?? frameSize(b.params);
  const title = (b.comment ?? "").split(/\r?\n/)[0].trim();
  return svg`
    <g class="block frame ${selected ? "selected" : ""} ${title ? "" : "empty-frame"}" data-id=${b.id} data-type=${FRAME}
       transform="translate(${b.x} ${b.y})">
      <title>${title || t("Area")} – ${t("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${w} height=${h} rx="10"></rect>
      <rect class="frame-hit" width=${w} height=${h} rx="10"></rect>
      <rect class="frame-title-hit" width=${w} height=${FRAME_TITLE} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${title || t("Area – double-click to name")}</text>
      ${collapseButton(b.id, 10, 10, false)}
      ${selected
        ? svg`<g class="frame-grip" data-frameresize=${b.id}><title>${t("Drag: resize")}</title>
            <rect x=${w - 14} y=${h - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${w - 10} ${h - 2} L${w - 2} ${h - 10} M${w - 5} ${h - 2} L${w - 2} ${h - 5}"></path></g>`
        : ""}
    </g>`;
}

/** Chevron button that collapses (pointing down) or expands (pointing right) an area. */
function collapseButton(id: string, x: number, y: number, collapsed: boolean): SVGTemplateResult {
  return svg`<g class="collapse-btn" data-collapse=${id} transform="translate(${x} ${y})">
    <title>${collapsed ? t("Expand area") : t("Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${collapsed ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}

/**
 * Collapsed area: one block with the area's title in its header and a port per area connection
 * (inputs left, outputs right, labelled with the connection's name).
 */
function renderArea(b: BlockData, entry: CatalogEntry, selected: boolean): SVGTemplateResult {
  const box = entry.box!;
  const { w, h } = box;
  const title = entry.symbol || t("Area");
  const port = (p: (typeof box.ports)[number]) => {
    const type = (p.dir === "in" ? entry.inputs : entry.outputs)[p.name];
    const label = box.labels?.[p.name] ?? p.name;
    const out = p.dir === "out";
    return svg`
      <g class="port ${p.dir} ${type}" data-port=${p.name} data-dir=${p.dir}>
        <title>${label} (${type})</title>
        <circle class="hit" cx=${p.x} cy=${p.y} r="8"></circle>
        <circle class="dot" cx=${p.x} cy=${p.y} r=${PORT_R}></circle>
        <text x=${out ? p.x - 8 : p.x + 8} y=${p.y + 3.5} text-anchor=${out ? "end" : "start"}>${label}</text>
      </g>`;
  };
  return svg`
    <g class="block area ${selected ? "selected" : ""}" data-id=${b.id} data-type=${FRAME} transform="translate(${b.x} ${b.y})">
      <title>${title} – ${t("collapsed area, double-click: edit")}</title>
      ${box.area ? svg`<rect class="area-rest" width=${box.area.w} height=${box.area.h} rx="10"></rect>` : ""}
      ${selected ? svg`<rect class="halo" x="-4" y="-4" width=${w + 8} height=${h + 8} rx=${R + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${w} height=${h} rx=${R}></rect>
      <rect class="body area-body" width=${w} height=${h} rx=${R}></rect>
      <path class="header" d=${headerPath(w)} fill=${entry.color}></path>
      <text class="symbol" x=${w / 2 + 8} y="14.5">${title}</text>
      ${collapseButton(b.id, 2, 2, true)}
      ${box.ports.map(port)}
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

/**
 * Jump mark: a flag (pointed tag) with the name inside, coloured by its name so the ends of one
 * mark match. Source: tag pointing right, wire enters left; target: notched tag, wire leaves right.
 * ``link.hot`` marks a counterpart of the hovered/selected mark.
 */
function renderJump(b: BlockData, entry: CatalogEntry, selected: boolean, link?: { label: string; ok: boolean; hot?: boolean }): SVGTemplateResult {
  const { w, h } = blockSize(entry, b.params);
  const out = Object.keys(entry.inputs).length > 0;
  const y = h / 2;
  const name = String(b.params.name ?? "").trim();
  const color = name ? `hsl(${jumpHue(name)} 55% 45%)` : entry.color;
  const x0 = 8;
  const x1 = w - 8;
  const t2 = 9; // half height of the tag
  const tag = out
    ? `M${x0} ${y - t2} H${x1 - 8} L${x1} ${y} L${x1 - 8} ${y + t2} H${x0} Z`
    : `M${x0} ${y - t2} H${x1} V${y + t2} H${x0} L${x0 + 8} ${y} Z`;
  const line = out ? `M0 ${y} H${x0}` : `M${x1} ${y} H${w}`;
  const [port, type] = Object.entries(out ? entry.inputs : entry.outputs)[0];
  const px = out ? 0 : w;
  const shown = name.length > 9 ? `${name.slice(0, 8)}…` : name || "?";
  return svg`
    <g class="block ref jump ${selected ? "selected" : ""} ${link?.hot ? "hot" : ""}" data-id=${b.id} transform="translate(${b.x} ${b.y})">
      <title>${entry.title} (${b.type}) – ${b.id}: ${name || "?"}
${entry.desc}
${t("Double-click: rename · click target: jump")}</title>
      ${selected || link?.hot ? svg`<rect class="halo" x="-4" y="2" width=${w + 8} height=${h - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${w} height=${h - 8} fill="transparent"></rect>
      <path class="ref-line" d=${line} style="stroke:${color}"></path>
      <path class="body ref-body jump-body" d=${tag} style="stroke:${color};fill:${color}"></path>
      <text class="jump-name" x=${(x0 + x1) / 2 + (out ? -3 : 3)} y=${y + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${shown}</text>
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

/** Pin of a port: a dot, a rounded square for a bundle (shape cue besides the colour). */
function pinDot(cx: number, cy: number, bundle: boolean): SVGTemplateResult {
  const s = PORT_R * 1.8;
  return bundle
    ? svg`<rect class="dot" x=${cx - s / 2} y=${cy - s / 2} width=${s} height=${s} rx="1.5"></rect>`
    : svg`<circle class="dot" cx=${cx} cy=${cy} r=${PORT_R}></circle>`;
}

/** The central symbol (a radio mast) at the top right of a block that central blocks address; coloured while a central state is on. */
function centralSymbol(links: CentralLink[], w: number): SVGTemplateResult {
  const on = linkActive(links);
  const c = on ? "#e65100" : "#5c6bc0";
  return svg`<g class="central ${on ? "on" : ""}" transform="translate(${w - 9} -9)" data-central="1">
    <title>${t("Central control")}\n${linkLines(links).join("\n")}\n${t("Click: open the central block")}</title>
    <circle r="8" cx="0" cy="0" fill="#fff" stroke=${c} stroke-width="1.2"></circle>
    <path d="M0 3 V-2 M-3 -3 A4 4 0 0 1 3 -3 M-5 -5 A7 7 0 0 1 5 -5" fill="none" stroke=${c} stroke-width="1.3" stroke-linecap="round"></path>
    <circle r="1.3" cx="0" cy="-2" fill=${c}></circle>
  </g>`;
}

export function renderBlock(
  b: BlockData,
  entry: CatalogEntry | undefined,
  selected: boolean,
  open: Set<string> = new Set(),
  link?: { label: string; ok: boolean; hot?: boolean },
  central?: CentralLink[],
): SVGTemplateResult {
  if (b.type === NOTE) return renderNote(b, selected);
  if (b.type === FRAME) return renderFrame(b, selected);
  if (entry?.category === "ref") return renderRef(b, entry, selected, link);
  if (entry?.category === "jump") return renderJump(b, entry, selected, link);
  if (entry?.box?.collapsed) return renderArea(b, entry, selected);
  const { w, h } = blockSize(entry, b.params);
  const color = entry?.color ?? "#9e9e9e";
  const ins = Object.entries(inputsOf(entry, b.params));
  const outs = Object.entries(entry?.outputs ?? {});
  const neg = new Set(b.neg ?? []);
  const noEntity = missingEntity(b, entry);
  const action = isActionOutput(entry);
  const sub = noEntity ? (action ? t("no action") : t("no entity")) : subtitle(b);
  const missing = action
    ? t("No action set yet – double-click to set one")
    : t("No entity chosen yet – double-click to pick one");
  const tip = entry
    ? `${entry.title} (${b.type})\n${entry.desc}${noEntity ? `\n${missing}` : ""}`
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
      ${b.type === "LIGHT_SCENE_MGR" ? scenesButton(w) : ""}
      ${entry && mixSpec(b.type) ? colorFace(b, entry, open, mixSpec(b.type)!) : ""}
      ${entry && !mixSpec(b.type) ? (() => { const c = glyphCenter(entry); return renderGlyph(b.type, c.x, c.y, color, c.scale, b.type === "INTERP" ? interpGlyph(b, entry) : undefined); })() : ""}
      <text class="id" x="2" y="-5">${b.id}</text>
      ${central?.length ? centralSymbol(central, w) : ""}
      ${entry?.variadic ? inputButtons(entry.variadic, inputCount(entry, b.params), h) : ""}
      ${sub ? svg`<text class="sub" x=${w / 2} y=${h + 13}>${sub}</text>` : ""}
      ${notes.length
        ? svg`<text class="comment" x=${w / 2} y=${noteY}>${notes.map(
            (l, i) => svg`<tspan x=${w / 2} dy=${i ? 12 : 0}>${l}</tspan>`,
          )}</text>`
        : ""}
      ${constantBoxes(b, entry, open).map(
        (c) => svg`<g class="const ${c.type} ${c.explicit ? "explicit" : ""}" data-const=${c.name}>
            <title>${t("Constant {name} = {value}", { name: portLabel(entry, c.name), value: c.full })}${c.explicit ? "" : ` (${t("default")})`}
${c.type === "BOOL" ? t("Click: toggle") : t("Click: change")}</title>
            <rect x=${c.x} y=${c.y} width=${c.w} height=${c.h} rx="4"></rect>
            <text x=${c.x + c.w - 3} y=${c.y + 10.5} text-anchor="end">${c.text}</text>
          </g>`,
      )}
      ${ins.map(
        ([name, type], i) => svg`
          <g class="port in ${type} ${bundleClass(entry, "in", name)} ${entry?.stale?.includes(name) ? "stale" : ""}" data-port=${name} data-dir="in">
            <title>${entry?.stale?.includes(name) ? `${name}: ${t("no longer in the block type – remove the wire")}` : `${portTip(entry, name, isBundle(entry, "in", name) ? t("DATA bundle") : type)}${type === "BOOL" ? `\n${t("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${py(i)} r="8"></circle>
            ${neg.has(name)
              ? svg`<circle class="neg" cx=${-PORT_R - 1} cy=${py(i)} r=${PORT_R + 0.5}></circle>`
              : pinDot(0, py(i), isBundle(entry, "in", name))}
            <text x="8" y=${py(i) + 3.5}>${portLabel(entry, name)}</text>
          </g>`,
      )}
      ${outs.map(
        ([name, type], i) => svg`
          <g class="port out ${type} ${bundleClass(entry, "out", name)} ${entry?.stale?.includes(name) ? "stale" : ""}" data-port=${name} data-dir="out">
            <title>${entry?.stale?.includes(name) ? `${name}: ${t("no longer in the block type – remove the wire")}` : portTip(entry, name, isBundle(entry, "out", name) ? t("DATA bundle") : type)}</title>
            <circle class="hit" cx=${w} cy=${py(i)} r="8"></circle>
            ${pinDot(w, py(i), isBundle(entry, "out", name))}
            <text x=${w - 8} y=${py(i) + 3.5} text-anchor="end">${portLabel(entry, name)}</text>
          </g>`,
      )}
    </g>`;
}
