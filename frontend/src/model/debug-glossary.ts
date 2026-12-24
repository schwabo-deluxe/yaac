/** One-line explanations of terms the debug view shows in names and reason texts (tooltip of the row label / the reason). */
import { t } from "../i18n";

interface Term {
  /** Matches the term in the English or German text. */
  re: RegExp;
  /** English original of the explanation (translated with ``t`` when shown). */
  text: string;
}

export const GLOSSARY: Term[] = [
  { re: /sprungtest|step test/i, text: "Step test: the valve is opened for a set time to measure how fast the room and the floor warm up." },
  { re: /handfahrt|manual move/i, text: "Manual move: the blind was moved by hand (switch, app or its own button), not by the automation." },
  { re: /abendfrage|evening question/i, text: "Evening question: in the evening YAAC asks by push message whether the blinds should close for privacy." },
  { re: /heimkehr im dunkeln|coming home in the dark|home in the dark/i, text: "Coming home in the dark: someone arrived after dark, so the blinds close for privacy." },
  { re: /änderungszähler|change counter/i, text: "Change counter: goes up by one every time the house mode changes." },
  { re: /fehler des raummodells|room model error|anpassungsfehler|fit error/i, text: "Room model error: how far the fitted room model is off from the measured temperatures (smaller is better)." },
  { re: /wirksame anforderungen|requests in effect/i, text: "Requests in effect: the requests that decide what the lamp does now; the one with the highest priority wins." },
  { re: /(^|[\s·])(basis|base)(\s|$|·)/i, text: "Base: the state of the lamp before any request, what it returns to when no request is left." },
];

/** The explanations of every term found in ``texts`` (translated, each once). */
export function glossaryFor(...texts: (string | null | undefined)[]): string[] {
  const hay = texts.filter(Boolean).join("\n");
  if (!hay) return [];
  return GLOSSARY.filter((g) => g.re.test(hay)).map((g) => t(g.text));
}

export const GLOSSARY_TEXTS: string[] = GLOSSARY.map((g) => g.text);
