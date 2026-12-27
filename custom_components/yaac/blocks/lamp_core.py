"""Pure core of the ``LAMP`` block: the single writer of one physical lamp (or light group).

Claims (``{source, scene, prio, kind, level, up_s, down_s, ts, room_empty}``) arrive from scene
managers over the central bus domain ``lamp``; ``LampLogic.step`` arbitrates them and returns the
``light.turn_on`` data to write. No clock, no engine, no Home Assistant: the time and the inputs
come in, what to write goes out. Fade, colour blend, state cleaning and hand tolerance come from
``light_core`` / ``light_colour`` (the same helpers as ``LIGHT_CTRL``).

Arbitration, highest first:

1. central lock (nothing is written), central off / on;
2. hand pause: a change at the lamp suppresses the claims of kind ``auto`` and ``time`` until a
   claim with ``room_empty`` arrives (that claim carries no level: it only ends the pause and
   releases the claim of its key); the claims that were active at the change (also manual ones)
   stay suppressed until they change. While a claim holds the lamp the hand level is kept but
   is *not* the base (the manager learns it into the scene); without a claim it is the new base;
3. the highest ``prio``, the newest claim (``ts``) on a tie; an ``override`` claim takes the lamp
   from the claims that started before it (see below);
4. no claim: the base state (the snapshot taken when the lamp was first claimed, colour
   included); but when a time claim at brightness 0 (any one that was not held back, not only the
   winner) ends (a scene switched the lamp off, e.g. the sunrise fade-out), the base becomes off:
   the lamp stays off when the remaining claims end instead of going back to an older "on" state
   captured earlier. When the last claim ends during a hand pause the hand level becomes the base
   and, after ``CLAIMS_GONE_S``, the pause ends (no dangling ``HAND`` / ``ASK``).

Colour-only claim (``keep_bri``): a level with a colour but no brightness. It takes part only while
the lamp is on (read back, else what we commanded); it then writes the colour with the brightness
the lamp has. It never switches an off lamp on (it is not active then, so it does not own the lamp).

Rebase claim (``rebase``, a time claim of a scene with ``hand: rebase``): a hand change that
leaves the lamp on while such a claim wins is no hand pause: the lamp adopts the level, reports it
at ``LEARN`` (``rebase: {bri, col}`` = which channel deviated), does not raise ``HAND`` / ``ASK``
and keeps the hand level until the manager sends the claim again from the hand value (the old
claim is held back until its ``rb`` stamp changes; a curve step is no answer, a higher claim that
starts meanwhile takes the lamp). A switch-off by hand is a normal hand pause. While the lamp
waits for the manager it keeps the hand level (a lower claim underneath does not show); without an
answer in ``REBASE_WAIT_S`` the change becomes a normal hand pause (``HAND``, claims held back).

Override claim (``override``, a scene with ``override_hand``): when it is new (a hold id
``src|source|ts`` not seen yet; remembered while the claim lives and two days after, so a drop-out
and return of the same start does not fire again) it ends a running hand pause once, like the daily
reset, but the learned change of that pause is reverted (as with RESUME). It takes the lamp from
the claims that started before it (or at the same time) whatever their priority; a claim that
started later wins by priority again (taken in start order, an override claim replaces a plain
winner, otherwise a claim must beat the winner by priority). Central lock / off / on and the editor
preview still beat it. Hand changes after that pause as usual.

Daily hand reset (``hand_reset_at``, HH:MM, default off): at that local time a running hand pause
ends once per day (like RESUME, nothing is reverted), so a hand change in the evening does not
block the time scenes of the next day.

A claim that loses stays registered: when the winner ends the next one takes over with its own
fade times, else the base state comes back with the ``down_s`` of the claim that ended.
"""

from __future__ import annotations

import colorsys
import json
import math
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Any

from ..engine import calendar as cal
from . import light_core as core
from .light_colour import (
    Colour,
    blend,
    blend_steps,
    colour_of_data,
    colour_of_state,
    same_colour,
    to_rgb,
)
from .recent_colours import DEFAULT_MIN_S, RecentColours, entry_of_state

KINDS = ("manual", "auto", "time")
#: claim kinds a hand pause suppresses
PAUSED_KINDS = ("auto", "time")
#: a manual claim below this priority is a "yielded" one (it loses to automatic scenes)
YIELDED_BELOW = 20.0
DEFAULT_PRIO = {"manual": 50.0, "auto": 20.0, "time": 10.0}
FADE_MODES = core.FADE_MODES
#: retained claims are dropped when no bus delivery arrives within this time after a restart (s)
RESTORE_GRACE_S = 30.0
#: seconds a rebase waits for the manager to send the claim again from the hand value; without an
#: answer the hand change is a normal pause
REBASE_WAIT_S = 10.0
#: seconds without any claim during a hand pause after which the pause ends (the hand level stays)
CLAIMS_GONE_S = 120.0
#: seconds an override start id is remembered after the claim was last seen
OVERRIDE_KEEP_S = 172800.0
#: how far a colour read back may differ from the commanded one before it counts as a hand change
COL_TOL = {"ct": 250.0, "hs": 12.0, "rgb": 40.0, "rgbww": 40.0}


def num_or_none(v: Any) -> float | None:
    return core.num(v)


def _jsonable(level: dict[str, Any]) -> str:
    return json.dumps(level, sort_keys=True, default=str)


@dataclass
class Claim:
    """One validated claim. ``key`` = (bus source, claim source name): one claim per key. A
    claim without a level (``level`` empty, only with ``room_empty``) writes nothing."""

    src: str
    source: str
    scene: Any
    prio: float
    kind: str
    level: dict[str, Any]
    up_s: float | None
    down_s: float | None
    ts: float | None
    room_empty: bool
    #: a time claim that the lamp keeps following although the hand paused it (the manager has
    #: adopted the hand change into the curve)
    follow: bool = False
    #: colour-only claim: ``level`` has a colour but no brightness (see the module doc)
    keep: bool = False
    #: time claim of a scene whose hand change rebases the curve (no hand pause, see the module doc)
    rebase: bool = False
    #: claim of a scene that overrides hand changes (see the module doc)
    override: bool = False
    #: stamp of the rebase the manager applied to this claim (the answer to a hand change)
    rb: float | None = None
    #: arrival time (set by the logic, used when ``ts`` is absent)
    t: float = 0.0

    @property
    def has_level(self) -> bool:
        return bool(self.level)

    @property
    def key(self) -> tuple[str, str]:
        return (self.src, self.source)

    @property
    def sig(self) -> str:
        """What identifies this claim's content (a changed level or a new ``ts`` is a new one)."""
        tail = "|keep" if self.keep else ""
        return f"{self.src}|{self.source}|{self.ts}|{_jsonable(self.level)}{tail}"

    @property
    def owner(self) -> str:
        return f"{self.src}:{self.scene}" if self.scene not in (None, "") else self.src

    def to_dict(self) -> dict[str, Any]:
        return {
            "src": self.src,
            "source": self.source,
            "scene": self.scene,
            "prio": self.prio,
            "kind": self.kind,
            "level": self.level,
            "up_s": self.up_s,
            "down_s": self.down_s,
            "ts": self.ts,
            "room_empty": self.room_empty,
            **({"follow": True} if self.follow else {}),
            **({"keep_bri": True} if self.keep else {}),
            **({"rebase": True} if self.rebase else {}),
            **({"override": True} if self.override else {}),
            **({"rb": self.rb} if self.rb is not None else {}),
        }


