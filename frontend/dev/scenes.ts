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

const lampBlock = (id: string, lamp: string, name: string) => ({ id, type: "LAMP", x: 0, y: 0, params: { lamp, entity: `light.${lamp}` }, comment: name });
const plan: PlanData = {
  id: "room", name: "Living room", version: 3, mode: "event", cycle_ms: 1000, enabled: true, rev: 1,
  blocks: [lampBlock("l1", "floor", "Floor lamp"), lampBlock("l2", "table", "Table lamp"), lampBlock("l3", "ceiling", "Ceiling")],
  wires: [],
} as unknown as PlanData;

const SCENES = [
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

class DevHost extends LitElement {
  static styles = [themeStyles, css`:host { display: block; height: 100vh; background: var(--yaac-bg); }`];
  render() {
    const light = (bri: number, extra: Record<string, unknown>) => ({ state: "on", attributes: { brightness: Math.round(bri * 2.55), ...extra } });
    return html`<yaac-scene-window
      .scenes=${params.get("scenes") ?? JSON.stringify(SCENES)}
      .auto=${JSON.stringify({ present: 2, sleep: 0, guests: 2, away: 0, vacation: 0 })}
      .targets=${JSON.stringify([{ plan: "room", block: "l1" }, { plan: "room", block: "l2" }, { plan: "room", block: "l3" }])}
      .loadPlan=${async () => plan}
      .states=${{ "light.floor": light(45, { color_mode: "color_temp", color_temp_kelvin: 2500 }), "light.table": light(30, { color_mode: "hs", hs_color: [32, 70] }), "light.ceiling": { state: "off", attributes: {} } }}
      .regGet=${async () => ({ options: { light: { favorite_colors: [{ color_temp_kelvin: 2200 }, { hs_color: [28, 85] }, { rgb_color: [255, 60, 0] }, { hs_color: [210, 60] }] } } })}
      .preview=${async (p: string, b: string, level: unknown) => console.log("preview", p, b, JSON.stringify(level))}
      live
      @save=${(e: CustomEvent) => console.log("save", e.detail)}
      @close=${() => console.log("close")}></yaac-scene-window>`;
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
