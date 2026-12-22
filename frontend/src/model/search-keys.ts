/** Palette search: synonyms per block type (EN + DE) and a case/diacritics-insensitive matcher. Pure, no DOM. */

import type { CatalogEntry } from "./types";

/** Extra search words per block type; the matcher also searches type, symbol, title, description. */
export const SEARCH_KEYS: Record<string, string> = {
  SCHEDULE: "weekly program weekly schedule timer time switch week plan heating program wochenprogramm wochenplan zeitplan zeitprogramm schaltuhr zeitschaltuhr heizplan heizprogramm heizzeiten woche zeit uhr",
  CLOCK: "time clock hour weekday uhr uhrzeit zeit wochentag stunde",
  TIME_WINDOW: "time window from to between zeitfenster zeit von bis uhrzeit",
  CALENDAR: "calendar appointment termin kalender zeitplan",
  DATE_PLAN: "calendar date event appointment schedule planner holiday vacation own calendar kalender termin termine datum veranstaltung ferien urlaub feiertag eigener kalender jahreskalender wiederholung",
  SUN: "sun sunrise sunset dusk dawn sonne sonnenaufgang sonnenuntergang daemmerung",
  LAMP: "light lamp dimmer dim brightness licht lampe leuchte dimmen helligkeit",
  LIGHT_CTRL: "light lamp dimmer brightness licht lampe dimmer helligkeit beleuchtung",
  LIGHT_SCENES: "light scene licht szene lichtszene stimmung",
  LIGHT_SCENE_MGR: "light scene licht szene lichtszene stimmung",
  IN_LIGHT: "light lamp dimmer licht lampe",
  RAMP: "dimmer dim fade ramp dimmen ueberblenden rampe",
  PT1: "smooth filter glaetten daempfen filter",
  HAND_OVERRIDE: "window manual hand override pause fenster hand manuell uebersteuern",
  HVAC_MODE: "window heating cooling mode fenster heizen kuehlen betriebsart",
  SETPOINT_MODE: "heating setpoint window fenster heizen sollwert",
  COVER: "blind shutter shade cover roller jalousie rollladen rolladen beschattung raffstore",
  COVER_STATE: "blind shutter shade cover jalousie rollladen rolladen position",
  BLINDS: "blind shutter shade jalousie rollladen rolladen raffstore beschattung",
  CENTRAL_SHADE: "blind shutter shade jalousie rollladen rolladen beschattung zentral",
  SHADE_LEARN: "blind shutter shade jalousie rollladen rolladen beschattung lernen",
  HOUSE_MODE: "presence away home vacation anwesenheit abwesend urlaub zuhause hausmodus",
  HOUSE_IN: "presence away home anwesenheit abwesend zuhause person",
  PID: "controller regulator heating regler heizung",
  PWM: "heating floor duty fussbodenheizung heizung",
  PREHEAT: "heating weekly program vorheizen aufheizen heizung wochenprogramm",
  CENTRAL_HEAT: "heating heizung zentral",
  HEAT_BOOST: "heating boost heizung",
  TON: "delay timer on einschaltverzoegerung verzoegerung timer",
  TOF: "delay timer off ausschaltverzoegerung nachlauf timer",
  TP: "pulse timer impuls timer nachlauf",
  RANDOM_SWITCH: "presence simulation random anwesenheitssimulation zufall",
  CONST: "constant fixed value konstante festwert",
  ASK: "question notification push frage nachricht benachrichtigung",
};

/** Lower case, German umlauts/sharp s folded, other diacritics dropped. */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** All searchable text of an entry, folded. */
export function searchText(e: Pick<CatalogEntry, "type" | "symbol" | "title" | "desc">, extra = ""): string {
  return fold(`${e.type} ${e.symbol ?? ""} ${e.title ?? ""} ${e.desc ?? ""} ${SEARCH_KEYS[e.type] ?? ""} ${extra}`);
}

/** Does every word of ``filter`` occur in the entry's text (or one of its keywords)? Empty filter matches. */
export function matchesSearch(e: Pick<CatalogEntry, "type" | "symbol" | "title" | "desc">, filter: string, extra = ""): boolean {
  const words = fold(filter).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = searchText(e, extra);
  return words.every((w) => text.includes(w));
}