def _num_map(raw: Any) -> dict[str, float]:
    if not isinstance(raw, dict):
        return {}
    return {str(k): float(v) for k, v in raw.items() if core.num(v) is not None}


def parse_claim(raw: Any) -> Claim | None:
    """A claim from the bus (or the retained table); None when it is malformed. ``level`` needs
    a brightness (0 = off) and may carry one of ``ct`` / ``hs`` / ``rgb`` / ``rgbww``; only a
    ``room_empty`` claim may come without one (it ends the hand pause and releases the claim)."""
    if not isinstance(raw, dict):
        return None
    lev = core.level_from_data(raw.get("level"))
    keep = raw.get("keep_bri") is True
    if keep:  # colour only: needs a colour and has no brightness
        lev = (
            core.level_from_data({"bri": 50, **raw["level"]})
            if isinstance(raw.get("level"), dict)
            else None
        )
        if lev is None or not any(k in lev for k in core.COLOR_KEYS):
            return None
        lev.pop("bri", None)
    elif lev is None or "bri" not in lev:
        if raw.get("room_empty") is not True:
            return None
        lev = {}
    kind = raw.get("kind")
    kind = kind if kind in KINDS else "manual"
    prio = core.num(raw.get("prio"))
    src = str(raw.get("src") or "")
    source = str(raw.get("source") or raw.get("scene") or "")
    up, down, ts = core.num(raw.get("up_s")), core.num(raw.get("down_s")), core.num(raw.get("ts"))
    return Claim(
        src=src,
        source=source,
        scene=raw.get("scene"),
        prio=prio if prio is not None else DEFAULT_PRIO[kind],
        kind=kind,
        level=lev,
        up_s=max(up, 0.0) if up is not None else None,
        down_s=max(down, 0.0) if down is not None else None,
        ts=ts,
        room_empty=raw.get("room_empty") is True,
        follow=raw.get("follow") is True and kind == "time",
        keep=keep,
        rebase=raw.get("rebase") is True and kind == "time",
        override=raw.get("override") is True,
        rb=core.num(raw.get("rb")),
    )


def check_claim(raw: Any) -> list[str]:
    """Messages about a claim (empty = fine); for the managers and the tests."""
    if parse_claim(raw) is None:
        return ["claim needs a level with a brightness (only room_empty may omit it)"]
    return []


def same_level(a: dict[str, Any] | None, b: dict[str, Any] | None) -> bool:
    """Two levels show the same light: equal brightness (to 0.5 %) and colour."""
    if a is None or b is None:
        return a is b
    ba, bb = core.num(a.get("bri")) or 0.0, core.num(b.get("bri")) or 0.0
    if abs(ba - bb) > 0.5:
        return False
    if ba <= 0:
        return True  # both off: the colour does not matter
    return _colour_key(a) == _colour_key(b)


def _colour_key(lev: dict[str, Any]) -> tuple[Any, ...]:
    for k in core.COLOR_KEYS:
        if lev.get(k) is not None:
            v = lev[k]
            return (k, tuple(v) if isinstance(v, list | tuple) else v)
    return ()


def level_colour(lev: dict[str, Any] | None) -> Colour | None:
    return colour_of_data(core.circuit_data(lev, 0.0)) if lev else None


def _hs_of(c: Colour) -> tuple[float, float]:
    r, g, b = (float(x) / 255.0 for x in to_rgb(c))
    h, sat, _ = colorsys.rgb_to_hsv(r, g, b)
    return h * 360.0, sat * 100.0


def _col_dev(a: Colour | None, b: Colour | None) -> bool:
    """The colour read back differs clearly from the commanded one. Different modes: ct vs a
    colour counts as a deviation; hs vs rgb is compared as hue / saturation."""
    if a is None or b is None:
        return False
    if a[0] != b[0]:
        if "rgbww" in (a[0], b[0]):
            return False  # no reliable conversion
        if "ct" in (a[0], b[0]):
            return True
        (h1, s1), (h2, s2) = _hs_of(a), _hs_of(b)
        if s1 < 10.0 and s2 < 10.0:
            return False  # both (nearly) white: the hue means nothing
        dh = abs((h1 - h2 + 180.0) % 360.0 - 180.0)
        return bool(dh > COL_TOL["hs"] or abs(s1 - s2) > COL_TOL["hs"])
    if a[0] == "ct":
        return abs(float(a[1]) - float(b[1])) > COL_TOL["ct"]
    if a[0] == "hs":
        dh = abs((a[1][0] - b[1][0] + 180.0) % 360.0 - 180.0)
        return bool(dh > COL_TOL["hs"] or abs(a[1][1] - b[1][1]) > COL_TOL["hs"])
    return any(abs(float(x) - float(y)) > COL_TOL[a[0]] for x, y in zip(a[1], b[1], strict=False))


