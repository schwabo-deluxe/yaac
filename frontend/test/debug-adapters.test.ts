import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { ADAPTER_KINDS, blindRows, claimRows, handSummary, levelText, mgrSummary, type Claim, type LampState } from "../src/model/debug-adapters";

afterEach(() => setLang("en"));

const claim = (over: Partial<Claim>): Claim => ({ src: "s", kind: "auto", prio: 50, level: { bri: 50 }, state: "lost", ...over });

describe("claimRows", () => {
  const state: LampState = {
    claims: [
      claim({ src: "a", scene: "Low", prio: 10, state: "lost", reasons: ["lower_prio"] }),
      claim({ src: "b", scene: "Hi", prio: 90, state: "win", level: { bri: 80, ct: 2700 } }),
      claim({ src: "c", scene: "Mid", prio: 50, state: "suppressed", reasons: ["hand_pause", "yielded"] }),
      claim({ src: "central", kind: "central", prio: 100, level: null, state: "overridden" }),
      claim({ src: "d", scene: "Rel", prio: 70, state: "release", level: null }),
    ],
  };
  it("puts the winner first, then priority descending", () => {
    const rows = claimRows(state);
    expect(rows.map((r) => r.scene || r.source)).toEqual(["Hi", "Central", "Rel", "Mid", "Low"]);
    expect(rows[0]).toMatchObject({ state: "win", stateLabel: "Wins", kindLabel: "Automatic scene", levelText: "80 % · 2700 K" });
    expect(rows[0].css).toMatch(/^#/);
  });
  it("labels reasons, release rows and central claims", () => {
    const rows = claimRows(state);
    const mid = rows.find((r) => r.scene === "Mid")!;
    expect(mid.reasons).toEqual(["Hand pause: automatic claims wait until the room is empty", "Yielding manual scene (priority below 20)"]);
    expect(rows.find((r) => r.scene === "Rel")!.levelText).toBe("–");
    expect(rows.find((r) => r.kind === "central")!.source).toBe("Central");
  });
  it("translates", () => {
    setLang("de");
    const r = claimRows({ claims: [claim({ state: "win", reasons: ["lock"] })] })[0];
    expect(r.stateLabel).toBe("Gewinnt");
    expect(r.reasons).toEqual(["Zentrale Sperre"]);
  });
  it("handles no state", () => {
    expect(claimRows(null)).toEqual([]);
    expect(claimRows({})).toEqual([]);
  });
});

describe("levelText", () => {
  it("formats brightness and colour", () => {
    expect(levelText({ bri: 60, ct: 2700 })).toBe("60 % · 2700 K");
    expect(levelText({ bri: 10, hs: [120, 50] })).toBe("10 % · H 120 S 50");
    expect(levelText({ bri: 10, rgb: [255, 0, 0] })).toBe("10 % · rgb(255, 0, 0)");
    expect(levelText(null)).toBe("–");
  });
});

describe("mgrSummary", () => {
  it("summarises the scene manager and the lamp of the room", () => {
    const lamp: LampState = { owner: "mgr", claims: [claim({ state: "win", level: { bri: 40, ct: 3000 } })] };
    const s = mgrSummary(
      { scene: 2, manual: 3, auto: true, present: true, why_text: "by time", learned: { "1": { "light.a": { bri: 5 }, "light.b": { bri: 6, ct: 2700 } } },
        time_adapt: { "1": { "light.a": { scale: 0.8, col: null, learned: false } }, "2": { "light.b": { scale: 1.1, col: [1, 2], learned: true } } },
        scenes: { "1": { name: "Dawn", kind: "auto", prio: 10 }, "2": { name: "Evening", kind: "auto", prio: 50 }, "3": { name: "Cinema", kind: "manual", prio: 20 } } },
      lamp,
    );
    expect(s).toMatchObject({ sceneName: "Evening", kindLabel: "Automatic scene", manual: "Cinema", auto: true, present: true, why: "by time", learned: 2 });
    expect(s.scales).toEqual(["Dawn / light.a: Scale 80 %", "Evening / light.b: Scale 110 %"]);
    expect(s.learnedRows[1]).toMatchObject({ scene: "Dawn", lamp: "light.b", levelText: "6 % · 2700 K" });
    expect(s.adaptRows).toEqual([
      { scene: "Dawn", lamp: "light.a", scale: 0.8, col: false, learned: false },
      { scene: "Evening", lamp: "light.b", scale: 1.1, col: true, learned: true },
    ]);
    expect(s.lamp).toMatchObject({ owner: "mgr", levelText: "40 % · 3000 K" });
    expect(mgrSummary(null, null)).toMatchObject({ sceneName: "–", manual: null, learned: 0, lamp: null });
  });
});

describe("blindRows / handSummary", () => {
  it("lists the covers with layer and active flags", () => {
    const rows = blindRows({ covers: { a: { pos: 40, tilt: 50, layer: "shade", flags: { shade: true, wind: false, privacy_hand: true, tilted: true } }, b: {} } });
    expect(rows[0]).toMatchObject({ cover: "a", pos: 40, tilt: 50, layerLabel: "Shade", flags: ["Shade", "Privacy (by hand)"] });
    expect(rows[1]).toMatchObject({ cover: "b", pos: null, layerLabel: "–", flags: [] });
    setLang("de");
    expect(blindRows({ covers: { a: { layer: "protect" } } })[0].layerLabel).toBe("Schutz");
  });
  it("computes the remaining pause", () => {
    const s = handSummary({ phase: "paused", since: 1000, until: 1600 }, 1000);
    expect(s).toMatchObject({ phase: "paused", phaseLabel: "Hand pause", remainMin: 10 });
    expect(handSummary({ phase: "paused", until: 100 }, 1000).remainMin).toBe(0);
    expect(handSummary(null)).toMatchObject({ phase: "off", phaseLabel: "Off", remainMin: null });
  });
  it("knows the four adapter kinds", () => {
    expect(ADAPTER_KINDS).toEqual(["lamp", "scene_mgr", "blinds", "hand_override"]);
  });
});
