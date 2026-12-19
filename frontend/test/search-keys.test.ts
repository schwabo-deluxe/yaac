import { describe, expect, it } from "vitest";
import { groupCatalog } from "../src/canvas/yaac-library";
import { fold, matchesSearch, SEARCH_KEYS } from "../src/model/search-keys";
import type { CatalogEntry } from "../src/model/types";

const e = (type: string, title: string, desc = ""): CatalogEntry => ({ type, symbol: type.slice(0, 3), title, desc, category: "timer" }) as unknown as CatalogEntry;
const sched = e("SCHEDULE", "Time schedule", "Switching points per weekday");

describe("palette search keywords", () => {
  it.each(["Wochen", "Wochenprogramm", "Zeitplan", "Schaltuhr", "Zeit", "Heizplan", "weekly", "schedule", "timer", "WOCHENPROGRAMM"])("finds the weekly program by %s", (q) => {
    expect(matchesSearch(sched, q)).toBe(true);
    expect(groupCatalog([sched], q)).toHaveLength(1);
  });
  it("folds case and diacritics", () => {
    expect(fold("Dämmerung ÜBER Straße")).toBe("daemmerung ueber strasse");
    expect(matchesSearch(e("SUN", "Sun"), "daemmerung")).toBe(true);
    expect(matchesSearch(e("SUN", "Sun"), "Dämmerung")).toBe(true);
  });
  it("every word must match", () => {
    expect(matchesSearch(sched, "wochen heizplan")).toBe(true);
    expect(matchesSearch(sched, "wochen xyz")).toBe(false);
    expect(matchesSearch(sched, "")).toBe(true);
  });
  it("covers common synonyms", () => {
    for (const [type, q] of [["LAMP", "Dimmer"], ["LAMP", "Licht"], ["HAND_OVERRIDE", "Fenster"], ["COVER", "Jalousie"], ["COVER", "Rollladen"], ["HOUSE_MODE", "Anwesenheit"]] as const)
      expect(matchesSearch(e(type, "x"), q), `${type} ${q}`).toBe(true);
  });
  it("only known-looking types", () => {
    for (const k of Object.keys(SEARCH_KEYS)) expect(k).toMatch(/^[A-Z][A-Z0-9_]*$/);
  });
});
