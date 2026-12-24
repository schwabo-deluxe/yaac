/** Debug view: port tree of the block with chart toggles and the value at the cursor. */
import { defineOnce } from "../define";
import { css, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { t } from "../i18n";
import { loadOpen, setOpen, type OpenMap } from "../model/debug-tables";
import { effectiveValue, isConstantTrack, isStructural, portLabel, portTree, stepAt, trackIndex, trackLeaf, trackRaw, type BlockTrace, type PortTrace } from "../model/debug";
import { DASH, formatTrackValue } from "../model/debug-values";
import { glossaryFor } from "../model/debug-glossary";

const DIR_TITLE = { in: "Inputs", out: "Outputs", hidden: "Internal inputs" } as const;

/** A fixed value as shown: on / off, number with unit, "not set" for none or an empty text. */
export function constText(p: PortTrace): string {
  const c = p.const;
  if (c === null || c === undefined || c === "") return t("not set");
  return typeof c === "object" ? JSON.stringify(c) : formatTrackValue(p, c);
}

export class YaacDebugPorts extends LitElement {
  @property({ attribute: false }) block?: BlockTrace;
  @property({ attribute: false }) visible: Set<string> = new Set();
  @property({ attribute: false }) cursor: number | null = null;
  @property({ type: Number }) now = 0;
  /** The "constant" group (tracks that never changed in the window) is expanded. */
  @state() private showConst = false;
  /** "Show all" was used: the internal entries (hidden inputs, lengths and hashes of lists) are listed too. */
  @state() private showAll = false;
  /** Open / closed state of the port groups (the inputs start closed on a phone). */
  @state() private open: OpenMap = loadOpen();
  /** Port whose explanation is shown below its row (a tap on the label: there is no hover on touch). */
  @state() private helpKey: string | null = null;

  static styles = css`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 2px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .port { display: flex; align-items: baseline; gap: 6px; padding: 2px 0; }
    .port .name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .port .val { font-variant-numeric: tabular-nums; color: var(--yaac-muted); max-width: 45%; overflow-wrap: anywhere; text-align: right; }
    .sub { padding-left: 18px; }
    .name.hasHelp { cursor: help; }
    .help { margin: 0 0 4px 24px; padding: 4px 8px; border-radius: 6px; background: var(--yaac-surface-2); color: var(--yaac-muted); font-size: 11px; white-space: pre-line; }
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
    if (p.const !== undefined && !p.t.length) return constText(p);
    if (p.dir === "in" && !p.source && !p.t.length) return t("Not wired");
    const tm = this.cursor ?? this.now;
    const raw = stepAt(p.t, p.v as unknown[], tm || Infinity);
    return formatTrackValue(p, effectiveValue(p, raw));
  }

  /** The recorded text as it is (for the title attribute) when the shown text replaced ids by names. */
  private rawText(p: PortTrace): string {
    if (!p.sources || p.enc !== "text") return "";
    const v = stepAt(p.t, p.v as unknown[], (this.cursor ?? this.now) || Infinity);
    return typeof v === "string" ? v : "";
  }

  /** What the label stands for: the port description and the explanation of terms in it. */
  private help(p: PortTrace, label: string): string {
    return [p.desc, ...glossaryFor(label, trackRaw(p))].filter(Boolean).join("\n");
  }

  private row(p: PortTrace, label: string) {
    const help = this.help(p, label);
    return html`<div class="port">
      <input type="checkbox" .checked=${this.visible.has(p.key)} @change=${(e: Event) => this.toggle([p.key], (e.target as HTMLInputElement).checked)} />
      <span class="name ${help ? "hasHelp" : ""}" title=${[trackRaw(p), help].filter(Boolean).join("\n")} @click=${() => (this.helpKey = this.helpKey === p.key ? null : p.key)}>${label}${p.neg ? html` <span class="neg" title=${t("Negated: shows the value after the inversion")}>¬</span>` : ""}</span>
      <span class="val" title=${this.rawText(p)}>${this.valueText(p)}</span>
    </div>
    ${this.helpKey === p.key && help ? html`<div class="help">${help}</div>` : ""}
    ${p.agg_t0 !== undefined ? html`<div class="note sub">${t("Aggregated (min/max per minute)")}</div>` : ""}
    ${p.coarse ? html`<div class="note sub">${t("Recorded coarsely (small changes are not kept)")}</div>` : ""}
    ${p.dropped ? html`<div class="note sub">${t("{n} values dropped (too fast)", { n: p.dropped })}</div>` : ""}`;
  }

  private entry(x: { port: string; keys: string[] }, byKey: Map<string, PortTrace>) {
    return x.keys.length === 1 && !byKey.get(x.keys[0])!.path
      ? this.row(byKey.get(x.keys[0])!, trackLeaf(byKey.get(x.keys[0])!))
      : html`<div class="port"><span class="name" title=${x.port}>${portLabel(byKey.get(x.keys[0])!)}</span></div>
          <div class="sub">${x.keys.map((k) => this.row(byKey.get(k)!, trackLeaf(byKey.get(k)!)))}</div>`;
  }

  render() {
    const b = this.block;
    if (!b) return "";
    const ix = trackIndex(b);
    const byKey = ix.byKey;
    const tree = portTree(b)
      .map((x) => (this.showAll ? x : { ...x, keys: x.keys.filter((k) => !isStructural(byKey.get(k)!)) }))
      .filter((x) => x.keys.length && (this.showAll || x.dir !== "hidden"));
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
        ? html`<button class="grp" @click=${() => (this.showConst = !this.showConst)}>${this.showConst ? "▾" : "▸"} ${t("Without change ({n})", { n: constant.length })}</button>
          ${this.showConst ? constant.map((x) => this.entry(x, byKey)) : ""}`
        : ""}
      <button @click=${() => { this.showAll = true; this.toggle(ix.all.map((p) => p.key), true); }}>${t("Show all inputs and outputs")}</button>
    </div>`;
  }
}

defineOnce("yaac-debug-ports", YaacDebugPorts);
