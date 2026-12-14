"""Pure core of the room light controller (``LIGHT_CTRL``): scenes, presence automatic with motion
run-on, lux check only while off, manual pause, re-arm lock after a manual off, night mode, constant
light (PI on the lux sensor) and the house mode. No clock, no engine: ``LightLogic.step`` gets the
time and the inputs and returns what to write. Must not import homeassistant.

Scene numbers: ``0`` off, ``1..97`` the user's scenes (the tap cycles through them), ``98`` and
``99`` may be defined by the user (default of ``99``: all circuits at 100 %), ``-1`` = hand (a
lamp was changed at the device, nothing is written until the next command).

Presence override (``pres_mode`` = ``override``): when presence starts the automatic scene is
applied over a light that is already on (a manual scene, a change at the lamp, a lamp switched on
elsewhere); the state before is kept as a snapshot (``STATE1..4`` bundles of ``IN_LIGHT``, else the
read-back brightness ``ACT``, else what the block knows) and restored when presence is gone, unless
an idle scene (``idle_scene``) is defined for the house mode. A manual change during presence ends
the override session: no restore, no idle scene, the usual manual pause rules apply.

Priority (high to low): central lock (nothing changes) > central command (off / on / scene /
auto) > ``OFF`` > tap / ``SCENE`` > manual change at the lamp (hand pause) > re-arm lock > night >
automatic (``auto_scene`` x lux x run-on).
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Any, TypeGuard

from ..engine import calendar as cal
from .light_colour import (
    Colour,
    blend,
    blend_steps,
    colour_of_data,
    colour_of_state,
    same_colour,
)

MAX_CIRCUITS = 4
MAX_SCENES = 16
#: scene numbers that are not part of the tap cycle
SCENE_WAKE, SCENE_ALL = 98, 99
HAND = -1
#: colour keys of a scene level (at most one per level)
COLOR_KEYS = ("ct", "rgb", "hs", "rgbww")
#: a colour temperature outside this range (K) is garbage of the device (e.g. min 15) = unknown
CT_MIN, CT_MAX = 1000.0, 20000.0


def valid_ct(v: Any) -> bool:
    """True for a plausible colour temperature in K (a number in ``CT_MIN..CT_MAX``)."""
    n = num(v)
    return n is not None and CT_MIN <= n <= CT_MAX


PRES_MODES = ("off_only", "override")
#: ``transition``: the fade is the ``transition`` key of ``light.turn_on``; ``steps``: the block
#: ramps the brightness itself in small steps (bulbs that shorten or ignore transitions)
FADE_MODES = ("transition", "steps")
#: a deviation of the read-back brightness must stay this long to count as a manual change (s)
HAND_STABLE_S = 5.0
NIGHT_MODES = ("house", "program", "off")
LEAVE_MODES = ("off", "keep")
#: the house classes that count as "left" for ``on_leave``
LEAVE_CLASSES = ("away", "vacation")

DEFAULT_SCENES: list[dict[str, Any]] = [
    {"id": 1, "name": "Bright", "l": [{"bri": 80, "ct": 3000}]},
    {"id": 2, "name": "Night", "l": [{"bri": 5, "ct": 2200}]},
]
DEFAULT_AUTO: dict[str, int] = {"present": 1, "sleep": 2, "guests": 1, "away": 0, "vacation": 0}


def num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


_UNSET = object()


# -- scenes -----------------------------------------------------------------------------
def check_scenes(raw: Any, circuits: int) -> list[str]:
    """Messages about a ``scenes`` param (empty = fine)."""
    if not isinstance(raw, list) or not raw:
        return ["scenes must be a non-empty list"]
    if len(raw) > MAX_SCENES:
        return [f"scenes: at most {MAX_SCENES}"]
    errs: list[str] = []
    seen: set[int] = set()
    for i, s in enumerate(raw):
        if not isinstance(s, dict):
            errs.append(f"scenes[{i}] must be an object")
            continue
        sid = s.get("id")
        if isinstance(sid, bool) or not isinstance(sid, int) or not 1 <= sid <= 99:
            errs.append(f"scenes[{i}].id must be an integer 1..99")
        elif sid in seen:
            errs.append(f"scenes[{i}].id {sid} is used twice")
        else:
            seen.add(sid)
        lv = s.get("l")
        if not isinstance(lv, list) or len(lv) > circuits:
            errs.append(f"scenes[{i}].l must be a list of at most {circuits} circuits")
            continue
        for j, lev in enumerate(lv):
            errs += _check_level(f"scenes[{i}].l[{j}]", lev)
    return errs


def _check_level(where: str, lev: Any) -> list[str]:
    if not isinstance(lev, dict):
        return [f"{where} must be an object"]
    errs = []
    bri = num(lev.get("bri", 0))
    if bri is None or not 0 <= bri <= 100:
        errs.append(f"{where}.bri must be 0..100")
    if "ct" in lev and "rgb" in lev:
        errs.append(f"{where}: ct and rgb exclude each other")
    elif sum(lev.get(k) is not None for k in COLOR_KEYS) > 1:
        errs.append(f"{where}: ct, rgb, hs and rgbww exclude each other")
    ct = lev.get("ct")
    if ct is not None and ((num(ct) is None) or not 1000 <= float(ct) <= 12000):
        errs.append(f"{where}.ct must be 1000..12000 K")
    rgb = lev.get("rgb")
    if rgb is not None and not (
        isinstance(rgb, list)
        and len(rgb) == 3
        and all(num(c) is not None and 0 <= float(c) <= 255 for c in rgb)
    ):
        errs.append(f"{where}.rgb must be [r, g, b] 0..255")
    hs = lev.get("hs")
    if hs is not None and not (
        isinstance(hs, list)
        and len(hs) == 2
        and num(hs[0]) is not None
        and num(hs[1]) is not None
        and 0 <= float(hs[0]) <= 360
        and 0 <= float(hs[1]) <= 100
    ):
        errs.append(f"{where}.hs must be [hue 0..360, saturation 0..100]")
    ww = lev.get("rgbww")
    if ww is not None and not (
        isinstance(ww, list)
        and len(ww) == 5
        and all(num(c) is not None and 0 <= float(c) <= 255 for c in ww)
    ):
        errs.append(f"{where}.rgbww must be [r, g, b, cw, ww] 0..255")
    return errs


def parse_scenes(raw: Any) -> dict[int, list[dict[str, Any]]]:
    """``{id: levels}`` of valid scenes (an invalid one is skipped), in the order of the list;
    scene 99 defaults to all circuits at 100 %."""
    out: dict[int, list[dict[str, Any]]] = {}
    if isinstance(raw, list):
        for s in raw:
            if (
                isinstance(s, dict)
                and isinstance(s.get("id"), int)
                and isinstance(s.get("l"), list)
            ):
                if isinstance(s["id"], bool) or s["id"] in out:
                    continue
                out[s["id"]] = [dict(x) for x in s["l"] if isinstance(x, dict)]
    out.setdefault(SCENE_ALL, [{"bri": 100}] * MAX_CIRCUITS)
    return out


def tap_list(scenes: dict[int, list[dict[str, Any]]]) -> list[int]:
    """The scenes a tap cycles through (list order, without 98 / 99)."""
    return [k for k in scenes if k < SCENE_WAKE]


def next_tap(scenes: dict[int, list[dict[str, Any]]], cur: int) -> int:
    """The scene after ``cur`` in the tap cycle: off -> first -> ... -> last -> off; from any
    scene that is not in the cycle (hand, 99) the first."""
    cycle = tap_list(scenes)
    if not cycle:
        return 0
    if cur in cycle:
        i = cycle.index(cur) + 1
        return cycle[i] if i < len(cycle) else 0
    return cycle[0]


def circuit_data(
    level: dict[str, Any] | None, fade_s: float, cap: float = 100.0, bri: float | None = None
) -> dict[str, Any]:
    """The data of ``light.turn_on`` for one circuit: brightness (0 turns the light off), colour
    temperature or colour of the scene, transition time. ``bri`` overrides the brightness."""
    b = bri if bri is not None else (num((level or {}).get("bri")) or 0.0)
    b = max(0.0, min(b, cap, 100.0))
    data: dict[str, Any] = {"brightness_pct": int(math.floor(b + 0.5))}
    if data["brightness_pct"] > 0 and level:
        if num(level.get("ct")) is not None:
            data["color_temp_kelvin"] = int(float(level["ct"]))
        elif isinstance(level.get("rgb"), list) and len(level["rgb"]) == 3:
            data["rgb_color"] = [int(float(c)) for c in level["rgb"]]
        elif isinstance(level.get("hs"), list) and len(level["hs"]) == 2:
            data["hs_color"] = [float(level["hs"][0]), float(level["hs"][1])]
        elif isinstance(level.get("rgbww"), list) and len(level["rgbww"]) == 5:
            data["rgbww_color"] = [int(float(c)) for c in level["rgbww"]]
    if fade_s > 0:
        data["transition"] = fade_s if fade_s != int(fade_s) else int(fade_s)
    return data


# -- light states and snapshots -----------------------------------------------------------
def _pair(v: Any, n: int) -> TypeGuard[Sequence[Any]]:
    return isinstance(v, list | tuple) and len(v) == n and all(num(c) is not None for c in v)


def clean_state(st: Any) -> dict[str, Any] | None:
    """A valid light state bundle (``IN_LIGHT``: on, bri, mode, ct, hs, rgb) reduced to what a
    restore needs, ``{"on", "bri", "ct" | "hs" | "rgb"}``; None when ``st`` is no bundle."""
    if not isinstance(st, dict) or not isinstance(st.get("on"), bool):
        return None
    bri = num(st.get("bri"))
    on = st["on"] and (bri is None or bri > 0)
    out: dict[str, Any] = {"on": on, "bri": max(0.0, min(bri if bri is not None else 100.0, 100.0))}
    if not on:
        out["bri"] = 0.0
        return out
    ct, hs, rgb = num(st.get("ct")), st.get("hs"), st.get("rgb")
    if valid_ct(ct):
        out["ct"] = int(ct)
    elif _pair(hs, 2):
        out["hs"] = [float(hs[0]), float(hs[1])]
    elif _pair(rgb, 3):
        out["rgb"] = [int(float(c)) for c in rgb]
    return out


def state_level(s: dict[str, Any]) -> dict[str, Any]:
    """The scene level (``bri`` + colour) of a snapshot entry."""
    lev: dict[str, Any] = {"bri": s.get("bri", 0.0) if s.get("on") else 0.0}
    for k in ("ct", "hs", "rgb"):
        if s.get(k) is not None:
            lev[k] = s[k]
    return lev


def level_from_data(d: Any) -> dict[str, Any] | None:
    """A scene level from a ``light.turn_on``-style dict (``brightness_pct`` / ``brightness``,
    ``color_temp_kelvin``, ``hs_color``, ``rgb_color``, ``rgbww_color``) or a light state bundle
    (``bri``, ``ct``, ``hs``, ``rgb``); None when it carries nothing usable."""
    if not isinstance(d, dict):
        return None
    lev: dict[str, Any] = {}
    bri = num(d.get("brightness_pct", d.get("bri")))
    if bri is None and num(d.get("brightness")) is not None:
        bri = float(d["brightness"]) * 100 / 255
    if d.get("on") is False:
        bri = 0.0
    if bri is not None:
        lev["bri"] = round(max(0.0, min(bri, 100.0)), 1)
    for src, key, n in (
        ("color_temp_kelvin", "ct", 0),
        ("ct", "ct", 0),
        ("hs_color", "hs", 2),
        ("hs", "hs", 2),
        ("rgb_color", "rgb", 3),
        ("rgb", "rgb", 3),
        ("rgbww_color", "rgbww", 5),
    ):
        v = d.get(src)
        if v is None or any(k in lev for k in COLOR_KEYS):
            continue
        if n == 0 and valid_ct(v):
            lev[key] = int(float(v))
        elif n and _pair(v, n):
            lev[key] = [float(c) for c in v] if key == "hs" else [int(float(c)) for c in v]
    return lev or None


# -- night programme --------------------------------------------------------------------
def program_value(points: list[cal.Point], now: float) -> tuple[bool, float | None]:
    """(value of the last switching point at or before ``now`` != 0, next switching instant)."""
    start = cal.local(now).date() - timedelta(days=8)
    value: Any = 0.0
    nxt = None
    for ts, v in cal.occurrences(points, start, 17):
        if ts <= now:
            value = v
        else:
            nxt = ts
            break
    return bool(value), nxt


# -- constant light -----------------------------------------------------------------------
@dataclass
class ConstLight:
    """PI controller in velocity form (no jump at the start, no wind-up beyond the limits): the
    brightness of circuit 1 follows the lux sensor to ``target``."""

    bri: float = 0.0
    t: float = 0.0
    e: float | None = None

    def start(self, bri: float, now: float) -> None:
        self.bri, self.t, self.e = bri, now, None

    def step(self, now: float, lux: float, target: float, kp: float, ti: float, lo: float) -> float:
        dt = now - self.t
        err = target - lux
        prev = err if self.e is None else self.e
        self.bri += kp * (err - prev) + kp * dt / max(ti, 1.0) * err
        self.bri = max(lo, min(100.0, self.bri))
        self.t, self.e = now, err
        return self.bri


# -- configuration ------------------------------------------------------------------------
@dataclass
class Cfg:
    circuits: int = 1
    scenes: dict[int, list[dict[str, Any]]] = field(default_factory=dict)
    auto_scene: dict[str, int] = field(default_factory=lambda: dict(DEFAULT_AUTO))
    t_run_on: float = 900.0
    t_run_on_night: float = 120.0
    lux_on: float = 30.0
    t_hand: float = 3600.0
    t_rearm: float = 300.0
    hand_tol: float = 5.0
    hand_settle: float = 10.0
    night: str = "house"
    night_points: list[cal.Point] = field(default_factory=list)
    night_scene: int = 2
    night_max: float = 100.0
    on_leave: str = "off"
    const_lux: float = 0.0
    const_kp: float = 0.05
    const_ti: float = 120.0
    const_min: float = 5.0
    const_step: float = 10.0
    fade: float = 1.0
    #: fade up / down (s); negative = ``fade``
    fade_up: float = -1.0
    fade_down: float = -1.0
    fade_mode: str = "transition"
    #: steps mode: shortest time between two steps (s)
    fade_step: float = 0.5
    pres_mode: str = "off_only"
    idle_scene: dict[str, int] = field(default_factory=dict)

    def up_s(self) -> float:
        return self.fade if self.fade_up < 0 else self.fade_up

    def down_s(self) -> float:
        return self.fade if self.fade_down < 0 else self.fade_down

    def lag_s(self) -> float:
        """Time the lamps may still need after a write (transition mode: the longest transition;
        steps mode: none, the ramp end counts as the write time)."""
        return max(self.up_s(), self.down_s()) if self.fade_mode != "steps" else 0.0


@dataclass
class Ramp:
    """A brightness ramp of one circuit in steps mode: ``n`` steps of ``dt`` seconds from ``b0``
    to ``b1`` (integers, %); step ``k`` (0-based) is due at ``t0 + k * dt`` and shows
    ``b0 + (k + 1) * (b1 - b0) / n``; the last one is the final data."""

    key: tuple[Any, ...]
    t0: float
    b0: float
    b1: float
    n: int
    dt: float
    final: dict[str, Any]
    k: int = -1  # last step sent
    colour_sent: bool = False
    #: start / end colour of a blend (both set: every step carries a blended colour)
    c0: Colour | None = None
    c1: Colour | None = None

    @property
    def end(self) -> float:
        return self.t0 + self.n * self.dt


@dataclass
class Ev:
    """The inputs of one step. ``None`` = not wired or invalid."""

    now: float
    pres: bool | None = None
    mot: bool | None = None
    lux: float | None = None
    tap: bool = False
    scene_in: float | None = None
    #: a scene chosen in Home Assistant (select): a manual command like ``scene_in``
    scene_ha: int | None = None
    off: bool = False
    acts: list[float | None] = field(default_factory=lambda: [None] * MAX_CIRCUITS)
    #: ``IN_LIGHT`` bundles of the circuits (``STATE1..4``), None = not wired or invalid
    states: list[Any] = field(default_factory=lambda: [None] * MAX_CIRCUITS)
    en: bool = True
    house: dict[str, Any] = field(default_factory=dict)
    central: dict[str, Any] | None = None  # {"lock", "night"}
    cmd: dict[str, Any] | None = None  # a new central command {"kind", "value"}


@dataclass
class Out:
    data: list[dict[str, Any] | None]
    bri: list[float]
    scene: int
    on: bool
    hand: bool
    night: bool
    why: str
    args: dict[str, Any]
    status: dict[str, Any]
    wake: float | None


# -- the state machine ------------------------------------------------------------------------
class LightLogic:
    """State and rules of one room. ``get_state`` / ``set_state`` carry what survives a restart."""

    def __init__(self, cfg: Cfg) -> None:
        self.cfg = cfg
        # retained
        self.scene = 0
        self.src = "auto"  # auto | manual | central: who set the scene
        self.t_man: float | None = None  # start of the hand pause
        self.rearm = False  # a manual off: no automatic on until the room was empty
        self.rearm_s = 0.0
        self.motion_until = 0.0
        self.cls_prev: str | None = None
        self.hand_bri: list[float] = [0.0] * MAX_CIRCUITS
        #: presence override session: the state before the presence (``snap``, per circuit
        #: ``{on, bri, ct | hs | rgb}``) is restored on leaving; ``idle``: the idle scene is
        #: shown; ``rdata``: the restored snapshot (sent with its colours while the state is HAND)
        self.ovr = False
        self.idle = False
        self.snap: list[dict[str, Any] | None] | None = None
        self.rdata: list[dict[str, Any] | None] | None = None
        # not retained
        self.present_prev: bool | None = None
        self.mot_prev = False
        self.tap_prev: bool | None = None
        self.off_prev: bool | None = None
        self.scene_seen: Any = _UNSET  # nothing seen yet
        self.absent_since: float | None = None
        self.exp: list[float] = [0.0] * MAX_CIRCUITS  # brightness we commanded
        self.t_write = -1e18
        self.dev_since: float | None = None
        self.pi = ConstLight()
        self.pi_on = False
        self.cen_done = 0
        # fade (not retained: a ramp in progress jumps to its target after a restart)
        self.cur: list[float] = [0.0] * MAX_CIRCUITS  # brightness last sent per circuit
        self.dirs: list[bool] = [False] * MAX_CIRCUITS  # last move was up
        self.tkey: list[Any] = [None] * MAX_CIRCUITS  # transition mode: last target sent
        self.prev_scene = 0  # the scene of the step before (a session starts from 0)
        self.ramps: list[Ramp | None] = [None] * MAX_CIRCUITS
        self.held: list[tuple[Any, ...] | None] = [None] * MAX_CIRCUITS  # target reached
        self.last: list[dict[str, Any] | None] = [None] * MAX_CIRCUITS

    def get_state(self) -> dict[str, Any]:
        st: dict[str, Any] = {
            "scene": self.scene,
            "src": self.src,
            "t_man": self.t_man,
            "rearm": self.rearm,
            "rearm_s": self.rearm_s,
            "motion_until": self.motion_until,
            "cls_prev": self.cls_prev,
            "hand_bri": list(self.hand_bri),
        }
        if self.ovr:
            st["ovr"] = True
            st["snap"] = self.snap
        if self.idle:
            st["idle"] = True
        if self.rdata:
            st["rdata"] = self.rdata
        return st

    @staticmethod
    def _snap_from(raw: Any) -> list[dict[str, Any] | None] | None:
        if not isinstance(raw, list):
            return None
        out = [clean_state(x) for x in raw[:MAX_CIRCUITS]]
        return out + [None] * (MAX_CIRCUITS - len(out))

    def set_state(self, st: Any) -> None:
        if not isinstance(st, dict):
            return
        sc = st.get("scene")
        if isinstance(sc, int) and not isinstance(sc, bool):
            self.scene = sc
        if st.get("src") in ("auto", "manual", "central"):
            self.src = st["src"]
        self.t_man = num(st.get("t_man"))
        self.rearm = st.get("rearm") is True
        self.rearm_s = num(st.get("rearm_s")) or 0.0
        self.motion_until = num(st.get("motion_until")) or 0.0
        cp = st.get("cls_prev")
        self.cls_prev = cp if isinstance(cp, str) else None
        hb = st.get("hand_bri")
        if isinstance(hb, list):
            for i, v in enumerate(hb[:MAX_CIRCUITS]):
                self.hand_bri[i] = num(v) or 0.0
        self.ovr = st.get("ovr") is True
        self.snap = self._snap_from(st.get("snap")) if self.ovr else None
        self.idle = st.get("idle") is True
        self.rdata = self._snap_from(st.get("rdata")) if self.scene == HAND else None
        if self.scene != 0 and self.scene != HAND and self.scene not in self.cfg.scenes:
            self.scene, self.src, self.t_man = 0, "auto", None
            self.ovr = self.idle = False
            self.snap = None
        self.exp = self._levels_bri(self.scene, self.src == "auto", False)
        self._fade_reset()

    def _fade_reset(self) -> None:
        """The lamps are where ``exp`` says: no ramp, no direction memory."""
        self.cur = list(self.exp)
        self.dirs = [b > 0 for b in self.exp]
        self.ramps = [None] * MAX_CIRCUITS
        self.held = [None] * MAX_CIRCUITS
        self.last = [None] * MAX_CIRCUITS

    # -- helpers --
    def _levels_bri(self, scene: int, cap_night: bool, night: bool) -> list[float]:
        cfg = self.cfg
        if scene == HAND:
            return list(self.hand_bri)
        out = [0.0] * MAX_CIRCUITS
        lv = cfg.scenes.get(scene, []) if scene > 0 else []
        for i, lev in enumerate(lv[: cfg.circuits]):
            b = num(lev.get("bri")) or 0.0
            out[i] = min(b, cfg.night_max) if (cap_night and night) else b
        return out

    def _level(self, scene: int, i: int) -> dict[str, Any] | None:
        lv = self.cfg.scenes.get(scene, []) if scene > 0 else []
        return lv[i] if i < len(lv) else None

    def _desired(self, house: dict[str, Any], night: bool) -> int:
        cfg = self.cfg
        if night and cfg.night_scene in cfg.scenes:
            return cfg.night_scene
        mode, cls = str(house.get("mode", "present")), str(house.get("class", "present"))
        table = cfg.auto_scene
        v = table.get(mode, table.get(cls, table.get("present", 0)))
        return v if v in cfg.scenes else 0

    def _manual(
        self, scene: int, now: float, src: str = "manual", rearm_s: float | None = None
    ) -> None:
        self.scene, self.src = scene, src
        self._cancel_ovr()
        if scene == 0:
            self.t_man = None
            self.rearm = True
            self.rearm_s = self.cfg.t_rearm if rearm_s is None else rearm_s
        else:
            self.t_man = now
            self.rearm = False

    def _cancel_ovr(self) -> None:
        """A manual change ends the override session: nothing is restored."""
        self.ovr = self.idle = False
        self.snap = self.rdata = None

    def _ext_known(self, ev: Ev) -> bool:
        """The lamps show their own state again (not within the settling time after a write)."""
        return ev.now >= self.t_write + self.cfg.hand_settle + self.cfg.lag_s()

    def _lamp_on(self, ev: Ev) -> bool:
        """A lamp reports to be on although the block holds the light off (STATE, else ACT)."""
        if not self._ext_known(ev):
            return False
        for i in range(self.cfg.circuits):
            s = clean_state(ev.states[i] if i < len(ev.states) else None)
            if s is not None:
                if s["on"]:
                    return True
            elif (a := ev.acts[i]) is not None and math.isfinite(a) and a > self.cfg.hand_tol:
                return True
        return False

    def _snapshot(self, ev: Ev) -> list[dict[str, Any] | None]:
        """The state of the lamps now, per circuit: the ``STATE`` bundle, else the read-back
        brightness (no colour), else what the block knows (hand brightness, scene)."""
        cfg = self.cfg
        known = self._ext_known(ev)
        out: list[dict[str, Any] | None] = []
        for i in range(MAX_CIRCUITS):
            if i >= cfg.circuits:
                out.append(None)
                continue
            s = clean_state(ev.states[i] if known and i < len(ev.states) else None)
            a = ev.acts[i] if known else None
            if s is None and a is not None and math.isfinite(a):
                s = {"on": a >= 1.0, "bri": max(0.0, min(a, 100.0))}
            if s is None and self.scene == HAND:
                r = self.rdata[i] if self.rdata and i < len(self.rdata) else None
                if r is not None:  # a restore just ran: its snapshot, with its colour
                    s = dict(r)
                    if self.ramps[i] is not None:
                        s["bri"] = self.cur[i]
                else:
                    b = self.hand_bri[i]
                    s = {"on": b >= 1.0, "bri": b}
            elif s is None and self.scene > 0:
                lev = self._level(self.scene, i) or {}
                b = num(lev.get("bri")) or 0.0
                if self.ramps[i] is not None:  # mid-ramp: the lamp is somewhere on the way
                    b = self.cur[i]
                s = {"on": b > 0, "bri": b}
                for k in ("ct", "hs", "rgb"):
                    if lev.get(k) is not None and b > 0:
                        s[k] = lev[k]
            out.append(s or {"on": False, "bri": 0.0})
        return out

    def _idle_scene(self, house: dict[str, Any]) -> int:
        table = self.cfg.idle_scene
        mode, cls = str(house.get("mode", "present")), str(house.get("class", "present"))
        v = table.get(mode, table.get(cls, 0))
        return v if v > 0 and v in self.cfg.scenes else 0

    def _is_night(self, ev: Ev) -> tuple[bool, float | None]:
        cfg = self.cfg
        nxt = None
        night = False
        if cfg.night == "house":
            fl = ev.house.get("flags")
            night = str(ev.house.get("class")) == "sleep" or (
                isinstance(fl, dict) and fl.get("sleep") is True
            )
        elif cfg.night == "program":
            night, nxt = program_value(cfg.night_points, ev.now)
        if ev.central and ev.central.get("night"):
            night = True
        return night, nxt

    # -- the step --
    def step(self, ev: Ev) -> Out:  # noqa: C901 (one state machine)
        cfg, now = self.cfg, ev.now
        wakes: list[float] = []
        night, night_next = self._is_night(ev)
        if night_next is not None:
            wakes.append(night_next - now)
        locked = bool(ev.central and ev.central.get("lock"))
        cls = str(ev.house.get("class", "present"))

        # presence: level of PRES, motion with run-on (counted from its end)
        run_on = cfg.t_run_on_night if night else cfg.t_run_on
        if ev.mot is True:
            self.mot_prev = True
        elif self.mot_prev:  # falling edge (or MOT invalid after being true: counts as the end)
            self.mot_prev = False
            self.motion_until = now + run_on
        runon_left = max(0.0, self.motion_until - now)
        if runon_left > 0 and ev.mot is not True:
            wakes.append(runon_left)
        known = ev.pres is not None or ev.mot is not None
        present = ev.pres is True or ev.mot is True or runon_left > 0
        absent = known and not present
        if absent:
            if self.absent_since is None:
                self.absent_since = now
        else:
            self.absent_since = None
        absent_for = (now - self.absent_since) if self.absent_since is not None else 0.0

        # edges (nothing at the start)
        tap = ev.tap and self.tap_prev is False
        off = ev.off and self.off_prev is False
        self.tap_prev, self.off_prev = ev.tap, ev.off
        scene_cmd: int | None = None
        sv = ev.scene_in
        if self.scene_seen is not _UNSET and sv != self.scene_seen and sv is not None:
            if sv == int(sv) and (sv == 0 or int(sv) in cfg.scenes):
                scene_cmd = int(sv)
        self.scene_seen = sv
        if ev.scene_ha is not None and (ev.scene_ha == 0 or ev.scene_ha in cfg.scenes):
            scene_cmd = ev.scene_ha

        if self.scene == 0 or self.src != "auto":
            self.idle = False
        why = ""
        args: dict[str, Any] = {}
        cmd = ev.cmd if ev.cmd is not None else None
        if locked:
            why = "lock"
        else:
            # commands
            if cmd is not None:
                kind = cmd.get("kind")
                if kind == "off":
                    self._manual(0, now, "central", 0.0)
                    why = "central_off"
                elif kind == "on":
                    self._manual(SCENE_ALL, now, "central")
                    why = "central_on"
                elif kind == "scene":
                    v = num(cmd.get("value"))
                    if v is not None and (v == 0 or int(v) in cfg.scenes):
                        self._manual(int(v), now, "central", 0.0 if v == 0 else None)
                        why = "central_scene"
                elif kind == "auto":
                    self.src, self.t_man, self.rearm = "auto", None, False
                    if self.scene == HAND:
                        self.scene = 0
                    why = "central_auto"
            if not why and off:
                self._manual(0, now, "manual", 0.0)
                why = "manual_off"
            elif not why and tap:
                nxt = next_tap(cfg.scenes, self.scene)
                self._manual(nxt, now)
                why = "tap_off" if nxt == 0 else "tap"
                args["scene"] = nxt
            elif not why and scene_cmd is not None:
                self._manual(scene_cmd, now)
                why = "scene_off" if scene_cmd == 0 else "scene"
                args["scene"] = scene_cmd
            if not why:
                why = self._hand(ev, wakes)

            # leaving the house
            if (
                self.cls_prev is not None
                and cls != self.cls_prev
                and cls in LEAVE_CLASSES
                and self.cls_prev not in LEAVE_CLASSES
                and cfg.on_leave == "off"
                and (self.scene != 0)
            ):
                self.scene, self.src, self.t_man, self.rearm = 0, "auto", None, False
                self._cancel_ovr()
                why = "leave"
            # end of the hand pause: the room is empty and t_hand has passed since the change
            if self.src in ("manual", "central") and self.scene != 0 and self.t_man is not None:
                if absent:
                    left = self.t_man + cfg.t_hand - now
                    if left <= 0:
                        self.scene, self.src, self.t_man = 0, "auto", None
                        why = "hand_end"
                    else:
                        wakes.append(left)
            # re-arm
            if self.rearm:
                if absent and absent_for >= self.rearm_s:
                    self.rearm = False
                    if self.scene == 0:
                        self.src = "auto"
                elif absent:
                    wakes.append(self.rearm_s - absent_for)
            # automatic
            if ev.en:
                why = self._auto(ev, night, present, known, why, wakes, args) or why
            elif not why:
                why = "disabled"
        self.cls_prev = cls
        self.present_prev = present if known else None  # no edge out of "unknown"
        return self._output(ev, night, present, locked, why, args, wakes, runon_left)

    def _hand(self, ev: Ev, wakes: list[float]) -> str:
        """A lamp changed at the device (read back brightness vs. what we commanded)."""
        cfg, now = self.cfg, ev.now
        pairs = [
            (i, a)
            for i, a in enumerate(ev.acts[: cfg.circuits])
            if a is not None and math.isfinite(a)
        ]
        if not pairs:
            self.dev_since = None
            return ""
        settle_end = self.t_write + cfg.hand_settle + cfg.lag_s()
        if now < settle_end:
            wakes.append(settle_end - now)
            self.dev_since = None
            return ""
        tol = cfg.hand_tol
        dev = any(abs(a - self.exp[i]) > tol for i, a in pairs)
        if not dev:
            self.dev_since = None
            return ""
        if self.dev_since is None:
            self.dev_since = now
        if now - self.dev_since < HAND_STABLE_S:
            wakes.append(self.dev_since + HAND_STABLE_S - now)
            return ""
        self.dev_since = None
        if all(a <= tol for _, a in pairs):  # everything off at the lamps
            if any(b > 0 for b in self.exp[: cfg.circuits]) or self.scene == HAND:
                self._manual(0, now)
                self.exp = [0.0] * MAX_CIRCUITS
                self.t_write = now
                self._fade_reset()
                return "hand_off"
            return ""
        bri = list(self.exp)
        for i, a in pairs:
            bri[i] = a
        self.hand_bri = bri
        self.scene, self.src, self.t_man, self.rearm = HAND, "manual", now, False
        self._cancel_ovr()
        self.exp = list(bri)
        self.t_write = now
        self._fade_reset()
        return "hand"

    def _auto(
        self,
        ev: Ev,
        night: bool,
        present: bool,
        known: bool,
        why: str,
        wakes: list[float],
        args: dict[str, Any],
    ) -> str:
        cfg = self.cfg
        override = cfg.pres_mode == "override"
        rising = present and self.present_prev is False
        if present and self.idle and not (override and rising):
            self.idle = False
        # presence starts over a light that is on (manual scene, change at the lamp): override
        if (
            override
            and rising
            and known
            and not self.rearm
            and not why
            and self.scene != 0
            and self.src != "central"
        ):
            desired = self._desired(ev.house, night)
            if desired != 0:
                self.snap = self._snapshot(ev)
                self.ovr, self.idle, self.rdata = True, False, None
                self.scene, self.src, self.t_man = desired, "auto", None
                args["scene"] = desired
                return "override"
        if not known or self.rearm or (self.src in ("manual", "central") and self.scene != 0):
            if self.rearm and not why:
                return "rearm"
            return ""
        desired = self._desired(ev.house, night)
        if self.scene == 0:
            if not present or desired == 0:
                return "" if why else ("idle_away" if present else "idle")
            lit = override and self._lamp_on(ev)  # on elsewhere: no lux check
            if not night and not lit and ev.lux is not None and ev.lux > cfg.lux_on:
                return "bright"
            if override:
                self.snap = self._snapshot(ev)
                self.ovr, self.rdata = True, None
            self.scene, self.src, self.t_man = desired, "auto", None
            args["scene"] = desired
            return "override" if lit else "auto_on"
        if self.src != "auto":
            return ""
        if not present:
            if self.idle:
                return ""
            if override and self.ovr:
                return self._leave(ev, args)
            self._cancel_ovr()
            self.scene = 0
            return "auto_off"
        if desired != 0 and desired != self.scene:
            self.scene = desired
            args["scene"] = desired
            return "night" if night else "auto_scene"
        return ""

    def _leave(self, ev: Ev, args: dict[str, Any]) -> str:
        """Presence is gone after an override: the idle scene of the house mode, else the state
        from before (the snapshot), else off."""
        snap, self.snap, self.ovr = self.snap, None, False
        idle = self._idle_scene(ev.house)
        if idle:
            self.scene, self.idle = idle, True
            args["scene"] = idle
            return "idle_scene"
        lit = [s for s in (snap or [])[: self.cfg.circuits] if s and s.get("on")]
        if not lit:
            self.scene = 0
            return "auto_off"
        bri = [0.0] * MAX_CIRCUITS
        for i, s in enumerate((snap or [])[: self.cfg.circuits]):
            if s and s.get("on"):
                bri[i] = float(s.get("bri", 0.0))
        self.hand_bri = bri
        self.scene, self.src, self.t_man, self.rearm = HAND, "manual", None, False
        self.rdata = snap
        self.exp, self.t_write = list(bri), ev.now  # the restore is no change at the lamp
        return "restore"

    # -- fade --
    def _known_bri(self, i: int, ev: Ev) -> float:
        """The brightness the lamp of circuit ``i`` has now: ``STATE``, else ``ACT``, else what
        was last sent (during the settling time after a write the read-back is not trusted)."""
        if i >= self.cfg.circuits or not self._ext_known(ev):
            return self.cur[i]
        s = clean_state(ev.states[i] if i < len(ev.states) else None)
        if s is not None:
            return float(s["bri"]) if s["on"] else 0.0
        a = ev.acts[i]
        if a is not None and math.isfinite(a):
            return max(0.0, min(a, 100.0))
        return self.cur[i]

    def _drive(
        self,
        i: int,
        ev: Ev,
        lev: dict[str, Any] | None,
        target: float,
        known: float,
        wakes: list[float],
        known_col: Colour | None = None,
        force: bool | None = None,
    ) -> dict[str, Any]:
        """The ``light.turn_on`` data of circuit ``i`` towards ``target`` (and the level's colour).
        Transition mode: one data with the transition of the direction. Steps mode: the next
        step of a ramp, the colour goes with the first one. ``force`` True / False: the fade time
        is the up / down one whatever the brightness does (session start / leaving or restore);
        None: the brightness direction, equal brightness counts as up."""
        cfg, now = self.cfg, ev.now
        if cfg.fade_mode != "steps":
            tk = circuit_data(lev, 0.0, bri=target)
            if force is not None:
                self.dirs[i] = force
            elif target > self.cur[i] + 1e-6:
                self.dirs[i] = True
            elif target < self.cur[i] - 1e-6:
                self.dirs[i] = False
            elif tk != self.tkey[i]:
                self.dirs[i] = True  # equal brightness, other colour: up
            self.tkey[i] = tk
            self.cur[i] = target
            return circuit_data(lev, cfg.up_s() if self.dirs[i] else cfg.down_s(), bri=target)
        final = circuit_data(lev, 0.0, bri=target)
        key = (final["brightness_pct"], tuple(sorted((k, str(v)) for k, v in final.items())))
        r = self.ramps[i]
        if r is None and self.held[i] == key and self.last[i] is not None:
            return self.last[i] or final  # at the target: hold
        if r is None or r.key != key:  # a new target (a running ramp goes on from where it is)
            start = float(round(self.cur[i] if r is not None else known))
            c0 = (None if r is not None else known_col) or colour_of_data(self.last[i])
            self.ramps[i] = r = None
            tgt = float(final["brightness_pct"])
            up = force if force is not None else tgt >= start
            dur = cfg.up_s() if up else cfg.down_s()
            n_max = int(dur / cfg.fade_step + 1e-9)
            c1 = colour_of_data(final)
            blend_on = c0 is not None and c1 is not None and not same_colour(c0, c1)
            n = (
                blend_steps(c0, c1, tgt - start, n_max)
                if blend_on and c0 is not None and c1 is not None
                else min(int(abs(tgt - start)), n_max)
            )
            if n <= 1:
                return self._arrive(i, key, final)
            r = self.ramps[i] = Ramp(key, now, start, tgt, n, dur / n, final)
            if blend_on:
                r.c0, r.c1 = c0, c1
        k = min(r.n - 1, int((now - r.t0) / r.dt + 1e-6))
        if k >= r.n - 1:
            return self._arrive(i, key, r.final)
        if k > r.k:
            v = float(int(math.floor(r.b0 + (k + 1) * (r.b1 - r.b0) / r.n + 0.5)))
            d: dict[str, Any] = {"brightness_pct": int(v)}
            if r.c0 is not None and r.c1 is not None:
                d |= blend(r.c0, r.c1, (k + 1) / r.n)
            elif not r.colour_sent:
                d |= {c: x for c, x in r.final.items() if c != "brightness_pct"}
                r.colour_sent = True
            r.k, self.cur[i], self.last[i] = k, v, d
        wakes.append(max(r.t0 + (r.k + 1) * r.dt - now, 0.01))
        return self.last[i] or r.final

    def _known_colour(self, i: int, ev: Ev) -> Colour | None:
        """The colour of the ``STATE`` bundle of circuit ``i`` (when the lamp reports itself)."""
        if i >= self.cfg.circuits or not self._ext_known(ev):
            return None
        return colour_of_state(clean_state(ev.states[i] if i < len(ev.states) else None))

    def _arrive(self, i: int, key: tuple[Any, ...], final: dict[str, Any]) -> dict[str, Any]:
        self.ramps[i] = None
        self.held[i], self.last[i] = key, final
        self.cur[i] = float(final["brightness_pct"])
        return final

    def _output(
        self,
        ev: Ev,
        night: bool,
        present: bool,
        locked: bool,
        why: str,
        args: dict[str, Any],
        wakes: list[float],
        runon_left: float,
    ) -> Out:
        cfg, now = self.cfg, ev.now
        auto_src = self.src == "auto"
        known_bri = [self._known_bri(i, ev) for i in range(MAX_CIRCUITS)]  # before t_write moves
        known_col = [self._known_colour(i, ev) for i in range(MAX_CIRCUITS)]
        bri = self._levels_bri(self.scene, auto_src, night)
        # constant light: circuit 1 follows the lux sensor (automatic scene, not at night)
        want_pi = (
            cfg.const_lux > 0
            and self.scene > 0
            and auto_src
            and not night
            and bri[0] > 0
            and ev.lux is not None
            and not locked
        )
        if want_pi:
            assert ev.lux is not None
            if not self.pi_on:
                self.pi.start(bri[0], now)
                self.pi_on = True
            elif now - self.pi.t >= cfg.const_step - 1e-6:
                self.pi.step(now, ev.lux, cfg.const_lux, cfg.const_kp, cfg.const_ti, cfg.const_min)
            wakes.append(max(self.pi.t + cfg.const_step - now, 0.01))
            bri[0] = float(int(self.pi.bri + 0.5))
            if not why or why == "auto_on":
                args["lux"] = ev.lux
                args["target"] = cfg.const_lux
        else:
            self.pi_on = False
        if not why:
            why = {0: "off"}.get(self.scene, "hand_hold" if self.scene == HAND else "scene_hold")
            args.setdefault("scene", self.scene)
        if why == "rearm":
            args["s"] = max(
                self.rearm_s - ((now - self.absent_since) if self.absent_since else 0), 0
            )
        if self.scene != HAND:
            self.rdata = None
        # remember what we command (for the hand detection)
        if self.scene != HAND:
            changed = any(abs(a - b) > cfg.hand_tol for a, b in zip(bri, self.exp, strict=True))
            if changed:
                self.t_write = now
            self.exp = list(bri)
        data: list[dict[str, Any] | None] = []
        force: bool | None = None
        if self.scene > 0 and self.prev_scene == 0:
            force = True  # presence / a scene switched on: the up time
        elif self.scene == 0 or (self.scene == HAND and self.rdata is not None):
            force = False  # leaving or restore: the down time
        self.prev_scene = self.scene
        for i in range(MAX_CIRCUITS):
            if i >= cfg.circuits:
                data.append(None)
                self.ramps[i] = None
                continue
            lev: dict[str, Any] | None
            if self.scene == HAND:
                s = self.rdata[i] if self.rdata and i < len(self.rdata) else None
                if s is None:  # the lamp is already there: nothing to fade
                    self.cur[i], self.ramps[i], self.held[i], self.last[i] = (
                        self.hand_bri[i],
                        None,
                        None,
                        None,
                    )
                    data.append({"brightness_pct": int(self.hand_bri[i] + 0.5)})
                    continue
                lev = state_level(s)
                target = max(0.0, min(num(lev.get("bri")) or 0.0, 100.0))
            else:
                lev, target = self._level(self.scene, i), bri[i]
            data.append(self._drive(i, ev, lev, target, known_bri[i], wakes, known_col[i], force))
        if cfg.fade_mode == "steps":
            for r in self.ramps:
                if r is not None:  # the ramp end counts as the write time
                    self.t_write = max(self.t_write, r.end)
        wake = min((w for w in wakes if w > 0), default=None)
        hand = self.scene == HAND or (self.src == "manual" and self.scene != 0)
        status = {
            "scene": self.scene,
            "source": self.src,
            "on": self.scene != 0,
            "hand": hand,
            "night": night,
            "present": present,
            "lock": locked,
            "rearm": self.rearm,
            "run_on_s": round(runon_left),
            "house": str(ev.house.get("class", "present")),
            "override": self.ovr,
            "idle": self.idle,
        }
        if any(r is not None for r in self.ramps):
            status["fading"] = True
        return Out(
            data=data,
            bri=bri,
            scene=self.scene,
            on=self.scene != 0,
            hand=hand,
            night=night,
            why=why,
            args=args,
            status=status,
            wake=wake,
        )
