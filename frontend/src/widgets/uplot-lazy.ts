/** Lazy loading of uPlot (own chunk) and the shared series colours of the chart widgets. */
import type uPlotType from "uplot";

export type UPlot = typeof uPlotType;
let lib: Promise<{ uPlot: UPlot; css: string }> | null = null;

export function loadUplot(): Promise<{ uPlot: UPlot; css: string }> {
  lib ??= Promise.all([import("uplot"), import("uplot/dist/uPlot.min.css?inline")]).then(([m, c]) => ({
    uPlot: ((m as unknown as { default?: UPlot }).default ?? m) as UPlot,
    css: (c as { default: string }).default,
  }));
  return lib;
}

/** Series colours (readable on light and dark backgrounds). */
export const PALETTE = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"];
