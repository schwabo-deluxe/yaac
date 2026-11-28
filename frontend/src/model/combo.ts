/** Suggestion list of a free-text combobox (group names, reference names, attributes). Pure. */

/**
 * Options to show for ``query``. Until the user types (``typed`` false) every option is shown,
 * so an already chosen value does not hide the others. Matches starting with the query come
 * first; duplicates and empty entries are dropped.
 */
export function comboOptions(options: readonly string[], query: string, typed: boolean): string[] {
  const uniq = [...new Set(options.map((o) => o.trim()).filter(Boolean))];
  const q = query.trim().toLocaleLowerCase();
  if (!typed || !q) return uniq;
  const starts: string[] = [];
  const contains: string[] = [];
  for (const o of uniq) {
    const l = o.toLocaleLowerCase();
    if (l.startsWith(q)) starts.push(o);
    else if (l.includes(q)) contains.push(o);
  }
  return [...starts, ...contains];
}
