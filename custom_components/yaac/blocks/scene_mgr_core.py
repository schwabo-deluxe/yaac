"""Pure core of the ``LIGHT_SCENE_MGR`` block: scenes, triggers and the claims it sends to the
``LAMP`` blocks over the central bus domain ``lamp``. No clock, no engine, no Home Assistant.

Scene kinds: ``base`` (no claim), ``auto`` (chosen by the house mode, presence and lux), ``manual``
(select, ``SCENE``, ``TAP``), ``time`` (a brightness / colour curve per lamp over the clock or
the sunset, see below). A lamp that is not in a scene is not claimed by it (it stays as it is);
"off" is an explicit ``bri: 0``.

Time scene: ``anchor`` ``clock`` (``t`` = minutes after midnight, may pass 1440 for the night) or
``sunset`` (``t`` = minutes relative to the sunset), optional ``days`` ("Mo-Fr") and ``active``.
A lamp entry is ``{"curve": [{t, bri, ct|hs|rgb?}, ...]}`` (2..20 points, ``t`` ascending) or the
two-point form ``{"from": level, "to": level, "duration": min, "start": min}``. The scene is active
from its first to its last curve point (the end releases the lamps). It sends claims of kind
``time`` (priority 10) with the interpolated level, rounded to 1 % and one colour step, and wakes
for the next change instead of polling. While it holds a lamp the automatic claim for that lamp is
capped to the curve brightness.

Automation lanes: instead of ``curve`` a lamp entry may be ``{"lanes": {"bri": [...], "colour":
[...]}}``: the brightness and the colour each have their own points with their own times.
``bri`` points are ``{t | at, bri}`` (0..100, ``"keep"``, or null on the first point), ``colour``
points ``{t | at, ct | hs | rgb}``; 1..20 points per lane, at least one lane with two points.
Without a ``bri`` lane the entry changes the colour only (as ``bri: "keep"``), without a
``colour`` lane the lamp keeps its colour. A lane holds its first / last value outside its points;
the entry is active from the earliest to the latest point of both lanes. A point may carry
``shape`` for the segment to the next point of its lane: ``linear`` (default), ``hold`` (stays,
then jumps), ``ease_in``, ``ease_out``, ``smooth``. The lanes are merged into one curve per window
(``merge_lanes``), so claims, learning and clock points behave as with ``curve``.

Start from the current level: the FIRST point of a curve may carry ``"bri": null`` (no colour). The
first segment then fades from whatever the lamp shows when the window starts to the next point (one
claim with the next point's level and a fade time of the segment length; the lamp does the fade).
A hand change inside that first segment is not adopted (plain hand pause).

Clock point: a curve point may carry ``"at": "HH:MM"`` (local clock) instead of ``t``. Each day it
is resolved against the real clock of that day (DST-safe), so a sunset curve can end at a fixed
time (``at: "22:00"``) while its start follows the sunset. A clock time more than 12 h before the
point before it belongs to the next day (``22:00`` then ``00:30``); a smaller step back (the sunset
moved behind the clock point) is clamped to the point before (it then takes effect at once). Not
with anchor ``trigger``.

Colour-only point: ``"bri": "keep"`` (with a colour). A segment that has such a point at either
end changes the colour only: the claim carries ``keep_bri: true`` and a level without brightness,
and the ``LAMP`` applies it only while the lamp is on (it never switches the lamp on and keeps
the current brightness).

Trigger scene: ``anchor: "trigger"``: ``t`` = minutes after the start, which is the first moment
``START`` is true inside the optional window ``{"from": "HH:MM", "to": "HH:MM" | "sunrise"}``
(``sunrise`` = the ``RISE`` input as a clock time, fallback 07:00; ``sun`` is the old name), once
per local day (retained; a ``START`` that is already true when the window opens starts it, one that
comes outside the window, while the automation is off or the house gate blocks is not kept for
later). Before the start the scene does not claim; a running curve (also past midnight) is not
restarted.

Hand change during a time claim (``LEARN`` of the lamp): the user's colour is taken over for the
whole curve and the curve is scaled by ``factor = hand brightness / curve brightness now`` (result
clamped to 0..100). If the curve is below ``SCALE_REF_MIN`` now, the reference is the next point of
the curve at or above it (that point becomes the hand level); without one only the colour is
taken. A hand level below 1 % is not adopted (the lamp pauses as before). The time claim then
carries ``follow: true`` so the lamp keeps following it although it is hand-paused. Valid until the
window ends; with ``learn`` on it is stored per scene and lamp (``t_learned``, bound to the curve
as written) and applies every window until ``CLEAR_LEARN`` / a changed curve.

Hand change rebases the curve (scene key ``hand: "rebase"``, time scenes only, default ``"pause"``):
the ``LAMP`` does not pause (no ``HAND``, no ``ASK``) but reports the change at ``LEARN`` with
``rebase: {bri, col}`` (which channel deviated). The brightness and the colour rebase on their own:
only the changed channel. From the hand value at the hand time the channel runs to the NEXT point
of its lane (the segment keeps its shape; a ``hold`` segment holds the hand value until then), then
it follows the curve again. Without a next point the hand value is held until the scene ends. A
hand switch-off is no rebase (plain hand pause). In a start-from-current segment the channel runs
from the hand value to the level at the segment end (the claim then carries no long fade). The state
(``rebase``) is valid for one window (it is reset when the scene starts again) and retained.
Nothing is learned from it (no ``t_learned`` / ``t_adapt``, no revert). A window of a sunset scene
keeps its identity (``ts``, key of ``rebase`` / ``t_adapt``) while it runs, although the sunset
input moves a little at midnight: the start is latched (``win``, retained) while the curve follows
the input.

Hand override (scene key ``override_hand: true``, any scene kind but ``base``): the claims of the
scene carry ``override: true``. The ``LAMP`` ends a running hand pause once when such a claim is new
(a new ``ts``: scene started / picked again / presence back / time window start; the learned change
of the pause is reverted) and ranks it above the claims that started before it (a scene picked
afterwards wins by priority again; below central lock / off / on and the editor preview). Hand
changes after that behave as usual.

Claims (one per lamp and kind): the manual scene (priority 50) and the automatic scene (20) are
both sent, so the lamp arbitrates: a manual scene wins where it has the lamp, the automatic one
keeps the others and takes over when the manual one ends. A hand change at a lamp is learned
into the scene (``LEARN``): the level is stored as an override on top of the param level, valid
as long as the param level of that scene and lamp stays the same.

"Automation may override": a lamp entry of a manual scene may carry ``"yield": true``. Its claim
then has the priority ``YIELD_PRIO`` (15, scene prio capped to it) instead of 50: it still beats the
time claims (10), but loses to every automatic claim (20) of any manager on that lamp. The automatic
scene of a manager claims a lamp only while it is on (presence); when the room is empty it sends a
claim without a level (``room_empty``), which takes no part in the arbitration, so the yielded entry
shows again. The kind stays ``manual`` (hand pause and learning are unchanged).
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Any, TypeGuard

from ..engine import calendar as cal
from . import light_core as core
from .light_colour import blend, colour_of_data, rgb_distance

#: a curve brightness below this cannot be the reference of a hand scale (percent)
SCALE_REF_MIN = 2.0
#: a hand level below this is a switch-off: not adopted into a time curve (percent)
SCALE_HAND_MIN = 1.0
MAX_SCALE = 50.0
KINDS = ("base", "auto", "manual", "time")
#: what a hand change at a lamp of a time scene does: pause (and scale the curve) | rebase
HAND_MODES = ("pause", "rebase")
DEFAULT_PRIO = {"manual": 50.0, "auto": 20.0, "time": 10.0}
#: priority of a manual lamp entry with ``yield``: above time (10), below automatic (20)
YIELD_PRIO = 15.0
HOUSE_MODES = ("present", "sleep", "guests", "away", "vacation")
DEFAULT_AUTO: dict[str, int] = dict.fromkeys(HOUSE_MODES, 0)
#: picks of the select / the ``SCENE`` input that are not a scene id
PICK_AUTO, PICK_OFF = -1, 0
#: seconds the level-less room-empty claim stays on the bus before it is released
HOLD_EXTRA_S = 3.0
ANCHORS = ("clock", "sunset", "trigger")
MIN_POINTS, MAX_POINTS = 2, 20
#: automation lanes of a time lamp entry (``lanes``) and the shapes of a lane segment
LANES = ("bri", "colour")
SHAPES = ("linear", "hold", "ease_in", "ease_out", "smooth")
#: linear pieces a shaped (non-linear) lane segment is cut into
SHAPE_STEPS = 8
#: a colour counts as changed after this step (ct in K, hs in degrees / percent, rgb per channel)
COLOUR_STEP = {"ct": 20.0, "hs": 1.0, "rgb": 2.0}
T_RANGE = {
    "clock": (0.0, 2880.0),
    "sunset": (-1440.0, 1440.0),
    "trigger": (0.0, 2880.0),
}
#: brightness of a colour-only curve point
KEEP = "keep"
MAX_WAKE_S = 3600.0
#: a clock point more than this many minutes before the point before it belongs to the next day
AT_ROLL_MIN = 720.0
DEFAULT_SUNSET_H = 19.0
#: sunrise (hours) for a trigger window ``to: sunrise`` while ``RISE`` is not wired / invalid
DEFAULT_SUNRISE_H = 7.0
_DATA_COLOUR = {"color_temp_kelvin": "ct", "hs_color": "hs", "rgb_color": "rgb"}
LEVEL_KEYS = ("bri", *core.COLOR_KEYS)
#: colour cycle of a manual / auto lamp entry: default and minimum seconds per colour
DEFAULT_PERIOD_S = 30.0
MIN_PERIOD_S = 5.0


def num(v: Any) -> float | None:
    return core.num(v)


def _copy(ent: dict[str, Any] | None) -> dict[str, Any] | None:
    return json.loads(json.dumps(ent)) if ent is not None else None


def is_id(v: Any) -> TypeGuard[int]:
    return isinstance(v, int) and not isinstance(v, bool) and v >= 1


# -- scenes -------------------------------------------------------------------------------
def check_scenes(raw: Any) -> list[str]:
    if not isinstance(raw, list):
        return ["scenes must be a list"]
    out: list[str] = []
    seen: set[int] = set()
    for i, s in enumerate(raw, 1):
        where = f"scenes[{i}]"
        if not isinstance(s, dict):
            out.append(f"{where} must be an object")
            continue
        sid = s.get("id")
        if not is_id(sid):
            out.append(f"{where}.id must be an integer >= 1")
        elif sid in seen:
            out.append(f"{where}.id {sid} twice")
        else:
            seen.add(sid)
        if s.get("kind") not in KINDS:
            out.append(f"{where}.kind: one of {', '.join(KINDS)}")
        if s.get("name") is not None and not isinstance(s.get("name"), str):
            out.append(f"{where}.name must be a text")
        p = s.get("prio")
        if p is not None and (num(p) is None or isinstance(p, bool)):
            out.append(f"{where}.prio must be a number")
        if s.get("override_hand") is not None and not isinstance(s["override_hand"], bool):
            out.append(f"{where}.override_hand must be true or false")
        if s.get("hand") is not None:
            if s["hand"] not in HAND_MODES:
                out.append(f"{where}.hand: one of {', '.join(HAND_MODES)}")
            elif s["hand"] == "rebase" and s.get("kind") != "time":
                out.append(f"{where}.hand: rebase only for time scenes")
        lamps = s.get("lamps", {})
        if not isinstance(lamps, dict):
            out.append(f"{where}.lamps must be an object {{lamp id: level}}")
            continue
        if s.get("kind") == "base":
            continue  # (no claim)
        if s.get("kind") == "time":
            out += _check_time_scene(where, s, lamps)
            continue
        for lamp, lev in lamps.items():
            out += _check_level(f"{where}.lamps[{lamp}]", lev)
            if (
                s.get("kind") == "manual"
                and isinstance(lev, dict)
                and lev.get("yield") is True
                and num(p) is not None
                and not isinstance(p, bool)
                and num(p) < YIELD_PRIO  # type: ignore[operator]
            ):
                out.append(
                    f"{where}.lamps[{lamp}].yield has no effect: the scene priority is below "
                    f"{YIELD_PRIO:g}"
                )
            if (
                s.get("kind") == "manual"
                and isinstance(lev, dict)
                and lev.get("yield") is True
                and s.get("override_hand") is True
            ):
                out.append(
                    f"{where}.lamps[{lamp}].yield has no effect: the scene overrides hand "
                    "changes (override_hand)"
                )
    return out


def entry_curve(entry: Any) -> list[Any] | None:
    """The curve points of a time lamp entry: ``curve`` or the two-point form ``from`` / ``to`` /
    ``duration`` (minutes) / ``start`` (minutes, default 0); None when it has neither."""
    if not isinstance(entry, dict):
        return None
    if isinstance(entry.get("curve"), list):
        return list(entry["curve"])
    a, b = entry.get("from"), entry.get("to")
    if isinstance(a, dict) and isinstance(b, dict):
        t0 = num(entry.get("start")) if entry.get("start") is not None else 0.0
        dur = num(entry.get("duration"))
        if t0 is None or dur is None or dur <= 0:
            return None
        return [{**a, "t": t0}, {**b, "t": t0 + dur}]
    return None


def _check_time_scene(where: str, s: dict[str, Any], lamps: dict[str, Any]) -> list[str]:
    out: list[str] = []
    anchor = s.get("anchor", "clock")
    if anchor not in ANCHORS:
        out.append(f"{where}.anchor: one of {', '.join(ANCHORS)}")
        anchor = "clock"
    if s.get("days") is not None:
        try:
            cal.parse_days(str(s["days"]))
        except ValueError as e:
            out.append(f"{where}.days: {e}")
    if s.get("active") is not None and not isinstance(s["active"], bool):
        out.append(f"{where}.active must be true or false")
    if s.get("window") is not None:
        out += _check_window(where, s["window"], anchor == "trigger")
    if not lamps:
        out.append(f"{where}.lamps: a time scene needs at least one lamp with a curve")
    for lamp, ent in lamps.items():
        here = f"{where}.lamps[{lamp}]"
        if isinstance(ent, dict) and ent.get("curve") is None and ent.get("from") is not None:
            if entry_curve(ent) is None:
                out.append(f"{here}: from / to need a duration > 0 (minutes)")
                continue
        if isinstance(ent, dict) and ent.get("lanes") is not None:
            out += check_lanes(f"{here}.lanes", ent["lanes"], str(anchor))
            continue
        pts = entry_curve(ent)
        if pts is None:
            out.append(f"{here}: needs a curve [{{t, bri, ct|hs|rgb}}] or from / to / duration")
            continue
        out += check_curve(f"{here}.curve", pts, str(anchor))
    return out


def parse_window(raw: Any) -> tuple[float, float | str] | None:
    """The start window of a trigger scene: (from minute of day, to minute of day | ``"sunrise"``);
    None when it is missing or malformed."""
    if not isinstance(raw, dict):
        return None
    try:
        h, m = cal.parse_time(str(raw.get("from") or "00:00"))
        lo = float(h * 60 + m)
        to = raw.get("to")
        if to in (None, ""):
            return lo, 1440.0
        if to in ("sunrise", "sun"):  # (``sun`` is the old name)
            return lo, "sunrise"
        h, m = cal.parse_time(str(to))
        return lo, float(h * 60 + m)
    except (ValueError, TypeError):
        return None


def _check_window(where: str, raw: Any, trigger: bool) -> list[str]:
    if not trigger:
        return [f"{where}.window: only with anchor trigger"]
    if parse_window(raw) is None:
        return [f"{where}.window must be {{from: HH:MM, to: HH:MM | sunrise}}"]
    return []


def at_minute(pt: Any) -> float | None:
    """``at`` of a curve point as minutes after midnight (None = no / malformed ``at``)."""
    if not isinstance(pt, dict) or pt.get("at") is None or not isinstance(pt["at"], str):
        return None
    try:
        h, m = cal.parse_time(pt["at"])
    except ValueError:
        return None
    return float(h * 60 + m)


def is_keep(pt: Any) -> bool:
    """A colour-only curve point (``"bri": "keep"``)."""
    return isinstance(pt, dict) and pt.get("bri") == KEEP


class _TimeCheck:
    """The time of the points of one curve / lane, in order: ``t`` strictly ascending (minutes,
    range by anchor) or ``at`` (HH:MM, ascending among the ``at`` points)."""

    def __init__(self, anchor: str) -> None:
        self.anchor = anchor
        self.lo, self.hi = T_RANGE.get(anchor, T_RANGE["clock"])
        self.prev: float | None = None
        self.prev_at: float | None = None
        self.day_off = 0

    def point(self, here: str, pt: dict[str, Any]) -> list[str]:
        out: list[str] = []
        if pt.get("at") is not None:  # (a ``t`` next to it is only the editor's position: ignored)
            a = at_minute(pt)
            if self.anchor == "trigger":
                out.append(f"{here}.at: not with anchor trigger (use t)")
            elif a is None:
                out.append(f"{here}.at must be a time HH:MM")
            else:
                a += self.day_off * 1440.0
                if self.prev_at is not None and self.prev_at - a > AT_ROLL_MIN:
                    self.day_off += 1  # after midnight: the next day (22:00, then 00:30)
                    a += 1440.0
                if self.prev_at is not None and a <= self.prev_at:
                    out.append(f"{here}.at must be later than the clock point before (sorted)")
                self.prev_at = a
        else:
            t = num(pt.get("t"))
            if t is None or isinstance(pt.get("t"), bool):
                out.append(f"{here}.t must be a number (minutes)")
            else:
                if not self.lo <= t <= self.hi:
                    out.append(
                        f"{here}.t must be {self.lo:g}..{self.hi:g} for anchor {self.anchor}"
                    )
                if self.prev is not None and t <= self.prev:
                    out.append(f"{here}.t must be larger than the point before (sorted)")
                self.prev = t
        return out


def check_curve(where: str, pts: list[Any], anchor: str = "clock") -> list[str]:
    """Messages about a curve: 2..20 points, ``t`` strictly ascending (minutes, range by anchor)
    or ``at`` (HH:MM, ascending among the ``at`` points), ``bri`` 0..100 or ``"keep"`` (with a
    colour), at most one colour per point."""
    if not MIN_POINTS <= len(pts) <= MAX_POINTS:
        return [f"{where}: {MIN_POINTS} to {MAX_POINTS} points"]
    out: list[str] = []
    times = _TimeCheck(anchor)
    for i, pt in enumerate(pts, 1):
        here = f"{where}[{i}]"
        if not isinstance(pt, dict):
            out.append(f"{here} must be an object")
            continue
        out += times.point(here, pt)
        out += _check_level(here, pt, start_ok=i == 1, keep_ok=True)
        if i == 2 and is_keep(pt) and is_start_point(pts[0]):
            out.append(f"{here}: a colour-only point cannot follow a start-from-current point")
    return out


def check_lanes(where: str, raw: Any, anchor: str = "clock") -> list[str]:
    """Messages about the automation lanes of a time lamp entry (see the module doc)."""
    if not isinstance(raw, dict) or any(k not in LANES for k in raw):
        return [f"{where} must be an object with {' and / or '.join(LANES)}"]
    lanes = {k: v for k, v in raw.items() if v is not None}
    out: list[str] = []
    for name, pts in lanes.items():
        if not isinstance(pts, list) or not 1 <= len(pts) <= MAX_POINTS:
            out.append(f"{where}.{name}: 1 to {MAX_POINTS} points")
            continue
        times = _TimeCheck(anchor)
        for i, pt in enumerate(pts, 1):
            here = f"{where}.{name}[{i}]"
            if not isinstance(pt, dict):
                out.append(f"{here} must be an object")
                continue
            out += times.point(here, pt)
            if pt.get("shape") is not None and pt["shape"] not in SHAPES:
                out.append(f"{here}.shape: one of {', '.join(SHAPES)}")
            cols = [k for k in core.COLOR_KEYS if pt.get(k) is not None]
            if name == "bri":
                if cols:
                    out.append(f"{here}: a brightness point takes no colour (use the colour lane)")
                elif is_keep(pt):
                    pass
                elif is_start_point(pt):
                    if i > 1 or len(pts) < 2:
                        out.append(f"{here}.bri: null only on the first of at least two points")
                    elif is_keep(pts[1]):
                        out.append(
                            f"{where}.{name}[2]: a colour-only point cannot follow a "
                            "start-from-current point"
                        )
                else:
                    out += _check_level(here, {"bri": pt.get("bri")})
            elif len(cols) != 1:
                out.append(f"{here}: a colour point needs exactly one colour")
            elif pt.get("bri") is not None:
                out.append(f"{here}: a colour point takes no brightness (use the bri lane)")
            else:
                out += _check_level(here, {"bri": 50, cols[0]: pt[cols[0]]})
    if out:
        return out
    if not any(len(pts) >= 2 for pts in lanes.values()):
        return [f"{where}: at least one lane with 2 points"]
    bri = lanes.get("bri")
    if "colour" not in lanes and (bri is None or any(is_keep(p) for p in bri)):
        out.append(
            f"{where}: without a brightness (no bri lane, or bri keep) a colour lane is needed"
        )
    return out


def is_start_point(pt: Any) -> bool:
    """A curve point that starts from the lamp's current level (``"bri": null``)."""
    return isinstance(pt, dict) and "bri" in pt and pt["bri"] is None