# -- the fade of one lamp ---------------------------------------------------------------
@dataclass
class Fader:
    """The brightness / colour fade of one lamp: the ``Ramp`` logic of ``LIGHT_CTRL`` for a single
    circuit with fade times per call. Transition mode: one data with the ``transition`` of the
    direction. Steps mode: the block ramps in small steps and blends the colour."""

    mode: str = "transition"
    step_s: float = 0.5
    cur: float = 0.0
    held: tuple[Any, ...] | None = None
    last: dict[str, Any] | None = None
    ramp: core.Ramp | None = None
    up: bool = True
    tkey: dict[str, Any] | None = None  # transition mode: last target sent
    #: after a hand change: the data the lamp was last commanded to; the next target equal to it
    #: must still reach the lamp (``OUT_DATA`` writes only on change)
    stale: dict[str, Any] | None = None

    def reset(self) -> None:
        self.ramp = None
        self.held = None
        self.last = None

    def adopt(self, lev: dict[str, Any]) -> None:
        """The lamp is already at ``lev`` (a hand change): track it, write nothing new (``last``
        stays, so the output does not change and no echo is sent to the lamp)."""
        final = core.circuit_data(lev, 0.0)
        self.ramp = None
        self.held = None
        self.stale = self.last  # the lamp is not at ``last`` any more (see ``drive``)
        self.cur = float(final["brightness_pct"])

    @staticmethod
    def _key(final: dict[str, Any]) -> tuple[Any, ...]:
        return (final["brightness_pct"], tuple(sorted((k, str(v)) for k, v in final.items())))

    def drive(
        self,
        now: float,
        lev: dict[str, Any],
        up_s: float,
        down_s: float,
        known: float,
        known_col: Colour | None,
        wakes: list[float],
        force: bool | None = None,
    ) -> dict[str, Any]:
        data = self._drive(now, lev, up_s, down_s, known, known_col, wakes, force)
        stale, self.stale = self.stale, None
        if stale is not None and data == stale:  # the same value as before the hand change
            data = {
                **data,
                "transition": 0 if not data.get("transition") else data["transition"] + 0.1,
            }
            self.last = data
        return data

    def _drive(
        self,
        now: float,
        lev: dict[str, Any],
        up_s: float,
        down_s: float,
        known: float,
        known_col: Colour | None,
        wakes: list[float],
        force: bool | None = None,
    ) -> dict[str, Any]:
        """``force`` True / False: the up / down time whatever the brightness does (a session
        starts / the way back); None: the brightness direction, equal brightness counts as up."""
        target = max(0.0, min(core.num(lev.get("bri")) or 0.0, 100.0))
        if self.mode != "steps":
            fin = core.circuit_data(lev, 0.0, bri=target)
            if force is not None:
                self.up = force
            elif target > self.cur + 1e-6:
                self.up = True
            elif target < self.cur - 1e-6:
                self.up = False
            elif self.tkey != fin:
                self.up = True  # equal brightness, other colour: up
            self.tkey = fin
            self.cur = target
            data = core.circuit_data(lev, up_s if self.up else down_s, bri=target)
            self.held, self.last = None, data
            return data
        final = core.circuit_data(lev, 0.0, bri=target)
        key = self._key(final)
        r = self.ramp
        if r is None and self.held == key and self.last is not None:
            return self.last  # at the target: hold
        if r is None or r.key != key:  # a new target (a running ramp goes on from where it is)
            start = float(round(self.cur if r is not None else known))
            c0 = (None if r is not None else known_col) or colour_of_data(self.last)
            self.ramp = r = None
            tgt = float(final["brightness_pct"])
            up = force if force is not None else tgt >= start
            dur = up_s if up else down_s
            n_max = int(dur / self.step_s + 1e-9)
            c1 = colour_of_data(final)
            blend_on = c0 is not None and c1 is not None and not same_colour(c0, c1)
            n = (
                blend_steps(c0, c1, tgt - start, n_max)
                if blend_on and c0 is not None and c1 is not None
                else min(int(abs(tgt - start)), n_max)
            )
            if n <= 1:
                return self._arrive(key, final)
            self.ramp = r = core.Ramp(key, now, start, tgt, n, dur / n, final)
            if blend_on:
                r.c0, r.c1 = c0, c1
        k = min(r.n - 1, int((now - r.t0) / r.dt + 1e-6))
        if k >= r.n - 1:
            return self._arrive(key, r.final)
        if k > r.k:
            v = float(int(math.floor(r.b0 + (k + 1) * (r.b1 - r.b0) / r.n + 0.5)))
            d: dict[str, Any] = {"brightness_pct": int(v)}
            if r.c0 is not None and r.c1 is not None:
                d |= blend(r.c0, r.c1, (k + 1) / r.n)
            elif not r.colour_sent:
                d |= {c: x for c, x in r.final.items() if c != "brightness_pct"}
                r.colour_sent = True
            r.k, self.cur, self.last = k, v, d
        wakes.append(max(r.t0 + (r.k + 1) * r.dt - now, 0.01))
        return self.last or r.final

    def _arrive(self, key: tuple[Any, ...], final: dict[str, Any]) -> dict[str, Any]:
        self.ramp = None
        self.held, self.last = key, final
        self.cur = float(final["brightness_pct"])
        return final


# -- the logic ----------------------------------------------------------------------------
@dataclass
class Cfg:
    lamp: str = ""
    up_s: float = 1.0
    down_s: float = 1.0
    fade_mode: str = "transition"
    fade_step: float = 0.5
    hand_tol: float = 5.0
    hand_settle: float = 10.0
    #: seconds without a further hand change until ``ASK`` goes true (0 = never)
    hand_ask: float = 60.0
    #: remember the colours that stayed on the lamp for ``recent_min`` seconds
    recent: bool = True
    recent_min: float = DEFAULT_MIN_S
    #: end a hand pause every day at this time (hours of the local day; None = never)
    hand_reset: float | None = None


@dataclass
class Ev:
    now: float
    #: ``IN_LIGHT`` bundle of the lamp / read-back brightness (None = not wired or invalid)
    state: Any = None
    act: float | None = None
    #: the claims addressed to this lamp (None = no bus delivery / nothing addresses the block)
    claims: list[Any] | None = None
    #: central ``{lock, off, on}`` (None = no central)
    central: dict[str, bool] | None = None
    en: bool = True
    #: rising edge of ``RESUME`` / the Home Assistant button: end the hand pause at once
    resume: bool = False
    #: rising edge of ``SAVE`` / the Home Assistant button: the hand change is kept
    save: bool = False


@dataclass
class Out:
    data: dict[str, Any] | None
    bri: float
    on: bool
    hand: bool
    owner: str
    why: str
    args: dict[str, Any]
    status: dict[str, Any]
    learn: dict[str, Any] | None
    wake: float | None
    #: the hand pause was ended by ``Ev.resume`` in this step
    resumed: bool = False
    #: the hand change has settled and nobody has answered yet (the ``ASK`` output)
    ask: bool = False


