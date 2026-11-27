/** Characteristic curve of the SCALE block (pure math for the dialog chart). */

export interface ScaleCfg {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  clamp: boolean;
}

/** Output for ``x`` exactly like the engine; null when IN_MIN == IN_MAX. */
export function scaleY(c: ScaleCfg, x: number): number | null {
  if (c.x0 === c.x1) return null;
  let y = c.y0 + ((x - c.x0) * (c.y1 - c.y0)) / (c.x1 - c.x0);
  if (c.clamp) y = Math.min(Math.max(y, Math.min(c.y0, c.y1)), Math.max(c.y0, c.y1));
  return y;
}

export interface View {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

/** Visible range: input range plus 25 % on each side (and ``extra`` x, e.g. the live value). */
export function scaleView(c: ScaleCfg, extra?: number): View {
  let lo = Math.min(c.x0, c.x1);
  let hi = Math.max(c.x0, c.x1);
  if (extra !== undefined && Number.isFinite(extra)) {
    lo = Math.min(lo, extra);
    hi = Math.max(hi, extra);
  }
  const span = hi - lo || Math.abs(lo) || 1;
  const xmin = lo - span * 0.25;
  const xmax = hi + span * 0.25;
  const ys = [xmin, xmax, c.x0, c.x1].map((x) => scaleY(c, x)).filter((y): y is number => y !== null);
  let ymin = Math.min(...ys, c.y0, c.y1);
  let ymax = Math.max(...ys, c.y0, c.y1);
  const ys_ = ymax - ymin || Math.abs(ymin) || 1;
  ymin -= ys_ * 0.1;
  ymax += ys_ * 0.1;
  return { xmin, xmax, ymin, ymax };
}

/** About ``n`` round tick values in [min, max]. */
export function niceTicks(min: number, max: number, n = 5): number[] {
  const raw = (max - min) / n;
  if (!(raw > 0) || !Number.isFinite(raw)) return [min];
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}