def _check_level(where: str, lev: Any, start_ok: bool = False, keep_ok: bool = False) -> list[str]:
    if not isinstance(lev, dict):
        return [f"{where} must be an object"]
    out: list[str] = []
    if is_keep(lev):
        if not keep_ok:
            return [f'{where}.bri: "keep" only in a time curve']
        cols = [k for k in core.COLOR_KEYS if lev.get(k) is not None]
        if len(cols) != 1:
            out.append(f"{where}: a colour-only point (bri keep) needs exactly one colour")
        else:
            got = core.level_from_data({"bri": 50, cols[0]: lev[cols[0]]})
            if got is None or cols[0] not in got:
                out.append(f"{where}.{cols[0]} is malformed")
        return out
    if start_ok and is_start_point(lev):
        cols = [k for k in core.COLOR_KEYS if lev.get(k) is not None]
        if cols:
            out.append(f"{where}: a start-from-current point (bri null) takes no colour")
        return out
    b = num(lev.get("bri"))
    if b is None or isinstance(lev.get("bri"), bool) or not 0 <= b <= 100:
        out.append(
            f"{where}.bri must be 0..100"
            + (" (null only on the first point)" if "bri" in lev and lev["bri"] is None else "")
        )
    cols = [k for k in core.COLOR_KEYS if lev.get(k) is not None]
    if len(cols) > 1:
        out.append(f"{where}: one colour only ({', '.join(cols)})")
    if cols:
        got = core.level_from_data({"bri": 50, cols[0]: lev[cols[0]]})
        if got is None or cols[0] not in got:
            out.append(f"{where}.{cols[0]} is malformed")
    if lev.get("yield") is not None and not isinstance(lev["yield"], bool):
        out.append(f"{where}.yield must be true or false")
    for k in ("up_s", "down_s"):
        if lev.get(k) is not None and (num(lev[k]) is None or num(lev[k]) < 0):  # type: ignore[operator]
            out.append(f"{where}.{k} must be a number >= 0")
    out += _check_cycle(where, lev)
    return out


