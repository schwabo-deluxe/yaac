/** Debug view: pure helpers behind the adapter panels (lamp claims, scene manager, blinds, hand override). */
import { t } from "../i18n";
import { ctColor, type Level } from "./scenes";

export const ADAPTER_KINDS = ["lamp", "scene_mgr", "blinds", "hand_override"] as const;
export type AdapterKind = (typeof ADAPTER_KINDS)[number];

/** English texts, translated with ``t`` when shown (all in ``DEBUG_LABELS``). */
export const REASON_TEXT: Record<string, string> = {
  hand_pause: "Hand pause: automatic requests wait until the room is empty",
  hand_kept: "Active at the hand change: waits for a new level",
  hand_open: "Passes the pause (the hand change overrode a yielding scene)",
  follow: "Time curve follows the hand change",
  yielded: "Yielding manual scene (priority below 20)",
  override: "Overrides manual changes: ends the hand pause and ranks above older requests",
  room_empty: "Room empty: ends the hand pause, writes nothing",
  lock: "Central lock",
  disabled: "Switched off (EN)",
  central_off: "Central off",
  central_on: "Central on",
  lower_prio: "Lower priority",
  older: "Same priority, older",
};
export const CLAIM_STATE_TEXT: Record<string, string> = {
  win: "In control",
  lost: "Outranked",
  suppressed: "Waiting",
  release: "Release only",
  overridden: "Overridden",
};
export const KIND_TEXT: Record<string, string> = {
  manual: "Manual scene",
  auto: "Automatic scene",
  time: "Time",
  central: "Central",
};
export const LAYER_TEXT: Record<string, string> = {
  hand: "Hand pause",
  protect: "Protection",
  privacy_hand: "Privacy (by hand)",
  privacy: "Privacy",
  cinema: "Cinema",
  shade: "Shade",
  lit: "Sun on the glass",
  auto: "Automatic",
};
export const FLAG_TEXT: Record<string, string> = {
  shade: "Shade",
  privacy: "Privacy",
  privacy_hand: "Privacy (by hand)",
  cinema: "Cinema",
  wind: "Wind",
  rain: "Rain",
  frost: "Frost",
  ice: "Ice",
  hand: "Hand pause",
  lit: "Sun on the glass",
};
export const PHASE_TEXT: Record<string, string> = {
  auto: "Automatic",
  deviating: "Deviation",
  paused: "Hand pause",
  frozen: "Frozen",
  off: "Off",
};

/** Every English text of this module that is looked up dynamically (the translation test checks them). */
export const ADAPTER_LABELS: string[] = [
  ...Object.values(REASON_TEXT),
  ...Object.values(CLAIM_STATE_TEXT),
  ...Object.values(KIND_TEXT),
  ...Object.values(LAYER_TEXT),
  ...Object.values(FLAG_TEXT),
  ...Object.values(PHASE_TEXT),
];

const tr = (map: Record<string, string>, key: string): string => (key in map ? t(map[key]) : key);

/** A lamp level as text: ``60 % · 2700 K``. */
export function levelText(l: Level | null | undefined): string {
  if (!l) return "–";
  const parts = typeof l.bri === "number" && Number.isFinite(l.bri) ? [`${Math.round(l.bri)} %`] : []; // a colour-only level has no brightness
  if (l.ct !== undefined) parts.push(`${Math.round(l.ct)} K`);
  else if (l.hs) parts.push(`H ${Math.round(l.hs[0])} S ${Math.round(l.hs[1])}`);
  else if (l.rgb) parts.push(`rgb(${l.rgb.map((c) => Math.round(c)).join(", ")})`);
  if (l.cycle?.length) parts.push(`⟳ ${l.cycle.length}`);
  return parts.length ? parts.join(" · ") : "–";
}

/** CSS colour of a level (``null`` without colour). */
export function levelCss(l: Level | null | undefined): string | null {
  if (!l) return null;
  if (l.rgb) return `rgb(${l.rgb.map((c) => Math.round(c)).join(",")})`;
  if (l.hs) return `hsl(${Math.round(l.hs[0])} ${Math.round(l.hs[1])}% 50%)`;
  if (l.ct !== undefined) return ctColor(l.ct);
  return null;
}

