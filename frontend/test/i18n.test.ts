import { afterEach, describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { lang, localizeCatalog, setLang, t } from "../src/i18n";
import { DE } from "../src/i18n-de";

/** Source texts of src/ (Vite glob, so no Node types are needed). */
const SOURCES = (import.meta as unknown as { glob(p: string, o: object): Record<string, string> }).glob("../src/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** String literals passed to t(…) in src/ (i18n.ts itself only documents the call). */
function keys(): Set<string> {
  const out = new Set<string>();
  for (const [file, s] of Object.entries(SOURCES)) {
    if (file.endsWith("/i18n.ts")) continue;
    // keys never contain quotes or backslashes
    for (const m of s.matchAll(/\bt\("([^"]*)"/g)) out.add(m[1]);
  }
  return out;
}

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(() => setLang("en"));

describe("i18n", () => {
  it("maps the HA language to en/de", () => {
    setLang("de-AT");
    expect(lang()).toBe("de");
    expect(setLang("fr")).toBe(true);
    expect(lang()).toBe("en");
    expect(setLang(undefined)).toBe(false);
  });

  it("translates with placeholders and falls back to English", () => {
    expect(t("{n} blocks", { n: 3 })).toBe("3 blocks");
    setLang("de");
    expect(t("{n} blocks", { n: 3 })).toBe("3 Bausteine");
    expect(t("not in the dictionary")).toBe("not in the dictionary");
  });

  it("has a German entry with the same placeholders for every t() literal", () => {
    const found = keys();
    expect(found.size).toBeGreaterThan(150);
    const missing = [...found].filter((k) => !(k in DE));
    expect(missing).toEqual([]);
    for (const [en, de] of Object.entries(DE)) expect(vars(de), en).toEqual(vars(en));
  });

  it("localizes the catalog and can switch back", () => {
    const de = localizeCatalog(CATALOG, "de");
    const ton = de.find((e) => e.type === "TON")!;
    expect(ton.title).toBe("Einschaltverzögerung");
    expect(localizeCatalog(de, "en").find((e) => e.type === "TON")!.title).toBe("On delay");
  });
});
