/**
 * UI language: English is primary (the text in the code), German secondary (``i18n-de.ts``).
 *
 * ``t("English text {n}", { n })`` returns the text in the current language; unknown keys fall
 * back to English. The language follows the Home Assistant user language (``hass.language``).
 * A Vitest test checks that every ``t("…")`` literal in ``src/`` has a German entry.
 */

import type { BlockData, CatalogEntry, CfgSchema, CfgTexts, SnippetData, Value } from "./model/types";
import { DE } from "./i18n-de";
import { withSettingLabels } from "./model/cfg";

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

/**
 * Touch wording: hints written for the mouse ("double-click", "Alt+drag") say "double-tap" and
 * drop the keyboard shortcuts on a touch screen. Pure, takes the already translated text.
 */
export function touchWords(s: string): string {
  return s
    .replace(/\s*[·,]?\s*Alt\+(?:drag|Ziehen)[^·;)]*/g, "")
    .replace(/Doppelklick/g, "Doppeltippen")
    .replace(/Rechtsklick/g, "Lang drücken")
    .replace(/Klick auf/g, "Tippen auf")
    .replace(/Klick(en)?:/g, "Tippen:")
    .replace(/double-click/g, "double-tap")
    .replace(/Double-click/g, "Double-tap")
    .replace(/right-click/g, "long-press")
    .replace(/click target/g, "tap target")
    .replace(/Click:/g, "Tap:");
}

let coarse: boolean | null = null;
/** The main pointer is a finger (phone, tablet); false without a browser (tests). */
function isCoarse(): boolean {
  coarse ??= typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  return coarse;
}

/** Translate ``text`` (the English original) and fill ``{name}`` placeholders. */
export function t(text: string, vars?: Record<string, string | number>): string {
  let s = current === "de" ? (DE[text] ?? text) : text;
  if (isCoarse() && /click|Klick|Alt\+|Doppel/i.test(s)) s = touchWords(s);
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}

/** Locale for number formatting. */
export function locale(): string {
  return current === "de" ? "de-DE" : "en-US";
}

/** The English originals of the parameters any language of ``s`` translates. */
function originalParams(s: SnippetData): Record<string, Record<string, Value>> {
  const out: Record<string, Record<string, Value>> = {};
  for (const tr of Object.values(s.i18n ?? {})) {
    for (const [id, p] of Object.entries(tr.params ?? {})) {
      const b = s.blocks.find((x) => x.id === id);
      if (!b) continue;
      for (const k of Object.keys(p)) (out[id] ??= {})[k] = b.params[k];
    }
  }
  return out;
}

/**
 * Snippet texts (name, description, block comments, translated parameters) in the current language. Like the catalog,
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
      params: originalParams(s),
    };
    const tr = l === "en" ? undefined : s.i18n[l];
    const comments = { ...en.comments, ...(tr?.comments ?? {}) };
    const names = { ...en.expose, ...(tr?.expose ?? {}) };
    const params = (b: BlockData): BlockData => {
      const p = { ...en.params?.[b.id], ...tr?.params?.[b.id] };
      return Object.keys(p).length ? { ...b, params: { ...b.params, ...p } } : b;
    };
    const exposed = (b: BlockData): BlockData => {
      if (!b.expose || !names[b.id]) return b;
      const expose = Object.fromEntries(Object.entries(b.expose).map(([port, m]) => [port, { ...m, name: names[b.id] }]));
      return { ...b, expose };
    };
    return {
      ...s,
      name: tr?.name || en.name || s.name,
      desc: tr?.desc || en.desc,
      blocks: s.blocks.map((b) => params(exposed(comments[b.id] ? { ...b, comment: comments[b.id] } : b))),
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
  return withSettingLabels(entries.map((e) => {
    const en = e.i18n?.en ?? { title: e.title, desc: e.desc, port_desc: e.port_desc, ...(e.labels ? { labels: e.labels } : {}) };
    const tr = l === "en" ? undefined : e.i18n?.[l];
    return {
      ...e,
      title: tr?.title || en.title,
      desc: tr?.desc || en.desc,
      port_desc: { ...en.port_desc, ...(tr?.port_desc ?? {}) },
      // (labels set by a former call for a block that reads settings are not its own: back to the original)
      ...(e.cfg || e.param_names
        ? { labels: e.param_names ? { ...(e.param_names.en ?? {}), ...(e.param_names[l] ?? {}), ...(en.labels ?? {}) } : en.labels }
        : {}),
      i18n: { ...e.i18n, en },
      ...(e.schemas ? { schemas: localizeSchemas(e.schemas, l) } : {}),
    };
  }));
}

/** Settings block kinds: texts in ``l`` (missing ones in English); ``i18n.en`` keeps the original. */
function localizeSchemas(schemas: Record<string, CfgSchema>, l: Lang): Record<string, CfgSchema> {
  return Object.fromEntries(
    Object.entries(schemas).map(([kind, s]) => {
      const en = s.i18n?.en ?? s.texts;
      const tr = l === "en" ? undefined : s.i18n?.[l];
      const texts: CfgTexts = tr
        ? {
            ...en,
            ...tr,
            groups: { ...en.groups, ...tr.groups },
            presets: { ...en.presets, ...tr.presets },
            fields: { ...en.fields, ...tr.fields },
            names: { ...en.names, ...tr.names },
          }
        : en;
      return [kind, { ...s, texts, i18n: { ...s.i18n, en } }];
    }),
  );
}

