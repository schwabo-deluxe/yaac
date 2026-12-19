/** SCHEDULE program text <-> table rows ("Mo-Fr 06:30=21; 22:00=18"). Same format as engine/calendar.py. */

export interface ProgramRow {
  days: string;
  time: string;
  value: string;
}

export function parseProgram(text: string): ProgramRow[] {
  return text
    .split(/[;\n]/)
    .map((e) => e.trim())
    .filter(Boolean)
    .map((e) => {
      const [left, value = ""] = e.split("=", 2);
      const parts = left.trim().split(/\s+/);
      const time = parts.pop() ?? "";
      return { days: parts.join(" "), time, value: value.trim() };
    });
}

/** Sorted by time (unless ``sort`` is off, used while typing); rows without time are dropped. */
export function formatProgram(rows: ProgramRow[], sort = true): string {
  return rows
    .filter((r) => r.time.trim())
    .map((r) => ({ ...r, key: minutes(r.time) }))
    .sort((a, b) => (sort ? a.key - b.key : 0))
    .map((r) => `${r.days.trim() ? `${r.days.trim()} ` : ""}${r.time.trim()}=${r.value.trim() || "0"}`)
    .join("; ");
}

function minutes(t: string): number {
  const [h, m = "0"] = t.split(":");
  const v = Number(h) * 60 + Number(m);
  return Number.isFinite(v) ? v : 9999;
}

/** The stored text in time order (applied when the dialog is confirmed, rows stay where they are while typing). */
export function sortProgram(text: string): string {
  return formatProgram(parseProgram(text));
}

/** Quick picks for the day field (text as the engine reads it). */
export const DAY_PRESETS: { label: string; days: string }[] = [
  { label: "Mo-Fr", days: "Mo-Fr" },
  { label: "Sa-So", days: "Sa-So" },
  { label: "daily", days: "" },
];

/** Value of the row as On/Off hint: "1"/"0" (and on/off/true/false), else null. */
export function valueHint(value: string): "on" | "off" | null {
  const v = value.trim().toLowerCase();
  if (v === "1" || v === "on" || v === "true") return "on";
  if (v === "0" || v === "off" || v === "false") return "off";
  return null;
}

/** "6:30" -> "06:30" for <input type=time>; null when the text is not a plain HH:MM time. */
export function timeInputValue(time: string): string | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}
