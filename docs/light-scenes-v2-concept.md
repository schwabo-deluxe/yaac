# Light scenes v2: concept

Status: concept, 2026-12-07. No code yet. Decisions marked **(rec.)** are recommendations; the
open questions are at the end.

## 1. What exists today

- `LIGHT_CTRL` (`blocks/light.py`, `light_core.py`, about 1650 lines, 90 tests): one room, 1..4
  circuits addressed **by position** (`L1..L4`, `scenes[].l[i]`), one `fade_s` / `fade_up_s` /
  `fade_down_s` for the whole block, `auto_scene` / `idle_scene` per house mode, presence override
  with snapshot and restore (colour included), step fade with colour blend (`light_colour.py`),
  hand detection, re-arm lock, night mode, constant light, central bus (`light` domain), select
  and switch in Home Assistant (`SelectHost`).
- `LIGHT_SCENES`: the scene list as a block, `S1..S10` override a scene live.
- Frontend: **no scene editor**. `scenes` is a JSON/YAML text field in the block dialog. Reusable
  parts: `yaac-curve-editor` (INTERP), the colour mixer (`model/color.ts`), the row editors
  (`yaac-blinds-editor`), `yaac-central-targets` (picking targets in other plans).
- Cross-plan: `REF_*_DATA` channels (pub/sub, no retain, nothing at plan start, no "gone" message,
  the same message twice arrives once) and the central bus (`engine/central_hub.py`: states
  delivered to a hidden port, released when the source plan stops, repair issues for missing
  targets). `Manager._writer_warnings` already reports one entity written by two OUT blocks.
- Uses of `LIGHT_CTRL`: only the live plan `sollwert_kuche` (sheet "Licht", `kl_lc`, currently
  `EN` false because the bulb is broken). No use in `tests/fixtures`, `examples`, snippets or
  blueprints (grep). Other live plans were not checked on the HA host.

What v1 cannot do: a lamp in more than one room or plan, a scene with its own lamp set, fade times
per scene and lamp, a priority between scenes, time curves.

## 2. Block design

**Recommendation: two new blocks, `LIGHT_CTRL` stays as it is.**

| Block | Count | Job |
|---|---|---|
| `LAMP` (driver) | exactly one per physical lamp or light group, in any plan | the only writer of the lamp: arbitration of claims, fade / step ramp / colour blend, hand detection, base state (snapshot) and restore |
| `LIGHT_SCENE_MGR` | one per scene set (room, or "kitchen + living room") | scenes, triggers, scene priority, time curves, select / switch in Home Assistant; sends one claim per lamp of the active scenes |

Why not extend `LIGHT_CTRL`:

- Ownership needs **one writer per lamp**. A room block that owns positional circuits cannot share
  a lamp with another plan; two `LIGHT_CTRL` on one lamp fight (today only a warning).
- `LightLogic.step` is already one large state machine with 30 parameters. Per-scene lamp sets,
  per-lamp fades, a claim stack and curves would change nearly every branch and put the 90 tests
  at risk.
- Fade, hand detection and snapshot are per-lamp concerns, triggers and priority are per-scene-set
  concerns. Splitting them gives two small state machines that can be tested alone.

`LAMP` ports: in `STATE` (bundle of `IN_LIGHT`), `IN` (optional local claim: `light.turn_on` data,
priority `in_prio`), `EN`; out `OUT` (data for an `OUT_DATA` with `light.turn_on`, as today),
`BRI`, `ON`, `HAND`, `OWNER` (text: who holds the lamp), `WHY`, `STATUS`. Params: `lamp` (id,
unique over all plans), `fade_mode`, `fade_step_s`, default `up_s` / `down_s`, `hand_tol_pct`,
`hand_settle_s`, `t_hand_min`, `absent` (`keep` | `off`, see 4).

