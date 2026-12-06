/**
 * Event editor of the CALENDAR block: the events of the next 60 days of a calendar entity, add /
 * edit / delete (title, start, end, all day, description) with quick-pick titles from the house
 * modes. Rendering only; all logic is in model/calendar-events.ts, the server side is
 * `yaac/calendar/*`. Actions the calendar does not support are disabled.
 */

import { defineOnce } from "../define";
import { t } from "../i18n";
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import {
  dayLabel,
  emptyForm,
  formFromEvent,
  groupByDay,
  listRange,
  LOOKAHEAD_DAYS,
  readOnlyReason,
  setAllDay,
  spanLabel,
  toPayload,
  validateForm,
  type CalendarApi,
  type CalEvent,
  type CalFeatures,
  type EventForm,
} from "../model/calendar-events";

export class YaacCalendarEditor extends LitElement {
  /** Calendar entity (`calendar.*`). */
  @property() entityId = "";
  @property({ attribute: false }) api?: CalendarApi;
  /** Titles offered as quick picks (the house modes). */
  @property({ attribute: false }) quick: string[] = [];

  @state() private events: CalEvent[] = [];
  @state() private features: CalFeatures = { create: false, update: false, delete: false };
  @state() private loading = false;
  @state() private error = "";
  @state() private form: EventForm | null = null;
  @state() private problems: string[] = [];
  @state() private saving = false;
  @state() private deleting: string | null = null;

