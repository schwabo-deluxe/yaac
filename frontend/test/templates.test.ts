import { afterEach, describe, expect, it } from "vitest";
import { BUILTIN_SNIPPETS, CATALOG, MockApi } from "../src/api/mock";
import { localizeSnippets, setLang } from "../src/i18n";
import { Editor } from "../src/model/editor";
import { countMissingEntities, missingEntity } from "../src/model/params";
import { catalogMap } from "../src/model/plan-model";
import { emptyPlan } from "../src/model/types";
import { entryOf } from "../src/model/code-block";

const cat = catalogMap(CATALOG);

afterEach(() => setLang("en"));

describe("built-in templates", () => {
  it("are loaded as read-only builtin_* snippets", async () => {
    expect(BUILTIN_SNIPPETS.map((s) => s.id)).toContain("builtin_presence");
    const api = new MockApi();
    const list = await api.snippets();
    expect(list.filter((s) => s.builtin)).toHaveLength(BUILTIN_SNIPPETS.length);
    await expect(api.deleteSnippet("builtin_presence")).rejects.toThrow();
    await expect(api.saveSnippet(BUILTIN_SNIPPETS[0])).rejects.toThrow();
  });

  it("use only known block types and ports", () => {
    for (const s of BUILTIN_SNIPPETS) {
      for (const b of s.blocks) expect(cat.has(b.type), `${s.id}/${b.type}`).toBe(true);
      const byId = new Map(s.blocks.map((b) => [b.id, b]));
      for (const w of s.wires) {
        const src = byId.get(w.from[0])!;
        const entry = entryOf(cat, src)!; // PY: ports from its params
        expect(entry.outputs, `${s.id} ${w.from}`).toHaveProperty(w.from[1]);
      }
    }
  });

  it("localize name, description and comments, and switch back", () => {
    const de = localizeSnippets(BUILTIN_SNIPPETS, "de");
    const p = de.find((s) => s.id === "builtin_presence")!;
    expect(p.name).toBe("Anwesenheit → Komfort/Eco");
    expect(p.blocks.find((b) => b.id === "run")!.comment).toMatch(/Nachlauf/);
    const en = localizeSnippets(de, "en").find((s) => s.id === "builtin_presence")!;
    expect(en.name).toBe("Presence → comfort/eco");
    expect(en.blocks.find((b) => b.id === "run")!.comment).toMatch(/Run-on/);
  });

  it("window templates expose 'window open' as 0/1 sensor, name localized", () => {
    for (const id of ["builtin_window_detect", "builtin_window_detect_rh", "builtin_window_setback"]) {
      const k = (l: "de" | "en") => localizeSnippets(BUILTIN_SNIPPETS, l).find((s) => s.id === id)!.blocks.find((b) => b.id === "k")!;
      expect(k("de").type).toBe("B2R");
      expect(k("de").expose).toEqual({ OUT: { name: "Fenster offen", unit: "" } });
      expect(localizeSnippets(localizeSnippets(BUILTIN_SNIPPETS, "de"), "en").find((s) => s.id === id)!.blocks.find((b) => b.id === "k")!.expose)
        .toEqual({ OUT: { name: "Window open", unit: "" } });
    }
  });

  it("localize parameters (PY port descriptions, push texts) and switch back", () => {
    const blind = (l: "de" | "en", list = BUILTIN_SNIPPETS) =>
      localizeSnippets(list, l).find((s) => s.id === "builtin_blind_auto")!.blocks.find((b) => b.id === "blind")!;
    const de = blind("de");
    const ports = de.params.ports as { in: { name: string; desc: string }[] };
    expect(ports.in.find((p) => p.name === "override")!.desc).toMatch(/^Einstellungen nur dieser Jalousie/);
    expect((de.params.texts as { title: string }).title).toBe("Jalousie");
    expect(de.params.window).toBe(1);
    const en = blind("en", localizeSnippets(BUILTIN_SNIPPETS, "de"));
    expect((en.params.ports as { in: { name: string; desc: string }[] }).in.find((p) => p.name === "override")!.desc).toMatch(/^Settings of this blind only/);
    expect((en.params.texts as { title: string }).title).toBe("Blind");
    expect(entryOf(cat, de)!.port_desc!.override).toMatch(/^Einstellungen nur dieser Jalousie/);
  });

  it("leave user snippets without i18n untouched", () => {
    const own = { id: "snip_x", name: "Mein", blocks: [], wires: [] };
    expect(localizeSnippets([own], "de")[0]).toBe(own);
  });

  it("insert with entity blocks marked as missing", () => {
    const ed = new Editor(emptyPlan("p", "P"), cat);
    const snip = localizeSnippets(BUILTIN_SNIPPETS, "de").find((s) => s.id === "builtin_ventilation")!;
    const ids = ed.insertSnippet(snip);
    expect(ids).toHaveLength(snip.blocks.length);
    const blocks = ids.map((id) => ed.model.block(id)!);
    expect(countMissingEntities(blocks, cat)).toBe(5);
    expect(blocks.some((b) => b.comment === "Taupunkt innen minus außen")).toBe(true);
    const inp = blocks.find((b) => b.type === "IN_REAL")!;
    expect(missingEntity(inp, cat.get("IN_REAL"))).toBe(true);
    expect(missingEntity({ ...inp, params: { ...inp.params, entity_id: "sensor.t" } }, cat.get("IN_REAL"))).toBe(false);
    expect(missingEntity(blocks.find((b) => b.type === "SUB")!, cat.get("SUB"))).toBe(false);
  });

  it("library: templates section collapsed by default, own snippets separate", async () => {
    const { COLLAPSED_BY_DEFAULT, splitSnippets } = await import("../src/canvas/yaac-library");
    expect(COLLAPSED_BY_DEFAULT).toContain("templates");
    const own = { id: "snip_a", name: "Lüftung Keller", blocks: [], wires: [] };
    const { templates, own: mine } = splitSnippets([...BUILTIN_SNIPPETS, own], "");
    expect(templates).toHaveLength(BUILTIN_SNIPPETS.length);
    expect(mine).toEqual([own]);
    expect(splitSnippets([...BUILTIN_SNIPPETS, own], "dew point").templates.map((s) => s.id)).toEqual(["builtin_ventilation"]);
  });
});