const SERVER_TEXTS: [RegExp, (g: Record<string, string>) => string][] = [
  // simulation and backtest (yaac/sim/*, yaac/replay)
  [/^the simulation has ended$/, () => t("the simulation has ended")],
  [/^at most (?<n>\d+) simulations at a time$/, (g) => t("at most {n} simulations at a time", g)],
  [/^the start must be in the past$/, () => t("The start must be in the past")],
  [/^the start can be at most 31 days back$/, () => t("The start can be at most 31 days back")],
  [/^unknown simulation session$/, () => t("unknown simulation session")],
  [/^simulation is closed$/, () => t("the simulation has ended")],
  [/^speed must be one of (?<list>[\d, ]+)$/, (g) => t("speed must be one of {list}", g)],
  [/^jump must be between 0 and (?<s>\d+) s$/, (g) => t("jump must be between 0 and {s} s", g)],
  [/^(?<id>\S+) is not an input block$/, (g) => t("{id} is not an input block", g)],
  [/^not input blocks: (?<ids>.+)$/, (g) => t("not input blocks: {ids}", g)],
  [/^unknown block (?<id>\S+)$/, (g) => t("unknown block {id}", g)],
  [/^(?<key>\S+) is not an output$/, (g) => t("{key} is not an output", g)],
  [/^(?<id>\S+): ports change, restart needed$/, (g) => t("{id}: ports change, restart needed", g)],
  [/^a signal must be an object or null$/, () => t("a signal must be an object or null")],
  [/^bad value (?<value>.+) for (?<type>\w+): (?<why>.*)$/, (g) => t("bad value {value} for {type}: {why}", g)],
  [/^replay span is limited to 31 days$/, () => t("the span is limited to 31 days")],
  [/^t1 must be after t0$/, () => t("the end must be after the start")],
  [/^the states of the running plan need a start from now$/, () => t("the states of the running plan need a start from now")],
  [/^plan (?<id>\S+) is not running$/, (g) => t("plan {id} is not running", g)],
  [/^unknown scenario (?<name>.+)$/, (g) => t("unknown scenario {name}", g)],
  [/^scenario (?<name>.+): name used twice$/, (g) => t("scenario {name}: name used twice", g)],
  [/^block '(?<id>[^']+)': step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (g) => t("{id}: step_s must be at least {min} s (empty = automatic)", g)],
  [/^(?<id>\S+): step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (g) => t("{id}: step_s must be at least {min} s (empty = automatic)", g)],
  [
    /^write-back loop on (?<entity>\S+)$/,
    (g) => t("write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant", g),
  ],
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => t('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan'),
  ],
  [/^Python code blocks are disabled$/, () => t("Python code blocks are disabled")],
  // plan warnings (engine/manager.py _warnings, engine/plan_checks.py)
  [/^(?<id>\S+): no entity$/, (g) => t("{id}: no entity", g)],
  [/^(?<id>\S+): no action$/, (g) => t("{id}: no action", g)],
  [/^(?<id>\S+): action without entity blocked \(dev mode\)$/, (g) => t("{id}: action without entity blocked (dev mode)", g)],
  [/^(?<id>\S+): action of another domain blocked \(dev mode\)$/, (g) => t("{id}: action of another domain blocked (dev mode)", g)],
  [/^(?<id>\S+): blocked \(dev mode: no network, MQTT only to yaac_test\/ topics\)$/, (g) => t("{id}: blocked (dev mode: no network, MQTT only to yaac_test/ topics)", g)],
  [/^(?<id>\S+): blocked \(dev mode: pollers only GET\)$/, (g) => t("{id}: blocked (dev mode: pollers only GET)", g)],
  [/^(?<id>\S+): (?<entity>\S+) blocked \(dev mode: only \*\.yaac_test_\*\)$/, (g) => t("{id}: {entity} blocked (dev mode: only *.yaac_test_*)", g)],
  [/^(?<id>\S+): (?<entity>\S+) is input and output \(loop via HA\)$/, (g) => t("{id}: {entity} is input and output (loop via HA)", g)],
  [
    /^(?<id>\S+): (?<entity>\S+) is a switch without fallback and on_stop: it keeps its state when the plan stops or its source fails$/,
    (g) => t("{id}: {entity} is a switch without fallback and on_stop: it keeps its state when the plan stops or its source fails", g),
  ],
  [/^(?<id>\S+): (?<entity>\S+) is also written by (?<others>.+)$/, (g) => t("{id}: {entity} is also written by {others}", g)],
  [/^(?<id>\S+): no REF_OUT named '(?<name>[^']*)'$/, (g) => t("{id}: no REF_OUT named {name}", g)],
  [
    /^(?<id>\S+): REF_OUT '(?<name>[^']*)' is in plan '(?<plan>[^']*)', which is not running$/,
    (g) => t("{id}: REF_OUT {name} is in plan {plan}, which is not running", g),
  ],
  [
    /^(?<id>\S+): nobody receives message channel '(?<name>[^']*)' \(no running plan has a message channel input with that name\): the messages are lost$/,
    (g) => t("{id}: nobody receives message channel {name} (no running plan has a message channel input with that name): the messages are lost", g),
  ],
  [
    /^(?<id>\S+): manual value on(?: since (?<when>.+? UTC))?, (?:ends after (?<h>[\d.]+) h|never ends \(hand_max_h 0\))$/,
    (g) =>
      `${t("{id}: manual value on", g)}${g.when ? ` ${t("since {when}", g)}` : ""}, ${
        g.h ? t("ends after {h} h", g) : t("never ends (hand_max_h 0)")
      }`,
  ],
  [
    /^(?<dst>\S+): wire from (?<src>\S+) crosses sheets \('(?<a>[^']*)' -> '(?<b>[^']*)'\) and is not drawn; use a jump mark pair \(JUMP_OUT \/ JUMP_IN\)$/,
    (g) => t("{dst}: wire from {src} crosses sheets ({a} -> {b}) and is not drawn; use a jump mark pair (JUMP_OUT / JUMP_IN)", g),
  ],
  [
    /^(?<id>\S+): the rounding or deadband behind OUT can move the value by up to (?<worst>\S+), which is above tol (?<tol>\S+): the echo can start a manual pause by itself\. Raise tol above it or use a finer step$/,
    (g) =>
      t("{id}: the rounding or deadband behind OUT can move the value by up to {worst}, which is above tol {tol}: the echo can start a manual pause by itself. Raise tol above it or use a finer step", g),
  ],
  [
    /^(?<id>\S+): (?<type>\w+) (?<bid>\S+) changes the value behind OUT and FREEZE is not wired: the change can look like a manual one$/,
    (g) => t("{id}: {type} {bid} changes the value behind OUT and FREEZE is not wired: the change can look like a manual one", g),
  ],
  [
    /^(?<id>\S+): ACT reads (?<act>\S+) but the output behind OUT writes (?<written>.+): the manual change is compared with another value$/,
    (g) => t("{id}: ACT reads {act} but the output behind OUT writes {written}: the manual change is compared with another value", g),
  ],
  [
    /^(?<id>\S+): SP should be the value at the input of (?<out>\S+) \(the value written to (?<act>\S+)\), not another source: own writes would count as manual changes$/,
    (g) => t("{id}: SP should be the value at the input of {out} (the value written to {act}), not another source: own writes would count as manual changes", g),
  ],
  [
    /^(?<id>\S+): only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it$/,
    (g) => t("{id}: only jump marks read this input: use an IN block with the same entity on each sheet instead of relaying it", g),
  ],
  // jump marks (engine/jumps.py)
  [/^block '(?<id>[^']+)': jump mark without a name$/, (g) => t("{id}: jump mark without a name", g)],
  [/^jump mark '(?<name>[^']+)' has more than one source: (?<ids>.+)$/, (g) => t("jump mark {name} has more than one source: {ids}", g)],
  [/^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' has no source in this plan$/, (g) => t("{id}: jump mark {name} has no source in this plan", g)],
  [
    /^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' is (?<a>\w+), its source is (?<b>\w+)$/,
    (g) => t("{id}: jump mark {name} is {a}, its source is {b}", g),
  ],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (g) => t("line {n}: import is not allowed (needs the import option)", g)],
  [
    /^line (?<n>\d+): import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (g) => `${t("line {n}", g)}: ${t("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", g)}`,
  ],
  [
    /^import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (g) => t("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", g),
  ],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (g) => t("line {n}: loop limit: more than {loops} loop iterations and calls", g)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (g) => t("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", g),
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (g) => t("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", g),
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (g) => t("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", g),
  ],
];

/** A text from the server (validation, code check, block error) in the current language; unknown texts stay English. */
export function serverText(s: string): string {
  if (current === "en") return s;
  for (const [re, fn] of SERVER_TEXTS) {
    const m = re.exec(s);
    if (m) return fn(m.groups ?? {});
  }
  return s;
}