`LIGHT_SCENE_MGR` ports: in `PRES`, `MOT`, `LUX`, `TAP`, `SCENE`, `OFF`, `EN`, `T1..T4` (bool
triggers for buttons / `ASK`), `SET` (sunset from `SUN`), hidden `_house`, `_central`, `_select`;
out `SCENE`, `NAME`, `ON`, `WHY`, `STATUS`. It keeps the central caps of `LIGHT_CTRL` (off, on,
scene, auto, lock, night), so `CENTRAL_*` and `HOUSE_MODE` work unchanged.

**Transport manager -> lamp: a new central bus domain `lamp` (rec.), not REF channels.** Claims
are levels, not events: the lamp must know them after a restart and must notice when a manager's
plan stops. The channels have no retain, no start value and no "gone"; the central bus has all
three plus repair issues ("lamp `wz_stehleuchte` has no LAMP block", "plan stopped"). To verify
in phase 1: that a target can receive from several sources of one domain at once.

Shared code: ramp, colour blend, hand detection and snapshot move from `light_core.py` into a
module both `LIGHT_CTRL` and `LAMP` use (pure refactor, the existing tests must stay green).

## 3. Data model

`LIGHT_SCENE_MGR` params (kitchen example, shortened):

```json
{
  "title": "Kitchen",
  "lamps": ["kuche_retro", "wz_stehleuchte"],
  "auto_scene": {"present": 2, "sleep": 0, "guests": 2, "away": 0, "vacation": 0},
  "lux_on": 30, "t_run_on_s": 0,
  "scenes": [
    {"id": 1, "name": "Idle", "kind": "base"},
    {"id": 2, "name": "Motion", "kind": "auto",
     "lamps": {"kuche_retro": {"bri": 60, "ct": 2700, "up_s": 5, "down_s": 30}}},
    {"id": 3, "name": "Cinema", "kind": "manual", "end": {"timeout_min": 240},
     "lamps": {"kuche_retro": {"bri": 0, "down_s": 10},
               "wz_stehleuchte": {"bri": 10, "hs": [30, 90], "up_s": 3, "down_s": 3}}},
    {"id": 4, "name": "Dinner", "kind": "manual", "trigger": {"input": "T1"},
     "lamps": {"kuche_retro": {"bri": 45, "ct": 2400},
               "wz_stehleuchte": {"bri": 30, "ct": 2400}}},
    {"id": 5, "name": "Party", "kind": "manual", "prio": 60,
     "lamps": {"kuche_retro": {"bri": 80, "rgb": [255, 0, 120]},
               "wz_stehleuchte": {"bri": 80, "rgb": [0, 80, 255]}}},
    {"id": 6, "name": "Evening", "kind": "time",
     "trigger": {"start": "sunset-00:30", "end": "23:30"},
     "lamps": {"kuche_retro": {"curve": [{"t": 0, "bri": 60, "ct": 2700},
                                         {"t": 120, "bri": 10, "ct": 2000}]}}}
  ]
}
```

- A lamp entry is a v1 level (`bri` 0..100, one of `ct` / `hs` / `rgb` / `rgbww`) plus `up_s` /
  `down_s` (absent = the lamp's default) or a `curve` (points: `t` minutes after the start, `bri`,
  optional colour; linear between points, colour blended like the step fade).
- `kind`: `base` (no claim: the lamp shows its hand / base state; at most one), `auto` (chosen by
  `auto_scene` x presence x lux, as in v1), `time` (active between `start` and `end`; `start` /
  `end` are `HH:MM` or `sunset` / `sunrise` with an offset), `manual` (select, `TAP`, `SCENE`,
  `T1..T4`, central scene).
- `prio` is optional; the default comes from `kind` (section 4).
- A lamp that is **not in a scene is not claimed** by it: it stays as it is (rec.). "Off" is
  explicit: `{"bri": 0}`. The editor shows three states per cell: not in the scene / off / on.

The claim on the bus: `{src: "plan/block", scene, prio, seq, level, up_s, down_s}`;
`level: null` releases it.

## 4. Conflict and priority rules

In the lamp (`LAMP`), highest first:

1. Central lock (nothing changes), central off / on.
2. Hand pause: a change at the lamp (read-back deviation as in v1) becomes the new **base state**
   and suppresses `auto` and `time` claims until the room was empty for `t_hand_min` or a manual
   scene is chosen. Manual claims are not suppressed.
