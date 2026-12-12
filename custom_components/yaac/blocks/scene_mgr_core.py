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
capped to the curve brightness. Learning into a time scene is not supported.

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
from datetime import timedelta
from typing import Any, TypeGuard

from ..engine import calendar as cal
from . import light_core as core
from .light_colour import blend, colour_of_data

KINDS = ("base", "auto", "manual", "time")
DEFAULT_PRIO = {"manual": 50.0, "auto": 20.0, "time": 10.0}
#: priority of a manual lamp entry with ``yield``: above time (10), below automatic (20)
YIELD_PRIO = 15.0
HOUSE_MODES = ("present", "sleep", "guests", "away", "vacation")
DEFAULT_AUTO: dict[str, int] = dict.fromkeys(HOUSE_MODES, 0)
#: picks of the select / the ``SCENE`` input that are not a scene id
PICK_AUTO, PICK_OFF = -1, 0
#: seconds the level-less room-empty claim stays on the bus before it is released
HOLD_EXTRA_S = 3.0
ANCHORS = ("clock", "sunset")
MIN_POINTS, MAX_POINTS = 2, 20
#: a colour counts as changed after this step (ct in K, hs in degrees / percent, rgb per channel)
COLOUR_STEP = {"ct": 20.0, "hs": 1.0, "rgb": 2.0}
T_RANGE = {"clock": (0.0, 2880.0), "sunset": (-1440.0, 1440.0)}
MAX_WAKE_S = 3600.0
DEFAULT_SUNSET_H = 19.0
_DATA_COLOUR = {"color_temp_kelvin": "ct", "hs_color": "hs", "rgb_color": "rgb"}
LEVEL_KEYS = ("bri", *core.COLOR_KEYS)
#: colour cycle of a manual / auto lamp entry: default and minimum seconds per colour
DEFAULT_PERIOD_S = 30.0
MIN_PERIOD_S = 5.0


def num(v: Any) -> float | None:
    return core.num(v)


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
    if not lamps:
        out.append(f"{where}.lamps: a time scene needs at least one lamp with a curve")
    for lamp, ent in lamps.items():
        here = f"{where}.lamps[{lamp}]"
        if isinstance(ent, dict) and ent.get("curve") is None and ent.get("from") is not None:
            if entry_curve(ent) is None:
                out.append(f"{here}: from / to need a duration > 0 (minutes)")
                continue
        pts = entry_curve(ent)
        if pts is None:
            out.append(f"{here}: needs a curve [{{t, bri, ct|hs|rgb}}] or from / to / duration")
            continue
        out += check_curve(f"{here}.curve", pts, str(anchor))
    return out


def check_curve(where: str, pts: list[Any], anchor: str = "clock") -> list[str]:
    """Messages about a curve: 2..20 points, ``t`` strictly ascending (minutes, range by anchor),
    ``bri`` 0..100, at most one colour per point."""
    if not MIN_POINTS <= len(pts) <= MAX_POINTS:
        return [f"{where}: {MIN_POINTS} to {MAX_POINTS} points"]
    out: list[str] = []
    lo, hi = T_RANGE.get(anchor, T_RANGE["clock"])
    prev: float | None = None
    for i, pt in enumerate(pts, 1):
        here = f"{where}[{i}]"
        if not isinstance(pt, dict):
            out.append(f"{here} must be an object")
            continue
        t = num(pt.get("t"))
        if t is None or isinstance(pt.get("t"), bool):
            out.append(f"{here}.t must be a number (minutes)")
        else:
            if not lo <= t <= hi:
                out.append(f"{here}.t must be {lo:g}..{hi:g} for anchor {anchor}")
            if prev is not None and t <= prev:
                out.append(f"{here}.t must be larger than the point before (sorted)")
            prev = t
        out += _check_level(here, pt)
    return out


