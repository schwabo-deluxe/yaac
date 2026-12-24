/** Debug view: port tree of the block with chart toggles and the value at the cursor. */
import { defineOnce } from "../define";
import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { t } from "../i18n";
import { loadOpen, setOpen, type OpenMap } from "../model/debug-tables";
import { effectiveValue, isConstantTrack, portTree, stepAt, trackIndex, trackLeaf, trackRaw, type BlockTrace, type PortTrace } from "../model/debug";
import { formatLive } from "../model/live";

const DIR_TITLE = { in: "Inputs", out: "Outputs", hidden: "Hidden inputs" } as const;

export class YaacDebugPorts extends LitElement {
  @property({ attribute: false }) block?: BlockTrace;
  @property({ attribute: false }) visible: Set<string> = new Set();
  @property({ attribute: false }) cursor: number | null = null;
  @property({ type: Number }) now = 0;
  /** The "constant" group (tracks that never changed in the window) is expanded. */
  @state() private showConst = false;
  /** Open / closed state of the port groups (the inputs start closed on a phone). */
  @state() private open: OpenMap = loadOpen();

  static styles = css`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .port { display: flex; align-items: center; gap: 6px; padding: 2px 0; }
    .port .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .port .val { font-variant-numeric: tabular-nums; color: var(--yaac-muted); max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sub { padding-left: 18px; }
    .note { font-size: 10.5px; color: var(--yaac-warn); }
    .muted { color: var(--yaac-muted); }
    .neg { display: inline-block; padding: 0 4px; border-radius: 6px; font-size: 10.5px; line-height: 15px; background: var(--yaac-surface-2); color: var(--yaac-accent); }
    button.grp { display: flex; align-items: center; gap: 4px; margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    input { margin: 0; accent-color: var(--yaac-accent); }
    button.hd { display: flex; align-items: center; gap: 4px; width: 100%; margin: 8px 0 2px; min-height: 24px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    @media (pointer: coarse) {
      .port { min-height: 36px; }
      input[type="checkbox"] { width: 22px; height: 22px; }
      button.hd, button.grp { min-height: 36px; }
      button { min-height: 36px; display: inline-flex; align-items: center; }
    }
    button { all: unset; cursor: pointer; color: var(--yaac-accent); font-size: 11px; margin-top: 6px; }
  `;

  private toggle(keys: string[], on: boolean): void {
    const next = new Set(this.visible);
    for (const k of keys) (on ? next.add(k) : next.delete(k));
    this.dispatchEvent(new CustomEvent("yaac-debug-visible", { detail: { visible: next, changed: keys }, bubbles: true, composed: true }));
  }

  private valueText(p: PortTrace): string {
    if (p.const !== undefined && !p.t.length) return t("Constant: {value}", { value: String(p.const) });
    if (p.dir === "in" && !p.source && !p.t.length) return t("Not wired");
    const tm = this.cursor ?? this.now;
    const raw = stepAt(p.t, p.v as unknown[], tm || Infinity);
    const v = effectiveValue(p, raw);
    return v === undefined ? "–" : v === null ? "?" : p.enc === "text" ? String(v) : formatLive(v as number, p.type === "INT" ? "INT" : undefined);
  }

  private row(p: PortTrace, label: string) {
    return html`<div class="port">
      <input type="checkbox" .checked=${this.visible.has(p.key)} @change=${(e: Event) => this.toggle([p.key], (e.target as HTMLInputElement).checked)} />
      <span class="name" title=${trackRaw(p)}>${label}${p.unit ? html` <span class="muted">${p.unit}</span>` : ""}${p.neg ? html` <span class="neg" title=${t("Negated: shows the value after the inversion")}>¬</span>` : ""}</span>
      <span class="val">${this.valueText(p)}</span>
    </div>
    ${p.agg_t0 !== undefined ? html`<div class="note sub">${t("Aggregated (min/max per minute)")}</div>` : ""}
    ${p.coarse ? html`<div class="note sub">${t("Recorded coarsely")}</div>` : ""}
    ${p.dropped ? html`<div class="note sub">${t("{n} values dropped (too fast)", { n: p.dropped })}</div>` : ""}`;
  }

  private entry(x: { port: string; keys: string[] }, byKey: Map<string, PortTrace>) {
    return x.keys.length === 1 && !byKey.get(x.keys[0])!.path
      ? this.row(byKey.get(x.keys[0])!, trackLeaf(byKey.get(x.keys[0])!))
      : html`<div class="port"><span class="name">${x.port}</span></div>
          <div class="sub">${x.keys.map((k) => this.row(byKey.get(k)!, trackLeaf(byKey.get(k)!)))}</div>`;
  }

  render() {
    const b = this.block;
    if (!b) return "";
    const ix = trackIndex(b);
    const byKey = ix.byKey;
    const tree = portTree(b);
    const isConst = (x: { keys: string[] }) => x.keys.every((k) => isConstantTrack(byKey.get(k)!));
    const constant = tree.filter(isConst);
    return html`<div>
      ${(["in", "out", "hidden"] as const).map((dir) => {
        const ports = tree.filter((x) => x.dir === dir && !isConst(x));
        if (!ports.length) return "";
        const id = `ports:${dir}`;
        const open = this.open[id] ?? (dir === "out" || !matchMedia("(max-width: 600px)").matches);
        return html`<button class="hd" aria-expanded=${open} @click=${() => (this.open = setOpen(id, !open))}>${open ? "▾" : "▸"} ${t(DIR_TITLE[dir])} <span class="n">${ports.length}</span></button>${open ? ports.map((x) => this.entry(x, byKey)) : ""}`;
      })}
      ${constant.length
        ? html`<button class="grp" @click=${() => (this.showConst = !this.showConst)}>${this.showConst ? "▾" : "▸"} ${t("Constant ({n})", { n: constant.length })}</button>
          ${this.showConst ? constant.map((x) => this.entry(x, byKey)) : ""}`
        : ""}
      <button @click=${() => this.toggle(ix.all.map((p) => p.key), true)}>${t("Show all ports")}</button>
    </div>`;
  }
}

defineOnce("yaac-debug-ports", YaacDebugPorts);
