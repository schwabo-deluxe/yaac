/** SVG rendering of block pictograms (data in model/glyphs.ts). */

import { svg, type SVGTemplateResult } from "lit";
import { AXES, glyphOf, GLYPH_H, GLYPH_W, type Glyph } from "../model/glyphs";

/**
 * Pictogram centered at (cx, cy); ``main`` stroke color, thin lines and axes use currentColor.
 * ``g`` overrides the pictogram of the type (e.g. the curve of an INTERP block).
 */
export function renderGlyph(type: string, cx: number, cy: number, color: string, scale = 1, g: Glyph | undefined = glyphOf(type)): SVGTemplateResult | "" {
  if (!g) return "";
  const x = cx - (GLYPH_W * scale) / 2;
  const y = cy - (GLYPH_H * scale) / 2;
  return svg`<g class="glyph" transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${color}">
    ${g.axes ? svg`<path class="axes" d=${AXES} stroke="currentColor" stroke-width=${0.9 / scale} opacity="0.45"></path>` : ""}
    ${g.thin ? svg`<path class="thin" d=${g.thin} stroke="currentColor" stroke-width=${1 / scale} opacity="0.6"></path>` : ""}
    <path class="main" d=${g.main} stroke=${color} stroke-width=${1.6 / Math.sqrt(scale)}></path>
  </g>`;
}

/** Standalone pictogram as an inline <svg> (library), all strokes in currentColor. */
export function glyphIcon(type: string, width = 26): SVGTemplateResult | "" {
  if (!glyphOf(type)) return "";
  const h = (width * GLYPH_H) / GLYPH_W;
  return svg`<svg width=${width} height=${h} viewBox="-1 -1 ${GLYPH_W + 2} ${GLYPH_H + 2}" aria-hidden="true">
    ${renderGlyph(type, GLYPH_W / 2, GLYPH_H / 2, "currentColor")}</svg>`;
}
