/**
 * Dev page of the scene window alone (no panel, no backend): /dev/scenes.html?theme=dark&lang=de&scene=3.
 * The window is in ``window.sceneWin``; ``save`` and the live preview are logged to the console.
 */

import { css, html, LitElement } from "lit";
import { setLang } from "../src/i18n";
import type { PlanData } from "../src/model/types";
import { themeStyles } from "../src/theme";
import "../src/widgets/yaac-scene-window";

const params = new URLSearchParams(location.search);
setLang(params.get("lang") ?? "en");

const DE = params.get("lang") === "de" && !params.has("en-data");

const lampBlock = (id: string, lamp: string, name: string) => ({ id, type: "LAMP", x: 0, y: 0, params: { lamp, entity: `light.${lamp}` }, comment: name });
const RETRO =
  "Einziger Schreiber der Retro Leuchte (RGB, Matter: hs/xy). Nimmt die Ansprüche der Szenenverwalter entgegen (Küche Licht hier, Raumszenen im Wohnzimmer) und wählt nach Priorität.";
const STEH =
  "Einziger Schreiber der Stehlampe: nimmt die Ansprüche der Szenenverwalter entgegen (Raumszenen Blatt Szenen, Govee Abend/Morgen/Abwesend hier) und schreibt über outdata1. Handänderung = Pause (endet täglich 04:00, Fortsetzen oder Frage unten); danach geht die Lampe zurück auf den Zustand davor. Govee: Schrittblende (Cloud).";
const planDe: PlanData = {
  id: "room", name: "Wohnzimmer", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  blocks: [lampBlock("l1", "stehlampe", STEH), lampBlock("l2", "retro", RETRO), lampBlock("l3", "decke", "Decke")],
  wires: [],
} as unknown as PlanData;
const SCENES_DE = [
  { id: 1, name: "Kino", kind: "manual", lamps: { retro: { bri: 20, hs: [240, 80] }, stehlampe: { bri: 15, ct: 2200 }, decke: { bri: 0 } } },
  { id: 2, name: "Party", kind: "manual", prio: 60, lamps: { retro: { bri: 90, hs: [300, 90] }, stehlampe: { bri: 70, hs: [280, 80] } } },
  { id: 3, name: "Gemütlich", kind: "manual", lamps: { retro: { bri: 40, ct: 2400 }, stehlampe: { bri: 35, ct: 2400 } } },
  { id: 4, name: "Romantisch", kind: "manual", prio: 55, lamps: { retro: { bri: 15, hs: [350, 70] }, stehlampe: { bri: 10, ct: 2000, yield: true } } },
  { id: 5, name: "Bewegungslicht", kind: "auto", lamps: { stehlampe: { bri: 60, ct: 2700 }, decke: { bri: 80, ct: 3000 } } },
  { id: 6, name: "Abend", kind: "time", anchor: "sunset", lamps: { retro: { curve: [{ t: 0, bri: 40, ct: 2700 }, { t: 180, bri: 15, ct: 2200 }] } } },
];
const plan: PlanData = DE ? planDe : {
  id: "room", name: "Living room", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  blocks: [lampBlock("l1", "floor", "Floor lamp"), lampBlock("l2", "table", "Table lamp"), lampBlock("l3", "ceiling", "Ceiling")],
  wires: [],
} as unknown as PlanData;