export interface Claim {
  src: string;
  source?: string;
  scene?: string | number | null;
  kind: string;
  prio: number;
  level: Level | null;
  ts?: number;
  state: string;
  reasons?: string[];
  follow?: boolean;
}
export interface LampState {
  owner?: string | null;
  why?: string;
  why_text?: string;
  args?: Record<string, unknown>;
  hand?: boolean;
  lock?: boolean;
  owned?: boolean;
  fading?: boolean;
  base?: Level | null;
  claims?: Claim[];
}
export type Sources = Record<string, { title: string; scenes?: Record<string, string> }>;

/** The owner of a lamp (``plan/block:scene``) by the title of the block that claims it (and the name of its scene); the id when it cannot be resolved. */
export function ownerLabel(owner: string | null | undefined, sources?: Sources): string {
  if (!owner) return "";
  const cut = owner.lastIndexOf(":");
  const src = cut > 0 ? owner.slice(0, cut) : owner;
  const info = sources?.[src];
  if (!info) return owner;
  const scene = cut > 0 ? info.scenes?.[owner.slice(cut + 1)] : undefined;
  return scene ? (info.title ? `${info.title}: ${scene}` : scene) : info.title || owner;
}

/** A text that may contain owners (``plan/block:scene``, also inside a longer reason): each by its title. */
export function ownerText(text: string, sources?: Sources): string {
  if (!sources) return text;
  return text.replace(/[\w.-]+\/[\w.-]+(?::[\w.-]+)?/g, (m) => ownerLabel(m, sources));
}

export interface ClaimRow {
  key: string;
  source: string;
  scene: string;
  kind: string;
  kindLabel: string;
  prio: number;
  state: string;
  stateLabel: string;
  reasons: string[];
  levelText: string;
  css: string | null;
}

const ORDER: Record<string, number> = { win: 0 };

/** Claim table rows: the winner first, then by priority (high to low). */
export function claimRows(state: LampState | null | undefined, sources?: Sources): ClaimRow[] {
  const claims = state?.claims ?? [];
  return claims
    .map((c, i) => ({ c, i }))
    .sort((a, b) => (ORDER[a.c.state] ?? 1) - (ORDER[b.c.state] ?? 1) || b.c.prio - a.c.prio || a.i - b.i)
    .map(({ c, i }) => ({
      key: `${c.src}|${c.scene ?? ""}|${i}`,
      source: c.kind === "central" ? t("Central") : (sources?.[c.src]?.title ?? c.source ?? c.src),
      scene: c.scene === null || c.scene === undefined ? "" : (sources?.[c.src]?.scenes?.[String(c.scene)] ?? (sources?.[c.src] ? "" : String(c.scene))),
      kind: c.kind,
      kindLabel: tr(KIND_TEXT, c.kind),
      prio: c.prio,
      state: c.state,
      stateLabel: tr(CLAIM_STATE_TEXT, c.state),
      reasons: (c.reasons ?? []).map((r) => tr(REASON_TEXT, r)),
      levelText: c.state === "release" ? "–" : levelText(c.level),
      css: levelCss(c.level),
    }));
}

export interface MgrState {
  scene?: number | null;
  scene_name?: string | null;
  manual?: number | string | null;
  auto?: boolean | number | null;
  present?: boolean | null;
  why?: string;
  why_text?: string;
  args?: Record<string, unknown>;
  learned?: Record<string, Record<string, Level>> | null;
  time_adapt?: Record<string, Record<string, { scale: number; col?: unknown; learned?: boolean }>> | null;
  scenes?: Record<string, { name: string; kind: string; prio: number }>;
  /** False when neither the presence nor the motion input is wired: "present" is no measurement then. */
  pres_wired?: boolean;
}
export interface MgrSummary {
  sceneName: string;
  kindLabel: string;
  manual: string | null;
  auto: boolean;
  present: boolean;
  /** The presence input is wired (else "present" is not shown as a measurement). */
  presWired: boolean;
  why: string;
  learned: number;
  learnedRows: { scene: string; lamp: string; levelText: string; css: string | null }[];
  adaptRows: { scene: string; lamp: string; scale: number; col: boolean; learned: boolean }[];
  scales: string[];
  lamp: { owner: string; levelText: string; css: string | null } | null;
}

