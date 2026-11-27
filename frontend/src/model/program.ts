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

/** Sorted by time; rows without time are dropped. */
export function formatProgram(rows: ProgramRow[]): string {
  return rows
    .filter((r) => r.time.trim())
    .map((r) => ({ ...r, key: minutes(r.time) }))
    .sort((a, b) => a.key - b.key)
    .map((r) => `${r.days.trim() ? `${r.days.trim()} ` : ""}${r.time.trim()}=${r.value.trim() || "0"}`)
    .join("; ");
}

function minutes(t: string): number {
  const [h, m = "0"] = t.split(":");
  const v = Number(h) * 60 + Number(m);
  return Number.isFinite(v) ? v : 9999;
}
