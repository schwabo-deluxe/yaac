/**
 * UI language: English is primary (the text in the code), German secondary (``i18n-de.ts``).
 *
 * ``t("English text {n}", { n })`` returns the text in the current language; unknown keys fall
 * back to English. The language follows the Home Assistant user language (``hass.language``).
 * A Vitest test checks that every ``t("…")`` literal in ``src/`` has a German entry.
 */

import type { BlockData, CatalogEntry, SnippetData } from "./model/types";
import { DE } from "./i18n-de";

export type Lang = "en" | "de";

let current: Lang = "en";

/** Map an HA language code to a supported language; returns true if it changed. */
export function setLang(code: string | undefined | null): boolean {
  const next: Lang = code?.toLowerCase().startsWith("de") ? "de" : "en";
  const changed = next !== current;
  current = next;
  return changed;
}

export function lang(): Lang {
  return current;
}

/** Translate ``text`` (the English original) and fill ``{name}`` placeholders. */
export function t(text: string, vars?: Record<string, string | number>): string {
  const s = current === "de" ? (DE[text] ?? text) : text;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}

/** Locale for number formatting. */
export function locale(): string {
  return current === "de" ? "de-DE" : "en-US";
}

/**
 * Snippet texts (name, description, block comments) in the current language. Like the catalog,
 * the English original is kept in ``i18n.en`` so the list can be localized again.
 */
export function localizeSnippets(list: SnippetData[], l: Lang = current): SnippetData[] {
  return list.map((s) => {
    if (!s.i18n) return s;
    const en = s.i18n.en ?? {
      name: s.name,
      desc: s.desc,
      comments: Object.fromEntries(s.blocks.filter((b) => b.comment).map((b) => [b.id, b.comment!])),
      expose: Object.fromEntries(
        s.blocks.filter((b) => b.expose && Object.keys(b.expose).length).map((b) => [b.id, Object.values(b.expose!)[0].name ?? ""]),
      ),
    };
    const tr = l === "en" ? undefined : s.i18n[l];
    const comments = { ...en.comments, ...(tr?.comments ?? {}) };
    const names = { ...en.expose, ...(tr?.expose ?? {}) };
    const exposed = (b: BlockData): BlockData => {
      if (!b.expose || !names[b.id]) return b;
      const expose = Object.fromEntries(Object.entries(b.expose).map(([port, m]) => [port, { ...m, name: names[b.id] }]));
      return { ...b, expose };
    };
    return {
      ...s,
      name: tr?.name || en.name || s.name,
      desc: tr?.desc || en.desc,
      blocks: s.blocks.map((b) => exposed(comments[b.id] ? { ...b, comment: comments[b.id] } : b)),
      i18n: { ...s.i18n, en },
    };
  });
}

/**
 * Catalog texts in the current language. The backend sends English in ``title``/``desc``/
 * ``port_desc`` and other languages in ``i18n``; the English original is kept in ``i18n.en`` so
 * the catalog can be localized again after a language change.
 */
export function localizeCatalog(entries: CatalogEntry[], l: Lang = current): CatalogEntry[] {
  return entries.map((e) => {
    const en = e.i18n?.en ?? { title: e.title, desc: e.desc, port_desc: e.port_desc };
    const tr = l === "en" ? undefined : e.i18n?.[l];
    return {
      ...e,
      title: tr?.title || en.title,
      desc: tr?.desc || en.desc,
      port_desc: { ...en.port_desc, ...(tr?.port_desc ?? {}) },
      i18n: { ...e.i18n, en },
    };
  });
}