3. Claims by `prio`, defaults: manual 50, auto (presence) 20, time 10. Equal priority: the newest
   claim wins (`seq`), also between two managers.
4. No claim: the base state (the snapshot taken when the first claim arrived, colour included).

Rules:

- A losing claim stays registered. When the winner is released the next one takes over with **its
  own** `up_s` / `down_s`; with none left the base state comes back with the `down_s` of the claim
  that ended. This is the "return to the previous scene or hand state".
- Motion against cinema: cinema (50) holds; motion (20) only registers. When cinema ends and
  somebody is still there, motion takes over, else the base state.
- A manual scene ends by: the select option "Auto", the same trigger again (toggle), `OFF`,
  `end.timeout_min`, `end.empty_min` (room empty that long), house mode away / vacation
  (`on_leave`), central "auto".
- Select options: `Auto` (no manual scene), `Off` (manual claim brightness 0 on all lamps of the
  manager), then the scenes by name.
- Lamps in several plans: every manager may claim any lamp id; the single `LAMP` block decides.
  Two `LAMP` blocks with the same id or entity: refused when the plan is saved. A `LIGHT_CTRL` or
  plain `OUT_DATA` on the same entity keeps the existing writer warning.
- Restart: the lamp retains base state, hand pause and the claim table; a ramp does not survive
  (as in v1). A manager whose plan stops releases its claims.

## 5. Time scenes

A `time` scene is a claim whose level follows the curve. "Like Govee" (from X down to Y over a
period) is the two-point curve; the editor offers that simple form (start, duration, start level,
end level) and the full curve in `yaac-curve-editor` (x minutes, y brightness, colour per point).
The manager emits one brightness step per change (1 %, rule "fine colour steps"); the lamp writes
it without a transition. Sunset comes from the `SET` output of the existing `SUN` block, so the
engine stays free of Home Assistant. Without `SET` a `sunset` start is invalid (`WHY` says so).

## 6. Editor

New widget `yaac-scene-editor` in the block dialog of `LIGHT_SCENE_MGR` (logic in
`src/model/scenes.ts` with Vitest, rendering separate; all texts through `t()` and `i18n-de.ts`):

- Lamp list: pick `LAMP` blocks of all plans (the mechanism of `yaac-central-targets`).
- Matrix scenes x lamps. Cell: not used / off / brightness + colour swatch; a click opens the
  colour mixer, brightness, `up_s` / `down_s`, or the curve editor for `time` scenes.
- Scene row: name, kind, priority (only when it differs from the default), trigger, end rule.
- Online: "take over the lamp's current state" into a cell (replaces the HA helper scripts for
  own scenes) and "try the scene" (a manual claim until the dialog closes).
- The JSON text field stays as the fallback, as with the other editors.

## 7. Home Assistant

- **Select + switch** through the existing `SelectHost` / expose mechanism, as `LIGHT_CTRL` does:
  `select.<title>_light_scene` (Auto, Off, scenes) and the switch "light automatic". Enough for
  dashboards, `ASK` actions and automations (rec., part of phase 2).
- **`scene.*` entities** would need a new platform (the integration has none). Useful for voice
  assistants and scene tiles; activating one equals picking the select option. Optional last
  phase.
- `LAMP` exposes nothing by default; the HA `light.*` entity is the lamp's face. A change there is
  the hand change of rule 2.

## 8. Migration

- `LIGHT_CTRL` and `LIGHT_SCENES` stay supported and unchanged; nothing is migrated by force.
  Rooms with one lamp set and no shared lamps can stay on v1.
- Kitchen (`sollwert_kuche`, sheet "Licht"), when the replacement bulb is paired: `kl_lc` is
  replaced by `LAMP kuche_retro` (`STATE` from `kl_st`, `OUT` to `kl_out`) and one
  `LIGHT_SCENE_MGR` (`PRES` / `LUX` from the existing inputs). Mapping: `pres_mode: override` ->
  base scene + `auto` scene; `scenes[1]` (60 %, 2700 K) -> scene 2; `fade_up_s` 5 /
  `fade_down_s` 30 -> `up_s` / `down_s` of that lamp entry; `fade_mode: steps`, `fade_step_s` ->
  `LAMP` params; `lux_on`, `t_run_on_s`, `auto_scene` -> same names; `idle_scene` -> levels in the
  base scene. The living-room floor lamp gets its own `LAMP` in the living-room plan.
