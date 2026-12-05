/** Duration input for time fields: "15m", "6,5h", "1h 30m" -> number in the field's unit. */

const SECONDS: Record<string, number> = { s: 1, min: 60, h: 3600, d: 86400, w: 604800 };
const SUFFIX: Record<string, number> = { s: 1, sec: 1, m: 60, min: 60, h: 3600, d: 86400, w: 604800 };

/** True when the unit of a field is a time unit we can convert into. */
export function isTimeUnit(unit: string | undefined): boolean {
  return !!unit && unit.trim() in SECONDS;
}

/**
 * Convert a duration text with unit suffixes into the field's unit.
 * Returns null when the text is not a suffixed duration (plain numbers stay with
 * parseNumber) or the unit is not a time unit.
 */
export function parseDuration(raw: string, unit: string | undefined): number | null {
  if (!isTimeUnit(unit)) return null;
  const s = raw.trim().toLowerCase().replace(/,/g, ".");
  if (!s) return null;
  const part = /(\d+\.?\d*|\.\d+)\s*(sec|min|s|m|h|d|w)(?![a-z])/y;
  let total = 0;
  let pos = 0;
  while (pos < s.length) {
    while (s[pos] === " ") pos++;
    part.lastIndex = pos;
    const m = part.exec(s);
    if (!m) return null;
    total += Number(m[1]) * SUFFIX[m[2]];
    pos = part.lastIndex;
  }
  if (!Number.isFinite(total)) return null;
  return Number((total / SECONDS[unit!.trim()]).toPrecision(10));
}
