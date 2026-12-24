/** A number typed into a field that is applied while typing: only a complete value inside the limits counts, anything else waits for Enter / leaving the field. */
export function typedNumber(text: string, min?: number, max?: number): number | null {
  const s = text.trim();
  if (s === "") return null;
  const v = Number(s);
  if (!Number.isFinite(v)) return null;
  if (min !== undefined && v < min) return null;
  if (max !== undefined && v > max) return null;
  return v;
}
