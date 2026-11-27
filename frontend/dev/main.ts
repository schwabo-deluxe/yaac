/** Dev page: panel with mock backend, demo plans and an FPS meter. */

import { CATALOG, MockApi } from "../src/api/mock";
import { demoPlan } from "../src/model/demo";
import type { PlanData } from "../src/model/types";
import "../src/yaac-panel";
import type { YaacPanel } from "../src/yaac-panel";

const params = new URLSearchParams(location.search);
const count = Number(params.get("n") ?? 50);

const ramp: PlanData = {
  id: "example_ramp", name: "Beispiel: Rampe", version: 1, mode: "event", cycle_ms: 1000, enabled: false, rev: 1,
  blocks: [
    { id: "in", type: "IN_REAL", x: 40, y: 80, params: { entity_id: "input_number.yaac_test_in" } },
    { id: "ramp", type: "RAMP", x: 200, y: 80, params: {} },
    { id: "out", type: "OUT_REAL", x: 380, y: 80, params: { entity_id: "input_number.yaac_test_out" } },
  ],
  wires: [
    { from: ["in", "OUT"], to: ["ramp", "IN"] },
    { from: ["ramp", "OUT"], to: ["out", "IN"] },
  ],
};
const demo = { ...demoPlan(CATALOG, count), rev: 1 };

const theme = params.get("theme");
const themeParam = theme === "dark" || theme === "light" || theme === "auto" ? theme : null;

const api = new MockApi([demo, ramp]);
const panel = document.querySelector("yaac-panel") as YaacPanel;
panel.api = api;
if (themeParam) panel.themeMode = themeParam;
(window as unknown as { yaac: unknown }).yaac = { api, panel };

// FPS meter: frames rendered in the last second.
const fps = document.getElementById("fps")!;
let frames = 0;
let last = performance.now();
let worst = 0;
let prev = last;
function tick(now: number) {
  frames++;
  worst = Math.max(worst, now - prev);
  prev = now;
  if (now - last >= 1000) {
    fps.textContent = `${frames} fps · max ${worst.toFixed(0)} ms`;
    frames = 0;
    worst = 0;
    last = now;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
