import { t as s, i as A, s as M, A as l, b as c, a as N, n as O, r as p, d as I, l as H } from "./yaac-i18n-rhC7PBTn.js";
const u = (i) => typeof i == "string" ? i : "";
function k(i) {
  const t = typeof i == "string" ? Date.parse(i) : NaN;
  return Number.isFinite(t) ? t : 0;
}
function T(i, t) {
  if (!t) return null;
  const e = t.attributes;
  if (!Array.isArray(e.modes)) return null;
  const o = [];
  for (const n of e.modes)
    n && typeof n == "object" && typeof n.id == "string" && o.push({ id: n.id, cls: u(n.class), label: u(n.label) || n.id, icon: u(n.icon) });
  const a = t.state !== "unavailable" && t.state !== "unknown";
  return {
    entity: i,
    label: a ? t.state : "",
    mode: u(e.mode),
    cls: u(e.mode_class),
    source: u(e.source),
    why: u(e.why),
    since: k(e.since),
    until: k(e.until),
    manual: e.manual === !0,
    modes: o,
    plan: u(e.plan_id),
    block: u(e.block_id),
    available: a
  };
}
function x(i) {
  return Object.keys(i).filter((t) => t.startsWith("select.")).sort().find((t) => T(t, i[t]) !== null);
}
const U = {
  present: "mdi:home-account",
  away: "mdi:home-export-outline",
  sleep: "mdi:sleep",
  vacation: "mdi:airplane"
};
function w(i) {
  return i.icon || (i.cls === "present" && i.id === "guests" ? "mdi:account-group" : U[i.cls] ?? "mdi:home");
}
function F(i) {
  switch (i) {
    case "manual":
      return s("Chosen manually");
    case "calendar":
      return s("Calendar");
    case "period":
      return s("Time period");
    case "presence":
      return s("Presence");
    case "dist":
      return s("Distance of the residents");
    case "sleep":
      return s("Sleep time");
    case "default":
      return s("Automatic");
    default:
      return i || s("Automatic");
  }
}
const D = (i) => new Date(i.getFullYear(), i.getMonth(), i.getDate()).getTime();
function b(i, t, e) {
  const o = new Date(i), a = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(o), n = Math.round((D(o) - D(new Date(t))) / 864e5);
  return n === 0 ? a : n === 1 ? `${s("tomorrow")} ${a}` : `${new Intl.DateTimeFormat(e, { weekday: "short", day: "numeric", month: "numeric" }).format(o)}, ${a}`;
}
function z(i, t, e) {
  const o = F(i.source);
  return i.until > t ? s("{source}, until {when}", { source: o, when: b(i.until, t, e) }) : i.manual && i.until === 0 ? s("{source}, until you go back to automatic", { source: o }) : o;
}
function E(i, t, e) {
  return i.since > 0 ? s("since {when}", { when: b(i.since, t, e) }) : "";
}
const j = 22, L = 6;
function C(i, t, e) {
  const o = new Date(i);
  return new Date(o.getFullYear(), o.getMonth(), o.getDate() + t, e, 0, 0, 0).getTime();
}
function P(i) {
  const t = [
    { id: "rule", label: s("Until automatic"), choice: { kind: "rule" } },
    { id: "2h", label: s("2 hours"), choice: { kind: "minutes", minutes: 120 } }
  ], e = C(i, 0, j);
  e - i >= 36e5 && t.push({ id: "tonight", label: s("Until tonight"), choice: { kind: "until", at: e } });
  const o = C(i, 1, L);
  return t.push({ id: "morning", label: s("Until tomorrow morning"), choice: { kind: "until", at: o } }), t.push({ id: "open", label: s("Until I switch back"), choice: { kind: "open" } }), t;
}
function G(i, t) {
  const e = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(i.trim());
  if (!e) return null;
  const [o, a, n, h, f] = e.slice(1).map(Number), r = new Date(o, a - 1, n, h, f, 0, 0);
  return r.getMonth() !== a - 1 || r.getDate() !== n ? null : r.getTime() > t ? r.getTime() : null;
}
function _(i) {
  const t = new Date(i), e = (o) => String(o).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function S(i) {
  return i.plan && i.block ? { plan: i.plan, block: i.block } : {};
}
function W(i, t, e) {
  const o = { mode: t, ...S(i) };
  return e.kind === "minutes" ? o.duration = { hours: Math.floor(e.minutes / 60), minutes: e.minutes % 60 } : e.kind === "open" ? o.duration = { hours: 0, minutes: 0 } : e.kind === "until" && (o.until = _(e.at).replace("T", " ") + ":00"), { domain: "yaac", service: "set_house_mode", data: o };
}
function Y(i) {
  return { domain: "yaac", service: "house_mode_auto", data: S(i) };
}
var q = Object.defineProperty, m = (i, t, e, o) => {
  for (var a = void 0, n = i.length - 1, h; n >= 0; n--)
    (h = i[n]) && (a = h(t, e, a) || a);
  return a && q(t, e, a), a;
};
const y = class y extends A {
  constructor() {
    super(...arguments), this.config = { type: "custom:yaac-house-card" }, this.picking = null, this.custom = "", this.error = "", this.busy = !1;
  }
  static getStubConfig(t) {
    const e = t ? x(t.states) : void 0;
    return e ? { entity: e } : {};
  }
  setConfig(t) {
    this.config = { ...t };
  }
  getCardSize() {
    return 4;
  }
  view() {
    if (!this.hass) return null;
    const t = this.config.entity ?? x(this.hass.states);
    return t ? T(t, this.hass.states[t]) : null;
  }
  async call(t) {
    if (!(!this.hass || this.busy)) {
      this.busy = !0, this.error = "";
      try {
        await this.hass.callService(t.domain, t.service, t.data), this.picking = null;
      } catch (e) {
        this.error = e instanceof Error ? e.message : String((e == null ? void 0 : e.message) ?? e);
      } finally {
        this.busy = !1;
      }
    }
  }
  choose(t, e, o) {
    this.call(W(t, e.id, o));
  }
  pickCustom(t, e) {
    const o = G(this.custom, Date.now());
    if (o === null) {
      this.error = s("Choose a date and time in the future");
      return;
    }
    this.choose(t, e, { kind: "until", at: o });
  }
  render() {
    var f;
    this.hass && M(((f = this.hass.locale) == null ? void 0 : f.language) ?? this.hass.language);
    const t = this.view(), e = this.config.title;
    if (!t)
      return c`<ha-card header=${e ?? l}><div class="pad empty">${s("No house mode found. Add a HOUSE_MODE block with the Home Assistant select.")}</div></ha-card>`;
    const o = Date.now(), a = H(), n = t.modes.find((r) => r.id === t.mode), h = E(t, o, a);
    return c`<ha-card header=${e ?? l}>
      <div class="pad head">
        <ha-icon class="big" icon=${n ? w(n) : "mdi:home"}></ha-icon>
        <div class="txt">
          <div class="mode">${t.available ? t.label : s("Not running")}</div>
          ${t.available ? c`<div class="src">${z(t, o, a)}${h ? c` · ${h}` : l}</div>` : l}
          ${t.why ? c`<div class="why">${t.why}</div>` : l}
        </div>
      </div>
      <div class="pad modes">
        ${t.modes.map(
      (r) => {
        var v;
        return c`<button class="mode-btn ${r.id === t.mode ? "active" : ""} ${((v = this.picking) == null ? void 0 : v.id) === r.id ? "picking" : ""}"
            ?disabled=${!t.available}
            @click=${() => {
          var $;
          this.picking = (($ = this.picking) == null ? void 0 : $.id) === r.id ? null : r, this.custom = _(Date.now() + 864e5), this.error = "";
        }}>
            <ha-icon icon=${w(r)}></ha-icon><span>${r.label}</span>
          </button>`;
      }
    )}
      </div>
      ${this.picking ? this.renderDurations(t, this.picking, o, a) : l}
      ${this.error ? c`<div class="pad error">${this.error}</div>` : l}
      ${t.manual ? c`<div class="pad"><button class="auto" ?disabled=${this.busy} @click=${() => void this.call(Y(t))}>
            <ha-icon icon="mdi:auto-mode"></ha-icon>${s("Back to automatic")}</button></div>` : l}
    </ha-card>`;
  }
  renderDurations(t, e, o, a) {
    return c`<div class="pad sheet">
      <div class="sheet-title">${s("{mode} for how long?", { mode: e.label })}</div>
      <div class="chips">
        ${P(o).map(
      (n) => c`<button class="chip" ?disabled=${this.busy} @click=${() => this.choose(t, e, n.choice)}>
            ${n.label}${n.choice.kind === "until" ? c`<small> ${b(n.choice.at, o, a)}</small>` : l}
          </button>`
    )}
      </div>
      <div class="custom">
        <input type="datetime-local" .value=${this.custom} @input=${(n) => this.custom = n.target.value} />
        <button class="chip" ?disabled=${this.busy} @click=${() => this.pickCustom(t, e)}>${s("Until this time")}</button>
      </div>
    </div>`;
  }
};
y.styles = N`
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
let d = y;
m([
  O({ attribute: !1 })
], d.prototype, "hass");
m([
  p()
], d.prototype, "config");
m([
  p()
], d.prototype, "picking");
m([
  p()
], d.prototype, "custom");
m([
  p()
], d.prototype, "error");
m([
  p()
], d.prototype, "busy");
I("yaac-house-card", d);
const g = window;
g.customCards = g.customCards ?? [];
g.customCards.some((i) => i.type === "yaac-house-card") || g.customCards.push({
  type: "yaac-house-card",
  name: "YAAC house mode",
  description: "House mode with source, reason and quick durations",
  preview: !1
});
export {
  d as YaacHouseCard
};