const SCENES_EN = [
  { id: 1, name: "Movie", kind: "manual", lamps: { floor: { bri: 20, ct: 2200, yield: true }, table: { bri: 35, hs: [28, 85] }, ceiling: { bri: 0 } } },
  { id: 2, name: "Motion light", kind: "auto", lamps: { floor: { bri: 60, ct: 2700 }, ceiling: { bri: 80, ct: 3000, up_s: 2 } } },
  {
    id: 3, name: "Evening", kind: "time", anchor: "sunset",
    lamps: {
      floor: {
        lanes: {
          bri: [{ t: -30, bri: 0, shape: "smooth" }, { t: 20, bri: 70 }, { t: 150, bri: 70, shape: "ease_in" }, { t: 270, at: "22:30", bri: 8 }],
          colour: [{ t: 0, ct: 3200 }, { t: 120, ct: 2400, shape: "hold" }, { t: 200, hs: [20, 90] }, { t: 270, at: "22:30", rgb: [255, 60, 0] }],
        },
      },
      table: { curve: [{ t: 0, bri: 40, ct: 2700 }, { t: 180, bri: 15, ct: 2200 }] },
    },
  },
  { id: 4, name: "Night dim", kind: "time", lamps: { floor: { curve: [{ t: 1290, bri: 30, ct: 2000 }, { t: 1410, bri: 3, ct: 2000 }] } } },
  { id: 5, name: "Wake up", kind: "time", anchor: "trigger", window: { from: "05:00", to: "sunrise" }, prio: 60,
    lamps: { ceiling: { curve: [{ t: 0, bri: null }, { t: 20, bri: 60, ct: 3000 }, { t: 45, bri: 100, ct: 4000 }] } } },
  { id: 6, name: "Old idea", kind: "base", lamps: {} },
];

const SCENES = DE ? SCENES_DE : SCENES_EN;

class DevHost extends LitElement {
  static styles = [themeStyles, css`:host { display: block; height: 100vh; background: var(--yaac-bg); color: var(--yaac-text); } .gone { padding: 24px; }`];
  /** The window emitted ``close``: show a note and a button that opens it again (as the panel would just close it). */
  private closed = false;
  render() {
    if (this.closed) return html`<div class="gone">Window closed. <button @click=${() => { this.closed = false; this.requestUpdate(); }}>Reopen</button></div>`;
    const light = (bri: number, extra: Record<string, unknown>) => ({ state: "on", attributes: { brightness: Math.round(bri * 2.55), ...extra } });
    return html`<yaac-scene-window
      .scenes=${params.get("scenes") ?? JSON.stringify(SCENES)}
      .auto=${JSON.stringify(DE ? { present: 5, sleep: 0, guests: 5, away: 0, vacation: 0 } : { present: 2, sleep: 0, guests: 2, away: 0, vacation: 0 })}
      .targets=${JSON.stringify([{ plan: "room", block: "l1" }, { plan: "room", block: "l2" }, { plan: "room", block: "l3" }])}
      .loadPlan=${async () => plan}
      .states=${{
        "light.stehlampe": light(45, { friendly_name: "Stehlampe", color_mode: "color_temp", color_temp_kelvin: 2500 }),
        "light.retro": light(30, { friendly_name: "Retro Leuchte", color_mode: "hs", hs_color: [32, 70] }),
        "light.decke": { state: "off", attributes: { friendly_name: "Decke" } },
        "light.floor": light(45, { color_mode: "color_temp", color_temp_kelvin: 2500 }), "light.table": light(30, { color_mode: "hs", hs_color: [32, 70] }), "light.ceiling": { state: "off", attributes: {} } }}
      .regGet=${async () => ({ options: { light: { favorite_colors: [{ color_temp_kelvin: 2200 }, { hs_color: [28, 85] }, { rgb_color: [255, 60, 0] }, { hs_color: [210, 60] }] } } })}
      .preview=${async (p: string, b: string, level: unknown) => console.log("preview", p, b, JSON.stringify(level))}
      live
      @save=${(e: CustomEvent) => console.log("save", e.detail)}
      @close=${() => { console.log("close"); this.closed = true; this.requestUpdate(); }}></yaac-scene-window>`;
  }
  protected firstUpdated(): void {
    const win = this.renderRoot.querySelector("yaac-scene-window")!;
    (window as unknown as { sceneWin: unknown }).sceneWin = win;
    const scene = Number(params.get("scene"));
    if (scene) void win.updateComplete.then(() => ((win as unknown as { selId: number }).selId = scene));
  }
}
customElements.define("yaac-dev-host", DevHost);
const host = document.createElement("yaac-dev-host");
const theme = params.get("theme");
if (theme === "dark") host.setAttribute("theme", "dark");
document.body.append(host);