def _check_cycle(where: str, lev: dict[str, Any]) -> list[str]:
    """The optional colour cycle of a lamp entry (``cycle``, ``period_s``)."""
    out: list[str] = []
    per = lev.get("period_s")
    if lev.get("cycle") is None:
        if per is not None:
            out.append(f"{where}.period_s needs a cycle")
        return out
    if per is not None and (num(per) is None or isinstance(per, bool) or num(per) < MIN_PERIOD_S):  # type: ignore[operator]
        out.append(f"{where}.period_s must be a number >= {MIN_PERIOD_S:g}")
    cyc = lev["cycle"]
    if not isinstance(cyc, list) or len(cyc) < 2:
        out.append(f"{where}.cycle needs at least 2 colours")
        return out
    for i, c in enumerate(cyc, 1):
        w = f"{where}.cycle[{i}]"
        if not isinstance(c, dict):
            out.append(f"{w} must be an object")
            continue
        if c.get("bri") is not None:
            b = num(c["bri"])
            if b is None or isinstance(c["bri"], bool) or not 0 <= b <= 100:
                out.append(f"{w}.bri must be 0..100")
        cols = [k for k in core.COLOR_KEYS if c.get(k) is not None]
        if len(cols) != 1:
            out.append(f"{w}: exactly one colour needed")
            continue
        got = core.level_from_data({"bri": 50, cols[0]: c[cols[0]]})
        if got is None or cols[0] not in got:
            out.append(f"{w}.{cols[0]} is malformed")
    return out


def cycle_levels(entry: dict[str, Any]) -> list[dict[str, Any]]:
    """The levels of a valid colour cycle (an item without ``bri`` takes the entry's)."""
    base = {"bri": entry.get("bri")}
    return [param_level({**base, **c}) for c in entry["cycle"]]


def cycle_period(entry: dict[str, Any]) -> float:
    per = num(entry.get("period_s"))
    return per if per is not None else DEFAULT_PERIOD_S


@dataclass
class Scene:
    id: int
    name: str
    kind: str
    prio: float
    #: lamp id -> {level (bri + colour), up_s, down_s}; time scene: {"curve": [{t, level}]}
    lamps: dict[str, dict[str, Any]] = field(default_factory=dict)
    anchor: str = "clock"
    days: frozenset[int] = cal.ALL_DAYS
    active: bool = True
    #: trigger scene: (from minute of day, to minute of day | "sunrise") of the start window
    window: tuple[float, float | str] | None = None
    #: time scene: what a hand change does (``HAND_MODES``)
    hand: str = "pause"
    #: the claims of the scene end a hand pause and rank above the others
    override_hand: bool = False


def _parse_point(p: dict[str, Any]) -> dict[str, Any]:
    """A curve point of a time lamp: ``t`` (minutes; for an ``at`` point the minute of the day),
    ``level``; ``cur`` (start from current), ``at`` (clock minute) and ``keep`` only when set (the
    point dicts are part of the learned signature)."""
    at = at_minute(p) if p.get("at") is not None else None
    pt: dict[str, Any] = {"t": float(p["t"]) if at is None else at, "level": {}}
    if is_start_point(p):
        pt["cur"] = True
    else:
        pt["level"] = param_level(p)
    if at is not None:
        pt["at"] = at
    if is_keep(p):
        pt["keep"] = True
    return pt


