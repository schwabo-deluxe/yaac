/** Plan versions: the current version and the archived revisions; show one read-only or restore it. */

import { defineOnce } from "../define";
import { locale, t } from "../i18n";
import { css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { YaacApi } from "../api/api";
import { formatSize, kindLabel, type HistoryResult, type RevisionInfo, type VersionHead } from "../model/history";
import { dialogStyles } from "./dialog-styles";
import { YaacDialogBase } from "./yaac-dialog-base";

/** Date and time of a timestamp (seconds); "—" when unknown. */
export function formatTime(ts: number | null | undefined): string {
  return ts ? new Date(ts * 1000).toLocaleString(locale(), { dateStyle: "short", timeStyle: "short" }) : "—";
}

export class YaacHistoryDialog extends YaacDialogBase {
  @property({ attribute: false }) api!: YaacApi;
  @property() planId = "";
  @property() planName = "";
  /** Rev shown read-only on the canvas (marked in the list). */
  @property({ type: Number }) viewing = 0;

  @state() private data: HistoryResult | null = null;
  @state() private error = "";

  static styles = [
    dialogStyles,
    css`
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th { text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
        color: var(--yaac-muted); padding: 4px 6px; border-bottom: 1px solid var(--yaac-border); }
      td { padding: 6px; border-bottom: 1px solid var(--yaac-border); vertical-align: top; }
      td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
      td.what .note { color: var(--yaac-muted); font-size: 12px; }
      tr.cur td { background: color-mix(in srgb, var(--yaac-accent) 8%, transparent); }
      tr.on td { background: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      td.act { white-space: nowrap; text-align: right; }
      td.act button { padding: 4px 10px; }
      .tag { font-size: 11px; color: var(--yaac-muted); }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("keydown", this.onKey);
    void this.load();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("keydown", this.onKey);
  }

  private onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape") this.requestClose();
  };

  private async load(): Promise<void> {
    try {
      this.data = await this.api.planHistory(this.planId);
    } catch (err) {
      this.error = (err as Error).message;
    }
  }

  private emit(name: "show" | "restore", rev: number): void {
    this.dispatchEvent(new CustomEvent(name, { detail: { rev } }));
  }

  private what(v: VersionHead) {
    const kind = kindLabel(v.kind);
    return html`${kind || "—"}${v.restored_from !== undefined ? html` <span class="tag">${t("from revision {rev}", { rev: v.restored_from })}</span>` : nothing}
      ${v.note ? html`<div class="note">${v.note}</div>` : nothing}`;
  }

  private row(r: RevisionInfo) {
    return html`<tr class=${this.viewing === r.rev ? "on" : ""}>
      <td class="num">${r.rev}</td>
      <td>${formatTime(r.ts)}</td>
      <td>${r.user ?? "—"}</td>
      <td class="what">${this.what(r)}</td>
      <td class="num" title=${t("{b} blocks, {w} wires, {s} sheets", { b: r.summary.blocks, w: r.summary.wires, s: r.summary.sheets })}>
        ${r.summary.blocks} / ${r.summary.wires}</td>
      <td class="num">${formatSize(r.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", r.rev)}>${t("Show")}</button>
        <button @click=${() => this.emit("restore", r.rev)}>${t("Restore")}</button>
      </td>
    </tr>`;
  }

  render() {
    const d = this.data;
    const cur = d?.current;
    return html`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${t("Versions")} @pointerdown=${(e: Event) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${t("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error
            ? html`<div class="err">${this.error}</div>`
            : !d
              ? html`<p class="desc">${t("Loading…")}</p>`
              : html`<table>
                  <thead><tr><th>${t("Rev.")}</th><th>${t("Time")}</th><th>${t("User")}</th><th>${t("Type of change")}</th>
                    <th title=${t("Blocks / wires")}>${t("Blocks / wires")}</th><th>${t("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${cur
                      ? html`<tr class="cur"><td class="num">${cur.rev}</td><td>${formatTime(cur.ts)}</td><td>${cur.user ?? "—"}</td>
                          <td class="what">${this.what(cur)}</td><td></td><td></td><td class="act"><span class="tag">${t("current")}</span></td></tr>`
                      : nothing}
                    ${d.revisions.map((r) => this.row(r))}
                  </tbody>
                </table>
                ${d.revisions.length
                  ? nothing
                  : html`<p class="desc">${t("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${t("Restoring saves the old version as a new revision, so it can be undone.")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${t("Close")}</button></footer>
      </div>`;
  }
}

defineOnce("yaac-history-dialog", YaacHistoryDialog);