/** Scene manager summary; ``lamp`` = the state of a lamp block of the same room (shown next to it). */
export function mgrSummary(state: MgrState | null | undefined, lamp: LampState | null): MgrSummary {
  const s = state ?? {};
  const info = s.scene !== null && s.scene !== undefined ? s.scenes?.[String(s.scene)] : undefined;
  const nameOf = (id: string) => s.scenes?.[id]?.name ?? id;
  const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
  const learnedRows: MgrSummary["learnedRows"] = [];
  for (const [sid, lamps] of Object.entries(obj(s.learned))) {
    for (const [lampId, lv] of Object.entries(obj(lamps))) {
      const level = lv as Level;
      learnedRows.push({ scene: nameOf(sid), lamp: lampId, levelText: levelText(level), css: levelCss(level) });
    }
  }
  const adaptRows: MgrSummary["adaptRows"] = [];
  const scales: string[] = [];
  for (const [sid, lamps] of Object.entries(obj(s.time_adapt))) {
    for (const [lampId, e] of Object.entries(obj(lamps))) {
      const ent = obj(e);
      if (typeof ent.scale !== "number") continue;
      adaptRows.push({ scene: nameOf(sid), lamp: lampId, scale: ent.scale, col: ent.col !== null && ent.col !== undefined, learned: !!ent.learned });
      scales.push(`${nameOf(sid)} / ${lampId}: ${t("Scale {pct} %", { pct: Math.round(ent.scale * 100) })}`);
    }
  }
  const win = lamp?.claims?.find((c) => c.state === "win");
  return {
    sceneName: s.scene_name || info?.name || "–",
    kindLabel: info ? tr(KIND_TEXT, info.kind) : "",
    manual: s.manual === null || s.manual === undefined || s.manual === "" ? null : (s.scenes?.[String(s.manual)]?.name ?? String(s.manual)),
    auto: !!s.auto,
    present: !!s.present,
    presWired: s.pres_wired !== false,
    why: s.why_text ?? s.why ?? "",
    learned: learnedRows.length,
    learnedRows,
    adaptRows,
    scales,
    lamp: lamp ? { owner: String(lamp.owner ?? "–"), levelText: levelText(win?.level ?? null), css: levelCss(win?.level ?? null) } : null,
  };
}

export interface CoverState {
  pos?: number | null;
  tilt?: number | null;
  layer?: string;
  why?: string;
  why_text?: string;
  flags?: Record<string, boolean>;
}
export interface BlindsState {
  covers?: Record<string, CoverState>;
  profile?: string | null;
  profile_end?: number | null;
}
export interface BlindRow {
  cover: string;
  pos: number | null;
  tilt: number | null;
  layer: string;
  layerLabel: string;
  flags: string[];
  why: string;
}

export function blindRows(state: BlindsState | null | undefined): BlindRow[] {
  return Object.entries(state?.covers ?? {}).map(([cover, c]) => ({
    cover,
    pos: c.pos ?? null,
    tilt: c.tilt ?? null,
    layer: c.layer ?? "",
    layerLabel: c.layer ? tr(LAYER_TEXT, c.layer) : "–",
    flags: Object.entries(c.flags ?? {}).filter(([k, on]) => on && k in FLAG_TEXT && k !== c.layer).map(([k]) => t(FLAG_TEXT[k])),
    why: c.why_text ?? c.why ?? "",
  }));
}

export interface HandState {
  phase?: string;
  since?: number | null;
  until?: number | null;
  tol?: number;
  t_stable_s?: number;
  t_pause_s?: number;
  reason?: string;
  reason_text?: string;
}
export interface HandSummary {
  phase: string;
  phaseLabel: string;
  since: number | null;
  until: number | null;
  remainMin: number | null;
}

export function handSummary(state: HandState | null | undefined, now = Date.now() / 1000): HandSummary {
  const phase = state?.phase ?? "off";
  const until = state?.until ?? null;
  return {
    phase,
    phaseLabel: tr(PHASE_TEXT, phase),
    since: state?.since ?? null,
    until,
    remainMin: until === null ? null : Math.max(0, Math.round((until - now) / 60)),
  };
}
