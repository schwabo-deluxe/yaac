/** SVG canvas: renders an Editor and forwards pointer/keyboard/drop events to it. */

import { css, html, LitElement, svg, type PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";
import { repeat } from "lit/directives/repeat.js";
import { renderBlock } from "../blocks/block-view";
import type { Editor, Target } from "../model/editor";
import { cleanPoints, findHops, GRID, ports, roundedPath, wirePoints, type XY } from "../model/geometry";
import { icon } from "../icons";
import type { BlockData, WireData } from "../model/types";

export const DRAG_MIME = "application/x-yaac-block";

export class YaacCanvas extends LitElement {
  @property({ attribute: false }) editor?: Editor;

  private unsub?: () => void;
  private frame = 0;
  private spaceDown = false;
  private pointerId: number | null = null;

  static styles = css`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-surface); stroke: var(--yaac-border); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block text { font: 10.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-muted); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 11.5px; letter-spacing: 0.3px; }
    .block .id { font-size: 9px; opacity: 0.8; }
    .block .sub { text-anchor: middle; font-size: 9.5px; }
    .port .dot { stroke: var(--yaac-surface); stroke-width: 1.5; }
    .port.BOOL .dot { fill: var(--yaac-bool); }
    .port.REAL .dot, .port.INT .dot { fill: var(--yaac-real); }
    .port .neg { fill: var(--yaac-surface); stroke: var(--yaac-bool); stroke-width: 1.5; }
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; opacity: 0.8; }
    .wire.BOOL { stroke: var(--yaac-bool); }
    .wire.REAL, .wire.INT { stroke: var(--yaac-real); }
    .marquee { fill: var(--yaac-accent); fill-opacity: 0.08; stroke: var(--yaac-accent); stroke-dasharray: 5 4; }
    .zoom { position: absolute; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 2px;
      padding: 4px; border-radius: 12px; background: var(--yaac-surface); color: var(--yaac-text);
      box-shadow: 0 4px 16px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .zoom button { all: unset; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
      cursor: pointer; color: var(--yaac-muted); }
    .zoom button:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .zoom .pct { min-width: 46px; text-align: center; font: 12px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; }
    .zoom .sep { width: 1px; height: 18px; background: var(--yaac-border); margin: 0 2px; }
    .empty { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
      color: var(--yaac-muted); font: 14px var(--yaac-font, system-ui, sans-serif); text-align: center; }
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.tabIndex = 0;
    this.addEventListener("keydown", this.onKeyDown);
    this.addEventListener("keyup", this.onKeyUp);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsub?.();
    this.removeEventListener("keydown", this.onKeyDown);
    this.removeEventListener("keyup", this.onKeyUp);
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("editor")) {
      this.unsub?.();
      this.unsub = this.editor?.onChange(() => this.schedule());
    }
  }

  /** Coalesce editor changes into one render per animation frame. */
  private schedule(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.requestUpdate();
    });
  }

  private local(e: { clientX: number; clientY: number }) {
    const r = this.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private targetOf(e: Event): Target {
    for (const el of e.composedPath()) {
      if (el instanceof SVGGElement && el.dataset.id) return { kind: "block", id: el.dataset.id };
      if (el === this) break;
    }
    return { kind: "canvas" };
  }

  private onPointerDown = (e: PointerEvent) => {
    if (!this.editor || this.pointerId !== null) return;
    if (e.button !== 0 && e.button !== 1) return;
    e.preventDefault();
    this.focus();
    this.pointerId = e.pointerId;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const pan = e.button === 1 || this.spaceDown;
    this.classList.toggle("panning", pan);
    this.editor.pointerDown(this.targetOf(e), this.local(e), { shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey, pan });
  };

  private onPointerMove = (e: PointerEvent) => {
    if (e.pointerId === this.pointerId) this.editor?.pointerMove(this.local(e));
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.classList.remove("panning");
    this.editor?.pointerUp();
  };

  private onWheel = (e: WheelEvent) => {
    if (!this.editor) return;
    e.preventDefault();
    if (e.ctrlKey || !e.shiftKey) this.editor.wheel(this.local(e), e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY);
  };

  private onDragOver = (e: DragEvent) => {
    if (e.dataTransfer?.types.includes(DRAG_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  };

  private onDrop = (e: DragEvent) => {
    const type = e.dataTransfer?.getData(DRAG_MIME);
    if (!type || !this.editor) return;
    e.preventDefault();
    this.editor.addBlock(type, this.local(e));
    this.focus();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const ed = this.editor;
    if (!ed) return;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    let handled = true;
    if (e.key === " ") {
      this.spaceDown = true;
      this.classList.add("space");
    } else if (e.key === "Delete" || e.key === "Backspace") ed.deleteSelection();
    else if (e.key === "Escape") {
      ed.cancelGesture();
      ed.selection.clear();
      this.requestUpdate();
    } else if (mod && k === "z" && !e.shiftKey) ed.undo();
    else if (mod && (k === "y" || (k === "z" && e.shiftKey))) ed.redo();
    else if (mod && k === "a") ed.selectAll();
    else if (mod && (k === "c" || k === "x")) {
      const data = k === "c" ? ed.copySelection() : ed.cutSelection();
      if (data) void navigator.clipboard?.writeText(JSON.stringify(data)).catch(() => undefined);
      this.memo = data ? JSON.stringify(data) : this.memo;
    } else if (mod && k === "v") {
      const fallback = this.memo;
      void (navigator.clipboard?.readText() ?? Promise.reject())
        .then((t) => ed.paste(t) || (fallback ? ed.paste(fallback) : false))
        .catch(() => fallback && ed.paste(fallback));
    } else if (e.key.startsWith("Arrow") && !mod) {
      const step = e.shiftKey ? 5 : 1;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]!;
      ed.nudge(d[0] * step, d[1] * step);
    } else if (k === "f" && !mod) this.fit();
    else handled = false;
    if (handled) e.preventDefault();
  };

  /** In-page clipboard fallback when the async clipboard API is unavailable (http, permissions). */
  private memo: string | null = null;

  private onKeyUp = (e: KeyboardEvent) => {
    if (e.key === " ") {
      this.spaceDown = false;
      this.classList.remove("space");
    }
  };

  fit(): void {
    const r = this.getBoundingClientRect();
    this.editor?.fit(r.width, r.height);
  }

  private renderWires(blocks: Map<string, BlockData>, drag: Editor["dragOffset"]) {
    const ed = this.editor!;
    const anchor = (id: string, port: string) => {
      const b = blocks.get(id);
      if (!b) return null;
      const off = drag && drag.ids.has(id) ? { ...b, x: b.x + drag.dx, y: b.y + drag.dy } : b;
      return ports(off, ed.model.catalog.get(b.type)).find((p) => p.name === port) ?? null;
    };
    const lines: { pts: XY[]; net: string; type: string }[] = [];
    for (const w of ed.model.plan.wires as WireData[]) {
      const a = anchor(w.from[0], w.from[1]);
      const b = anchor(w.to[0], w.to[1]);
      if (!a || !b) continue;
      const type = ed.model.catalog.get(blocks.get(w.from[0])!.type)?.outputs[w.from[1]] ?? "";
      lines.push({ pts: cleanPoints(wirePoints(a, b)), net: `${w.from[0]}.${w.from[1]}`, type });
    }
    const hops = findHops(lines);
    return lines.map((l, i) => svg`<path class="wire ${l.type}" d=${roundedPath(l.pts, undefined, hops[i])}></path>`);
  }

  render() {
    const ed = this.editor;
    if (!ed) return html``;
    const v = ed.viewport;
    const drag = ed.dragOffset;
    const marquee = ed.marquee;
    const g = GRID * 2 * v.scale;
    const sel = ed.selection.list().join(",");
    const blocks = new Map(ed.model.plan.blocks.map((b) => [b.id, b]));
    return html`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(e: Event) => e.preventDefault()}>
        <defs>
          <pattern id="grid" width=${g} height=${g} patternUnits="userSpaceOnUse"
                   x=${((v.x % g) + g) % g} y=${((v.y % g) + g) % g}>
            <circle class="grid-dot" cx="1" cy="1" r=${v.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${v.transform}>
          <g class="wires">
            ${guard([ed.model.version, drag?.dx, drag?.dy, drag && sel], () => this.renderWires(blocks, drag))}
          </g>
          <g class="blocks">
            ${guard([ed.model.version, sel], () =>
              repeat(
                ed.model.plan.blocks,
                (b) => b.id,
                (b) => renderBlock(b, ed.model.catalog.get(b.type), ed.selection.has(b.id)),
              ),
            )}
          </g>
          ${drag
            ? svg`<g class="drag" transform="translate(${drag.dx} ${drag.dy})" opacity="0.6">
                ${ed.model.plan.blocks
                  .filter((b) => drag.ids.has(b.id))
                  .map((b) => renderBlock(b, ed.model.catalog.get(b.type), true))}
              </g>`
            : ""}
          ${marquee
            ? svg`<rect class="marquee" x=${marquee.x} y=${marquee.y} width=${marquee.w} height=${marquee.h}
                   stroke-width=${1 / v.scale}></rect>`
            : ""}
        </g>
      </svg>
      ${ed.model.plan.blocks.length
        ? ""
        : html`<div class="empty"><div><b>Leerer Plan</b>Bausteine aus der Bibliothek hierher ziehen</div></div>`}
      <div class="zoom">
        <button title="Verkleinern" @click=${() => this.zoomStep(1 / 1.25)}>${icon("minus", 16)}</button>
        <span class="pct">${Math.round(v.scale * 100)} %</span>
        <button title="Vergrößern" @click=${() => this.zoomStep(1.25)}>${icon("plus", 16)}</button>
        <span class="sep"></span>
        <button title="Einpassen (F)" @click=${() => this.fit()}>${icon("fit", 16)}</button>
      </div>`;
  }

  private zoomStep(factor: number): void {
    const r = this.getBoundingClientRect();
    this.editor?.zoomBy(factor, { x: r.width / 2, y: r.height / 2 });
  }
}

customElements.define("yaac-canvas", YaacCanvas);
