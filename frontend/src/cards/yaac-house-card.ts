/**
 * Lovelace card ``yaac-house-card``: the house mode with its source and reason, one button per mode
 * with quick durations, and "back to automatic". The logic is ``model/house-model.ts``; this file only
 * renders and calls the YAAC actions. Shipped as its own module (``yaac-house-card.js``), which the
 * integration adds to every dashboard page with ``frontend.add_extra_js_url``.
 *
 *   type: custom:yaac-house-card
 *   entity: select.house_mode      # optional: the first house mode select is used
 *   title: House                   # optional
 */

import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { defineOnce } from "../define";
import { locale, setLang, t } from "../i18n";
import {
  autoCall,
  durationOptions,
  findHouseEntity,
  formatWhen,
  type Choice,
  type EntityState,
  type HouseModeInfo,
  type HouseView,
  modeIcon,
  parseCustomUntil,
  parseHouse,
  setModeCall,
  sinceText,
  statusLine,
  toInputValue,
} from "../model/house-model";

interface CardHass {
  states: Record<string, EntityState>;
  language?: string;
  locale?: { language?: string };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
}

interface CardConfig {
  type: string;
  entity?: string;
  title?: string;
}

export class YaacHouseCard extends LitElement {
  @property({ attribute: false }) hass?: CardHass;
  @state() private config: CardConfig = { type: "custom:yaac-house-card" };
  /** The mode whose duration choices are open. */
  @state() private picking: HouseModeInfo | null = null;
  @state() private custom = "";
  @state() private error = "";
  @state() private busy = false;

  static getStubConfig(hass?: CardHass): Partial<CardConfig> {
    const entity = hass ? findHouseEntity(hass.states) : undefined;
    return entity ? { entity } : {};
  }

  setConfig(config: CardConfig): void {
    this.config = { ...config };
  }

  getCardSize(): number {
    return 4;
  }

  private view(): HouseView | null {
    if (!this.hass) return null;
    const id = this.config.entity ?? findHouseEntity(this.hass.states);
    return id ? parseHouse(id, this.hass.states[id]) : null;
  }

  private async call(c: { domain: string; service: string; data: Record<string, unknown> }): Promise<void> {
    if (!this.hass || this.busy) return;
    this.busy = true;
    this.error = "";
    try {
      await this.hass.callService(c.domain, c.service, c.data);
      this.picking = null;
    } catch (err) {
      this.error = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? err);
    } finally {
      this.busy = false;
    }
  }

  private choose(v: HouseView, m: HouseModeInfo, choice: Choice): void {
    void this.call(setModeCall(v, m.id, choice));
  }

  private pickCustom(v: HouseView, m: HouseModeInfo): void {
    const at = parseCustomUntil(this.custom, Date.now());
    if (at === null) {
      this.error = t("Choose a date and time in the future");
      return;
    }
    this.choose(v, m, { kind: "until", at });
  }

  protected render() {
    if (this.hass) setLang(this.hass.locale?.language ?? this.hass.language);
    const v = this.view();
    const title = this.config.title;
    if (!v) {
      return html`<ha-card header=${title ?? nothing}><div class="pad empty">${t("No house mode found. Add a HOUSE_MODE block with the Home Assistant select.")}</div></ha-card>`;
    }
    const now = Date.now();
    const loc = locale();
    const current = v.modes.find((m) => m.id === v.mode);
    const since = sinceText(v, now, loc);
    return html`<ha-card header=${title ?? nothing}>
      <div class="pad head">
        <ha-icon class="big" icon=${current ? modeIcon(current) : "mdi:home"}></ha-icon>
        <div class="txt">
          <div class="mode">${v.available ? v.label : t("Not running")}</div>
          ${v.available ? html`<div class="src">${statusLine(v, now, loc)}${since ? html` · ${since}` : nothing}</div>` : nothing}
          ${v.why ? html`<div class="why">${v.why}</div>` : nothing}
        </div>
      </div>
      <div class="pad modes">
        ${v.modes.map(
          (m) => html`<button class="mode-btn ${m.id === v.mode ? "active" : ""} ${this.picking?.id === m.id ? "picking" : ""}"
            ?disabled=${!v.available}
            @click=${() => {
              this.picking = this.picking?.id === m.id ? null : m;
              this.custom = toInputValue(Date.now() + 86_400_000);
              this.error = "";
            }}>
            <ha-icon icon=${modeIcon(m)}></ha-icon><span>${m.label}</span>
          </button>`,
        )}
      </div>
      ${this.picking ? this.renderDurations(v, this.picking, now, loc) : nothing}
      ${this.error ? html`<div class="pad error">${this.error}</div>` : nothing}
      ${v.manual
        ? html`<div class="pad"><button class="auto" ?disabled=${this.busy} @click=${() => void this.call(autoCall(v))}>
            <ha-icon icon="mdi:auto-mode"></ha-icon>${t("Back to automatic")}</button></div>`
        : nothing}
    </ha-card>`;
  }

  private renderDurations(v: HouseView, m: HouseModeInfo, now: number, loc: string) {
    return html`<div class="pad sheet">
      <div class="sheet-title">${t("{mode} for how long?", { mode: m.label })}</div>
      <div class="chips">
        ${durationOptions(now).map(
          (o) => html`<button class="chip" ?disabled=${this.busy} @click=${() => this.choose(v, m, o.choice)}>
            ${o.label}${o.choice.kind === "until" ? html`<small> ${formatWhen(o.choice.at, now, loc)}</small>` : nothing}
          </button>`,
        )}
      </div>
      <div class="custom">
        <input type="datetime-local" .value=${this.custom} @input=${(e: Event) => (this.custom = (e.target as HTMLInputElement).value)} />
        <button class="chip" ?disabled=${this.busy} @click=${() => this.pickCustom(v, m)}>${t("Until this time")}</button>
      </div>
    </div>`;
  }

  static styles = css`
    .pad { padding: 8px 16px; }
    .head { display: flex; gap: 16px; align-items: center; }
    .big { --mdc-icon-size: 44px; color: var(--primary-color); }
    .mode { font-size: 1.4em; font-weight: 500; }
    .src { color: var(--secondary-text-color); }
    .why { color: var(--secondary-text-color); font-size: 0.9em; margin-top: 2px; }
    .modes { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; }
    .mode-btn, .chip, .auto {
      font: inherit; color: var(--primary-text-color); background: var(--secondary-background-color);
      border: 1px solid var(--divider-color); border-radius: 12px; padding: 10px 8px; cursor: pointer;
    }
    .mode-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .mode-btn.active { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    .mode-btn.picking { outline: 2px solid var(--primary-color); }
    button:disabled { opacity: 0.5; cursor: default; }
    .sheet-title { margin-bottom: 6px; color: var(--secondary-text-color); }
    .chips, .custom { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 8px; }
    .chip small { color: var(--secondary-text-color); }
    .custom input { font: inherit; padding: 6px; border-radius: 8px; border: 1px solid var(--divider-color); background: var(--card-background-color); color: var(--primary-text-color); }
    .auto { display: flex; align-items: center; gap: 8px; }
    .error { color: var(--error-color); }
    .empty { color: var(--secondary-text-color); }
  `;
}

defineOnce("yaac-house-card", YaacHouseCard);

// the card picker of the dashboard editor
const w = window as unknown as { customCards?: Record<string, unknown>[] };
w.customCards = w.customCards ?? [];
if (!w.customCards.some((c) => c.type === "yaac-house-card")) {
  w.customCards.push({
    type: "yaac-house-card",
    name: "YAAC house mode",
    description: "House mode with source, reason and quick durations",
    preview: false,
  });
}
