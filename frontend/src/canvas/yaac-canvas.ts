/** SVG canvas: renders an Editor and forwards pointer/keyboard/drop events to it. */

import { css, html, LitElement, svg, type PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";
import { repeat } from "lit/directives/repeat.js";
import { renderBlock } from "../blocks/block-view";
import type { Editor, Target } from "../model/editor";
import { GRID, ports } from "../model/geometry";
import type { BlockData, WireData } from "../model/types";

export const DRAG_MIME = "application/x-yaac-block";

/** Simple orthogonal path (proper routing comes in phase 5). */
function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = x2 > x1 + 20 ? Math.round((x1 + x2) / 2 / GRID) * GRID : x1 + 10;
  if (x2 > x1 + 20) return `M${x1 + 6} ${y1}H${mx}V${y2}H${x2 - 6}`;
  const my = Math.round((y1 + y2) / 2);
  return `M${x1 + 6} ${y1}H${mx}V${my}H${x2 - 16}V${y2}H${x2 - 6}`;
}

export class YaacCanvas extends LitElement {
  @property({ attribute: false }) editor?: Editor;

  private unsub?: () => void;
  private frame = 0;
  private spaceDown = false;
  private pointerId: number | null = null;

  static styles = css`
    :host { display: block; position: relative; overflow: hidden; outline: none;
      background: var(--yaac-canvas-bg, var(--primary-background-color, #fafafa)); touch-action: none; }
    svg { width: 100%; height: 100%; display: block; user-select: none; }
    :host(.panning) svg, :host(.space) svg { cursor: grab; }
    .grid-dot { fill: var(--divider-color, #ccc); }
    .block .body { fill: var(--card-background-color, #fff); stroke: var(--secondary-text-color, #888); stroke-width: 1; }
    .block.selected .body { stroke: var(--primary-color, #03a9f4); stroke-width: 2.5; }
    .block.unknown .body { stroke: var(--error-color, #db4437); stroke-dasharray: 4 2; }
    .block { cursor: move; }
    .block text { font: 11px var(--paper-font-body1_-_font-family, sans-serif); fill: var(--primary-text-color, #222); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 12px; }
    .block .id { text-anchor: end; font-size: 9px; fill: var(--secondary-text-color, #888); }
    .block .sub { text-anchor: middle; font-size: 9px; fill: var(--secondary-text-color, #888); }
    .port line { stroke-width: 2; }
    .port.BOOL line { stroke: #2196f3; }
    .port.REAL line, .port.INT line { stroke: #ff9800; }
    .port .neg { fill: var(--card-background-color, #fff); stroke: #2196f3; stroke-width: 1.5; }
    .wire { fill: none; stroke: var(--secondary-text-color, #777); stroke-width: 1.5; }
    .wire.BOOL { stroke: #2196f3; }
    .wire.REAL, .wire.INT { stroke: #ff9800; }
    .marquee { fill: rgba(3, 169, 244, 0.08); stroke: var(--primary-color, #03a9f4); stroke-dasharray: 4 3; }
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
    return ed.model.plan.wires.map((w: WireData) => {
      const a = anchor(w.from[0], w.from[1]);
      const b = anchor(w.to[0], w.to[1]);
      if (!a || !b) return "";
      const type = ed.model.catalog.get(blocks.get(w.from[0])!.type)?.outputs[w.from[1]] ?? "";
      return svg`<path class="wire ${type}" d=${wirePath(a.x, a.y, b.x, b.y)}></path>`;
    });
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
      <svg @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(e: Event) => e.preventDefault()}>
        <defs>
          <pattern id="grid" width=${g} height=${g} patternUnits="userSpaceOnUse"
                   x=${((v.x % g) + g) % g} y=${((v.y % g) + g) % g}>
            <circle class="grid-dot" cx="0.75" cy="0.75" r=${v.scale > 0.5 ? 0.9 : 0.6}></circle>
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
      </svg>`;
  }
}

customElements.define("yaac-canvas", YaacCanvas);
