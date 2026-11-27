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

  /** Fit a world rectangle into a screen area with a margin. */
  fit(rect: { x: number; y: number; w: number; h: number }, width: number, height: number, margin = 40): void {
    if (rect.w <= 0 || rect.h <= 0) {
      this.x = margin - rect.x;
      this.y = margin - rect.y;
      this.scale = 1;
      return;
    }
    const s = Math.min((width - 2 * margin) / rect.w, (height - 2 * margin) / rect.h);
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(s, 1.5)));
    this.x = (width - rect.w * this.scale) / 2 - rect.x * this.scale;
    this.y = (height - rect.h * this.scale) / 2 - rect.y * this.scale;
  }

  get transform(): string {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
