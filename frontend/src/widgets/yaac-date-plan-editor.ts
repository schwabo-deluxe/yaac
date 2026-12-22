/**
 * Event editor of the DATE_PLAN block: the list of events (by next occurrence, finished one-off
 * events apart and dimmed), add / edit / duplicate / switch off / delete with an undo toast, and a
 * form with native date and time inputs, a plain-language repeat select, inline errors and a
 * preview of the next three occurrences. Rendering only; all logic is in model/date-plan.ts.
 * Emits `change` with the new EVENTS text (wrapped in `edit-begin` / `edit-end` for the dialog's
 * undo). Enter in the form saves the event, Escape cancels it; neither reaches the dialog.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import {
  duplicate,
  eventProblems,
  formatEvents,
  listModel,
  MAX_EVENTS,
  newEvent,
  nextLine,
  occurrences,
  parseEvents,
  repeatHint,
  repeatLine,
  repeatName,
  REPEATS,
  setAllDay,
  whenLabel,
  endsNextDay,
  type PlanEvent,
  type Problems,
  type Repeat,
  type Row,
} from "../model/date-plan";

interface Form {
  /** Index in the list, null = a new event. */
  index: number | null;
  event: PlanEvent;
}

const UNDO_MS = 8000;

const COPY = svg`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const TRASH = svg`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export class YaacDatePlanEditor extends LitElement {
  /** EVENTS text (JSON or YAML list). */
  @property() value = "";
  @state() private form: Form | null = null;
  /** The form was tried to save: problems are shown. */
  @state() private tried = false;
  /** `section` / `at`: where the deleted row was, so the note takes its place and covers no other row. */
  @state() private toast: { text: string; restore: string; section: "upcoming" | "past"; at: number } | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private focusTitle = false;
  private scrollForm = false;

  static styles = css`
    :host { display: block; font-size: 14px; color: var(--yaac-text); }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; }
    button { min-height: 40px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; }
    button:disabled { opacity: 0.5; cursor: default; }
    button.primary { background: var(--yaac-accent); color: var(--yaac-on-accent, #fff); border-color: var(--yaac-accent); font-weight: 600; }
    button.ic { width: 40px; padding: 0; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 40px; }
    button.ic.danger { color: var(--yaac-error); }
    .next { display: flex; flex-wrap: wrap; gap: 2px 8px; align-items: baseline; margin: 0 0 8px; padding: 8px 10px; border-radius: 8px; background: var(--yaac-surface-2); }
    .next b { font-weight: 600; overflow-wrap: anywhere; }
    .bar { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
    .bar .count { margin-left: auto; font-size: 12px; color: var(--yaac-muted); }
    .list { border: 1px solid var(--yaac-border); border-radius: 10px; overflow: hidden; }
    .ev { display: flex; align-items: center; gap: 4px; padding: 4px 6px 4px 2px; border-top: 1px solid var(--yaac-border); min-height: 56px; }
    .ev:first-child { border-top: 0; }
    .ev.off .body, .ev.past .body { opacity: 0.55; }
    .sw { position: relative; flex: 0 0 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
    .sw input { width: 22px; height: 22px; margin: 0; cursor: pointer; }
    .body { flex: 1 1 auto; min-width: 0; min-height: 48px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 1px; padding: 4px 6px; border: 0; background: transparent; text-align: left; border-radius: 8px; }
    .body:hover, .body:focus-visible { background: var(--yaac-surface-2); }
    .body .t { font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .body .w, .body .r { font-size: 12.5px; color: var(--yaac-muted); max-width: 100%; overflow-wrap: anywhere; }
    .body .bad { font-size: 12.5px; color: var(--yaac-error); }
    h4 { margin: 14px 0 6px; font-size: 12px; font-weight: 600; color: var(--yaac-muted); text-transform: none; }
    .form { display: flex; flex-direction: column; gap: 10px; padding: 10px; border: 1px solid var(--yaac-border); border-radius: 10px; background: var(--yaac-surface); }
    .field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .field > label, .field > .lab { font-size: 12.5px; color: var(--yaac-muted); }
    .field input[type="text"], .field input[type="date"], .field input[type="time"], .field select {
      width: 100%; height: 44px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); font-size: 16px; min-width: 0; }
    .field input.bad, .field select.bad { border-color: var(--yaac-error); }
    .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
    .check { display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; }
    .check input { width: 22px; height: 22px; margin: 0; flex: 0 0 auto; }
    .until { display: flex; gap: 8px; align-items: center; }
    .until input { flex: 1 1 auto; }
    .err { color: var(--yaac-error); font-size: 12.5px; }
    .hint { color: var(--yaac-muted); font-size: 12.5px; }
    .preview { margin: 0; padding: 8px 10px; border-radius: 8px; background: var(--yaac-surface-2); font-size: 13px; }
    .preview ol { margin: 4px 0 0; padding-left: 1.4em; }
    .preview li { margin: 2px 0; overflow-wrap: anywhere; }
    .form h3 { margin: 0; font-size: 14px; font-weight: 600; }
    /* the buttons stay at the bottom edge of the scrolling dialog body, clear of its footer */
    .actions { display: flex; gap: 8px; position: sticky; bottom: 0; z-index: 2; margin: 0 -10px -10px; padding: 8px 10px 10px; background: var(--yaac-surface); border-top: 1px solid var(--yaac-border); border-radius: 0 0 10px 10px; }
    .actions button { flex: 1 1 0; min-height: 44px; }
    .toast { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 4px 6px 4px 14px; border-top: 1px solid var(--yaac-border); background: var(--yaac-toast, #333); color: #fff; }
    .toast:first-child { border-top: 0; }
    .toast span { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .toast button { background: transparent; color: inherit; border-color: color-mix(in srgb, currentColor 50%, transparent); min-height: 40px; }
    .muted { color: var(--yaac-muted); font-size: 12.5px; padding: 10px; }
  `;

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
  }

  protected updated(): void {
    if (this.focusTitle && this.form) {
      this.focusTitle = false;
      this.renderRoot.querySelector<HTMLInputElement>("#title")?.focus();
    }
    if (this.scrollForm && this.form) {
      this.scrollForm = false;
      // the form starts at the top of the visible dialog body (on a phone the list may be scrolled far down)
      this.renderRoot.querySelector<HTMLElement>(".form")?.scrollIntoView({ block: "start" });
    }
  }

  private get events(): PlanEvent[] | null {
    return parseEvents(this.value);
  }

  /** Write a new list to the dialog (one undo step). */
  private commit(list: PlanEvent[]): void {
    const opt = { bubbles: true, composed: true };
    this.dispatchEvent(new CustomEvent("edit-begin", opt));
    this.dispatchEvent(new CustomEvent("change", { detail: { value: formatEvents(list) } }));
    this.dispatchEvent(new CustomEvent("edit-end", opt));
  }

  private showToast(text: string, restore: string, place: { section: "upcoming" | "past"; at: number }): void {
    this.toast = { text, restore, ...place };
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toast = null), UNDO_MS);
  }

  private undo(): void {
    const tst = this.toast;
    if (!tst) return;
    this.toast = null;
    const list = parseEvents(tst.restore);
    if (list) this.commit(list);
  }

  private open(index: number | null, event: PlanEvent): void {
    this.form = { index, event: { ...event } };
    this.tried = false;
    this.focusTitle = index === null;
    this.scrollForm = true;
  }

  private edit(patch: Partial<PlanEvent>): void {
    if (this.form) this.form = { ...this.form, event: { ...this.form.event, ...patch } };
  }

  /**
   * The dialog is about to apply: an open event form with input is saved when it is valid (true), otherwise its
   * problems are shown and false is returned (the dialog stays open). True too when no form is open.
   */
  flush(): boolean {
    if (!this.form) return true;
    this.save();
    if (this.form === null) return true;
    this.scrollForm = true; // the problems are shown in the form: bring it into view
    return false;
  }

  private save(): void {
    const f = this.form;
    const list = this.events;
    if (!f || !list) return;
    this.tried = true;
    if (Object.keys(eventProblems(f.event)).length) return;
    const ev = { ...f.event, title: f.event.title.trim(), until: f.event.repeat === "none" ? "" : f.event.until };
    const next = f.index === null ? [...list, ev] : list.map((e, i) => (i === f.index ? ev : e));
    this.form = null;
    this.commit(next);
  }

  private removeAt(i: number): void {
    const list = this.events;
    if (!list) return;
    const title = list[i]?.title.trim() ?? "";
    const model = listModel(list, new Date());
    const up = model.upcoming.findIndex((r) => r.index === i);
    const place = up >= 0 ? { section: "upcoming" as const, at: up } : { section: "past" as const, at: Math.max(0, model.past.findIndex((r) => r.index === i)) };
    this.showToast(t("Deleted: {title}", { title }), this.value, place);
    this.commit(list.filter((_, j) => j !== i));
  }

  private copyAt(i: number): void {
    const list = this.events;
    if (!list || list.length >= MAX_EVENTS) return;
    const next = [...list, duplicate(list[i])];
    this.commit(next);
    this.open(next.length - 1, next[next.length - 1]);
  }

  private toggle(i: number, enabled: boolean): void {
    const list = this.events;
    if (list) this.commit(list.map((e, j) => (j === i ? { ...e, enabled } : e)));
  }

  private onKey = (e: KeyboardEvent): void => {
    if (!this.form) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      this.form = null;
    } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !(e.composedPath()[0] instanceof HTMLButtonElement)) {
      e.stopPropagation();
      e.preventDefault();
      this.save();
    }
  };

  render() {
    const list = this.events;
    if (list === null) return html`<div class="err">${t("Not valid JSON or YAML")}</div>`;
    return html`<div @keydown=${this.onKey}>${this.form ? this.renderForm(this.form) : this.renderList(list)}</div>`;
  }

  /** The note of a deleted event (with Undo): a row at the place of the deleted one. */
  private renderToast() {
    return this.toast
      ? html`<div class="toast" role="status"><span>${this.toast.text}</span><button type="button" @click=${() => this.undo()}>${t("Undo")}</button></div>`
      : nothing;
  }

  private renderRows(section: "upcoming" | "past", rows: Row[], full: boolean) {
    const at = this.toast?.section === section ? Math.min(this.toast.at, rows.length) : -1;
    const out: unknown[] = rows.map((r) => this.renderRow(r, section === "past", full));
    if (at >= 0) out.splice(at, 0, this.renderToast());
    return out;
  }

  private renderList(list: PlanEvent[]) {
    const model = listModel(list, new Date());
    const full = list.length >= MAX_EVENTS;
    return html`<div class="next" role="status">
        <span>${nextLine(model)}</span>${model.next?.next ? html`<b>${model.next.event.title.trim()}</b>` : nothing}
      </div>
      <div class="bar">
        <button type="button" class="primary" ?disabled=${full} @click=${() => this.open(null, newEvent(new Date()))}>+ ${t("Add event")}</button>
        <span class="count">${t("{n} of {max} events", { n: list.length, max: MAX_EVENTS })}</span>
      </div>
      ${list.length === 0 ? html`<div class="muted">${t("No events yet. Add one to get started.")}</div>` : nothing}
      ${model.upcoming.length || this.toast?.section === "upcoming" ? html`<div class="list">${this.renderRows("upcoming", model.upcoming, full)}</div>` : nothing}
      ${model.past.length || this.toast?.section === "past"
        ? html`<h4>${t("Past events")}</h4><div class="list">${this.renderRows("past", model.past, full)}</div>`
        : nothing}`;
  }

  private renderRow(r: Row, past: boolean, full: boolean) {
    const e = r.event;
    const title = e.title.trim() || t("(no title)");
    const bad = Object.values(r.problems);
    const meta = [repeatLine(e), e.enabled ? "" : t("Off")].filter(Boolean).join(" · ");
    return html`<div class="ev ${e.enabled ? "" : "off"} ${past ? "past" : ""}">
      <label class="sw" title=${t("Active")}>
        <input type="checkbox" .checked=${e.enabled} aria-label=${t("Active: {title}", { title })} @change=${(ev: Event) => this.toggle(r.index, (ev.target as HTMLInputElement).checked)} />
      </label>
      <button type="button" class="body" aria-label=${t("Edit: {title}", { title })} @click=${() => this.open(r.index, e)}>
        <span class="t">${title}</span>
        ${bad.length
          ? html`<span class="bad">${bad.join(" ")}</span>`
          : html`<span class="w">${r.next ? `${r.running ? t("Now") + ": " : ""}${whenLabel(r.next)}` : t("Finished")}</span>`}
        ${meta ? html`<span class="r">${meta}</span>` : nothing}
      </button>
      <button type="button" class="ic" title=${t("Duplicate")} aria-label=${t("Duplicate: {title}", { title })} ?disabled=${full} @click=${() => this.copyAt(r.index)}>${COPY}</button>
      <button type="button" class="ic danger" title=${t("Delete")} aria-label=${t("Delete: {title}", { title })} @click=${() => this.removeAt(r.index)}>${TRASH}</button>
    </div>`;
  }

  private renderForm(f: Form) {
    const e = f.event;
    const problems: Problems = this.tried ? eventProblems(e) : {};
    const err = (k: keyof Problems) => (problems[k] ? html`<div class="err" role="alert">${problems[k]}</div>` : nothing);
    const input = (k: "title" | "date" | "from" | "to" | "until", type: string, label: string, id: string) => html`<div class="field">
      <label for=${id}>${label}</label>
      <input id=${id} type=${type} class=${problems[k] ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(e[k])}
        @input=${(ev: Event) => this.edit({ [k]: (ev.target as HTMLInputElement).value })} />
      ${err(k)}
    </div>`;
    const valid = Object.keys(eventProblems(e)).length === 0;
    const next = valid ? occurrences(e, new Date(), 3) : [];
    const hint = repeatHint(e);
    return html`<div class="form">
      <h3>${f.index === null ? t("New event") : t("Edit event")}</h3>
      ${input("title", "text", t("Event title"), "title")}
      <label class="check"><input type="checkbox" .checked=${e.all_day} @change=${(ev: Event) => { this.form = { ...f, event: setAllDay(e, (ev.target as HTMLInputElement).checked) }; }} />${t("All day")}</label>
      ${input("date", "date", e.repeat === "none" ? t("Date") : t("First date"), "date")}
      ${e.all_day
        ? nothing
        : html`<div class="pair">${input("from", "time", t("Start time"), "from")}${input("to", "time", t("End time"), "to")}</div>
            ${endsNextDay(e) ? html`<div class="hint">${t("Ends the next day.")}</div>` : nothing}`}
      <div class="field">
        <label for="repeat">${t("Repeat")}</label>
        <select id="repeat" .value=${e.repeat} @change=${(ev: Event) => this.edit({ repeat: (ev.target as HTMLSelectElement).value as Repeat })}>
          ${REPEATS.map((r) => html`<option value=${r} ?selected=${r === e.repeat}>${repeatName(r)}</option>`)}
        </select>
        ${hint ? html`<div class="hint">${hint}</div>` : nothing}
      </div>
      ${e.repeat === "none"
        ? nothing
        : html`<div class="field">
            <label for="until">${t("Repeat until (optional)")}</label>
            <div class="until">
              <input id="until" type="date" class=${problems.until ? "bad" : ""} .value=${e.until} @input=${(ev: Event) => this.edit({ until: (ev.target as HTMLInputElement).value })} />
              ${e.until ? html`<button type="button" @click=${() => this.edit({ until: "" })}>${t("No end")}</button>` : nothing}
            </div>
            ${err("until")}
          </div>`}
      <label class="check"><input type="checkbox" .checked=${e.enabled} @change=${(ev: Event) => this.edit({ enabled: (ev.target as HTMLInputElement).checked })} />${t("Active")}</label>
      ${valid
        ? html`<div class="preview"><b>${t("Next occurrences")}</b>
            ${next.length ? html`<ol>${next.map((o) => html`<li>${whenLabel(o)}</li>`)}</ol>` : html`<div>${t("None: this event is over.")}</div>`}</div>`
        : nothing}
      <div class="actions">
        <button type="button" @click=${() => (this.form = null)}>${t("Cancel event")}</button>
        <button type="button" class="primary" @click=${() => this.save()}>${f.index === null ? t("Add event") : t("Save event")}</button>
      </div>
    </div>`;
  }
}

defineOnce("yaac-date-plan-editor", YaacDatePlanEditor);