def _check_level(where: str, lev: Any) -> list[str]:
    if not isinstance(lev, dict):
        return [f"{where} must be an object"]
    out: list[str] = []
    b = num(lev.get("bri"))
    if b is None or isinstance(lev.get("bri"), bool) or not 0 <= b <= 100:
        out.append(f"{where}.bri must be 0..100")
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
        if kind == "time" and isinstance(s.get("lamps"), dict):
            anchor = str(s["anchor"]) if s.get("anchor") in ANCHORS else "clock"
            try:
                days = cal.parse_days(str(s.get("days") or ""))
            except ValueError:
                days = cal.ALL_DAYS
            active = s.get("active") is not False
            for lamp, ent in s["lamps"].items():
                pts = entry_curve(ent)
                if pts is not None and not check_curve("", pts, str(anchor)):
                    lamps[str(lamp)] = {
                        "curve": [{"t": float(p["t"]), "level": param_level(p)} for p in pts]
                    }
        out[s["id"]] = Scene(
            id=s["id"],
            name=str(s.get("name") or "").strip() or f"Scene {s['id']}",
            kind=str(kind),
            prio=prio if prio is not None else DEFAULT_PRIO.get(str(kind), 0.0),
            lamps=lamps,
            anchor=str(anchor),
            days=days,
            active=active,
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
    f = (m - a["t"]) / (b["t"] - a["t"])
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
    """How many colour steps lie between two levels (0 without colours of one mode)."""
    for k in ("ct", "hs", "rgb"):
        if a.get(k) is not None and b.get(k) is not None:
            va, vb = a[k], b[k]
            va, vb = (va, vb) if isinstance(va, list | tuple) else ([va], [vb])
            return (
                max(abs(float(x) - float(y)) for x, y in zip(va, vb, strict=False))
                / (COLOUR_STEP[k])
            )
    return 0.0


@dataclass
class TimeView:
    """The time scenes at one moment: lamp -> level per active scene, the claims' ``ts`` and the
    time to the next change."""

    #: scene id -> (start ts of the window, {lamp: level})
    active: dict[int, tuple[float, dict[str, dict[str, Any]]]] = field(default_factory=dict)
    wake: float | None = None
    sunset_from_input: bool = False


def time_view(scenes: dict[int, Scene], now: float, sunset_h: float, from_input: bool) -> TimeView:
    view = TimeView(sunset_from_input=from_input)
    wakes: list[float] = []
    today = cal.local(now).date()
    for sc in scenes.values():
        if sc.kind != "time" or not sc.active or not sc.lamps:
            continue
        tmin = min(ln["curve"][0]["t"] for ln in sc.lamps.values())
        tmax = max(ln["curve"][-1]["t"] for ln in sc.lamps.values())
        for off in (-1, 0, 1, 2):
            day = today + timedelta(days=off)
            if day.weekday() not in sc.days:
                continue
            base = cal.at(day, (0, 0)) + (sunset_h * 3600.0 if sc.anchor == "sunset" else 0.0)
            start, end = base + tmin * 60.0, base + tmax * 60.0
            if now < start:
                wakes.append(start - now)
                continue
            if now >= end:
                continue
            m = (now - base) / 60.0
            levels: dict[str, dict[str, Any]] = {}
            for lamp, ent in sc.lamps.items():
                pts = ent["curve"]
                lev = _curve_level(pts, m)
                if lev is None:  # before this lamp's first point or after its last one
                    first = base + pts[0]["t"] * 60.0
                    if now < first:
                        wakes.append(first - now)
                    continue
                levels[lamp] = lev
                i = max(j for j in range(len(pts) - 1) if pts[j]["t"] <= m)
                a, b = pts[i], pts[i + 1]
                n = max(
                    abs(b["level"].get("bri", 0.0) - a["level"].get("bri", 0.0)),
                    _colour_span(a["level"], b["level"]),
                    1.0,
                )
                seg_s = (b["t"] - a["t"]) * 60.0
                step = seg_s / math.ceil(n)
                k = math.floor((now - (base + a["t"] * 60.0)) / step + 1e-9) + 1
                nxt = min(base + a["t"] * 60.0 + k * step, base + b["t"] * 60.0)
                wakes.append(max(nxt - now, 0.5))
            if levels:
                view.active[sc.id] = (start, levels)
            wakes.append(end - now)
            break
    view.wake = min((w for w in wakes if w > 0), default=None)
    if view.wake is not None:
        view.wake = min(view.wake, MAX_WAKE_S)
    return view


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
    #: requests to drop learned levels: (scene id | None = all, lamp | None = all lamps)
    clear_some: list[tuple[int | None, str | None]] = field(default_factory=list)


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

    # -- helpers --------------------------------------------------------------------------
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
            if sc.kind == "manual" and ent.get("yield") is True:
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
                out.append(
                    {
                        "source": f"time{sid}",
                        "scene": sid,
                        "prio": sc.prio,
                        "kind": "time",
                        "level": lev,
                        "up_s": None,
                        "down_s": None,
                        "ts": start,
                        "room_empty": False,
                        "lamp": lamp,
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
        if self.manual is not None and self.manual > 0 and self.manual not in cfg.scenes:
            self.manual = None
        if self.auto_on and self.auto_id not in cfg.scenes:
            self.auto_on, self.auto_id = False, 0

        # -- learning --
        for m in ev.learn if cfg.learn else []:
            sid = m.get("scene")
            sc = cfg.scenes.get(sid) if is_id(sid) else None
            lamp = str(m.get("lamp") or "")
            lev = core.level_from_data(m.get("level"))
            if sc is not None and sc.kind == "time":
                why, args = "learn_time", {"scene": sc.name, "lamp": lamp}
            elif sc is not None and lamp in sc.lamps and lev is not None:
                self.learned.setdefault(str(sc.id), {})[lamp] = {
                    "sig": level_sig(sc.lamps[lamp]),
                    "level": lev,
                }
                why, args = "learned", {"scene": sc.name, "lamp": lamp}
        if ev.clear and self.learned:
            self.learned = {}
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
        sun = valid_sunset(ev.sunset)
        view = time_view(
            cfg.scenes, now, sun if sun is not None else cfg.sunset_fallback, sun is not None
        )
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
            why = "time"
            args = {"scene": cfg.scenes[next(iter(view.active))].name}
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
            "learned": {
                sid: {lamp: e["level"] for lamp, e in lamps.items()}
                for sid, lamps in self.learned.items()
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
        if self.manual != scene:
            self.manual_ts = now
        self.manual, self.manual_t = scene, now
        if scene > 0:
            self.last_manual = scene

    def _hold_s(self, sc: Scene) -> float:
        """How long the level-less room-empty claim is sent: the bus delivers it to the lamps
        (it only ends the hand pause; the lamp returns to its base at once)."""
        return HOLD_EXTRA_S
