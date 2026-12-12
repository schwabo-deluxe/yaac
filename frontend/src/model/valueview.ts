import { LIVE_TEXT } from "./live";
import type { PortType, Value } from "./types";

/** Longest value shown in the viewer (characters); longer ones are cut and flagged. */
export const VIEW_MAX = 100_000;

export interface ValueView {
  /** Text to show (DATA pretty-printed, TEXT as is, invalid as "?"). */
  text: string;
  /** DATA only: the text is valid JSON (false: raw fallback). */
  json: boolean;
  /** The text was cut to ``max`` characters. */
  cut: boolean;
}

/** Full text of a DATA/TEXT live value: DATA pretty-printed (strings holding JSON are parsed), TEXT unchanged. */
export function formatFull(v: Value | undefined, type: PortType, max = VIEW_MAX): ValueView {
  if (v === null || v === undefined) return { text: "?", json: false, cut: false };
  let text: string;
  let json = false;
  if (type === "TEXT") text = typeof v === "string" ? v : JSON.stringify(v);
  else {
    let data: unknown = v;
    if (typeof v === "string") {
      try {
        data = JSON.parse(v);
        json = true;
      } catch {
        data = undefined;
      }
    } else json = true;
    text = data === undefined ? String(v) : (JSON.stringify(data, null, 2) ?? String(v));
  }
  return text.length > max ? { text: text.slice(0, max), json, cut: true } : { text, json, cut: false };
}

/** The canvas chip of this value is cut with an ellipsis (a DATA/TEXT value longer than the chip). */
export function isClipped(v: Value | undefined, type: PortType | undefined): boolean {
  if (v === null || v === undefined || (type !== "TEXT" && type !== "DATA")) return false;
  if (typeof v === "boolean" || typeof v === "number") return false;
  const len = typeof v === "string" ? v.length + 2 : (JSON.stringify(v) ?? "").length;
  return len > LIVE_TEXT;
}
