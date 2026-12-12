/** Pan/zoom state: screen = world * scale + offset. */

export const MIN_SCALE = 0.2;
export const MAX_SCALE = 4;

export interface Point {
  x: number;
  y: number;
}

export class Viewport {
  constructor(
    public x = 0,
    public y = 0,
    public scale = 1,
  ) {}

  toWorld(p: Point): Point {
    return { x: (p.x - this.x) / this.scale, y: (p.y - this.y) / this.scale };
  }

  toScreen(p: Point): Point {
    return { x: p.x * this.scale + this.x, y: p.y * this.scale + this.y };
  }

  pan(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }

  /** Zoom by ``factor`` keeping the world point under ``screen`` fixed. */
  zoomAt(screen: Point, factor: number): void {
    const world = this.toWorld(screen);
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, this.scale * factor));
    this.x = screen.x - world.x * this.scale;
    this.y = screen.y - world.y * this.scale;
  }

  /**
   * Fit a world rectangle into a screen area with a margin. With ``minScale`` (small screens) the
   * zoom does not drop below it: the plan is shown readable from its top-left corner (the axis
   * that fits stays centred) and the rest is reached by panning. Returns whether the plan is
   * shown cut (false = the whole plan is visible).
   */
  fit(rect: { x: number; y: number; w: number; h: number }, width: number, height: number, margin = 40, minScale = 0): boolean {
    if (rect.w <= 0 || rect.h <= 0) {
      this.x = margin - rect.x;
      this.y = margin - rect.y;
      this.scale = 1;
      return false;
    }
    const sw = (width - 2 * margin) / rect.w;
    const sh = (height - 2 * margin) / rect.h;
    const whole = Math.min(sw, sh);
    // too small to read: fill the axis that fits better (at least minScale, at most 100 %)
    const cut = whole < minScale;
    const s = cut ? Math.min(1, Math.max(minScale, Math.max(sw, sh))) : whole;
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(s, 1.5)));
    const place = (size: number, start: number, len: number) =>
      len * this.scale <= size - 2 * margin || !cut ? (size - len * this.scale) / 2 - start * this.scale : margin - start * this.scale;
    this.x = place(width, rect.x, rect.w);
    this.y = place(height, rect.y, rect.h);
    return cut && (rect.w * this.scale > width - 2 * margin + 0.5 || rect.h * this.scale > height - 2 * margin + 0.5);
  }

  /** Centre a world rectangle in a screen area; the zoom stays (at least ``minScale``, so a far-out view zooms in). */
  centerOn(rect: { x: number; y: number; w: number; h: number }, width: number, height: number, minScale = 0.6): void {
    this.scale = Math.min(MAX_SCALE, Math.max(this.scale, minScale));
    this.x = width / 2 - (rect.x + rect.w / 2) * this.scale;
    this.y = height / 2 - (rect.y + rect.h / 2) * this.scale;
  }

  get transform(): string {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
