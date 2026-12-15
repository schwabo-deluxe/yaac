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
    .const { color: var(--yaac-muted); }
  `;

  private open(plan: string, block: string): void {
    const subject: Subject = { kind: "block", plan, block };
    this.dispatchEvent(new CustomEvent("yaac-debug-open", { detail: { subject }, bubbles: true, composed: true }));
  }

  private chip(r: BlockRef, via: string) {
    return html`<button title=${`${r.type} · ${r.plan}/${r.block}`} @click=${() => this.open(r.plan, r.block)}>
      ${r.title || r.block} <span class="port">${via}${r.port ? ` ${r.port}` : ""}</span></button>`;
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
            (l) => html`<button @click=${() => this.open(l.plan, l.block)}>${l.title || l.block} <span class="tag">${l.domain}</span></button>`,
          )}</div>`
        : ""}
      ${n.refs.length
        ? html`<h4>${t("References")}</h4><div class="chips">${n.refs.map(
            (r) => html`<button @click=${() => this.open(r.plan, r.block)}>${r.name} <span class="tag">${r.dir}</span></button>`,
          )}</div>`
        : ""}`;
  }
}

defineOnce("yaac-debug-neighbours", YaacDebugNeighbours);