@dataclass
class LampLogic:
    cfg: Cfg
    #: the lamp is written by us (a claim, central off / on or the way back to the base)
    owned: bool = False
    #: the state before the first claim (restored when none is left); None = unknown
    base: dict[str, Any] | None = None
    paused: bool = False
    #: the level of the last hand change; kept while a (suppressed) claim holds the lamp
    hand_level: dict[str, Any] | None = None
    hand_sigs: set[str] = field(default_factory=set)
    #: the part of ``hand_sigs`` that lost to the winner at the hand change and is a yielded manual
    #: claim: it is released again when the pause ends with ``room_empty``
    hand_yield: set[str] = field(default_factory=set)
    #: the winner of the last hand change was a yielded manual claim: a new automatic claim may
    #: override it again although the hand pause is on
    hand_open: bool = False
    #: the LEARN message of the hand change of the running pause (without ``ts``): ``resume``
    #: sends it again with ``revert`` so the manager drops what it learned
    last_learn: dict[str, Any] | None = None
    #: time of the last hand change of the running pause; ``ask_on``: ``ASK`` is true;
    #: ``asked``: ``ASK`` was raised (or answered with save) for that change
    hand_t: float | None = None
    ask_on: bool = False
    asked: bool = False
    #: bus source -> ``t`` of its last ``room_empty`` claim, until the same source sends a new
    #: automatic claim with a level (the room is occupied again); survives the short claim
    empty_srcs: dict[str, float] = field(default_factory=dict)
    #: the part of ``empty_srcs`` at the hand change: a new automatic claim of such a source ends
    #: the pause (the hand change was made in an empty room)
    hand_empty: dict[str, float] = field(default_factory=dict)
    #: last ``ts`` of a ``room_empty`` claim per key (a new one ends the pause)
    ack: dict[str, float] = field(default_factory=dict)
    claims: dict[tuple[str, str], Claim] = field(default_factory=dict)
    #: (sig, time) per claim: arrival time when the claim has no ``ts``
    arr: dict[tuple[str, str], tuple[str, float]] = field(default_factory=dict)
    fader: Fader = field(default_factory=Fader)
    recent: RecentColours = field(default_factory=RecentColours)
    #: what we last commanded: brightness, colour, level
    exp_bri: float | None = None
    exp_col: Colour | None = None
    cur_level: dict[str, Any] | None = None
    t_write: float = -1e9
    lag: float = 0.0
    dev_since: float | None = None
    #: when the read-back last changed (None = not seen yet) and what it was
    state_t: float | None = None
    _state_key: Any = None
    #: the fade times of the claim that was active last (for the way back to the base)
    last_up: float | None = None
    last_down: float | None = None
    t0: float | None = None
    bus_seen: bool = False
    owner: str = ""
    #: editor preview (not retained): a level that beats every claim (but not the central
    #: lock / off / on) until ``preview_until`` (wall time); no hand detection, no learning
    preview: dict[str, Any] | None = None
    preview_until: float = 0.0
    #: the lamp is on (read back, else commanded): a colour-only claim is active only then
    lamp_on: bool = False
    #: timestamp of the last daily hand reset that was handled (``hand_reset_at``)
    reset_done: float = 0.0
    #: the lamp was taken over by a colour-only (keep) claim, i.e. it was on without us: nobody
    #: wrote its level, so the end of the claim writes nothing back (the lamp stays as it is)
    keep_owned: bool = False
    #: hold ids (``src|source|ts``) of the override claims that have ended a hand pause already
    override_done: dict[str, float] = field(default_factory=dict)
    #: what deviated at the last hand change: ``{bri, col}`` (not retained)
    hand_dev: dict[str, bool] = field(default_factory=dict)
    #: claims (``src|source|ts``, no level) that were running when the daily reset found the lamp
    #: switched off by hand: they stay suppressed until a new start (new ``ts``) so the reset never
    #: switches the lamp on
    off_hold: set[str] = field(default_factory=set)
    #: keys of the time claims at 0 % that were not held back (not only the winner): when one of
    #: them ends the base becomes off (the scene switched the lamp off, it stays off afterwards)
    off_keys: set[tuple[str, str]] = field(default_factory=set)
    #: since when no claim is left during a hand pause (not retained)
    claims_gone: float | None = None
    #: a rebase waits for the manager: (claim key, claim sig held back, deadline, ``rb`` the claim
    #: had); the manager answers with a new ``rb`` (not a curve step); not retained
    rebase_wait: tuple[tuple[str, str], str, float, float | None] | None = None

    def __post_init__(self) -> None:
        self.fader.mode = self.cfg.fade_mode
        self.fader.step_s = max(self.cfg.fade_step, 0.2)

    def set_cfg(self, cfg: Cfg) -> None:
        self.cfg = cfg
        self.fader.mode = cfg.fade_mode
        self.fader.step_s = max(cfg.fade_step, 0.2)

    def set_preview(self, level: dict[str, Any] | None, until: float) -> None:
        """Show ``level`` at the lamp until ``until`` (wall time); None ends the preview."""
        self.preview = dict(level) if level else None
        self.preview_until = until

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> dict[str, Any]:
        return {
            "owned": self.owned,
            "base": self.base,
            "paused": self.paused,
            "hand_level": self.hand_level,
            "hand_sigs": sorted(self.hand_sigs),
            "hand_yield": sorted(self.hand_yield),
            "hand_open": self.hand_open,
            "last_learn": self.last_learn,
            "recent": self.recent.get_state(),
            "hand_t": self.hand_t,
            "ask_on": self.ask_on,
            "asked": self.asked,
            "empty_srcs": self.empty_srcs,
            "hand_empty": self.hand_empty,
            "ack": {f"{k}": v for k, v in self.ack.items()},
            "claims": [c.to_dict() for c in self.claims.values()],
            "cur_level": self.cur_level,
            "last_up": self.last_up,
            "last_down": self.last_down,
            "reset_done": self.reset_done,
            "keep_owned": self.keep_owned,
            "off_hold": sorted(self.off_hold),
            "override_done": dict(sorted(self.override_done.items())),
        }

    def set_state(self, st: Any) -> None:
        if not isinstance(st, dict):
            return
        self.owned = st.get("owned") is True
        base = st.get("base")
        self.base = core.level_from_data(base) if isinstance(base, dict) else None
        self.paused = st.get("paused") is True
        hl = st.get("hand_level")
        self.hand_level = core.level_from_data(hl) if isinstance(hl, dict) else None
        sigs = st.get("hand_sigs")
        self.hand_sigs = (
            {s for s in sigs if isinstance(s, str)} if isinstance(sigs, list) else set()
        )
        hy = st.get("hand_yield")
        self.hand_yield = {s for s in hy if s in self.hand_sigs} if isinstance(hy, list) else set()
        self.hand_open = st.get("hand_open") is True and self.paused
        self.recent.set_state(st.get("recent"))
        self.hand_t = num_or_none(st.get("hand_t")) if self.paused else None
        self.ask_on = st.get("ask_on") is True and self.paused
        self.asked = st.get("asked") is True and self.paused
        ll = st.get("last_learn")
        self.last_learn = (
            dict(ll)
            if self.paused and isinstance(ll, dict) and core.level_from_data(ll.get("level"))
            else None
        )
        self.empty_srcs = _num_map(st.get("empty_srcs"))
        self.hand_empty = _num_map(st.get("hand_empty")) if self.paused else {}
        ack = st.get("ack")
        self.ack = (
            {str(k): float(v) for k, v in ack.items() if core.num(v) is not None}
            if isinstance(ack, dict)
            else {}
        )
        self.claims = {}
        kept = st.get("claims")
        for raw in kept if isinstance(kept, list) else []:
            c = parse_claim(raw)
            if c is not None:
                self.claims[c.key] = c
        cl = st.get("cur_level")
        self.cur_level = core.level_from_data(cl) if isinstance(cl, dict) else None
        self.last_up, self.last_down = core.num(st.get("last_up")), core.num(st.get("last_down"))
        self.reset_done = core.num(st.get("reset_done")) or 0.0
        self.keep_owned = st.get("keep_owned") is True and self.owned
        oh = st.get("off_hold")
        self.off_hold = {s for s in oh if isinstance(s, str)} if isinstance(oh, list) else set()
        od = st.get("override_done")
        self.override_done = {}
        if isinstance(od, list):  # (the old format: no age, noted at the next step)
            self.override_done = {s: 0.0 for s in od if isinstance(s, str)}
        elif isinstance(od, dict):
            self.override_done = {
                str(k): float(v) for k, v in od.items() if core.num(v) is not None
            }
        if self.cur_level is not None and self.owned:
            self.exp_bri = core.num(self.cur_level.get("bri")) or 0.0
            self.exp_col = level_colour(self.cur_level)
            self.fader.adopt(self.cur_level)

    def explain(self, central: dict[str, bool] | None, en: bool = True) -> list[dict[str, Any]]:
        """Every claim with its state (``win``, ``lost``, ``suppressed``, ``release``,
        ``overridden``) and the reasons, mirroring the priority order of ``step``: central lock /
        off / on come first as claims of the pseudo source ``central``. For the debug view."""
        return _explain(self, central, en)

    # -- helpers --------------------------------------------------------------------------
    def _known(self, now: float) -> bool:
        return now >= self.t_write + self.cfg.hand_settle + self.lag

    def _read(self, ev: Ev) -> tuple[float | None, dict[str, Any] | None]:
        """(brightness, cleaned state) the lamp reports now; None when nothing is wired or the
        lamp is still settling after a write."""
        if not self._known(ev.now):
            return None, None
        s = core.clean_state(ev.state)
        if s is not None:
            return (float(s["bri"]) if s["on"] else 0.0), s
        a = ev.act
        if a is not None and math.isfinite(a):
            return max(0.0, min(a, 100.0)), None
        return None, None

    def _is_on(self, ev: Ev) -> bool:
        """The lamp is on without us (what a colour-only claim needs): it was on when a keep claim
        took it over and we still drive it on, or we do not own it and the read-back says so. A
        lamp that another claim, the preview or the central switched on does not count."""
        if self.owned:
            return self.keep_owned and (self.exp_bri or 0.0) > 0.5
        rb, _ = self._read(ev)
        return rb is not None and rb > 0.5

    def _keep_bri(self, ev: Ev) -> float:
        """The brightness a colour-only claim keeps: what we commanded while we own the lamp
        (no jitter of the read-back), else what the lamp reports."""
        if self.owned and self.exp_bri is not None:
            return float(self.exp_bri)
        rb, _ = self._read(ev)
        return float(rb) if rb is not None else 0.0

    def _daily_reset(self, now: float, wakes: list[float]) -> bool:
        """True once per day at ``hand_reset_at`` while a hand pause runs (also after a restart
        that missed the time); the first run only notes the last reset time."""
        h = self.cfg.hand_reset
        if h is None:
            return False
        hm = divmod(int(round(h * 60)), 60)
        today = cal.local(now).date()
        times = [cal.at(today + timedelta(days=d), hm) for d in (-1, 0, 1)]
        due = max(t for t in times if t <= now)
        nxt = min(t for t in times if t > now)
        wakes.append(nxt - now)
        fresh = self.reset_done == 0.0
        hit = due > self.reset_done
        if hit:
            self.reset_done = due
        return hit and not fresh and self.paused

    def _snapshot(self, ev: Ev) -> dict[str, Any] | None:
        """The level of the lamp now (colour included) as the base to come back to."""
        bri, s = self._read(ev)
        if s is not None:
            return core.state_level(s)
        if bri is not None:
            return {"bri": bri}
        return self.cur_level

    def _secs(self, claim: Claim | None, up: bool) -> float:
        if claim is not None:
            v = claim.up_s if up else claim.down_s
            if v is not None:
                return v
        return self.cfg.up_s if up else self.cfg.down_s

    def _suppressed(self, c: Claim) -> bool:
        if c.keep and not self.lamp_on:
            return True
        if (
            self.paused
            and c.kind in PAUSED_KINDS
            and not (self.hand_open and c.kind == "auto")
            and not c.follow
        ):
            return True
        return c.sig in self.hand_sigs or self._hold_id(c) in self.off_hold

    @staticmethod
    def _hold_id(c: Claim) -> str:
        return f"{c.src}|{c.source}|{c.ts}"

    @staticmethod
    def _yielded(c: Claim) -> bool:
        return c.kind == "manual" and c.prio < YIELDED_BELOW and not c.override

    def _arbitrate(self) -> tuple[list[Claim], Claim | None]:
        """The winner: the highest priority, the newest on a tie. An override claim takes the lamp
        from the claims that started before it (or at the same time) only; a claim that started
        later (a scene picked afterwards) wins by priority again. Taken in start order, each claim
        replaces the winner when it is an override claim (over a plain winner, else by priority)
        or beats it by priority."""
        active = [c for c in self.claims.values() if c.has_level and not self._suppressed(c)]
        win: Claim | None = None
        for c in sorted(active, key=lambda c: (c.t, c.override, c.prio, c.src, c.source)):
            if win is None or (c.override and not win.override):
                win = c
            elif (c.prio, c.t, c.src, c.source) > (win.prio, win.t, win.src, win.source):
                win = c
        return active, win

    # -- one step -------------------------------------------------------------------------
    def step(self, ev: Ev) -> Out:  # noqa: C901 (one state machine)
        now = ev.now
        wakes: list[float] = []
        if self.t0 is None:
            self.t0 = now
        self._take_claims(ev, wakes)
        gone = {k for k in self.off_keys if k not in self.claims}
        if gone:
            if self.owned:  # a time claim that switched the lamp off has ended: it stays off
                self.base = {"bri": 0.0}
            self.off_keys -= gone
        self._track_state(ev)
        self.lamp_on = self._is_on(ev)
        prev: dict[str, Any] | None = None
        if self.preview is not None:
            if now < self.preview_until:
                prev = self.preview
                wakes.append(self.preview_until - now)
            else:
                self.preview = None  # expired: the claim (or the base) comes back
        if self.cfg.recent and prev is None:
            left = self.recent.observe(now, entry_of_state(ev.state), self.cfg.recent_min)
            if left is not None:
                wakes.append(left)
        learn: dict[str, Any] | None = None
        cen = ev.central or {}
        locked = cen.get("lock") is True or not ev.en

        # RESUME ends the pause at once: every claim that was kept back counts again, the claims
        # themselves stay (they are not released); the manager is told to drop what it learned
        resumed = False
        revert: dict[str, Any] | None = None
        commit: dict[str, Any] | None = None
        if ev.resume and self.paused:
            resumed = True
            if self.last_learn is not None:
                revert = {**self.last_learn, "revert": True}
            self.paused = False
            self.hand_open = False
            self.hand_sigs = set()
            self.hand_yield = set()
            self.hand_empty = {}
            self.hand_level = None
            self.dev_since = None
        elif ev.save and self.paused:  # the hand change stays: no revert later, no more question
            if self.last_learn is not None:
                commit = {**self.last_learn, "commit": True}
            self.last_learn = None
            self.ask_on, self.asked = False, True
        if self._daily_reset(now, wakes):  # (``hand_reset_at``: no revert, claims stay)
            hl = self.hand_level
            if hl is not None and (core.num(hl.get("bri")) or 0.0) <= 0.0:
                # switched off by hand: the reset never switches it on; the running claims stay
                # kept back until a new start and the lamp stays off (the base is "off")
                self.off_hold = {self._hold_id(c) for c in self.claims.values() if c.has_level}
                self.base = {"bri": 0.0}
            self.paused = False
            self.hand_open = False
            self.hand_sigs = set()
            self.hand_yield = set()
            self.hand_empty = {}
            self.hand_level = None
            self.dev_since = None
        # the pause ends with a claim that says the room was empty
        for c in self.claims.values():
            if c.room_empty and self.ack.get(f"{c.key}") != c.t:
                self.ack[f"{c.key}"] = c.t
                self.paused = False
                self.hand_open = False
                self.hand_sigs -= self.hand_yield  # the yielded claims that lost come back
                self.hand_yield = set()
                self.hand_empty = {}
                self.empty_srcs[c.src] = c.t
        # a source that was empty at the hand change and claims again: the room is occupied, the
        # pause ends and the claim applies; a new automatic claim also clears the empty state
        for c in self.claims.values():
            t_empty = self.empty_srcs.get(c.src)
            if c.has_level and not c.room_empty and c.kind == "auto" and t_empty is not None:
                if c.t > t_empty:
                    del self.empty_srcs[c.src]
                    if self.paused and c.src in self.hand_empty:
                        self.paused = False
                        self.hand_open = False
                        self.hand_sigs -= self.hand_yield
                        self.hand_yield = set()
                        self.hand_empty = {}
        # a new override claim ends the hand pause once; what the pause learned is dropped (as
        # with RESUME), the claim ranks above the older claims
        for c in self.claims.values():
            if c.override and c.has_level and not c.room_empty:
                hid = self._hold_id(c)
                if hid not in self.override_done:
                    self.override_done[hid] = now
                    if self.paused and self.last_learn is not None and revert is None:
                        revert = {**self.last_learn, "revert": True}
                    self.last_learn = None
                    self.paused = False
                    self.hand_open = False
                    self.hand_sigs = set()
                    self.hand_yield = set()
                    self.hand_empty = {}
                    self.hand_level = None
                    self.dev_since = None
                    self.off_hold = set()
        live = {self._hold_id(c) for c in self.claims.values()}
        for hid in list(self.override_done):  # (kept for the claim's life, then for two days)
            if hid in live or self.override_done[hid] <= 0.0:
                self.override_done[hid] = now
            elif now - self.override_done[hid] > OVERRIDE_KEEP_S:
                del self.override_done[hid]
        if not self.paused or any(c.has_level for c in self.claims.values()):
            self.claims_gone = None
        elif not resumed:
            # every claim ended during the pause: after a short grace (a plan save or an EN toggle
            # drops the claims for a moment) the lamp stays as the user set it (the hand level is
            # the base) and the pause ends, no HAND / ASK without a claim until the daily reset
            if self.hand_level is not None and self.owned:
                self.base = self.hand_level
            if self.claims_gone is None:
                self.claims_gone = now
            if now - self.claims_gone >= CLAIMS_GONE_S:
                self.paused = False
                self.hand_open = False
                self.hand_sigs = set()
                self.hand_yield = set()
                self.hand_empty = {}
                self.dev_since = None
                self.claims_gone = None
            else:
                wakes.append(self.claims_gone + CLAIMS_GONE_S - now)
        if not self.paused:
            self.hand_empty = {}
        self.ack = {
            k: v for k, v in self.ack.items() if k in {f"{c.key}" for c in self.claims.values()}
        }
        self.hand_sigs &= {c.sig for c in self.claims.values()}
        self.off_hold &= {self._hold_id(c) for c in self.claims.values()}
        self.hand_yield &= self.hand_sigs
        if not self.paused:
            self.hand_open = False
            if self.last_learn is not None and not resumed:
                # the pause ended without a revert (room empty, daily reset, claims gone): the
                # manager may forget what it kept for a revert
                commit = {**self.last_learn, "commit": True}
            self.last_learn = None
            self.hand_t, self.ask_on, self.asked = None, False, False
        held = [c for c in self.claims.values() if c.has_level]
        if not held:
            self.hand_level = None

        self._rebase_wait_step(now, wakes)
        active, win = self._arbitrate()
        if self.owned and not locked and prev is None:
            lev = self._detect_hand(ev, wakes, win)
            if lev is not None and (
                win is not None
                and win.rebase
                and win.scene not in (None, "")
                and (core.num(lev.get("bri")) or 0.0) > 0.0
            ):
                # the time scene rebases on the hand value: no pause, no question; the winner is
                # held back until the manager sends it again from the hand value
                learn = {
                    "source": win.source,
                    "src": win.src,
                    "scene": win.scene,
                    "lamp": self.cfg.lamp,
                    "level": lev,
                    "rebase": dict(self.hand_dev),
                }
                self.hand_sigs.add(win.sig)
                self.rebase_wait = (win.key, win.sig, now + REBASE_WAIT_S, win.rb)
                wakes.append(REBASE_WAIT_S)
                self.hand_level = lev
                self.cur_level = lev
                self.exp_bri = core.num(lev.get("bri")) or 0.0
                self.exp_col = level_colour(lev)
                self.t_write, self.lag = now, 0.0
                self.fader.adopt(lev)
                active, win = self._arbitrate()
            elif lev is not None:
                if win is not None and win.scene not in (None, ""):
                    learn = {
                        "source": win.source,
                        "src": win.src,
                        "scene": win.scene,
                        "lamp": self.cfg.lamp,
                        "level": lev,
                        # the first learn of a pause: the manager keeps what it had before
                        "fresh": self.last_learn is None,
                    }
                    self.last_learn = learn
                self.hand_t, self.ask_on, self.asked = now, False, False
                if (core.num(lev.get("bri")) or 0.0) > 0.0:
                    self.off_keys = set()  # the lamp was switched on by hand: not left off
                if self.keep_owned or not any(c.has_level for c in self.claims.values()):
                    self.base = lev  # nothing holds the lamp: the hand level is the new base
                self.hand_level, self.paused = lev, True
                self.hand_empty = {**self.hand_empty, **self.empty_srcs}
                self.hand_sigs |= {c.sig for c in active}
                self.hand_yield = {c.sig for c in active if c is not win and self._yielded(c)} | (
                    self.hand_yield & self.hand_sigs
                )
                self.hand_open = win is not None and self._yielded(win)
                self.cur_level = lev
                self.exp_bri = core.num(lev.get("bri")) or 0.0
                self.exp_col = level_colour(lev)
                self.t_write, self.lag = now, 0.0
                self.fader.adopt(lev)
                active, win = self._arbitrate()

        for c in self.claims.values():
            if c.kind != "time" or c.keep or not c.has_level:
                continue
            if (core.num(c.level.get("bri")) or 0.0) <= 0.0:
                if not self._suppressed(c):
                    self.off_keys.add(c.key)
            else:
                self.off_keys.discard(c.key)

        if (
            self.paused
            and self.hand_t is not None
            and not self.asked
            and self.cfg.hand_ask > 0
            and any(c.has_level for c in self.claims.values())
        ):
            due = self.hand_t + self.cfg.hand_ask
            if now >= due:
                self.ask_on = self.asked = True
            else:
                wakes.append(due - now)

        if (
            not self.paused
            and self.hand_level is not None
            and not any(self._suppressed(c) for c in held)
        ):
            self.hand_level = None  # (a rebased hand change is taken over by the new claim)
        why, args = "", {}
        target: dict[str, Any] | None = None
        use: Claim | None = None
        from_base = False
        if locked:
            why = "lock" if cen.get("lock") is True else "disabled"
        elif cen.get("off") is True:
            target, why = {"bri": 0.0}, "central_off"
        elif cen.get("on") is True:
            target = {
                "bri": 100.0,
                **{k: v for k, v in (self.base or {}).items() if k in core.COLOR_KEYS},
            }
            why = "central_on"
        elif prev is not None:
            target, why = prev, "preview"
            use = Claim("preview", "preview", None, 999.0, "manual", prev, 0.3, 0.3, None, False)
        elif (
            self.owned
            and self.rebase_wait is not None
            and self.hand_level is not None
            and not self._above_held(win)
        ):
            target, why = self.hand_level, "hand"  # (the manager has not answered a rebase yet)
        elif win is not None:
            target, use, why = win.level, win, "claim"
            if win.keep:  # colour only: the lamp keeps the brightness it has
                target = {"bri": self._keep_bri(ev), **win.level}
            args = {"claim": win.owner, "prio": win.prio}
        elif (
            self.owned and self.hand_level is not None and any(self._suppressed(c) for c in held)
        ):  # the claims that hold the lamp are paused by the hand: keep the hand level
            target, why = self.hand_level, "hand"
        elif self.owned and self.keep_owned:
            # the lamp was on without us and a colour-only claim followed it: nothing to write back
            self.owned = self.keep_owned = False
            why = "base"
        elif self.owned:
            target, from_base = self.base or {"bri": 0.0}, True
            why = "base"
        if target is None:
            why = why or "idle"
            owner = ""
            data = self.fader.last
        else:
            starting = not self.owned
            if not self.owned:
                self.base = self._snapshot(ev)
                self.owned = True
                self.keep_owned = use is not None and use.keep and why == "claim"
                kb, _ = self._read(ev)
                if kb is not None:
                    self.fader.cur = kb
                self.fader.held, self.fader.ramp, self.cur_level = None, None, None
            data = self._write(ev, target, use, wakes, starting)
            if why in ("claim", "preview") or why.startswith("central"):
                if use is None or not use.keep:
                    self.keep_owned = False
            if from_base and self.fader.ramp is None:
                self.owned = False  # back at the base: the lamp is not ours any more
                self.off_keys = set()
            owner = use.owner if use is not None else "central" if why.startswith("central") else ""
        if win is not None:
            self.last_up, self.last_down = win.up_s, win.down_s
        self.owner = owner
        wake = min((w for w in wakes if w > 0), default=None)
        bri = float(self.exp_bri) if self.exp_bri is not None and self.owned else 0.0
        status = {
            "owner": owner,
            "prio": use.prio if use is not None else None,
            "claims": len(self.claims),
            "active": len(active),
            "hand": self.paused,
            "lock": locked,
            "owned": self.owned,
            "base": self.base,
        }
        if self.fader.ramp is not None:
            status["fading"] = True
        return Out(
            data=data,
            bri=bri,
            on=bri > 0,
            hand=self.paused,
            owner=owner,
            why=why,
            args=args,
            status=status,
            learn=learn if learn is not None else revert if revert is not None else commit,
            wake=wake,
            resumed=resumed,
            ask=self.ask_on,
        )

    def _above_held(self, win: Claim | None) -> bool:
        """While a rebase waits: a claim above the held-back one (an override claim, or a higher
        priority) is active and takes the lamp."""
        rw = self.rebase_wait
        held = self.claims.get(rw[0]) if rw is not None else None
        if win is None or held is None or rw is None or win.key == rw[0]:
            return False
        return win.override or win.prio > held.prio

    def _rebase_wait_step(self, now: float, wakes: list[float]) -> None:
        """A rebase waits until the manager sends the claim again from the hand value (its ``rb``
        stamp changes; a curve step of the claim is no answer). Without an answer in
        ``REBASE_WAIT_S`` the hand change counts as a normal pause (the claims stay held back,
        ``HAND`` is raised) so the lamp is not left in between."""
        rw = self.rebase_wait
        if rw is None:
            return
        c = self.claims.get(rw[0])
        if c is None or c.rb != rw[3] or self.paused:
            self.rebase_wait = None  # answered, or gone
        elif c.sig != rw[1]:
            # a curve step of the claim is no answer: keep holding the new content back as well
            self.hand_sigs.add(c.sig)
            self.rebase_wait = (rw[0], c.sig, rw[2], rw[3])
        if self.rebase_wait is None:
            return
        rw = self.rebase_wait
        if now >= rw[2]:
            self.rebase_wait = None
            self.hand_sigs |= {x.sig for x in self.claims.values() if x.has_level}
            self.hand_t, self.ask_on, self.asked = now, False, False
            self.hand_empty = {**self.hand_empty, **self.empty_srcs}
            self.paused = True
        else:
            wakes.append(rw[2] - now)

    def _take_claims(self, ev: Ev, wakes: list[float]) -> None:
        now = ev.now
        if ev.claims is not None:
            self.bus_seen = True
            new: dict[tuple[str, str], Claim] = {}
            for raw in ev.claims:
                c = parse_claim(raw)
                if c is not None:
                    new[c.key] = c
            self.claims = new
        elif not self.bus_seen and self.claims and self.t0 is not None:
            left = self.t0 + RESTORE_GRACE_S - now
            if left > 0:
                wakes.append(left)  # retained claims wait for the managers
            else:
                self.claims = {}
        else:
            self.claims = {}
        for k in [k for k in self.arr if k not in self.claims]:
            del self.arr[k]
        for k, c in self.claims.items():
            old = self.arr.get(k)
            if old is None or old[0] != c.sig:
                self.arr[k] = (c.sig, now)
            c.t = c.ts if c.ts is not None else self.arr[k][1]

    def _write(
        self,
        ev: Ev,
        target: dict[str, Any],
        claim: Claim | None,
        wakes: list[float],
        start: bool = False,
    ) -> dict[str, Any]:
        now, cfg = ev.now, self.cfg
        bri = max(0.0, min(core.num(target.get("bri")) or 0.0, 100.0))
        up = bri > self.fader.cur + 1e-6
        if claim is None:  # the way back: the down time of the claim that ended
            up_s = down_s = self.last_down if self.last_down is not None else cfg.down_s
        else:
            up_s, down_s = self._secs(claim, True), self._secs(claim, False)
        known_bri, s = self._read(ev)
        known = known_bri if known_bri is not None else self.fader.cur
        known_col = colour_of_state(s) if s is not None else None
        changed = not same_level(target, self.cur_level)
        if not changed and self.fader.ramp is None and self.fader.last is not None:
            return self.fader.last  # the lamp is there already (a hand change, or a repeat)
        force = True if start and claim is not None else False if claim is None else None
        before = self.fader.last
        data = self.fader.drive(now, target, up_s, down_s, known, known_col, wakes, force)
        if changed:
            self.cur_level = dict(target)
            self.exp_bri, self.exp_col = bri, level_colour(target)
            self.t_write = now
            self.lag = (up_s if up else down_s) if cfg.fade_mode != "steps" else 0.0
        if cfg.fade_mode == "steps":
            # the block writes every step of a ramp itself: each one is what the lamp should show
            # now, so a hand change in the middle of a long fade is noticed (and not overwritten)
            if changed or self.fader.last is not before:
                self.t_write = now
                self.exp_bri = float(self.fader.cur) if self.fader.ramp is not None else bri
        elif self.fader.ramp is not None:  # the ramp end counts as the write time
            self.t_write = max(self.t_write, self.fader.ramp.end)
        return data

    def _track_state(self, ev: Ev) -> None:
        """Remember when the read-back last changed: a value that is constant since before the
        last write is a stale report, not a hand change."""
        rb, s = self._read(ev)
        key = (rb, _jsonable(core.state_level(s)) if s is not None else None)
        if key != self._state_key:
            self._state_key, self.state_t = key, ev.now

    def _detect_hand(
        self, ev: Ev, wakes: list[float], win: Claim | None = None
    ) -> dict[str, Any] | None:
        """A change at the lamp (read back vs. what we commanded) that stays for a few seconds:
        the new level, else None."""
        cfg, now = self.cfg, ev.now
        if self.exp_bri is None:
            return None
        settle_end = self.t_write + cfg.hand_settle + self.lag
        if now < settle_end:
            wakes.append(settle_end - now)
            self.dev_since = None
            return None
        rb, s = self._read(ev)
        if rb is None or self.state_t is None or self.state_t < settle_end:
            self.dev_since = None  # no read-back, or a stale one (unchanged since the write)
            return None
        col = colour_of_state(s) if s is not None else None
        if (
            win is not None
            and win.keep
            and rb > cfg.hand_tol
            and self.exp_bri > 0
            and abs(rb - self.exp_bri) > cfg.hand_tol
        ):
            # a colour-only claim follows the brightness of the lamp: a change of it by hand is
            # taken over silently (only the colour or switching off is a hand change)
            self.exp_bri = rb
            self.fader.cur = rb
            if self.cur_level is not None:
                self.cur_level = {**self.cur_level, "bri": rb}
        bri_dev = abs(rb - self.exp_bri) > cfg.hand_tol
        ramping = cfg.fade_mode == "steps" and self.fader.ramp is not None
        col_dev = (  # (the colour blends along a ramp: only the brightness tells then)
            not ramping and rb > cfg.hand_tol and self.exp_bri > 0 and _col_dev(col, self.exp_col)
        )
        dev = bri_dev or col_dev
        if not dev:
            self.dev_since = None
            return None
        if self.dev_since is None:
            self.dev_since = now
        if now - self.dev_since < core.HAND_STABLE_S:
            wakes.append(self.dev_since + core.HAND_STABLE_S - now)
            return None
        self.dev_since = None
        self.hand_dev = {"bri": bool(bri_dev), "col": bool(col_dev)}
        if rb <= cfg.hand_tol:
            return {"bri": 0.0}
        if s is not None:
            lev = core.state_level(s)
            if not any(k in lev for k in core.COLOR_KEYS) and self.cur_level:
                lev |= {k: v for k, v in self.cur_level.items() if k in core.COLOR_KEYS}
            return lev
        lev = {"bri": rb}
        if self.cur_level:
            lev |= {k: v for k, v in self.cur_level.items() if k in core.COLOR_KEYS}
        return lev