- The plan is built by a live builder script from the current revision and saved only after asking
  (plan overwrite rule). A general converter is not worth it for one plan.

## 9. Phases (one Sonnet agent each)

| Phase | Content | Estimate |
|---|---|---|
| 1 | Shared lamp core out of `light_core.py` (refactor, 90 tests green); bus domain `lamp`; `LAMP` block with claims, priority, hand pause, base restore, retain; FakeClock tests | 25 min |
| 2 | `LIGHT_SCENE_MGR`: data model + checks, `auto` / `manual` scenes, end rules, triggers, central / house, select + switch, `WHY` en/de; tests incl. two managers on one lamp | 30 min |
| 3 | `time` scenes: curve, sunset via `SET`, step emission; tests | 10 min |
| 4 | Frontend: `model/scenes.ts` + Vitest, `yaac-scene-editor`, lamp picker, capture / try, i18n | 30 min |
| 5 | Docs chain (descriptions, block docs en/de, catalog, port names, README, CHANGELOG, LLM doc), completeness tests | 10 min |
| 6 | Kitchen + living-room live builder, test on the real lamps (after asking) | 10 min |
| 7 | Optional: `scene.*` platform | 10 min |

Phases 1 -> 2 -> 3 are sequential; 4 can run in parallel with 3 once the data model of phase 2 is
fixed.

## 10. Open questions

1. Lamp not in a scene: **stays untouched (rec.)** / goes off / a setting per scene.
2. Block design: **`LAMP` + `LIGHT_SCENE_MGR`, `LIGHT_CTRL` stays (rec.)** / extend `LIGHT_CTRL` /
   new blocks and retire `LIGHT_CTRL` later.
3. How a manual scene (cinema) ends: **select "Auto", toggle, plus a timeout of 4 h (rec.)** /
   only by hand / also when the room is empty for N minutes.
4. Change at the lamp during a scene: **becomes the base state and pauses automatic scenes until
   the room was empty (rec.)** / the scene writes it back / ends the scene only for that lamp.
5. Motion during the evening curve: **motion scene wins with its full brightness (rec., simple)** /
   motion brightness capped by the curve's current level / the curve ignores motion.
6. `scene.*` entities in Home Assistant: **only the select for now, `scene.*` as optional phase 7
   (rec.)** / both at once / none.
7. Sunset source: **wired `SET` input from a `SUN` block (rec.)** / a built-in sun calculation in
   the manager with latitude / longitude params.
8. Kitchen migration: **when the replacement bulbs are paired, kitchen and floor lamp together
   (rec.)** / the kitchen alone first / keep the kitchen on `LIGHT_CTRL`.

## Decisions (user, 2026-12-07)
1. A lamp not in the active scene stays untouched; "off" is an explicit `bri: 0`.
2. Design: new `LAMP` + `LIGHT_SCENE_MGR`; `LIGHT_CTRL` stays for simple cases.
3. A manual scene (e.g. cinema) ends via select "Auto", button/toggle, timer (param), and a dedicated input on the block (e.g. `END`/`AUTO` BOOL).
4. A hand change during a scene is **learned into that scene**: the new colour/brightness of that lamp is stored as the scene's level for this lamp and used next time (persisted, versioned in the plan or retain; the hand change itself also stays as it is now).
5. Motion during the evening curve: the curve caps the motion scene (brightness ≤ current curve level).
6. HA: select (Auto/Off/scenes) + switch "light automation" now; `scene.*` optional last phase.
7. Sunset from a wired `SUN` block input; without wiring a fixed clock time.
8. Migration: kitchen + living-room floor lamp together once the replacement bulbs are paired; build and FakeClock-test now.
