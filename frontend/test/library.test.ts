import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { groupCatalog } from "../src/canvas/yaac-library";
import { localizeCatalog, setLang } from "../src/i18n";

describe("library grouping", () => {
  it("groups by category in fixed order and filters by English and German text", () => {
    const groups = groupCatalog(CATALOG);
    expect(groups[0][0]).toBe("io");
    expect(groups.flatMap(([, l]) => l)).toHaveLength(CATALOG.length);
    const hits = groupCatalog(CATALOG, "delay").flatMap(([, l]) => l.map((e) => e.type));
    expect(hits).toEqual(expect.arrayContaining(["TON", "TOF"]));
    setLang("de");
    const de = groupCatalog(localizeCatalog(CATALOG), "verzögerung").flatMap(([, l]) => l.map((e) => e.type));
    setLang("en");
    expect(de).toEqual(expect.arrayContaining(["TON", "TOF", "PT1"]));
    expect(groupCatalog(CATALOG, "xyz123")).toEqual([]);
  });
});

describe("library sections", () => {
  it("has basic and advanced math, advanced collapsed unless searching", async () => {
    const { COLLAPSED_BY_DEFAULT, isCollapsed } = await import("../src/canvas/yaac-library");
    const cats = groupCatalog(CATALOG).map(([c]) => c);
    expect(cats).toEqual(expect.arrayContaining(["math", "math_adv"]));
    const shut = new Set(COLLAPSED_BY_DEFAULT);
    expect(isCollapsed("math_adv", shut, "")).toBe(true);
    expect(isCollapsed("math_adv", shut, "root")).toBe(false);
    expect(isCollapsed("math", shut, "")).toBe(false);
    expect(groupCatalog(CATALOG, "dew point").map(([c]) => c)).toEqual(["math_adv"]);
  });
});
