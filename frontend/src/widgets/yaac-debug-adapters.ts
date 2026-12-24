/** Debug view: adapter panels (lamp claims, scene manager, blinds, hand override, generic JSON), each fed the state at the cursor. */
import { defineOnce } from "../define";
import { css, html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { lang, t } from "../i18n";
import {
  blindRows, claimRows, handSummary, levelCss, levelText, mgrSummary, ownerLabel, ownerText,
  type BlindsState, type HandState, type LampState, type MgrState, type Sources,
} from "../model/debug-adapters";
import { glossaryFor } from "../model/debug-glossary";
import { durationText, fmtNum } from "../model/debug-values";

const shared = css`
  :host { display: block; font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
  h4 { margin: 0 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--yaac-muted); }
  .kv { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-bottom: 6px; }
  .kv span.k { color: var(--yaac-muted); margin-right: 4px; }
  table { border-collapse: collapse; width: 100%; }
  th { text-align: left; font-weight: 500; color: var(--yaac-muted); padding: 2px 8px 2px 0; }
  td { padding: 2px 8px 2px 0; vertical-align: top; border-top: 1px solid var(--yaac-border); }
  tr.win td { font-weight: 600; }
  .sw { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 50%; border: 1px solid var(--yaac-border); vertical-align: -1px; }
  .reasons { color: var(--yaac-muted); }
  .muted { color: var(--yaac-muted); }
  .chip { display: inline-block; margin: 0 4px 2px 0; padding: 0 7px; border-radius: 9px; background: var(--yaac-surface-2); }
  pre { margin: 0; max-height: 260px; overflow: auto; font: 11px ui-monospace, monospace; }
`;

const when = (s: number | null) => (s === null ? "–" : new Date(s * 1000).toLocaleTimeString(lang(), { hour: "2-digit", minute: "2-digit" }));
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "–" : `${fmtNum(v)} %`);
/** Tooltip of a reason text: the explanation of the terms in it. */
const tip = (text: string) => glossaryFor(text).join("\n");
const yesNo = (b: boolean | undefined) => t(b ? "on" : "off");

export class YaacDebugLamp extends LitElement {
  @property({ attribute: false }) data: LampState | null = null;
  @property({ attribute: false }) sources?: Sources;
  static styles = shared;
  render() {
    const d = this.data;
    if (!d) return html`<div class="muted">${t("No data recorded yet")}</div>`;
    const rows = claimRows(d, this.sources);
    const scene = rows.some((r) => r.scene !== "");
    const why = rows.some((r) => r.reasons.length > 0);
    return html`
      <div class="kv">
        <span><span class="k">${t("Controlled by")}</span><span title=${d.owner ?? ""}>${d.owner ? ownerLabel(d.owner, this.sources) : t("Not driven")}</span></span>
        <span><span class="k">${t("Hand pause")}</span>${yesNo(d.hand)}</span>
        <span><span class="k">${t("Locked")}</span>${yesNo(d.lock)}</span>
        <span><span class="k">${t("Fading")}</span>${yesNo(d.fading)}</span>
      </div>
      ${d.why_text ?? d.why ? html`<div class="kv"><span><span class="k">${t("Why")}</span>${ownerText(String(d.why_text ?? d.why), this.sources)}</span></div>` : ""}
      <h4>${t("Requests")} · ${rows.length === 0 ? t("No requests") : rows.length === 1 ? t("1 request") : t("{n} requests", { n: rows.length })}</h4>
      ${rows.length
        ? html`<table>
            <tr><th>${t("Source")}</th>${scene ? html`<th>${t("Scene")}</th>` : ""}<th>${t("Trigger")}</th><th>${t("Priority")}</th><th>${t("Result")}</th><th>${t("State")}</th>${why ? html`<th>${t("Why")}</th>` : ""}</tr>
            ${rows.map(
              (r) => html`<tr class=${r.state}>
                <td>${r.source}</td>${scene ? html`<td>${r.scene}</td>` : ""}<td>${r.kindLabel}</td><td>${r.prio}</td>
                <td>${r.css ? html`<span class="sw" style="background:${r.css}"></span>` : ""}${r.levelText}</td>
                <td>${r.stateLabel}</td>${why ? html`<td class="reasons" title=${tip(r.reasons.join("; "))}>${r.reasons.join("; ")}</td>` : ""}</tr>`,
            )}</table>`
        : ""}
      ${d.base !== undefined
        ? html`<div class="kv" style="margin-top:6px"><span><span class="k">${t("Base (state before the first claim)")}</span>
            ${d.base?.bri === 0 && !levelCss(d.base) ? t("Off") : html`${levelCss(d.base) ? html`<span class="sw" style="background:${levelCss(d.base)}"></span>` : ""}${levelText(d.base)}`}</span></div>`
        : ""}`;
  }
}

