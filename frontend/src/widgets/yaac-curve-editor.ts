/**
 * Curve editor of the INTERP block: point table next to a plot of the polyline; points can be
 * dragged (mouse, touch, pen) or moved with the arrow keys, a double click adds one. Emits
 * ``change`` with the new POINTS text; all logic is in model/curve.ts. With an input value a
 * crosshair shows input → output and the points that make it are marked in plot and table (green);
 * the point picked in the plot or the table is marked too (accent). A parent can pick one
 * (``picked``) and hears ``active`` with ``{index, x}`` when the pick changes.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import type { PropertyValues } from "lit";
import { canRedo, canUndo, emptyHistory, historyKey, record, redo, undo, type CurveHistory } from "../model/curve-history";
import { formatLive } from "../model/live";
import { niceTicks, type View } from "../model/scale";
import {
  addRow,
  checkRows,
  curveView,
  dragPoint,
  evaluate,
  fromPx,
  insertAt,
  liveSegment,
  MAX_POINTS,
  MIN_POINTS,
  parseRows,
  removeRow,
  roundTo,
  rowsToText,
  setRow,
  pullAlong,
  snapSteps,
  sortRows,
  toPx,
  type Frame,
  type Pt,
  type Row,
} from "../model/curve";

const F: Frame = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 };

export class YaacCurveEditor extends LitElement {
  /** POINTS text ("x:y; x:y"). */
  @property() value = "";
  /** OUTSIDE param: hold or extrapolate. */
  @property() outside = "hold";
  /** Current IN value (online mode). */
  @property({ attribute: false }) live?: number;
  /** Y range always shown (points beyond it widen the view). */
  @property({ attribute: false }) yRange?: [number, number];
  /** Fixed y snap step (else a fifth of the y tick step). */
  @property({ attribute: false }) ySnap?: number;
  /** Pull the neighbours along when a point moves (``pullAlong``): offered as a checkbox, on by default. */
  @property() follow?: "left" | "right";
  @state() private pull = true;
  @state() private snap = true;
  /** Point being dragged (index in the sorted rows) and the view frozen at its start. */
  @state() private drag: { i: number; view: View; start: Pt[] } | null = null;
  /** Point picked by the user or the parent (index in the sorted rows). */
  @property({ attribute: false }) picked: number | null = null;
  /** Undo stack of this dialog session (a new editor starts empty). */
  @state() private hist: CurveHistory = emptyHistory();
  /** Value before the running drag / the running text edit (one undo step each). */
  private dragBase: string | null = null;
  private textBase: string | null = null;
  /** Active row shown last (scrolled into view only when it changes). */
  private shownActive: number | null = null;
  /** Picked point reported last (``active`` event). */
  private shownPick: number | null = null;

  static styles = css`
    :host { display: block; }
    .wrap { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; }
    svg { flex: 1 1 300px; min-width: 0; width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); touch-action: none; user-select: none; -webkit-user-select: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .outer { fill: none; stroke: var(--yaac-real); stroke-width: 1.6; stroke-dasharray: 5 4; opacity: 0.7; }
    .pt { cursor: grab; outline: none; }
    .pt .hit { fill: transparent; }
    .pt .dot { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .pt:hover .dot, .pt:focus-visible .dot, .pt.on .dot { fill: var(--yaac-real); }
    .pt:focus-visible .hit { stroke: var(--yaac-accent); stroke-width: 1.5; }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .pt.act .dot { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .cross { stroke: var(--yaac-ok); stroke-width: 1; stroke-dasharray: 4 3; }
    .seg { fill: none; stroke: var(--yaac-ok); stroke-width: 4; stroke-linecap: round; opacity: 0.55; }
    .pt.lv .dot { stroke: var(--yaac-ok); }
    .prow.lv .n { color: var(--yaac-ok); font-weight: 700; }
    .prow.lv input[type="text"] { border-color: var(--yaac-ok); }
    .prow.act input[type="text"] { border-color: var(--yaac-accent); box-shadow: 0 0 0 1px var(--yaac-accent); }
    .prow.act .n { color: var(--yaac-accent); font-weight: 700; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .table { flex: 1 0 170px; max-width: 240px; display: flex; flex-direction: column; gap: 4px; }
    .head, .prow { display: grid; grid-template-columns: 1.4em 1fr 1fr 28px; gap: 4px; align-items: center; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .rows { display: flex; flex-direction: column; gap: 4px; max-height: 236px; overflow-y: auto; padding-right: 2px; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    button { height: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; }
    .tools label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    .tools input { accent-color: var(--yaac-accent); margin: 0; }
    button.hist { width: 28px; padding: 0; }
    .err { font-size: 12px; color: var(--yaac-error); }
    .none { padding: 12px; color: var(--yaac-muted); font-size: 12px; }
    @media (pointer: coarse) {
      input[type="text"], button { height: 36px; }
      .head, .prow { grid-template-columns: 1.4em 1fr 1fr 36px; }
    }
  `;

  /** Set a new value and tell the parent; ``step``: record it as one undo step. */
  private emit(rows: Row[], step = true): void {
    this.commit(rowsToText(rows), step);
  }

  private commit(value: string, step: boolean): void {
    if (value === this.value) return;
    if (step) this.hist = record(this.hist, this.value, value);
    this.value = value;
    this.dispatchEvent(new CustomEvent("change", { detail: { value } }));
  }

  /** Undo the last change (also used by the dialog when the focus is elsewhere in it). */
  undoStep(): void {
    const r = undo(this.hist, this.value);
    if (r.value === null) return;
    this.hist = r.history;
    this.dragBase = this.textBase = null;
    this.commit(r.value, false);
  }

  redoStep(): void {
    const r = redo(this.hist, this.value);
    if (r.value === null) return;
    this.hist = r.history;
    this.dragBase = this.textBase = null;
    this.commit(r.value, false);
  }

  get canUndo(): boolean {
    return canUndo(this.hist);
  }

  get canRedo(): boolean {
    return canRedo(this.hist);
  }

  /** Ctrl/Cmd+Z, Ctrl+Y, Ctrl+Shift+Z act on the curve only; text fields keep the browser's own undo. */
  private onHistoryKey = (e: KeyboardEvent): void => {
    const act = historyKey(e);
    if (!act) return;
    const el = e.composedPath()[0];
    if (el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(el.type))) return;
    e.preventDefault();
    e.stopPropagation(); // never reaches the plan undo
    if (act === "undo") this.undoStep();
    else this.redoStep();
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.hist = emptyHistory();
    this.addEventListener("keydown", this.onHistoryKey);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onHistoryKey);
  }

  private rows(): Row[] {
    return parseRows(this.value);
  }

  /** viewBox coordinates of a pointer event. */
  private local(e: PointerEvent | MouseEvent): { sx: number; sy: number } {
    const svgEl = this.renderRoot.querySelector("svg")!;
    const r = svgEl.getBoundingClientRect();
    return { sx: ((e.clientX - r.left) / r.width) * F.w, sy: ((e.clientY - r.top) / r.height) * F.h };
  }

  private view(pts: Pt[]): View {
    return this.drag?.view ?? curveView(pts, this.outside === "extrapolate", this.live, this.yRange);
  }

  private onDown(e: PointerEvent, i: number, view: View): void {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const rows = this.rows();
    if (checkRows(rows).unsorted) this.emit(sortRows(rows), false);
    (e.currentTarget as Element).closest("svg")?.setPointerCapture(e.pointerId);
    this.dragBase = this.value;
    this.drag = { i, view, start: checkRows(rows).points ?? [] };
    this.picked = i;
  }

  private onMove(e: PointerEvent): void {
    if (!this.drag) return;
    const rows = this.rows();
    const pts = checkRows(rows).points;
    if (!pts) return;
    const { sx, sy } = this.local(e);
    const v = this.drag.view;
    const p = dragPoint(pts, this.drag.i, fromPx(v, F, sx, sy), snapSteps(v, this.ySnap), this.snap);
    this.emit(this.moved(rows, this.drag.i, p, this.drag.start.length === pts.length ? this.drag.start : pts), false);
  }

  /** The whole drag is one undo step. */
  private onUp(): void {
    if (this.drag && this.dragBase !== null) this.hist = record(this.hist, this.dragBase, this.value);
    this.dragBase = null;
    this.drag = null;
  }

  /** Double click on the plot: new point there (on the snap raster). */
  private onDbl(e: MouseEvent, v: View): void {
    if ((e.target as Element).closest(".pt")) return;
    const { sx, sy } = this.local(e);
    if (sx < F.left || sx > F.w - F.right || sy < F.top || sy > F.h - F.bottom) return;
    const raw = fromPx(v, F, sx, sy);
    const s = snapSteps(v, this.ySnap);
    const k = this.snap ? 1 : 0.01;
    const next = insertAt(this.rows(), { x: roundTo(raw.x, s.x * k), y: roundTo(raw.y, s.y * k) });
    if (next) this.emit(next);
  }

  /** Arrow keys move the focused point by one snap step (Shift: five). */
  private onKey(e: KeyboardEvent, i: number, pts: Pt[], v: View): void {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const dir = d[e.key];
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      this.picked = null;
      this.emit(removeRow(sortRows(this.rows()), i));
      return;
    }
    if (!dir) return;
    e.preventDefault();
    const s = snapSteps(v, this.ySnap);
    const k = e.shiftKey ? 5 : 1;
    const to = { x: pts[i].x + dir[0] * s.x * k, y: pts[i].y + dir[1] * s.y * k };
    this.emit(this.moved(sortRows(this.rows()), i, dragPoint(pts, i, to, s, true), pts));
  }

  /** Rows with point ``i`` moved to ``p``; with ``follow`` on, the neighbours of ``start`` pulled along. */
  private moved(rows: Row[], i: number, p: Pt, start: Pt[]): Row[] {
    if (!this.follow || !this.pull || start.length !== rows.length) return setRow(rows, i, p);
    return pullAlong(start, i, p, this.follow).reduce((acc, q, j) => (j === i || q.y !== start[j].y ? setRow(acc, j, q) : acc), rows);
  }

  private renderPlot(pts: Pt[]) {
    const v = this.view(pts);
    const ext = this.outside === "extrapolate";
    const px = (p: Pt) => toPx(v, F, p);
    const fmt = (n: number) => formatLive(n, "REAL");
    const at = (x: number) => px({ x, y: evaluate(pts, x, ext) });
    const line = (ps: { x: number; y: number }[]) => ps.map((p) => `${p.x},${p.y}`).join(" ");
    const first = pts[0];
    const last = pts[pts.length - 1];
    const label = (x: number, y: number, text: string) => {
      const w = text.length * 6.2 + 10;
      const lx = Math.min(Math.max(x + 8, F.left), F.w - F.right - w);
      const ly = Math.max(y - 24, F.top);
      return svg`<g class="lbl" pointer-events="none"><rect x=${lx} y=${ly} width=${w} height="17" rx="5"></rect><text x=${lx + 5} y=${ly + 12.5}>${text}</text></g>`;
    };
    const live = this.live !== undefined && Number.isFinite(this.live) ? this.live : null;
    const ly = live === null ? null : evaluate(pts, live, ext);
    const d = this.drag;
    const act = this.active(pts);
    const lv = new Set(this.liveRows(pts));
    const segPts = [...lv].sort((a, b) => a - b).map((i) => px(pts[i]));
    return html`<svg viewBox="0 0 ${F.w} ${F.h}" role="img" aria-label=${t("Characteristic")}
      @pointermove=${(e: PointerEvent) => this.onMove(e)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(e: MouseEvent) => this.onDbl(e, v)}>
      ${niceTicks(v.xmin, v.xmax, 6).map((x) => {
        const p = px({ x, y: v.ymin });
        return svg`<line class="grid" x1=${p.x} x2=${p.x} y1=${F.top} y2=${F.h - F.bottom}></line>
          <text class="tick" x=${p.x} y=${F.h - F.bottom + 14} text-anchor="middle">${fmt(x)}</text>`;
      })}
      ${niceTicks(v.ymin, v.ymax, 5).map((y) => {
        const p = px({ x: v.xmin, y });
        return svg`<line class="grid" x1=${F.left} x2=${F.w - F.right} y1=${p.y} y2=${p.y}></line>
          <text class="tick" x=${F.left - 5} y=${p.y + 3.5} text-anchor="end">${fmt(y)}</text>`;
      })}
      <line class="axis" x1=${F.left} x2=${F.w - F.right} y1=${F.h - F.bottom} y2=${F.h - F.bottom}></line>
      <line class="axis" x1=${F.left} x2=${F.left} y1=${F.top} y2=${F.h - F.bottom}></line>
      <text class="tick" x=${F.w - F.right - 2} y=${F.h - F.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${F.top + 8}>OUT</text>
      ${live !== null && ly !== null
        ? svg`<line class="cross" x1=${at(live).x} x2=${at(live).x} y1=${F.top} y2=${F.h - F.bottom} pointer-events="none"></line>
            <line class="cross" x1=${F.left} x2=${F.w - F.right} y1=${at(live).y} y2=${at(live).y} pointer-events="none"></line>`
        : ""}
      ${segPts.length === 2 ? svg`<polyline class="seg" points=${line(segPts)} pointer-events="none"></polyline>` : ""}
      <polyline class="outer" points=${line([at(v.xmin), px(first)])}></polyline>
      <polyline class="outer" points=${line([px(last), at(v.xmax)])}></polyline>
      <polyline class="curve" points=${line(pts.map(px))}></polyline>
      ${pts.map((p, i) => {
        const c = px(p);
        return svg`<g class="pt ${d?.i === i ? "on" : ""} ${act === i ? "act" : ""} ${lv.has(i) ? "lv" : ""}" tabindex="0" role="slider" aria-label=${t("Point {n}", { n: i + 1 })}
            aria-valuetext=${`${fmt(p.x)} → ${fmt(p.y)}`}
            @pointerdown=${(e: PointerEvent) => this.onDown(e, i, v)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i, pts, v)}
            @focus=${() => (this.picked = i)}>
          <circle class="hit" cx=${c.x} cy=${c.y} r="13"></circle>
          <circle class="dot" cx=${c.x} cy=${c.y} r=${act === i || lv.has(i) ? 6 : 4.5}></circle>
          <title>${fmt(p.x)} → ${fmt(p.y)}</title></g>`;
      })}
      ${live !== null && ly !== null
        ? svg`<circle class="live" cx=${at(live).x} cy=${at(live).y} r="5.5" pointer-events="none"></circle>
            ${d ? "" : label(at(live).x, at(live).y, `IN ${fmt(live)} → ${fmt(ly)}`)}`
        : ""}
      ${d && pts[d.i] ? label(px(pts[d.i]).x, px(pts[d.i]).y, `${fmt(pts[d.i].x)} → ${fmt(pts[d.i].y)}`) : ""}
    </svg>`;
  }

  /** Index of the picked point in the sorted points (null while the rows are unsorted). */
  private active(pts: Pt[]): number | null {
    if (checkRows(this.rows()).unsorted || this.picked === null || this.picked < 0 || this.picked >= pts.length) return null;
    return this.picked;
  }

  /** Points that make the output at the current input (none while the rows are unsorted). */
  private liveRows(pts: Pt[]): number[] {
    return checkRows(this.rows()).unsorted ? [] : liveSegment(pts, this.live);
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    const pts = checkRows(this.rows()).points;
    const act = pts ? this.active(pts) : null;
    const focus = act ?? (pts ? this.liveRows(pts)[0] ?? null : null);
    if (act !== this.shownPick) {
      this.shownPick = act;
      this.dispatchEvent(new CustomEvent("active", { detail: { index: act, x: act === null || !pts ? null : pts[act].x } }));
    }
    if (focus === this.shownActive) return;
    this.shownActive = focus;
    // keep the active row visible inside the scrolling table (not the dialog)
    const box = this.renderRoot.querySelector<HTMLElement>(".rows");
    const row = box?.querySelector<HTMLElement>(".prow.act") ?? box?.querySelector<HTMLElement>(".prow.lv");
    if (!box || !row) return;
    const top = row.offsetTop - box.offsetTop;
    if (top < box.scrollTop) box.scrollTop = top;
    else if (top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + row.offsetHeight - box.clientHeight;
  }

  private renderTable(rows: Row[], problems: Map<number, string>) {
    const put = (i: number, k: keyof Row, val: string) => {
      this.textBase ??= this.value;
      this.emit(rows.map((r, j) => (j === i ? { ...r, [k]: val } : r)), false);
    };
    // applying the field (Enter / leaving it) ends the edit: one undo step, with the sorting
    const applyText = () => {
      const base = this.textBase;
      this.textBase = null;
      this.emit(sortRows(this.rows()), false);
      if (base !== null) this.hist = record(this.hist, base, this.value);
    };
    const cell = (i: number, k: keyof Row) => {
      const bad = problems.get(i) === k || (problems.get(i) === "dup" && k === "x");
      return html`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${bad ? "bad" : ""}
        aria-label=${`${k} ${i + 1}`} .value=${rows[i][k]} @focus=${() => (this.picked = i)}
        @input=${(e: Event) => put(i, k, (e.target as HTMLInputElement).value)}
        @change=${applyText} />`;
    };
    const add = addRow(rows, this.stepsFor(rows));
    const pts = checkRows(rows).points;
    const act = pts ? this.active(pts) : null;
    const lv = new Set(pts ? this.liveRows(pts) : []);
    return html`<div class="table">
      <div class="head" title=${t("Green: the points that make the current output; accent: the picked point")}><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${rows.map(
          (_, i) => html`<div class="prow ${act === i ? "act" : ""} ${lv.has(i) ? "lv" : ""}">
            <span class="n">${i + 1}</span>${cell(i, "x")}${cell(i, "y")}
            <button type="button" title=${t("Remove point")} aria-label=${t("Remove point")} ?disabled=${rows.length <= MIN_POINTS}
              @click=${() => {
                this.picked = null;
                this.emit(removeRow(rows, i));
              }}>✕</button>
          </div>`,
        )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!add} @click=${() => add && this.emit(add)}>+ ${t("Point")}</button>
        <button type="button" class="hist" title=${t("Undo (Ctrl+Z)")} aria-label=${t("Undo (Ctrl+Z)")} ?disabled=${!canUndo(this.hist)} @click=${() => this.undoStep()}>↶</button>
        <button type="button" class="hist" title=${t("Redo (Ctrl+Y)")} aria-label=${t("Redo (Ctrl+Y)")} ?disabled=${!canRedo(this.hist)} @click=${() => this.redoStep()}>↷</button>
        <span class="n">${rows.length}/${MAX_POINTS}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(e: Event) => (this.snap = (e.target as HTMLInputElement).checked)} />${t("Snap")}</label>
        ${this.follow
          ? html`<label title=${this.follow === "left" ? t("Raising a point lifts the points left of it, lowering drops the points right of it") : t("Raising a point lifts the points right of it, lowering drops the points left of it")}><input type="checkbox" .checked=${this.pull} @change=${(e: Event) => (this.pull = (e.target as HTMLInputElement).checked)} />${t("Pull neighbours along")}</label>`
          : ""}
      </div>
    </div>`;
  }

  private stepsFor(rows: Row[]): { x: number; y: number } {
    const pts = checkRows(rows).points;
    return pts ? snapSteps(curveView(pts, this.outside === "extrapolate", undefined, this.yRange), this.ySnap) : { x: 1, y: 1 };
  }

  render() {
    const rows = this.rows();
    const c = checkRows(rows);
    return html`<div class="wrap">
        ${c.points ? this.renderPlot(c.points) : html`<div class="none" style="flex:1 1 300px">${t("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(rows, c.problems)}
      </div>
      ${c.error ? html`<div class="err">${c.error}</div>` : nothing}`;
  }
}

defineOnce("yaac-curve-editor", YaacCurveEditor);
