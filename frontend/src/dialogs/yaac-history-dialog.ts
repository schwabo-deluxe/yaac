/** Plan versions: the current version and the archived revisions; show one read-only or restore it. */

import { defineOnce } from "../define";
import { locale, t } from "../i18n";
import { css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { YaacApi } from "../api/api";
import { formatSize, kindLabel, unknownTime, type HistoryResult, type RevisionInfo, type VersionHead } from "../model/history";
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
      /* rows as a grid: one line per revision on a wide window, a stacked card (buttons below) on a phone */
      .hist { font-size: 13px; }
      .hr { display: grid; align-items: start; gap: 2px 10px; padding: 6px; border-bottom: 1px solid var(--yaac-border);
        grid-template-columns: 3em 9.5em 5em minmax(0, 1fr) 5.5em 4.5em auto; }
      .hr.head { padding-top: 4px; padding-bottom: 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
        color: var(--yaac-muted); }
      .hr .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .hr .what .note { color: var(--yaac-muted); font-size: 12px; }
      .hr.cur { background: color-mix(in srgb, var(--yaac-accent) 8%, transparent); }
      .hr.on { background: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      .hr .act { display: flex; gap: 6px; justify-content: flex-end; white-space: nowrap; }
      .hr .act button { padding: 4px 10px; }
      .m-long { display: none; }
      .tag { font-size: 11px; color: var(--yaac-muted); }
      @media (max-width: 640px) {
        .hr.head { display: none; }
        .hr { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "rev time" "what what" "meta meta" "act act";
          gap: 4px 10px; padding: 10px 6px; }
        .hr .c-rev { grid-area: rev; font-weight: 700; text-align: left; }
        .hr .c-time { grid-area: time; }
        .hr .c-user, .hr .c-size { display: none; }
        .hr .c-what { grid-area: what; }
        .hr .c-meta { grid-area: meta; text-align: left; color: var(--yaac-muted); font-size: 12px; }
        .m-short { display: none; }
        .m-long { display: inline; }
        .hr .c-meta:empty { display: none; }
        .hr .act { grid-area: act; justify-content: stretch; margin-top: 4px; }
        .hr .act button { flex: 1; min-height: 40px; }
        .hr .act .tag { padding: 2px 0; }
      }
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
    return html`${kind || (v.rev === 1 ? t("First version") : "—")}${v.restored_from !== undefined ? html` <span class="tag">${t("from revision {rev}", { rev: v.restored_from })}</span>` : nothing}
      ${v.note ? html`<div class="note">${v.note}</div>` : nothing}`;
  }

  private row(r: RevisionInfo) {
    return html`<div class="hr ${this.viewing === r.rev ? "on" : ""}">
      <div class="num c-rev">${r.rev}</div>
      <div class="c-time">${r.ts ? formatTime(r.ts) : unknownTime(r.rev)}</div>
      <div class="c-user">${r.user ?? "—"}</div>
      <div class="what c-what">${this.what(r)}</div>
      <div class="num c-meta" title=${t("{b} blocks, {w} wires, {s} sheets", { b: r.summary.blocks, w: r.summary.wires, s: r.summary.sheets })}>
        <span class="m-short">${r.summary.blocks} / ${r.summary.wires}</span><span class="m-long">${t("{b} blocks, {w} wires, {s} sheets", { b: r.summary.blocks, w: r.summary.wires, s: r.summary.sheets })}</span></div>
      <div class="num c-size">${formatSize(r.size)}</div>
      <div class="act">
        <button @click=${() => this.emit("show", r.rev)}>${t("Show")}</button>
        <button @click=${() => this.emit("restore", r.rev)}>${t("Restore")}</button>
      </div>
    </div>`;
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
              : html`<div class="hist">
                  <div class="hr head"><div class="num">${t("Rev.")}</div><div>${t("Time")}</div><div>${t("User")}</div><div>${t("Type of change")}</div>
                    <div class="num" title=${t("Blocks / wires")}>${t("Blocks / wires")}</div><div class="num">${t("Size")}</div><div></div></div>
                  ${cur
                    ? html`<div class="hr cur"><div class="num c-rev">${cur.rev}</div><div class="c-time">${cur.ts ? formatTime(cur.ts) : unknownTime(cur.rev)}</div><div class="c-user">${cur.user ?? "—"}</div>
                        <div class="what c-what">${this.what(cur)}</div><div class="c-meta"></div><div class="c-size"></div><div class="act"><span class="tag">${t("current")}</span></div></div>`
                    : nothing}
                  ${d.revisions.map((r) => this.row(r))}
                </div>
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