export class YaacDebugSceneMgr extends LitElement {
  @property({ attribute: false }) data: MgrState | null = null;
  @property({ attribute: false }) lamp: LampState | null = null;
  @property({ attribute: false }) lampSources?: Sources;
  static styles = shared;
  render() {
    if (!this.data) return html`<div class="muted">${t("No data recorded yet")}</div>`;
    const s = mgrSummary(this.data, this.lamp);
    return html`
      <div class="kv">
        <span><span class="k">${t("Active scene")}</span>${s.sceneName}${s.kindLabel ? html` <span class="muted">(${s.kindLabel})</span>` : ""}</span>
        <span><span class="k">${t("Manual scene")}</span>${s.manual ?? t("None")}</span>
        <span><span class="k">${t("Automation on")}</span>${yesNo(s.auto)}</span>
        <span><span class="k">${t("Present")}</span>${s.presWired ? yesNo(s.present) : html`<span class="muted">${t("Presence input not wired")}</span>`}</span>
      </div>
      ${s.why ? html`<div class="kv"><span><span class="k">${t("Why")}</span>${s.why}</span></div>` : ""}
      ${s.lamp
        ? html`<div class="kv"><span><span class="k">${t("Controlled by")}</span>${ownerLabel(s.lamp.owner, this.lampSources)}</span>
            <span>${s.lamp.css ? html`<span class="sw" style="background:${s.lamp.css}"></span>` : ""}${s.lamp.levelText}</span></div>`
        : ""}
      <div class="kv"><span><span class="k">${t("Learned levels")}</span>${s.learned}</span></div>
      ${s.learnedRows.length
        ? html`<table>${s.learnedRows.map(
            (r) => html`<tr><td>${r.scene}</td><td>${r.lamp}</td><td>${r.css ? html`<span class="sw" style="background:${r.css}"></span>` : ""}${r.levelText}</td></tr>`,
          )}</table>`
        : ""}
      ${s.adaptRows.length
        ? html`<h4>${t("Time curve adaptation")}</h4><table>${s.adaptRows.map(
            (r) => html`<tr><td>${r.scene}</td><td>${r.lamp}</td><td>${t("Scale {pct} %", { pct: Math.round(r.scale * 100) })}</td>
              <td class="reasons">${r.col ? html`${t("Colour taken from the hand change")}<br>` : ""}${r.learned ? t("permanent (learned)") : t("this time window only")}</td></tr>`,
          )}</table>`
        : ""}`;
  }
}

export class YaacDebugBlinds extends LitElement {
  @property({ attribute: false }) data: BlindsState | null = null;
  static styles = shared;
  render() {
    if (!this.data) return html`<div class="muted">${t("No data recorded yet")}</div>`;
    const rows = blindRows(this.data);
    const why = rows.some((r) => !!r.why);
    return html`
      ${this.data.profile ? html`<div class="kv"><span><span class="k">${t("Profile")}</span>${this.data.profile}</span></div>` : ""}
      <h4>${t("Blinds")}</h4>
      <table>
        <tr><th></th><th>${t("Position")}</th><th>${t("Tilt")}</th><th>${t("Decided by")}</th>${why ? html`<th>${t("Why")}</th>` : ""}</tr>
        ${rows.map(
          (r) => html`<tr><td>${r.cover}</td><td>${pct(r.pos)}</td><td>${pct(r.tilt)}</td>
            <td>${r.layerLabel}${r.flags.map((f) => html` <span class="chip" title=${t("Also active")}>+ ${f}</span>`)}</td>${why ? html`<td class="reasons" title=${tip(r.why)}>${r.why}</td>` : ""}</tr>`,
        )}
      </table>`;
  }
}

export class YaacDebugHand extends LitElement {
  @property({ attribute: false }) data: HandState | null = null;
  @property({ type: Number }) now = 0;
  static styles = shared;
  render() {
    if (!this.data) return html`<div class="muted">${t("No data recorded yet")}</div>`;
    const s = handSummary(this.data, this.now || undefined);
    return html`<div class="kv">
      <span>${s.phaseLabel}</span>
      ${s.phase === "deviating" && s.since !== null ? html`<span>${t("Deviating since {time}", { time: when(s.since) })}</span>` : ""}
      ${s.phase === "paused" && s.until !== null
        ? html`<span>${t("Paused until {time}", { time: when(s.until) })}</span><span><span class="k">${t("Remaining")}</span>${s.remainMin === null ? "–" : durationText(s.remainMin * 60)}</span>`
        : ""}
    </div>`;
  }
}

export class YaacDebugJson extends LitElement {
  @property({ attribute: false }) data: unknown = null;
  static styles = shared;
  render() {
    return html`<pre>${this.data === null ? t("No data recorded yet") : JSON.stringify(this.data, null, 2)}</pre>`;
  }
}

defineOnce("yaac-debug-lamp", YaacDebugLamp);
defineOnce("yaac-debug-scenemgr", YaacDebugSceneMgr);
defineOnce("yaac-debug-blinds", YaacDebugBlinds);
defineOnce("yaac-debug-hand", YaacDebugHand);
defineOnce("yaac-debug-json", YaacDebugJson);
