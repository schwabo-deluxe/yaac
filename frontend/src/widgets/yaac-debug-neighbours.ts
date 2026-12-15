/** Debug view: neighbours of the block as chips; a click opens that block as the subject. */
import { defineOnce } from "../define";
import { css, html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { t } from "../i18n";
import type { BlockRef, BlockTrace, Subject } from "../model/debug";

export class YaacDebugNeighbours extends LitElement {
  @property({ attribute: false }) block?: BlockTrace;

  static styles = css`
    :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    h4 { margin: 8px 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    button { all: unset; box-sizing: border-box; cursor: pointer; padding: 2px 8px; border-radius: 10px; background: var(--yaac-surface-2); color: var(--yaac-text); }
    button:hover { background: var(--yaac-surface-hover); }
    button .port, .tag { color: var(--yaac-muted); font-size: 10.5px; }
    .chip { display: inline-flex; border-radius: 10px; background: var(--yaac-surface-2); }
    .chip button { background: transparent; }
    .chip button:hover { background: var(--yaac-surface-hover); }
    .chip button:first-child { border-radius: 10px 0 0 10px; }
    .chip button.add { padding: 2px 6px; border-radius: 0 10px 10px 0; color: var(--yaac-accent); font-weight: 600; }
    .const { color: var(--yaac-muted); }
  `;

  private open(plan: string, block: string): void {
    const subject: Subject = { kind: "block", plan, block };
    this.dispatchEvent(new CustomEvent("yaac-debug-open", { detail: { subject }, bubbles: true, composed: true }));
  }

  private add(plan: string, block: string): void {
    this.dispatchEvent(new CustomEvent("yaac-debug-add", { detail: { item: { plan, block } }, bubbles: true, composed: true }));
  }

  /** A neighbour chip: the main button opens the block, the small ``+`` adds it to the view (shared time axis). */
  private chipOf(plan: string, block: string, title: string, label: unknown, tip?: string) {
    return html`<span class="chip"><button title=${tip ?? title} @click=${() => this.open(plan, block)}>${label}</button><button class="add"
      title=${t("Add to view")} @click=${() => this.add(plan, block)}>+</button></span>`;
  }

  private chip(r: BlockRef, via: string) {
    return this.chipOf(r.plan, r.block, r.title, html`${r.title || r.block} <span class="port">${via}${r.port ? ` ${r.port}` : ""}</span>`, `${r.type} · ${r.plan}/${r.block}`);
  }

  render() {
    const n = this.block?.neighbours;
    if (!n) return "";
    const up = n.in.filter((i) => i.from);
    const consts = n.in.filter((i) => !i.from && i.const !== undefined);
    const down = n.out.flatMap((o) => o.to.map((to) => ({ port: o.port, to })));
    return html`
      ${up.length || consts.length
        ? html`<h4>${t("Upstream")}</h4><div class="chips">
            ${up.map((i) => this.chip(i.from!, `${i.port} ←`))}
            ${consts.map((i) => html`<span class="const">${i.port}: ${t("Constant: {value}", { value: String(i.const) })}</span>`)}</div>`
        : ""}
      ${down.length ? html`<h4>${t("Downstream")}</h4><div class="chips">${down.map((d) => this.chip(d.to, `${d.port} →`))}</div>` : ""}
      ${n.links.length
        ? html`<h4>${t("Linked")}</h4><div class="chips">${n.links.map(
            (l) => this.chipOf(l.plan, l.block, l.title, html`${l.title || l.block} <span class="tag">${l.domain}</span>`),
          )}</div>`
        : ""}
      ${n.refs.length
        ? html`<h4>${t("References")}</h4><div class="chips">${n.refs.map(
            (r) => this.chipOf(r.plan, r.block, r.name, html`${r.name} <span class="tag">${r.dir}</span>`),
          )}</div>`
        : ""}`;
  }
}

defineOnce("yaac-debug-neighbours", YaacDebugNeighbours);