def parse_lanes(raw: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """Checked automation lanes as lane points: ``t`` (for an ``at`` point the minute of the day),
    ``at`` (clock minute) and ``shape`` only when set; a ``bri`` point has ``bri`` (number, None =
    start from current) or ``keep``, a ``colour`` point ``level`` (the colour)."""
    out: dict[str, list[dict[str, Any]]] = {}
    for name in LANES:
        pts = raw.get(name)
        if not pts:
            continue
        lane: list[dict[str, Any]] = []
        for p in pts:
            at = at_minute(p) if p.get("at") is not None else None
            pt: dict[str, Any] = {"t": float(p["t"]) if at is None else at}
            if at is not None:
                pt["at"] = at
            if p.get("shape") in SHAPES and p["shape"] != "linear":
                pt["shape"] = p["shape"]
            if name == "colour":
                pt["level"] = {k: v for k, v in param_level({**p, "bri": 50}).items() if k != "bri"}
            elif is_keep(p):
                pt["keep"] = True
            else:
                pt["bri"] = None if is_start_point(p) else float(p["bri"])
            lane.append(pt)
        out[name] = lane
    return out


def parse_scenes(raw: Any) -> dict[int, Scene]:
    out: dict[int, Scene] = {}
    for s in raw if isinstance(raw, list) else []:
        if not isinstance(s, dict) or not is_id(s.get("id")) or s["id"] in out:
            continue
        kind = s.get("kind") if s.get("kind") in KINDS else "manual"
        prio = num(s.get("prio"))
        lamps: dict[str, dict[str, Any]] = {}
        if kind in ("auto", "manual") and isinstance(s.get("lamps"), dict):
            for lamp, lev in s["lamps"].items():
                if not _check_level("", lev):
                    lamps[str(lamp)] = dict(lev)
        anchor, days, active = "clock", cal.ALL_DAYS, True
        window = parse_window(s.get("window")) if s.get("anchor") == "trigger" else None
        if kind == "time" and isinstance(s.get("lamps"), dict):
            anchor = str(s["anchor"]) if s.get("anchor") in ANCHORS else "clock"
            try:
                days = cal.parse_days(str(s.get("days") or ""))
            except ValueError:
                days = cal.ALL_DAYS
            active = s.get("active") is not False
            for lamp, ent in s["lamps"].items():
                if isinstance(ent, dict) and ent.get("lanes") is not None:
                    if not check_lanes("", ent["lanes"], str(anchor)):
                        lanes = parse_lanes(ent["lanes"])
                        # (``curve``: the merge without a day, clock points at their own minute)
                        lamps[str(lamp)] = {"lanes": lanes, "curve": merge_lanes(lanes, None, 0.0)}
                    continue
                pts = entry_curve(ent)
                if pts is not None and not check_curve("", pts, str(anchor)):
                    lamps[str(lamp)] = {"curve": [_parse_point(p) for p in pts]}
        out[s["id"]] = Scene(
            id=s["id"],
            name=str(s.get("name") or "").strip() or f"Scene {s['id']}",
            kind=str(kind),
            prio=prio if prio is not None else DEFAULT_PRIO.get(str(kind), 0.0),
            lamps=lamps,
            anchor=str(anchor),
            days=days,
            active=active,
            window=window,
            hand="rebase" if kind == "time" and s.get("hand") == "rebase" else "pause",
            override_hand=s.get("override_hand") is True and kind != "base",
        )
    return out


def param_level(entry: dict[str, Any]) -> dict[str, Any]:
    """The level (bri + colour) of a lamp entry as the claim carries it."""
    lev = core.level_from_data({k: entry[k] for k in LEVEL_KEYS if entry.get(k) is not None})
    return lev or {"bri": 0.0}


def level_sig(entry: dict[str, Any]) -> str:
    """Version of a lamp entry's level: a learned override is valid for this signature only."""
    sig = param_level(entry)
    if entry.get("cycle"):  # (changing the cycle ends the learned override too)
        sig = {**sig, "cycle": entry["cycle"], "period_s": entry.get("period_s")}
    return json.dumps(sig, sort_keys=True)


def time_sig(entry: dict[str, Any]) -> str:
    """Version of a time lamp entry: a learned scale / colour is valid for this curve only."""
    return json.dumps(entry.get("lanes") or entry["curve"], sort_keys=True)


def check_auto_map(raw: Any, scenes: dict[int, Scene]) -> list[str]:
    if not isinstance(raw, dict):
        return ["auto_scene must be an object {house mode: scene id}"]
    out = []
    for k, v in raw.items():
        ok = isinstance(v, int) and not isinstance(v, bool) and (v == 0 or v in scenes)
        if not ok or (v != 0 and scenes[v].kind != "auto"):
            out.append(f"auto_scene[{k}]: 0 or the id of an auto scene")
    return out


# -- time scenes --------------------------------------------------------------------------
def valid_sunset(v: float | None) -> float | None:
    return v if v is not None and 0.0 <= v < 24.0 else None


def _round_colour(mode: str, value: Any) -> Any:
    step = COLOUR_STEP[mode]
    if mode == "ct":
        return int(round(float(value) / step) * step)
    hi = {"rgb": [255.0] * 3, "hs": [360.0, 100.0]}[mode]
    # (rounding to a step must stay in range: 255 / 2 rounds to 256)
    return [
        min(h, max(0.0, round(float(x) / step) * step)) for x, h in zip(value, hi, strict=False)
    ]


def _curve_level(pts: list[dict[str, Any]], m: float) -> dict[str, Any] | None:
    """The level of a curve ``m`` minutes after its anchor (None outside the first..last point):
    brightness rounded to 1 %, colour blended and rounded to one colour step."""
    if m < pts[0]["t"] or m >= pts[-1]["t"]:
        return None
    i = max(j for j in range(len(pts) - 1) if pts[j]["t"] <= m)
    a, b = pts[i], pts[i + 1]
    f = (m - a["t"]) / (b["t"] - a["t"]) if b["t"] > a["t"] else 1.0
    if a.get("keep") or b.get("keep"):  # colour only: the brightness stays as it is
        ca = colour_of_data(core.circuit_data(a["level"], 0.0, bri=100.0))
        cb = colour_of_data(core.circuit_data(b["level"], 0.0, bri=100.0))
        out: dict[str, Any] = {"keep": True}
        got = blend(ca, cb, f) if ca is not None and cb is not None else None
        for k, v in (got or {}).items():
            out[_DATA_COLOUR[k]] = _round_colour(_DATA_COLOUR[k], v)
        if got is None and (ca or cb) is not None:
            col1 = ca or cb
            assert col1 is not None
            out[col1[0]] = _round_colour(col1[0], col1[1])
        return out
    ba, bb = float(a["level"].get("bri", 0.0)), float(b["level"].get("bri", 0.0))
    lev: dict[str, Any] = {"bri": float(round(ba + (bb - ba) * f))}
    ca = colour_of_data(core.circuit_data(a["level"], 0.0))
    cb = colour_of_data(core.circuit_data(b["level"], 0.0))
    col = None
    if ca is not None and cb is not None:
        for k, v in blend(ca, cb, f).items():
            col = (_DATA_COLOUR[k], v)
    elif ca is not None or cb is not None:
        col = ca or cb
    if col is not None and lev["bri"] > 0:
        lev[col[0]] = _round_colour(col[0], col[1])
    return lev


def _colour_span(a: dict[str, Any], b: dict[str, Any]) -> float:
    """How many colour steps lie between two levels (0 without a colour at one of them). Colours
    of different modes are compared as RGB (that is what the blend between them is)."""
    for k in ("ct", "hs", "rgb"):
        if a.get(k) is not None and b.get(k) is not None:
            va, vb = a[k], b[k]
            va, vb = (va, vb) if isinstance(va, list | tuple) else ([va], [vb])
            return (
                max(abs(float(x) - float(y)) for x, y in zip(va, vb, strict=False))
                / (COLOUR_STEP[k])
            )
    ca = colour_of_data(core.circuit_data(a, 0.0, bri=100.0))
    cb = colour_of_data(core.circuit_data(b, 0.0, bri=100.0))
    if ca is not None and cb is not None:  # different modes
        return rgb_distance(ca, cb) / COLOUR_STEP["rgb"]
    return 0.0


@dataclass
class TimeView:
    """The time scenes at one moment: lamp -> level per active scene, the claims' ``ts`` and the
    time to the next change."""

    #: scene id -> (start ts of the window, {lamp: level})
    active: dict[int, tuple[float, dict[str, dict[str, Any]]]] = field(default_factory=dict)
    wake: float | None = None
    sunset_from_input: bool = False
    #: (scene id, lamp) -> fade seconds of a start-from-current segment (one claim, the lamp fades)
    fade: dict[tuple[int, str], float] = field(default_factory=dict)
    #: scene id -> timestamp of the anchor (minute 0 of the curve) of the active window
    base: dict[int, float] = field(default_factory=dict)
    #: scene id -> {lamp: curve points with the clock points resolved for the active window}
    curves: dict[int, dict[str, list[dict[str, Any]]]] = field(default_factory=dict)
    #: scene id -> local day of the active window (None for a trigger scene)
    days: dict[int, date | None] = field(default_factory=dict)


def resolve_curve(pts: list[dict[str, Any]], day: date | None, base: float) -> list[dict[str, Any]]:
    """The curve with every clock point (``at``) resolved against the real clock of ``day`` (minutes
    after ``base``; DST-safe), and every point not earlier than the one before it."""
    out: list[dict[str, Any]] = []
    prev: float | None = None
    for p in pts:
        t = p["t"]
        if "at" in p and day is not None:
            h, m = divmod(int(p["at"]), 60)
            t = (cal.at(day, (h, m)) - base) / 60.0
            # a clock time that lies far before the point before it is after midnight (22:00 ->
            # 00:30): the next day
            for k in (1, 2):
                if prev is None or prev - t <= AT_ROLL_MIN:
                    break
                t = (cal.at(day + timedelta(days=k), (h, m)) - base) / 60.0
        if prev is not None and t < prev:
            t = prev
        out.append(p if t == p["t"] else {**p, "t": t})
        prev = t
    return out


def shape_f(shape: str | None, f: float) -> float:
    """Progress of a lane segment of ``shape`` at the linear progress ``f`` (0..1)."""
    if shape == "ease_in":
        return f * f
    if shape == "ease_out":
        return 1.0 - (1.0 - f) * (1.0 - f)
    if shape == "smooth":
        return f * f * (3.0 - 2.0 * f)
    return f


def _lane_seg(
    pts: list[dict[str, Any]], t: float, side: int
) -> tuple[dict[str, Any], dict[str, Any], float]:
    """The segment (a, b) of a lane at ``t`` and the shaped progress in it. ``side`` -1 = just
    before ``t`` (the value a ``hold`` segment still has at its end). Outside the points a == b."""
    if t < pts[0]["t"] or (side < 0 and t <= pts[0]["t"]):
        return pts[0], pts[0], 0.0
    before = [j for j in range(len(pts)) if (pts[j]["t"] < t if side < 0 else pts[j]["t"] <= t)]
    i = max(before)
    if i >= len(pts) - 1:
        return pts[-1], pts[-1], 0.0
    a, b = pts[i], pts[i + 1]
    if a.get("shape") == "hold":
        return a, b, 0.0
    f = (t - a["t"]) / (b["t"] - a["t"]) if b["t"] > a["t"] else 1.0
    return a, b, shape_f(a.get("shape"), min(1.0, max(0.0, f)))


def _lane_colour(pts: list[dict[str, Any]], t: float, side: int) -> dict[str, Any]:
    a, b, f = _lane_seg(pts, t, side)
    ca = colour_of_data(core.circuit_data(a["level"], 0.0, bri=100.0))
    cb = colour_of_data(core.circuit_data(b["level"], 0.0, bri=100.0))
    if f <= 0.0 or ca is None or cb is None or ca == cb:
        return dict(a["level"])
    if f >= 1.0:
        return dict(b["level"])
    return {_DATA_COLOUR[k]: v for k, v in blend(ca, cb, f).items()}


def _lane_times(pts: list[dict[str, Any]]) -> tuple[set[float], set[float]]:
    """(times a merged curve needs a point at, times of a jump) of one resolved lane."""
    times, jumps = {p["t"] for p in pts}, set()
    for a, b in zip(pts, pts[1:], strict=False):
        if b["t"] <= a["t"] or a.get("bri", 0.0) is None:
            continue
        if a.get("shape") == "hold":
            jumps.add(b["t"])
        elif a.get("shape") in SHAPES and a["shape"] != "linear":
            times |= {a["t"] + (b["t"] - a["t"]) * k / SHAPE_STEPS for k in range(1, SHAPE_STEPS)}
    return times, jumps


def merge_lanes(
    lanes: dict[str, list[dict[str, Any]]], day: date | None, base: float
) -> list[dict[str, Any]]:
    """The automation lanes of a lamp as one curve (points ``{t, level, keep?, cur?}`` as
    ``_parse_point`` gives them): clock points resolved for ``day``, a point at every lane point,
    shaped segments cut into linear pieces, a ``hold`` jump as two points at the same minute."""
    bri = resolve_curve(lanes["bri"], day, base) if lanes.get("bri") else None
    col = resolve_curve(lanes["colour"], day, base) if lanes.get("colour") else None
    times: set[float] = set()
    jumps: set[float] = set()
    for lane in (bri, col):
        if lane:
            got = _lane_times(lane)
            times |= got[0]
            jumps |= got[1]
    cur = bri is not None and bri[0].get("bri", 0.0) is None and not bri[0].get("keep")
    out: list[dict[str, Any]] = []
    if cur:
        assert bri is not None
        t0, t1 = bri[0]["t"], bri[1]["t"]
        times = {t for t in times if t >= t1}
        jumps = {t for t in jumps if t > t1}
        out.append({"t": t0, "level": {}, "cur": True})
    for t in sorted(times):
        for side in (-1, 1) if t in jumps else (0,):
            pt: dict[str, Any] = {"t": t, "level": {}}
            if bri is None:
                pt["keep"] = True
            else:
                a, b, f = _lane_seg(bri, t, side)
                if a.get("keep") or b.get("keep"):
                    pt["keep"] = True
                else:
                    va = a["bri"] if a["bri"] is not None else b["bri"]
                    pt["level"]["bri"] = round(va + (b["bri"] - va) * f, 2)
            if col is not None:
                pt["level"] |= _lane_colour(col, t, side)
            out.append(pt)
    return out


def resolve_entry(ent: dict[str, Any], day: date | None, base: float) -> list[dict[str, Any]]:
    """The curve of a time lamp entry for one window (``curve`` or the merged ``lanes``)."""
    if ent.get("lanes"):
        return merge_lanes(ent["lanes"], day, base)
    return resolve_curve(ent["curve"], day, base)


def _runs(
    sc: Scene, today: date, sunset_h: float, trig: dict[int, float]
) -> list[tuple[date | None, float]]:
    """(day, base timestamp) of the windows of a time scene that may be running or come next."""
    if sc.anchor == "trigger":
        return [(None, trig[sc.id])] if sc.id in trig else []
    out: list[tuple[date | None, float]] = []
    for off in (-1, 0, 1, 2):
        day = today + timedelta(days=off)
        if day.weekday() in sc.days:
            out.append((day, _anchor_ts(day, sunset_h if sc.anchor == "sunset" else 0.0)))
    return out


def _anchor_ts(day: date, hours: float) -> float:
    """Timestamp of local ``hours`` (of the day's clock) on ``day``; DST-safe, so a sunset anchor
    on the day the clocks change still lies at that clock time."""
    minutes = hours * 60.0
    whole = int(minutes)
    return cal.at(day, (whole // 60, whole % 60)) + (minutes - whole) * 60.0


def time_view(
    scenes: dict[int, Scene],
    now: float,
    sunset_h: float,
    from_input: bool,
    trig: dict[int, float] | None = None,
    latch: dict[int, tuple[date, float]] | None = None,
) -> TimeView:
    """``trig``: scene id -> start timestamp of the running / last run of a trigger scene.
    ``latch``: scene id -> (day, start timestamp) of the running window of a sunset scene: it
    keeps the identity (``view.active`` start = the ``ts`` of its claims, the key of the rebase and
    adaptation state) when the sunset input moves a few seconds at midnight; the curve itself
    follows the input."""
    view = TimeView(sunset_from_input=from_input)
    wakes: list[float] = []
    today = cal.local(now).date()
    for sc in scenes.values():
        if sc.kind != "time" or not sc.active or not sc.lamps:
            continue
        for day, base in _runs(sc, today, sunset_h, trig or {}):
            curves = {lamp: resolve_entry(ent, day, base) for lamp, ent in sc.lamps.items()}
            tmin = min(c[0]["t"] for c in curves.values())
            tmax = max(c[-1]["t"] for c in curves.values())
            start, end = base + tmin * 60.0, base + tmax * 60.0
            if now < start:
                wakes.append(start - now)
                continue
            if now >= end:
                continue
            m = (now - base) / 60.0
            levels: dict[str, dict[str, Any]] = {}
            for lamp, pts in curves.items():
                if pts[0].get("cur") and pts[0]["t"] <= m < pts[1]["t"]:
                    levels[lamp] = {
                        "bri": float(pts[1]["level"].get("bri", 0.0)),
                        **{k: v for k, v in pts[1]["level"].items() if k != "bri"},
                    }
                    view.fade[(sc.id, lamp)] = (pts[1]["t"] - pts[0]["t"]) * 60.0
                    wakes.append(max(base + pts[1]["t"] * 60.0 - now, 0.5))
                    continue
                lev = _curve_level(pts, m)
                if lev is None:  # before this lamp's first point or after its last one
                    first = base + pts[0]["t"] * 60.0
                    if now < first:
                        wakes.append(first - now)
                    continue
                levels[lamp] = lev
                i = max(j for j in range(len(pts) - 1) if pts[j]["t"] <= m)
                a, b = pts[i], pts[i + 1]
                colour_only = bool(a.get("keep") or b.get("keep"))
                n = max(
                    0.0
                    if colour_only
                    else abs(b["level"].get("bri", 0.0) - a["level"].get("bri", 0.0)),
                    _colour_span(a["level"], b["level"]),
                    1.0,
                )
                seg_s = (b["t"] - a["t"]) * 60.0
                step = seg_s / math.ceil(n)
                k = math.floor((now - (base + a["t"] * 60.0)) / step + 1e-9) + 1
                nxt = min(base + a["t"] * 60.0 + k * step, base + b["t"] * 60.0)
                wakes.append(max(nxt - now, 0.5))
            if levels:
                held = (latch or {}).get(sc.id)
                ident = held[1] if held is not None and held[0] == day else start
                view.active[sc.id] = (ident, levels)
                view.base[sc.id] = base
                view.curves[sc.id] = curves
                view.days[sc.id] = day
            wakes.append(end - now)
            break
    view.wake = min((w for w in wakes if w > 0), default=None)
    if view.wake is not None:
        view.wake = min(view.wake, MAX_WAKE_S)
    return view


# -- hand rebase -----------------------------------------------------------------------------
def _colour_keys(level: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in level.items() if k in core.COLOR_KEYS}


def channel_points(
    ent: dict[str, Any], day: date | None, base: float
) -> tuple[list[dict[str, Any]] | None, list[dict[str, Any]] | None]:
    """The brightness points ``{t, v, shape?}`` and the colour points ``{t, v (colour), shape?}``
    of a time lamp entry for one window (clock points resolved for ``day``); None = the entry has
    no such channel. The next point of a channel is what a rebased hand value runs to."""
    if ent.get("lanes"):
        lanes = ent["lanes"]
        bri = [
            {"t": p["t"], "v": float(p["bri"]), **({"shape": p["shape"]} if p.get("shape") else {})}
            for p in (resolve_curve(lanes["bri"], day, base) if lanes.get("bri") else [])
            if not p.get("keep") and p.get("bri") is not None
        ]
        col = [
            {
                "t": p["t"],
                "v": dict(p["level"]),
                **({"shape": p["shape"]} if p.get("shape") else {}),
            }
            for p in (resolve_curve(lanes["colour"], day, base) if lanes.get("colour") else [])
            if p.get("level")
        ]
        return bri or None, col or None
    pts = resolve_curve(ent["curve"], day, base)
    bri = [
        {"t": p["t"], "v": float(p["level"]["bri"])}
        for p in pts
        if not p.get("keep") and not p.get("cur") and "bri" in p["level"]
    ]
    col = [{"t": p["t"], "v": c} for p in pts if (c := _colour_keys(p["level"]))]
    return bri or None, col or None


def _segment(pts: list[dict[str, Any]], th: float, m: float) -> tuple[dict[str, Any] | None, float]:
    """(next point after the hand time ``th``, shaped progress to it at minute ``m``); progress is
    0 for a ``hold`` segment. The next point is None when the hand time is behind the last one."""
    a = b = None
    for p in pts:
        if p["t"] <= th:
            a = p
        elif b is None:
            b = p
    if b is None:
        return None, 0.0
    if a is not None and a.get("shape") == "hold":
        return b, 0.0
    f = min(1.0, max(0.0, (m - th) / (b["t"] - th)))
    return b, shape_f(a.get("shape") if a is not None else None, f)


def rebased_bri(
    pts: list[dict[str, Any]], th: float, vh: float, m: float
) -> tuple[float | None, float | None, float]:
    """(brightness, minute of the next point, steps) of a brightness that was set to ``vh`` by
    hand at minute ``th``, at minute ``m``: it runs to the next point of the lane (same shape),
    then the curve is valid again (brightness None); without a next point the hand value holds
    (minute None)."""
    b, f = _segment(pts, th, m)
    if b is None:
        return vh, None, 1.0
    if m >= b["t"]:
        return None, b["t"], 1.0
    return vh + (b["v"] - vh) * f, b["t"], max(abs(b["v"] - vh), 1.0)


def rebased_colour(
    pts: list[dict[str, Any]], th: float, ch: dict[str, Any], m: float
) -> tuple[dict[str, Any] | None, float | None, float]:
    """The same for the colour ``ch`` (``{ct | hs | rgb}``): blended to the colour of the next
    point of the colour lane, rounded to one colour step."""
    b, f = _segment(pts, th, m)
    if b is None:
        return dict(ch), None, 1.0
    if m >= b["t"]:
        return None, b["t"], 1.0
    steps = max(_colour_span(ch, b["v"]), 1.0)
    ca = colour_of_data(core.circuit_data(ch, 0.0, bri=100.0))
    cb = colour_of_data(core.circuit_data(b["v"], 0.0, bri=100.0))
    if f <= 0.0 or ca is None or cb is None or ca == cb:
        return dict(ch), b["t"], steps
    got = blend(ca, cb, f)
    return (
        {_DATA_COLOUR[k]: _round_colour(_DATA_COLOUR[k], v) for k, v in got.items()},
        b["t"],
        steps,
    )


def rebase_wake(steps: float, t_hand: float, t_next: float, now: float) -> float:
    """Seconds to the next step of a rebased channel (one step per brightness percent / colour
    step on the way from the hand time to the next point, both timestamps)."""
    step = (t_next - t_hand) / math.ceil(steps)
    k = math.floor((now - t_hand) / step + 1e-9) + 1
    return max(min(t_hand + k * step, t_next) - now, 0.5)


TIME_GATES = ("house", "always")


def house_is_away(house: dict[str, Any]) -> bool:
    """True when a house state was delivered and says away / vacation (time scenes are off then;
    present, sleep, guests and an unknown house state count as present)."""
    if not house.get("known"):
        return False
    flags_raw = house.get("flags")
    flags: dict[str, Any] = flags_raw if isinstance(flags_raw, dict) else {}
    return (
        str(house.get("class")) in ("away", "vacation")
        or str(house.get("mode")) in ("away", "vacation")
        or flags.get("away") is True
        or flags.get("vacation") is True
    )


def _clean_time_entry(ent: Any, key: str) -> dict[str, Any] | None:
    """A retained time adaptation (``key`` ``sig`` = learned, ``ws`` = this window's) or None."""
    if not isinstance(ent, dict):
        return None
    sc, v = num(ent.get("scale")), ent.get(key)
    if sc is None or not (isinstance(v, str) if key == "sig" else num(v) is not None):
        return None
    col = core.level_from_data({"bri": 50, **(ent.get("col") or {})})
    col = {k: x for k, x in (col or {}).items() if k in core.COLOR_KEYS}
    return {key: v, "scale": sc, "col": col or None}


def _clean_rebase(ent: Any) -> dict[str, Any] | None:
    """A retained rebase entry ``{ws, bri?: {t, v}, col?: {t, v}}`` or None."""
    if not isinstance(ent, dict) or num(ent.get("ws")) is None:
        return None
    out: dict[str, Any] = {"ws": num(ent.get("ws"))}
    b = ent.get("bri")
    if isinstance(b, dict) and num(b.get("t")) is not None and num(b.get("v")) is not None:
        out["bri"] = {"t": num(b["t"]), "v": num(b["v"])}
    c = ent.get("col")
    if isinstance(c, dict) and num(c.get("t")) is not None and isinstance(c.get("v"), dict):
        got = core.level_from_data({"bri": 50, **c["v"]})
        col = _colour_keys(got) if got else {}
        if col:
            out["col"] = {"t": num(c["t"]), "v": col}
    return out if len(out) > 1 else None


def _clean_prev(ent: Any) -> dict[str, Any] | None:
    """A retained ``learn_prev`` entry or None."""
    if not isinstance(ent, dict):
        return None
    if ent.get("kind") == "level":
        old = ent.get("old")
        lev = core.level_from_data(old.get("level")) if isinstance(old, dict) else None
        if isinstance(old, dict) and isinstance(old.get("sig"), str) and lev is not None:
            return {"kind": "level", "old": {"sig": old["sig"], "level": lev}}
        return {"kind": "level", "old": None}
    if ent.get("kind") == "time":
        return {
            "kind": "time",
            "adapt": _clean_time_entry(ent.get("adapt"), "ws"),
            "learned": _clean_time_entry(ent.get("learned"), "sig"),
        }
    return None


# -- the logic ----------------------------------------------------------------------------
@dataclass
class Cfg:
    scenes: dict[int, Scene] = field(default_factory=dict)
    auto_scene: dict[str, int] = field(default_factory=lambda: dict(DEFAULT_AUTO))
    lux_on: float = 30.0
    t_run_on: float = 900.0
    manual_timeout: float = 14400.0
    learn: bool = True
    #: sunset (hours of the local day) when ``SUN`` is not wired or gives no valid value
    sunset_fallback: float = DEFAULT_SUNSET_H
    #: ``house``: time scenes run only while the house is present-like; ``always``
    time_gate: str = "house"


@dataclass
class Ev:
    now: float
    #: PRES / MOT (None = unwired or invalid)
    pres: bool | None = None
    mot: bool | None = None
    lux: float | None = None
    house: dict[str, Any] = field(default_factory=dict)
    en: bool = True
    #: SCENE input value (None = unwired)
    scene_in: float | None = None
    tap: bool = False
    end: bool = False
    clear: bool = False
    #: a pick of the Home Assistant select: PICK_AUTO, PICK_OFF or a scene id
    pick: int | None = None
    #: learn messages (``{src, scene, lamp, level, ...}``) addressed to this block
    learn: list[dict[str, Any]] = field(default_factory=list)
    #: sunset in hours of the local day (the ``SET`` output of ``SUN``); None = not wired / invalid
    sunset: float | None = None
    #: sunrise in hours of the local day (the ``RISE`` output of ``SUN``); None = not wired
    sunrise: float | None = None
    #: requests to drop learned levels: (scene id | None = all, lamp | None = all lamps)
    clear_some: list[tuple[int | None, str | None]] = field(default_factory=list)
    #: the ``START`` input (None = unwired): its rising edge starts the trigger scenes
    start: bool | None = None


@dataclass
class Out:
    claims: list[dict[str, Any]]
    scene: int
    why: str
    args: dict[str, Any]
    status: dict[str, Any]
    wake: float | None


@dataclass
class MgrLogic:
    cfg: Cfg
    #: the manual scene (None = none, 0 = off, else a scene id), when it started
    manual: int | None = None
    manual_t: float = 0.0
    manual_ts: float = 0.0
    last_manual: int | None = None
    auto_on: bool = False
    auto_id: int = 0
    auto_ts: float = 0.0
    #: the room-empty claim is held until this time (0 = none): scene, ts
    hold_until: float = 0.0
    hold_id: int = 0
    hold_ts: float = 0.0
    fall_t: float | None = None
    raw_present: bool = False
    #: scene id (text) -> lamp -> {sig, level}
    learned: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    #: time scenes: scene id (text) -> lamp -> {sig, scale, col} (permanent, with ``learn``)
    t_learned: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    #: time scenes: scene id (text) -> lamp -> {ws, scale, col} (valid in the window from ``ws``)
    t_adapt: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    #: scene id (text) -> lamp -> what the first hand change of the running hand pause replaced,
    #: so ``RESUME`` of the lamp can drop it: ``{"kind": "level", "old": entry | None}`` or
    #: ``{"kind": "time", "adapt": entry | None, "learned": entry | None}``
    learn_prev: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    #: trigger scenes: scene id (text) -> {ts (start of the run), day (local date of the start)}
    trig: dict[str, dict[str, Any]] = field(default_factory=dict)
    #: time scenes with ``hand: rebase``: scene id (text) -> lamp -> {ws (window start), bri: {t,
    #: v} (hand time, hand brightness), col: {t, v}}; valid in the window ``ws`` only
    rebase: dict[str, dict[str, dict[str, Any]]] = field(default_factory=dict)
    #: sunset scenes: scene id (text) -> {day (local date), start (timestamp)} of the running
    #: window, latched while it runs so the sunset input moving at midnight keeps its identity
    win: dict[str, dict[str, Any]] = field(default_factory=dict)
    # not retained: edge memory
    _prev: dict[str, Any] = field(default_factory=dict)
    _why: str = ""
    _cycle_wakes: list[float] = field(default_factory=list)

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> dict[str, Any]:
        return {
            "manual": self.manual,
            "manual_t": self.manual_t,
            "manual_ts": self.manual_ts,
            "last_manual": self.last_manual,
            "auto_on": self.auto_on,
            "auto_id": self.auto_id,
            "auto_ts": self.auto_ts,
            "learned": self.learned,
            "t_learned": self.t_learned,
            "t_adapt": self.t_adapt,
            "learn_prev": self.learn_prev,
            "trig": self.trig,
            "rebase": self.rebase,
            "win": self.win,
        }

    def set_state(self, st: Any) -> None:
        if not isinstance(st, dict):
            return
        m = st.get("manual")
        self.manual = m if isinstance(m, int) and not isinstance(m, bool) and m >= 0 else None
        for key in ("manual_t", "manual_ts", "auto_ts"):
            v = num(st.get(key))
            setattr(self, key, v if v is not None else 0.0)
        lm = st.get("last_manual")
        self.last_manual = lm if is_id(lm) else None
        self.auto_on = st.get("auto_on") is True
        ai = st.get("auto_id")
        self.auto_id = ai if is_id(ai) else 0
        if self.auto_id == 0:
            self.auto_on = False
        self.learned = {}
        raw = st.get("learned")
        for sid, lamps in (raw if isinstance(raw, dict) else {}).items():
            if not isinstance(lamps, dict):
                continue
            for lamp, ent in lamps.items():
                if isinstance(ent, dict) and isinstance(ent.get("sig"), str):
                    lev = core.level_from_data(ent.get("level"))
                    if lev is not None:
                        self.learned.setdefault(str(sid), {})[str(lamp)] = {
                            "sig": ent["sig"],
                            "level": lev,
                        }

        self.t_learned, self.t_adapt = {}, {}
        for attr, key in (("t_learned", "sig"), ("t_adapt", "ws")):
            raw = st.get(attr)
            for sid, lamps in (raw if isinstance(raw, dict) else {}).items():
                for lamp, ent in (lamps if isinstance(lamps, dict) else {}).items():
                    got = _clean_time_entry(ent, key)
                    if got is not None:
                        getattr(self, attr).setdefault(str(sid), {})[str(lamp)] = got
        self.trig = {}
        raw = st.get("trig")
        for sid, ent in (raw if isinstance(raw, dict) else {}).items():
            ts = num(ent.get("ts")) if isinstance(ent, dict) else None
            if ts is not None and isinstance(ent.get("day"), str):
                self.trig[str(sid)] = {"ts": ts, "day": ent["day"]}
        self.rebase = {}
        raw = st.get("rebase")
        for sid, lamps in (raw if isinstance(raw, dict) else {}).items():
            for lamp, ent in (lamps if isinstance(lamps, dict) else {}).items():
                got = _clean_rebase(ent)
                if got is not None:
                    self.rebase.setdefault(str(sid), {})[str(lamp)] = got
        self.win = {}
        raw = st.get("win")
        for sid, ent in (raw if isinstance(raw, dict) else {}).items():
            start = num(ent.get("start")) if isinstance(ent, dict) else None
            if start is not None and isinstance(ent.get("day"), str):
                try:
                    date.fromisoformat(ent["day"])
                except ValueError:
                    continue  # a corrupt entry is dropped (the window is latched again)
                self.win[str(sid)] = {"day": ent["day"], "start": start}
        self.learn_prev = {}
        raw = st.get("learn_prev")
        for sid, lamps in (raw if isinstance(raw, dict) else {}).items():
            for lamp, ent in (lamps if isinstance(lamps, dict) else {}).items():
                got = _clean_prev(ent)
                if got is not None:
                    self.learn_prev.setdefault(str(sid), {})[str(lamp)] = got

    # -- helpers --------------------------------------------------------------------------
    def _time_adapt_of(self, sc: Scene, lamp: str, ws: float | None) -> dict[str, Any] | None:
        """The hand adaptation of a time lamp: this window's, else the permanent one."""
        a = self.t_adapt.get(str(sc.id), {}).get(lamp)
        if a is not None and ws is not None and a["ws"] == ws:
            return a
        got = self.t_learned.get(str(sc.id), {}).get(lamp)
        if got is not None and lamp in sc.lamps and got["sig"] == time_sig(sc.lamps[lamp]):
            return got
        return None

    def _adapt_view(self, view: TimeView) -> None:
        """Scale the brightness and swap the colour of the time levels that have an adaptation."""
        for sid, (start, levels) in view.active.items():
            sc = self.cfg.scenes[sid]
            if sc.hand == "rebase":
                continue  # (the hand value rebases the curve instead)
            for lamp, lev in list(levels.items()):
                ad = self._time_adapt_of(sc, lamp, start)
                if ad is None:
                    continue
                if lev.get("keep"):  # colour only: no brightness to scale, the learned colour holds
                    if ad.get("col"):
                        levels[lamp] = {"keep": True, **ad["col"]}
                    continue
                bri = float(max(0.0, min(100.0, round(float(lev.get("bri", 0.0)) * ad["scale"]))))
                new: dict[str, Any] = {"bri": bri}
                col = ad.get("col")
                if bri > 0:
                    new |= col or {k: v for k, v in lev.items() if k in core.COLOR_KEYS}
                levels[lamp] = new

    def _prune_time(self, raw: TimeView) -> None:
        for sid in list(self.t_adapt):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            ws = raw.active[sc.id][0] if sc is not None and sc.id in raw.active else None
            for lamp in list(self.t_adapt[sid]):
                if (
                    sc is None
                    or sc.hand == "rebase"
                    or lamp not in sc.lamps
                    or self.t_adapt[sid][lamp]["ws"] != ws
                ):
                    del self.t_adapt[sid][lamp]
            if not self.t_adapt[sid]:
                del self.t_adapt[sid]
        for sid in list(self.t_learned):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            for lamp in list(self.t_learned[sid]):
                if (
                    sc is None
                    or lamp not in sc.lamps
                    or sc.kind != "time"
                    or sc.hand == "rebase"
                    or self.t_learned[sid][lamp]["sig"] != time_sig(sc.lamps[lamp])
                ):
                    del self.t_learned[sid][lamp]
            if not self.t_learned[sid]:
                del self.t_learned[sid]
        for sid in list(self.rebase):  # (valid in the window of the hand change only)
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            ws = raw.active[sc.id][0] if sc is not None and sc.id in raw.active else None
            for lamp in list(self.rebase[sid]):
                if (
                    sc is None
                    or sc.hand != "rebase"
                    or lamp not in sc.lamps
                    or self.rebase[sid][lamp]["ws"] != ws
                ):
                    del self.rebase[sid][lamp]
            if not self.rebase[sid]:
                del self.rebase[sid]

    def _latch_windows(self, view: TimeView) -> None:
        """Latch the start of every running window of a sunset scene, drop the latch of a window
        that is over (or no longer running)."""
        for key in list(self.win):
            running = view.days.get(int(key)) if key.isdigit() else None
            if running is None or running.isoformat() != self.win[key]["day"]:
                del self.win[key]
        for sid, day in view.days.items():
            if day is not None and self.cfg.scenes[sid].anchor == "sunset":
                if str(sid) not in self.win:
                    self.win[str(sid)] = {"day": day.isoformat(), "start": view.active[sid][0]}

    def _prune_prev(self) -> None:
        for sid in list(self.learn_prev):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            for lamp in list(self.learn_prev[sid]):
                if sc is None or lamp not in sc.lamps:
                    del self.learn_prev[sid][lamp]
            if not self.learn_prev[sid]:
                del self.learn_prev[sid]

    def _learn_time(
        self, sc: Scene, lamp: str, lev: dict[str, Any] | None, raw: TimeView, now: float
    ) -> bool:
        """Adopt a hand change at a time lamp (see the module doc); False = not adopted."""
        act = raw.active.get(sc.id)
        if act is None or lev is None or lamp not in act[1] or (sc.id, lamp) in raw.fade:
            return False
        if act[1][lamp].get("keep"):  # colour only: no brightness to scale
            return False
        hand = float(lev.get("bri", 0.0))
        if hand < SCALE_HAND_MIN:
            return False
        minute = (now - raw.base[sc.id]) / 60.0
        ref: float | None = float(act[1][lamp].get("bri", 0.0))
        if ref is not None and ref < SCALE_REF_MIN:
            ref = next(
                (
                    float(p["level"].get("bri", 0.0))
                    for p in raw.curves[sc.id][lamp]
                    if p["t"] > minute
                    and not p.get("keep")
                    and float(p["level"].get("bri", 0.0)) >= SCALE_REF_MIN
                ),
                None,
            )
        scale = min(hand / ref, MAX_SCALE) if ref else 1.0
        col = {k: lev[k] for k in core.COLOR_KEYS if lev.get(k) is not None} or None
        ent = {"scale": scale, "col": col}
        self.t_adapt.setdefault(str(sc.id), {})[lamp] = {"ws": act[0], **ent}
        if self.cfg.learn:
            self.t_learned.setdefault(str(sc.id), {})[lamp] = {
                "sig": time_sig(sc.lamps[lamp]),
                **ent,
            }
        return True

    def _rebase_time(
        self,
        sc: Scene,
        lamp: str,
        lev: dict[str, Any] | None,
        dev: dict[str, Any],
        raw: TimeView,
        t_hand: float,
    ) -> bool:
        """Rebase the changed channels of a time lamp on the hand value (see the module doc);
        ``dev`` = what the lamp says deviated (``{bri, col}``); False = nothing rebased."""
        act = raw.active.get(sc.id)
        if act is None or lev is None or lamp not in act[1]:
            return False
        bri_pts, col_pts = channel_points(sc.lamps[lamp], raw.days.get(sc.id), raw.base[sc.id])
        old = self.rebase.get(str(sc.id), {}).get(lamp)
        new: dict[str, Any] = dict(old) if old is not None and old["ws"] == act[0] else {}
        new["ws"] = act[0]
        done = False
        hand = num(lev.get("bri"))
        if (
            dev.get("bri") is True
            and bri_pts
            and not act[1][lamp].get("keep")
            and hand is not None
            and hand >= SCALE_HAND_MIN
        ):
            new["bri"] = {"t": t_hand, "v": hand}
            done = True
        col = _colour_keys(lev)
        if dev.get("col") is True and col_pts and col:
            new["col"] = {"t": t_hand, "v": col}
            done = True
        if done:
            self.rebase.setdefault(str(sc.id), {})[lamp] = new
        return done

    def _rebase_view(self, view: TimeView, now: float, wakes: list[float]) -> set[int]:
        """Apply the hand values of ``hand: rebase`` scenes to the time levels; the ids of the
        scenes that have one, the wakes of the steps on the way to the next points."""
        out: set[int] = set()
        for sid, (start, levels) in view.active.items():
            sc = self.cfg.scenes[sid]
            ents = self.rebase.get(str(sid))
            if sc.hand != "rebase" or not ents:
                continue
            base = view.base[sid]
            m = (now - base) / 60.0
            for lamp, lev in list(levels.items()):
                rb = ents.get(lamp)
                if rb is None or rb["ws"] != start:
                    continue
                bri_pts, col_pts = channel_points(sc.lamps[lamp], view.days.get(sid), base)
                new = dict(lev)
                b, c = rb.get("bri"), rb.get("col")
                if b is not None and bri_pts and not lev.get("keep"):
                    v, tb, n = rebased_bri(bri_pts, (b["t"] - base) / 60.0, b["v"], m)
                    if v is not None:
                        new["bri"] = float(max(0.0, min(100.0, round(v))))
                        out.add(sid)
                        # (a start-from-current segment: the manager steps the rebased curve, the
                        # lamp does not fade over the whole segment again)
                        view.fade.pop((sid, lamp), None)
                        if tb is not None:
                            wakes.append(rebase_wake(n, b["t"], base + tb * 60.0, now))
                if c is not None and col_pts:
                    got, tb, n = rebased_colour(col_pts, (c["t"] - base) / 60.0, c["v"], m)
                    if got is not None:
                        new = {k: v2 for k, v2 in new.items() if k not in core.COLOR_KEYS} | got
                        out.add(sid)
                        if tb is not None:
                            wakes.append(rebase_wake(n, c["t"], base + tb * 60.0, now))
                if not new.get("keep") and float(new.get("bri", 0.0)) <= 0.0:
                    new = {"bri": 0.0}  # (off: no colour, as the curve does)
                levels[lamp] = new
        return out

    def _keep_prev(self, sc: Scene, lamp: str, fresh: bool) -> None:
        """Remember what a hand change is about to replace (the first one of a hand pause; later
        ones keep the first), so ``_revert`` can bring it back."""
        sid = str(sc.id)
        if not fresh and lamp in self.learn_prev.get(sid, {}):
            return
        if sc.kind == "time":
            ent: dict[str, Any] = {
                "kind": "time",
                "adapt": _copy(self.t_adapt.get(sid, {}).get(lamp)),
                "learned": _copy(self.t_learned.get(sid, {}).get(lamp)),
            }
        else:
            ent = {"kind": "level", "old": _copy(self.learned.get(sid, {}).get(lamp))}
        self.learn_prev.setdefault(sid, {})[lamp] = ent

    def _commit(self, sc: Scene, lamp: str) -> None:
        """The hand change stays (SAVE, or the pause ended by itself): forget what a revert would
        have brought back."""
        sid = str(sc.id)
        self.learn_prev.get(sid, {}).pop(lamp, None)
        if not self.learn_prev.get(sid, True):
            del self.learn_prev[sid]

    def _revert(self, sc: Scene, lamp: str) -> bool:
        """Undo the hand change of the running pause: the learned level (or the time factor and
        colour of this window and the stored factor) is what it was before; True if known."""
        sid = str(sc.id)
        prev = self.learn_prev.get(sid, {}).pop(lamp, None)
        if not self.learn_prev.get(sid, True):
            del self.learn_prev[sid]
        if prev is None:
            return False
        stores: list[tuple[dict[str, dict[str, dict[str, Any]]], Any]] = (
            [(self.t_adapt, prev["adapt"]), (self.t_learned, prev["learned"])]
            if prev["kind"] == "time"
            else [(self.learned, prev["old"])]
        )
        for store, old in stores:
            if old is None:
                store.get(sid, {}).pop(lamp, None)
                if not store.get(sid, True):
                    del store[sid]
            else:
                store.setdefault(sid, {})[lamp] = old
        return True

    def effective(self, sc: Scene, lamp: str) -> dict[str, Any]:
        """The level of a lamp in a scene: the learned override while it is still valid."""
        ent = sc.lamps[lamp]
        got = self.learned.get(str(sc.id), {}).get(lamp)
        return dict(got["level"]) if got and got["sig"] == level_sig(ent) else param_level(ent)

    def _prune_learned(self) -> None:
        for sid in list(self.learned):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            for lamp in list(self.learned[sid]):
                if (
                    sc is None
                    or lamp not in sc.lamps
                    or (self.learned[sid][lamp]["sig"] != level_sig(sc.lamps[lamp]))
                ):
                    del self.learned[sid][lamp]
            if not self.learned[sid]:
                del self.learned[sid]

    def _desired(self, house: dict[str, Any]) -> int:
        mode, cls = str(house.get("mode", "present")), str(house.get("class", "present"))
        table = self.cfg.auto_scene
        v = table.get(mode, table.get(cls, table.get("present", 0)))
        sc = self.cfg.scenes.get(v)
        return v if sc is not None and sc.kind == "auto" else 0

    def _start_triggers(self, ev: Ev, rise_h: float, gated: bool = False) -> None:
        """``START`` is true: start every enabled trigger scene whose window holds the time now,
        once per local day (level-triggered: a ``START`` that is already true when the window opens
        starts it; an edge that comes while the automation is off, the house gate blocks or the
        time is outside the window is not kept for later); drop the runs of scenes that are gone.
        A run that is still running (also past midnight) is never restarted."""
        for sid in list(self.trig):
            sc = self.cfg.scenes.get(int(sid)) if sid.isdigit() else None
            if sc is None or sc.kind != "time" or sc.anchor != "trigger":
                del self.trig[sid]
        if ev.start is not True or not ev.en or gated:
            return
        loc = cal.local(ev.now)
        minute = loc.hour * 60 + loc.minute + loc.second / 60.0
        today = loc.date().isoformat()
        for sc in self.cfg.scenes.values():
            if sc.kind != "time" or sc.anchor != "trigger" or not sc.active or not sc.lamps:
                continue
            run = self.trig.get(str(sc.id))
            if run is not None:
                end = float(run["ts"]) + max(e["curve"][-1]["t"] for e in sc.lamps.values()) * 60.0
                if run.get("day") == today or ev.now < end:
                    continue  # started today, or still running (a run past midnight)
            if loc.weekday() not in sc.days:
                continue
            lo, hi = sc.window if sc.window is not None else (0.0, 1440.0)
            if hi == "sunrise":
                hi = rise_h * 60.0
            inside = lo <= minute < hi if lo <= hi else (minute >= lo or minute < hi)  # type: ignore[operator]
            if inside:
                self.trig[str(sc.id)] = {"ts": ev.now, "day": today}

    def _edge(self, key: str, value: Any) -> bool:
        """A rising edge of a BOOL input (the value at the first run is no edge)."""
        was = self._prev.get(key, value)
        self._prev[key] = value
        return bool(value) and not was

    def _claims(
        self,
        sc: Scene,
        source: str,
        ts: float,
        empty: bool = False,
        caps: dict[str, float] | None = None,
        now: float | None = None,
    ) -> list[Any]:
        """One claim per lamp of the scene. ``empty``: the room-empty claim without a level (it
        only ends a hand pause and releases the claim). ``caps``: brightness caps per lamp."""
        out = []
        for lamp, ent in sc.lamps.items():
            prio = sc.prio
            if sc.kind == "manual" and ent.get("yield") is True and not sc.override_hand:
                prio = min(prio, YIELD_PRIO)
            c: dict[str, Any] = {
                "source": source,
                "scene": sc.id,
                "prio": prio,
                "kind": source,
                "up_s": num(ent.get("up_s")),
                "down_s": num(ent.get("down_s")),
                "ts": ts,
                "room_empty": empty,
                "lamp": lamp,
            }
            if sc.override_hand and not empty:
                c["override"] = True
            if not empty:
                lev = self.effective(sc, lamp)
                cyc = self._cycle_step(sc, lamp, ts, now)
                if cyc is not None:
                    lev, c["up_s"], c["down_s"] = cyc[0], cyc[1], cyc[1]
                cap = (caps or {}).get(lamp)
                if cap is not None and float(lev.get("bri", 0.0)) > cap:
                    lev = {**lev, "bri": cap}
                c["level"] = lev
            out.append(c)
        return out

    def _cycle_step(
        self, sc: Scene, lamp: str, ts: float, now: float | None
    ) -> tuple[dict[str, Any], float] | None:
        """(level, fade seconds) of a cycling lamp: colour ``i`` of the cycle, ``i`` = periods since
        the claim started; the next change is queued in ``_cycle_wakes``. A learned (hand) level
        replaces the cycle of that lamp."""
        ent = sc.lamps[lamp]
        if now is None or not ent.get("cycle") or _check_cycle("", ent):
            return None
        got = self.learned.get(str(sc.id), {}).get(lamp)
        if got and got["sig"] == level_sig(ent):
            return None
        levels, per = cycle_levels(ent), cycle_period(ent)
        n = int((max(0.0, now - ts) + 1e-6) // per)
        self._cycle_wakes.append(per * (n + 1) - (now - ts))
        return levels[n % len(levels)], per

    def _time_claims(self, view: TimeView) -> list[dict[str, Any]]:
        out = []
        for sid, (start, levels) in view.active.items():
            sc = self.cfg.scenes[sid]
            for lamp, lev in levels.items():
                fade = view.fade.get((sid, lamp))
                keep = bool(lev.get("keep"))
                reb = self.rebase.get(str(sid), {}).get(lamp)
                rb = (
                    max((reb[k]["t"] for k in ("bri", "col") if k in reb), default=None)
                    if reb is not None and reb.get("ws") == start
                    else None
                )
                out.append(
                    {
                        "source": f"time{sid}",
                        "scene": sid,
                        "prio": sc.prio,
                        "kind": "time",
                        "level": {k: v for k, v in lev.items() if k != "keep"},
                        **({"keep_bri": True} if keep else {}),
                        **({"override": True} if sc.override_hand else {}),
                        **({"rebase": True} if sc.hand == "rebase" else {}),
                        **({"rb": rb} if rb is not None else {}),
                        "up_s": fade,
                        "down_s": fade,
                        "ts": start,
                        "room_empty": False,
                        "lamp": lamp,
                        **(
                            {"follow": True}
                            if str(sid) in self.t_adapt and lamp in self.t_adapt[str(sid)]
                            else {}
                        ),
                    }
                )
        return out

    def _off_claims(self, now_ts: float) -> list[dict[str, Any]]:
        """The select option "Off": brightness 0 on every lamp of the manager."""
        lamps = dict.fromkeys(lamp for s in self.cfg.scenes.values() for lamp in s.lamps)
        prio = DEFAULT_PRIO["manual"]
        return [
            {
                "source": "manual",
                "scene": 0,
                "prio": prio,
                "kind": "manual",
                "level": {"bri": 0.0},
                "up_s": None,
                "down_s": None,
                "ts": now_ts,
                "room_empty": False,
                "lamp": lamp,
            }
            for lamp in lamps
        ]

    def _end_manual(self) -> None:
        self.manual = None

    # -- one step -------------------------------------------------------------------------
    def step(self, ev: Ev) -> Out:  # noqa: C901 (one state machine)
        cfg, now = self.cfg, ev.now
        wakes: list[float] = []
        self._cycle_wakes = []
        why, args = "", {}
        self._prune_learned()
        sun = valid_sunset(ev.sunset)
        sun_h = sun if sun is not None else cfg.sunset_fallback
        rise = valid_sunset(ev.sunrise)
        self._start_triggers(
            ev,
            rise if rise is not None else DEFAULT_SUNRISE_H,
            cfg.time_gate == "house" and house_is_away(ev.house),
        )
        view = time_view(
            cfg.scenes,
            now,
            sun_h,
            sun is not None,
            {int(k): float(v["ts"]) for k, v in self.trig.items() if k.isdigit()},
            {
                int(k): (date.fromisoformat(v["day"]), float(v["start"]))
                for k, v in self.win.items()
                if k.isdigit()
            },
        )
        self._latch_windows(view)
        self._prune_time(view)
        self._prune_prev()
        if self.manual is not None and self.manual > 0 and self.manual not in cfg.scenes:
            self.manual = None
        if self.auto_on and self.auto_id not in cfg.scenes:
            self.auto_on, self.auto_id = False, 0

        # -- learning --
        for m in ev.learn:
            sid = m.get("scene")
            sc = cfg.scenes.get(sid) if is_id(sid) else None
            lamp = str(m.get("lamp") or "")
            lev = core.level_from_data(m.get("level"))
            if m.get("commit") is True:  # the pause ended without a revert: keep what was learned
                if sc is not None:
                    self._commit(sc, lamp)
                continue
            if m.get("revert") is True:  # RESUME of the lamp: the hand change is not kept
                if sc is not None and self._revert(sc, lamp):
                    why, args = "learn_reverted", {"scene": sc.name, "lamp": lamp}
                continue
            fresh = m.get("fresh") is not False  # (a message without the key counts as first)
            if sc is not None and sc.kind == "time" and sc.hand == "rebase":
                dev = m.get("rebase")  # (the LAMP did not pause: nothing is learned or reverted)
                ts = num(m.get("ts"))
                if isinstance(dev, dict) and self._rebase_time(
                    sc, lamp, lev, dev, view, min(now, ts) if ts is not None else now
                ):
                    why, args = "rebased", {"scene": sc.name, "lamp": lamp}
                else:
                    why, args = "learn_time", {"scene": sc.name, "lamp": lamp}
            elif sc is not None and sc.kind == "time":
                self._keep_prev(sc, lamp, fresh)
                if self._learn_time(sc, lamp, lev, view, now):
                    why, args = "learned_time", {"scene": sc.name, "lamp": lamp}
                else:
                    why, args = "learn_time", {"scene": sc.name, "lamp": lamp}
            elif not cfg.learn:
                continue
            elif sc is not None and lamp in sc.lamps and lev is not None:
                self._keep_prev(sc, lamp, fresh)
                self.learned.setdefault(str(sc.id), {})[lamp] = {
                    "sig": level_sig(sc.lamps[lamp]),
                    "level": lev,
                }
                why, args = "learned", {"scene": sc.name, "lamp": lamp}
        if ev.clear and (self.learned or self.t_learned or self.t_adapt):
            self.learned, self.t_learned, self.t_adapt = {}, {}, {}
            self.learn_prev = {}
            why = "learn_cleared"
        for sid_req, lamp_req in ev.clear_some:
            if self._drop_learned(sid_req, lamp_req):
                why = "learn_cleared"

        # -- the manual scene --
        pick = ev.pick
        if ev.scene_in is not None:
            prev = self._prev.get("scene_in")
            self._prev["scene_in"] = ev.scene_in
            if prev is not None and prev != ev.scene_in and pick is None:
                pick = int(ev.scene_in) if ev.scene_in >= 1 else PICK_AUTO  # 0: back to automatic
        if self._edge("tap", ev.tap) and pick is None:
            if self.manual is not None:
                pick = PICK_AUTO
                why = "tap_end"
            else:
                first = next((s.id for s in cfg.scenes.values() if s.kind == "manual"), None)
                last = self.last_manual if self.last_manual in cfg.scenes else first
                pick = last
        if self._edge("end", ev.end) and self.manual is not None:
            pick = PICK_AUTO
            why = "end"
        if pick is not None:
            sc = cfg.scenes.get(pick)
            if pick == PICK_AUTO:
                if self.manual is not None:
                    why = why or "manual_auto"
                self._end_manual()
            elif pick == PICK_OFF:  # (the SCENE input never picks it: 0 is automatic)
                self._start_manual(0, now)
                why = "manual_off"
            elif sc is not None and sc.kind == "manual":
                self._start_manual(pick, now)
                why = why or "manual"
                args = {"scene": sc.name}
        if self.manual is not None and cfg.manual_timeout > 0:
            end = self.manual_t + cfg.manual_timeout
            if now >= end:
                self._end_manual()
                why = "manual_timeout"
            else:
                wakes.append(end - now)

        # -- presence and the automatic scene --
        raw = ev.pres is True or ev.mot is True
        known = ev.pres is not None or ev.mot is not None
        if known:
            if self.raw_present and not raw:
                self.fall_t = now
            if raw:
                self.fall_t = None
            self.raw_present = raw
        present = self.raw_present
        if not present and self.fall_t is not None:
            left = self.fall_t + cfg.t_run_on - now
            if left > 0:
                present = True
                wakes.append(left)
            else:
                self.fall_t = None
        desired = self._desired(ev.house)
        auto_why = ""
        if self.hold_until and (present or now >= self.hold_until):
            self.hold_until = 0.0
        if not ev.en:
            if self.auto_on:
                self.auto_on, self.auto_id = False, 0
            self.hold_until = 0.0
            auto_why = "disabled"
        elif self.auto_on:
            if not present:
                self.auto_on = False
                self.hold_id, self.hold_ts = self.auto_id, now
                self.hold_until = now + self._hold_s(cfg.scenes[self.auto_id])
                auto_why = "auto_off"
            elif desired == 0:
                self.auto_on, self.auto_id = False, 0
                auto_why = "idle_away"
            elif desired != self.auto_id:
                self.auto_id, self.auto_ts = desired, now
                args = {"scene": cfg.scenes[desired].name}
                auto_why = "auto_scene"
        elif present:
            if desired == 0:
                auto_why = "idle_away"
            elif ev.lux is not None and ev.lux > cfg.lux_on:
                auto_why = "bright"
            else:
                self.auto_on, self.auto_id, self.auto_ts = True, desired, now
                args = {"scene": cfg.scenes[desired].name}
                auto_why = "auto_on"
        else:
            auto_why = "idle"
        if self.hold_until and now < self.hold_until:
            wakes.append(self.hold_until - now)
        why = why or auto_why
        if not why:
            why = "idle"

        # -- the claims --
        claims: list[dict[str, Any]] = []
        self._adapt_view(view)
        rebased = self._rebase_view(view, now, wakes)
        gated = cfg.time_gate == "house" and house_is_away(ev.house) and bool(view.active)
        gated_name = cfg.scenes[next(iter(view.active))].name if gated else ""
        if gated:
            view.active = {}
        if view.wake is not None:
            wakes.append(view.wake)
        if ev.en:
            # (decision 5) while a time scene holds a lamp the automatic claim is capped by it
            caps: dict[str, float] = {}
            for _, levels in view.active.values():
                for lamp, lev in levels.items():
                    if not lev.get("keep"):
                        caps[lamp] = min(caps.get(lamp, 100.0), float(lev.get("bri", 0.0)))
            claims += self._time_claims(view)
            if self.auto_on:
                claims += self._claims(
                    cfg.scenes[self.auto_id], "auto", self.auto_ts, caps=caps, now=now
                )
            elif self.hold_until and self.hold_id in cfg.scenes:
                claims += self._claims(cfg.scenes[self.hold_id], "auto", self.hold_ts, True)
            if self.manual is not None:
                if self.manual == 0:
                    claims += self._off_claims(now_ts=self.manual_ts)
                else:
                    claims += self._claims(
                        cfg.scenes[self.manual], "manual", self.manual_ts, now=now
                    )
        wakes += self._cycle_wakes
        scene = self.manual if self.manual is not None else self.auto_id if self.auto_on else 0
        if view.active and why in ("idle", "idle_away", "bright"):
            first = next(iter(view.active))
            why = "time_hand" if first in rebased else "time"
            args = {"scene": cfg.scenes[first].name}
        elif gated and why in ("idle", "idle_away", "bright"):
            why = "time_off_house"
            args = {"scene": gated_name}
        status = {
            "time": {str(sid): dict(levels) for sid, (_, levels) in view.active.items()},
            "sunset": "input" if view.sunset_from_input else "fallback",
            "manual": self.manual,
            "auto": self.auto_id if self.auto_on else None,
            "present": present,
            "claims": len(claims),
            "learn": cfg.learn,
            "trigger": {sid: e["ts"] for sid, e in self.trig.items()},
            "rebase": {
                sid: {
                    lamp: {
                        "bri": (e.get("bri") or {}).get("v"),
                        "col": (e.get("col") or {}).get("v"),
                    }
                    for lamp, e in lamps.items()
                }
                for sid, lamps in self.rebase.items()
            },
            "learned": {
                sid: {lamp: e["level"] for lamp, e in lamps.items()}
                for sid, lamps in self.learned.items()
            },
            "time_adapt": {
                sid: {
                    lamp: {
                        "scale": round(e["scale"], 3),
                        "col": e["col"],
                        "learned": lamp in self.t_learned.get(sid, {}),
                    }
                    for lamp, e in lamps.items()
                }
                for sid, lamps in {
                    **{k: dict(v) for k, v in self.t_learned.items()},
                    **{k: {**self.t_learned.get(k, {}), **v} for k, v in self.t_adapt.items()},
                }.items()
            },
        }
        self._why = why
        return Out(
            claims=claims,
            scene=scene,
            why=why,
            args=args,
            status=status,
            wake=min((w for w in wakes if w > 0), default=None),
        )

    def _drop_learned(self, sid: int | None, lamp: str | None) -> bool:
        """Drop learned levels of one scene and / or one lamp (None = all); True if any went."""
        gone = False
        for store in (self.t_learned, self.t_adapt):
            for key in list(store):
                if sid is not None and key != str(sid):
                    continue
                for name in list(store[key]):
                    if lamp is None or name == lamp:
                        del store[key][name]
                        gone = True
                if not store[key]:
                    del store[key]
        for key in list(self.learned):
            if sid is not None and key != str(sid):
                continue
            for name in list(self.learned[key]):
                if lamp is None or name == lamp:
                    del self.learned[key][name]
                    gone = True
            if not self.learned[key]:
                del self.learned[key]
        return gone

    def _start_manual(self, scene: int, now: float) -> None:
        sc = self.cfg.scenes.get(scene)
        if self.manual != scene or (sc is not None and sc.override_hand):
            self.manual_ts = now  # (an overriding scene picked again is a new start)
        self.manual, self.manual_t = scene, now
        if scene > 0:
            self.last_manual = scene

    def _hold_s(self, sc: Scene) -> float:
        """How long the level-less room-empty claim is sent: the bus delivers it to the lamps
        (it only ends the hand pause; the lamp returns to its base at once)."""
        return HOLD_EXTRA_S