  static styles = css`
    :host { display: block; }
    .bar { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 12px; }
    .bar .grow { flex: 1; color: var(--yaac-muted); }
    input[type="text"], input[type="date"], input[type="time"], textarea { box-sizing: border-box; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    textarea { height: 3.6em; padding: 4px 6px; width: 100%; resize: vertical; }
    input[type="text"] { width: 100%; }
    button { height: 28px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.5; cursor: default; }
    button.primary { background: var(--yaac-accent); color: var(--yaac-on-accent, #fff); border-color: var(--yaac-accent); }
    button.danger { color: var(--yaac-error); }
    .list { max-height: 34vh; overflow: auto; border: 1px solid var(--yaac-border); border-radius: 8px; }
    .day { padding: 3px 8px; font-size: 11px; font-weight: 600; background: var(--yaac-surface-2); color: var(--yaac-muted); position: sticky; top: 0; }
    .ev { display: flex; gap: 8px; align-items: center; padding: 4px 8px; border-top: 1px solid var(--yaac-border); font-size: 13px; }
    .ev .span { flex: 0 0 9em; color: var(--yaac-muted); font-size: 12px; }
    .ev .title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ev .ro { color: var(--yaac-muted); font-size: 11px; }
    .form { display: grid; grid-template-columns: 6em 1fr; gap: 6px 8px; align-items: center; margin-top: 8px; padding: 8px; border: 1px solid var(--yaac-border); border-radius: 8px; font-size: 12px; }
    .form label { color: var(--yaac-muted); }
    .form .full { grid-column: 1 / -1; }
    .picks { display: flex; flex-wrap: wrap; gap: 4px; }
    .picks button { height: 24px; border-radius: 12px; }
    .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .err { color: var(--yaac-error); font-size: 12px; margin: 4px 0; }
    .muted { color: var(--yaac-muted); font-size: 12px; padding: 8px; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    void this.reload();
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("entityId") && changed.get("entityId") !== undefined) void this.reload();
  }

  /** Load the events of the next 60 days. */
  async reload(): Promise<void> {
    if (!this.api || !this.entityId) return;
    this.loading = true;
    this.error = "";
    try {
      const r = listRange(new Date());
      const list = await this.api.calendarEvents(this.entityId, r.start, r.end);
      this.events = list.events;
      this.features = list.features;
    } catch (e) {
      this.events = [];
      this.error = e instanceof Error ? e.message : String(e);
    } finally {
      this.loading = false;
    }
  }

  private async run(action: () => Promise<void>): Promise<boolean> {
    this.error = "";
    try {
      await action();
      await this.reload();
      return true;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return false;
    }
  }

  private async save(): Promise<void> {
    const f = this.form;
    if (!f || !this.api) return;
    this.problems = validateForm(f);
    if (this.problems.length) return;
    this.saving = true;
    const api = this.api;
    const ok = await this.run(() => (f.uid ? api.calendarUpdate(this.entityId, f.uid, toPayload(f)) : api.calendarCreate(this.entityId, toPayload(f))));
    this.saving = false;
    if (ok) this.form = null;
  }

  private async removeEvent(ev: CalEvent): Promise<void> {
    if (!ev.uid || !this.api) return;
    const api = this.api;
    const uid = ev.uid;
    this.deleting = null;
    await this.run(() => api.calendarDelete(this.entityId, uid));
  }

  private edit(patch: Partial<EventForm>): void {
    if (this.form) this.form = { ...this.form, ...patch };
  }

  render() {
    if (!this.entityId) return html`<div class="muted">${t("Choose a calendar first.")}</div>`;
    return html`<div class="bar">
        <span class="grow">${t("Next {n} days", { n: LOOKAHEAD_DAYS })}</span>
        <button type="button" @click=${() => void this.reload()} ?disabled=${this.loading}>${t("Refresh")}</button>
        <button type="button" class="primary" ?disabled=${!this.features.create || this.form !== null} title=${this.features.create ? "" : t("This calendar cannot create events.")}
          @click=${() => { this.form = emptyForm(new Date()); this.problems = []; }}>${t("Add event")}</button>
      </div>
      ${this.error ? html`<div class="err">${this.error}</div>` : nothing}
      ${this.renderList()} ${this.form ? this.renderForm(this.form) : nothing}`;
  }

  private renderList() {
    if (this.loading && !this.events.length) return html`<div class="muted">${t("Loading…")}</div>`;
    if (!this.events.length) return html`<div class="muted">${this.error ? "" : t("No events in this period.")}</div>`;
    return html`<div class="list">
      ${groupByDay(this.events).map(
        (g) => html`<div class="day">${dayLabel(g.day)}</div>
          ${g.events.map((ev) => this.renderEvent(ev))}`,
      )}
    </div>`;
  }

  private renderEvent(ev: CalEvent) {
    const why = readOnlyReason(ev, this.features);
    const canEdit = why === null && this.features.update;
    const canDelete = why === null && this.features.delete;
    return html`<div class="ev">
      <span class="span">${spanLabel(ev)}</span>
      <span class="title" title=${ev.description || ev.summary}>${ev.summary}</span>
      ${why ? html`<span class="ro">${why}</span>` : nothing}
      ${this.deleting === ev.uid && ev.uid
        ? html`<button type="button" class="danger" @click=${() => void this.removeEvent(ev)}>${t("Delete?")}</button>
            <button type="button" @click=${() => (this.deleting = null)}>${t("Cancel")}</button>`
        : html`<button type="button" ?disabled=${!canEdit} @click=${() => { this.form = formFromEvent(ev); this.problems = []; }}>${t("Edit")}</button>
            <button type="button" class="danger" ?disabled=${!canDelete} @click=${() => (this.deleting = ev.uid)}>${t("Delete")}</button>`}
    </div>`;
  }

  private renderForm(f: EventForm) {
    return html`<div class="form">
      <label>${t("Title")}</label>
      <input type="text" .value=${f.summary} @input=${(e: Event) => this.edit({ summary: (e.target as HTMLInputElement).value })} />
      ${this.quick.length
        ? html`<span></span>
            <div class="picks">${this.quick.map((q) => html`<button type="button" @click=${() => this.edit({ summary: q })}>${q}</button>`)}</div>`
        : nothing}
      <label>${t("All day")}</label>
      <input type="checkbox" .checked=${f.allDay} @change=${(e: Event) => { this.form = setAllDay(f, (e.target as HTMLInputElement).checked); }} />
      <label>${t("Start")}</label>
      <div class="row">
        <input type="date" .value=${f.startDate} @input=${(e: Event) => this.edit({ startDate: (e.target as HTMLInputElement).value })} />
        ${f.allDay ? nothing : html`<input type="time" .value=${f.startTime} @input=${(e: Event) => this.edit({ startTime: (e.target as HTMLInputElement).value })} />`}
      </div>
      <label>${f.allDay ? t("Last day") : t("End")}</label>
      <div class="row">
        <input type="date" .value=${f.endDate} @input=${(e: Event) => this.edit({ endDate: (e.target as HTMLInputElement).value })} />
        ${f.allDay ? nothing : html`<input type="time" .value=${f.endTime} @input=${(e: Event) => this.edit({ endTime: (e.target as HTMLInputElement).value })} />`}
      </div>
      <label>${t("Description")}</label>
      <textarea .value=${f.description} @input=${(e: Event) => this.edit({ description: (e.target as HTMLTextAreaElement).value })}></textarea>
      ${this.problems.map((p) => html`<div class="err full">${p}</div>`)}
      <div class="row full">
        <button type="button" class="primary" ?disabled=${this.saving} @click=${() => void this.save()}>${f.uid ? t("Save event") : t("Create event")}</button>
        <button type="button" @click=${() => (this.form = null)}>${t("Cancel")}</button>
      </div>
    </div>`;
  }
}

defineOnce("yaac-calendar-editor", YaacCalendarEditor);
