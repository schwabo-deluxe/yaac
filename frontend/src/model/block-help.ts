/**
 * Help view of a block ("?" in the block dialog): its inputs, outputs and parameters with their
 * descriptions, current values and defaults, in drawing order. Pure data; rendering is in the dialog.
 */

import { isBundle } from "./bundle";
import { inputsOf, portLabel } from "./geometry";
import { fieldApplies, formatValue, paramFields } from "./params";
import type { CatalogEntry, PortType, Value } from "./types";

export interface HelpPort {
  name: string;
  /** Shown name (area connection name of a block type, else the port name). */
  label: string;
  type: PortType;
  /** A DATA port that carries a bundle of named values (drawn in the bundle colour). */
  bundle: boolean;
  desc: string;
  /** Inputs: the constant used while the input is unwired (empty for wired inputs). */
  value: string;
  /** Inputs: the constant differs from the type default. */
  changed: boolean;
  wired: boolean;
}

export interface HelpParam {
  key: string;
  desc: string;
  value: string;
  def: string;
  unit: string;
  changed: boolean;
}

export interface BlockHelp {
  inputs: HelpPort[];
  outputs: HelpPort[];
  params: HelpParam[];
}

/** Rows of a block side by side: input i next to output i (``null`` pads the shorter side). */
export function helpRows(h: BlockHelp): [HelpPort | null, HelpPort | null][] {
  const n = Math.max(h.inputs.length, h.outputs.length);
  return Array.from({ length: n }, (_, i) => [h.inputs[i] ?? null, h.outputs[i] ?? null]);
}

/**
 * Help data of a block. ``entry`` is the instance entry (code blocks: ``codeEntry`` with the edited
 * ports), ``params`` the current values, ``wired`` the inputs driven by a wire.
 */
export function blockHelp(entry: CatalogEntry, params: Record<string, Value> = {}, wired: ReadonlySet<string> = new Set()): BlockHelp {
  const fields = paramFields(entry, params);
  const inputField = new Map(fields.filter((f) => f.input).map((f) => [f.key, f]));
  const inputs = Object.entries(inputsOf(entry, params)).map(([name, type]): HelpPort => {
    const f = inputField.get(name);
    const def = f?.default ?? null;
    const v = name in params ? params[name] : def;
    const isWired = wired.has(name);
    return {
      name,
      label: portLabel(entry, name),
      type,
      bundle: isBundle(entry, "in", name),
      desc: entry.port_desc[name] ?? "",
      value: isWired ? "" : formatValue(v),
      changed: !isWired && name in params && formatValue(params[name]) !== formatValue(def),
      wired: isWired,
    };
  });
  const outputs = Object.entries(entry.outputs).map(([name, type]): HelpPort => ({
    name,
    label: portLabel(entry, name),
    type,
    bundle: isBundle(entry, "out", name),
    desc: entry.port_desc[name] ?? "",
    value: "",
    changed: false,
    wired: false,
  }));
  const paramList = fields
    .filter((f) => !f.input && fieldApplies(f, params))
    .map((f): HelpParam => {
      const v = f.key in params ? params[f.key] : f.default;
      return {
        key: f.key,
        desc: f.desc,
        value: formatValue(v),
        def: formatValue(f.default),
        unit: f.meta.unit ?? "",
        changed: formatValue(v) !== formatValue(f.default),
      };
    });
  return { inputs, outputs, params: paramList };
}