# -- debug view ------------------------------------------------------------------------------
#: central lock / off / on as claims of the pseudo source ``central`` in ``LampLogic.explain``
CENTRAL_PSEUDO = True


def colour_list(level: dict[str, Any] | None) -> list[Any] | None:
    """The colour of a level as ``["ct", K]`` / ``["hs", h, s]`` / ``["rgb", r, g, b]`` /
    ``["rgbww", r, g, b, cw, ww]``, None without one."""
    if not level:
        return None
    for key in core.COLOR_KEYS:
        v = level.get(key)
        if v is None:
            continue
        return [key, v] if key == "ct" else [key, *v]
    return None


def _plain_level(lev: dict[str, Any] | None) -> dict[str, Any] | None:
    return {k: v for k, v in lev.items()} if lev else None


def _explain(lg: LampLogic, central: dict[str, bool] | None, en: bool) -> list[dict[str, Any]]:
    """The claims of the lamp as the arbitration sees them now (see ``LampLogic.explain``)."""
    cen = central or {}
    lock = cen.get("lock") is True
    locked = lock or not en
    out: list[dict[str, Any]] = []

    def pseudo(kind: str, level: dict[str, Any] | None, state: str, reason: str) -> None:
        out.append(
            {
                "src": "central",
                "source": "central",
                "scene": None,
                "kind": "central",
                "prio": None,
                "level": level,
                "ts": None,
                "state": state,
                "reasons": [reason],
                "follow": False,
            }
        )

    if CENTRAL_PSEUDO:
        if lock:
            pseudo("lock", None, "win", "lock")
        if cen.get("off") is True:
            pseudo("off", {"bri": 0.0}, "overridden" if locked else "win", "central_off")
        if cen.get("on") is True:
            on = cen.get("off") is not True and not locked
            lev = {
                "bri": 100.0,
                **{k: v for k, v in (lg.base or {}).items() if k in core.COLOR_KEYS},
            }
            pseudo("on", lev, "win" if on else "overridden", "central_on")
    over: str | None = None
    if locked:
        over = "lock" if lock else "disabled"
    elif cen.get("off") is True:
        over = "central_off"
    elif cen.get("on") is True:
        over = "central_on"
    _, win = lg._arbitrate()
    for c in lg.claims.values():
        reasons: list[str] = []
        if c.room_empty:
            reasons.append("room_empty")
        if c.follow and lg.paused:
            reasons.append("follow")
        if lg._yielded(c):
            reasons.append("yielded")
        if c.override:
            reasons.append("override")
        if over is not None:
            state = "overridden"
            reasons.append(over)
        elif not c.has_level:
            state = "release"
        elif lg._suppressed(c):
            state = "suppressed"
            if (
                lg.paused
                and c.kind in PAUSED_KINDS
                and not (lg.hand_open and c.kind == "auto")
                and not c.follow
            ):
                reasons.append("hand_pause")
            if c.sig in lg.hand_sigs:
                reasons.append("hand_kept")
        else:
            if lg.paused and lg.hand_open and c.kind == "auto":
                reasons.append("hand_open")
            if c is win:
                state = "win"
            else:
                state = "lost"
                reasons.append("lower_prio" if win is not None and c.prio < win.prio else "older")
        out.append(
            {
                "src": c.src,
                "source": c.source,
                "scene": c.scene,
                "kind": c.kind,
                "prio": c.prio,
                "level": _plain_level(c.level),
                "ts": c.ts,
                "state": state,
                "reasons": reasons,
                "follow": c.follow,
            }
        )
    return out
