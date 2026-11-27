/** Block selection set (pure). */

export class Selection {
  ids = new Set<string>();

  has(id: string): boolean {
    return this.ids.has(id);
  }

  /** Click semantics: plain click selects only ``id`` unless it is already selected; additive toggles. */
  click(id: string, additive: boolean): void {
    if (additive) {
      if (this.ids.has(id)) this.ids.delete(id);
      else this.ids.add(id);
    } else if (!this.ids.has(id)) {
      this.ids = new Set([id]);
    }
  }

  set(ids: Iterable<string>, additive = false): void {
    this.ids = additive ? new Set([...this.ids, ...ids]) : new Set(ids);
  }

  clear(): void {
    this.ids.clear();
  }

  /** Drop ids that no longer exist (after undo/delete). */
  prune(existing: Iterable<string>): void {
    const keep = new Set(existing);
    for (const id of [...this.ids]) if (!keep.has(id)) this.ids.delete(id);
  }

  get size(): number {
    return this.ids.size;
  }

  list(): string[] {
    return [...this.ids];
  }
}
