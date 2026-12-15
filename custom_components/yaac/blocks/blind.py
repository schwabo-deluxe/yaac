"""Block ``BLINDS``: the automation of all blinds of a room or facade in one block (sun
protection with slats that follow the sun, heat and winter mode, manual position, door, privacy,
close on demand, wind guard, night hold). The state machine of each blind is the one of the blind
template (``blind_core``); on top of it the block does what was drawn around it: the dark
detection, the "shade now" latch and the group status. It never writes entities itself: the
positions and slats leave in the ``status`` bundle (wire them to ``COVER`` blocks).
Must not import homeassistant."""

from __future__ import annotations

import logging
import re
from typing import Any, ClassVar

from ..engine.calendar import wall
from ..engine.types import PortType, Value, coerce
from . import blind_central, cfg_schemas
from .base import Block, CentralCaps, Inputs, Outputs, register
from .blind_core import DEFAULTS, blind_step, num, resolve_settings
from .blind_texts import LANGS, texts_for

_LOGGER = logging.getLogger(__name__)

B = PortType.BOOL
D = PortType.DATA
TX = PortType.TEXT

MAX_BLINDS = 8
_NAME = re.compile(r"^[A-Za-z][A-Za-z0-9]{0,19}$")
#: the shortest wake-up (s)
MIN_WAKE = 0.1
#: while "shade now" is on: thresholds for radiation, temperature and the glass are off (and the
#: core holds the shading, ``now_hold``: a weak sun does not end it), shading starts at once, the
#: slats move at most every 20 min. The elevation limit elev_min stays: below it the shading ends
#: (and with it the latch)
NOW_OVERRIDE: dict[str, Any] = {
    "sun_min": 0.0,
    "t_max_min": -50.0,
    "t_room_min": -50.0,
    "t_on_min": 0.0,
    "sunlit_min": 0.0,
    "sun_light_min": 0.0,
    "t_tilt_min": 20.0,
}
#: a position above this counts as open (the group status ``open``)
OPEN_ABOVE = 5.0

#: at most this many profiles (index 1..n; 0 = the base settings)
MAX_PROFILES = 8
#: longest timed profile (hours)
MAX_PROFILE_H = 720.0
_PROFILE_KEYS = ("name", "max_h", "set")

DEFAULT_BLINDS: list[dict[str, Any]] = [{"name": "blind", "window": 1, "door": False}]


def _settings_problems(where: str, raw: Any) -> list[str]:
    if not isinstance(raw, dict):
        return [f"{where}: a dict of settings"]
    out: list[str] = []
    for k, v in raw.items():
        if k not in DEFAULTS:
            out.append(f"{where}: {k!r} is not a setting of kind blind")
        elif not (num(v) or isinstance(v, bool) or (v is None and DEFAULTS[k] is None)):
            out.append(f"{where}.{k}: a number or true/false")
    return out


def profile_problems(profiles: Any) -> list[str]:
    """Problems of the ``profiles`` param (empty = fine): a list of ``{name, max_h, set}``; ``set``
    holds settings of kind blind, keys and values are checked against the schema."""
    if not isinstance(profiles, list):
        return ["profiles: a list of {name, max_h, set}"]
    if len(profiles) > MAX_PROFILES:
        return [f"profiles: at most {MAX_PROFILES}"]
    schema = cfg_schemas.SCHEMAS["blind"]
    out: list[str] = []
    names: list[str] = []
    for i, p in enumerate(profiles, 1):
        w = f"profiles[{i}]"
        if not isinstance(p, dict):
            out.append(f"{w}: must be a dict")
            continue
        out += [f"{w}.{k}: unknown key (name, max_h, set)" for k in p if k not in _PROFILE_KEYS]
        name = p.get("name")
        if not isinstance(name, str) or not name.strip() or len(name) > 30:
            out.append(f"{w}.name: a text of 1 to 30 characters")
        elif name in names:
            out.append(f"{w}.name: {name!r} twice")
        else:
            names.append(name)
        h = p.get("max_h", 0)
        if not num(h) or not 0 <= h <= MAX_PROFILE_H:
            out.append(f"{w}.max_h: hours from 0 to {MAX_PROFILE_H:g} (0 = unlimited)")
        st = p.get("set", {})
        if not isinstance(st, dict):
            out.append(f"{w}.set: a dict of settings")
            continue
        for k, v in st.items():
            if k not in schema.fields:
                out.append(f"{w}.set: {k!r} is not a setting of kind blind")
            elif msg := cfg_schemas.check(schema, k, v):
                out.append(f"{w}.set.{msg}")
    return out


def blind_problems(blinds: Any) -> list[str]:
    """Problems of the ``blinds`` param (empty = fine)."""
    if not isinstance(blinds, list) or not blinds:
        return ["blinds: a list with one entry per blind"]
    if len(blinds) > MAX_BLINDS:
        return [f"blinds: at most {MAX_BLINDS}"]
    out: list[str] = []
    names: list[str] = []
    for i, b in enumerate(blinds, 1):
        if not isinstance(b, dict):
            out.append(f"blinds[{i}]: must be a dict")
            continue
        name = b.get("name")
        if not isinstance(name, str) or not _NAME.match(name):
            out.append(f"blinds[{i}].name: letters and digits, starting with a letter")
        elif name in names:
            out.append(f"blinds[{i}].name: {name!r} twice")
        else:
            names.append(name)
        w = b.get("window", 0)
        if isinstance(w, bool) or not isinstance(w, int) or w < 0:
            out.append(f"blinds[{i}].window: a whole number >= 0 (0 = no glass geometry)")
        if not isinstance(b.get("door", False), bool):
            out.append(f"blinds[{i}].door: true or false")
        if not isinstance(b.get("central_protect_hand", True), bool):
            out.append(f"blinds[{i}].central_protect_hand: true or false")
        if "override" in b:
            out += _settings_problems(f"blinds[{i}].override", b["override"])
    return out


@register("BLINDS", "io", "BLD")
class Blinds(Block):
    """All blinds of a room in one block: sun protection, heat/winter mode, manual position,
    door, privacy, wind guard, night hold. env = the room sensors (bundle), facade/cfg = the
    geometry and settings blocks; auto, now, close, slats = commands (rising edges); status =
    positions, slats and states per blind plus the group; the positions go to COVER blocks."""

    retain = True
    handles_invalid = True
    #: central blocks (CENTRAL_SHADE) can address this block; the bus delivers to ``_central``
    central = CentralCaps(
        "shading",
        frozenset(
            {"move", "position", "auto", "shade_now", "shade_off", "lock", "wind", "frost", "rain"}
        ),
    )
    hidden_ports: ClassVar[tuple[str, ...]] = ("_central",)
    debug_kind: ClassVar[str | None] = "blinds"
    debug_fields: ClassVar[dict[str, dict[str, Any]]] = {
        "*.pos": {"kind": "line", "group": "pos", "unit": "%", "label": "Position",
                  "db": 1.0, "window_s": 5.0},
        "*.tilt": {"kind": "line", "group": "tilt", "unit": "%", "label": "Tilt",
                   "db": 1.0, "window_s": 5.0},
        "*.layer": {"kind": "lane", "group": "layer", "label": "Layer"},
        "*.hand": {"kind": "lane", "group": "hand", "label": "Hand"},
        "*.protect": {"kind": "lane", "group": "protect", "label": "Protection"},
        "*.shade": {"kind": "lane", "group": "shade", "label": "Shade"},
        "*.privacy": {"kind": "lane", "group": "privacy", "label": "Privacy"},
        "profile": {"kind": "lane", "group": "profile", "label": "Profile"},
        "@state": {"volatile": ["covers.*.pos", "covers.*.tilt"]},
    }  # fmt: skip

    inputs: ClassVar[dict[str, PortType]] = {
        "env": D,
        "facade": D,
        "cfg": D,
        "auto": B,
        "now": B,
        "close": B,
        "slats": B,
        "privacy": B,
        "tilt_ofs": PortType.REAL,
        "profile": PortType.REAL,
        "profile_set": PortType.REAL,
        "profile_off": B,
        "_central": D,
    }
    outputs: ClassVar[dict[str, PortType]] = {
        "status": D,
        "push": D,
        "shade": B,
        "privacy": B,
        "wind": B,
        "hand": B,
        "why": TX,
        "profile": PortType.REAL,
        "profile_end": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {
        "in": ("env", "facade", "cfg"),
        "out": ("status",),
    }
    cfg_inputs: ClassVar[dict[str, str]] = {"cfg": "blind"}
    params: ClassVar[dict[str, Any]] = {
        "blinds": DEFAULT_BLINDS,
        "profiles": [],
        "lang": "en",
        "title": "",
        "room": "",
        "texts": {},
        "elev_dark": -3.0,
        "t_dark_min": 5.0,
        "privacy_wind_delay_min": 10.0,
        "privacy_wind_now": 0.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "blinds": {"kind": "json"},
        "profiles": {"kind": "json", "advanced": True},
        "lang": {"options": list(LANGS), "desc": "language of the push and reason texts"},
        "title": {"desc": "title of the push messages, empty = the default"},
        "room": {"desc": "room name for the selection dialog of central blocks, empty = the title"},
        "texts": {"kind": "json", "advanced": True},
        "elev_dark": {"unit": "°", "min": -18, "max": 10, "advanced": True},
        "t_dark_min": {"unit": "min", "min": 0, "max": 1440, "advanced": True},
        "privacy_wind_delay_min": {"unit": "min", "min": 0, "max": 120, "advanced": True},
        "privacy_wind_now": {"unit": "km/h", "min": 0, "max": 300, "advanced": True},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: state of each blind (the keys of ``blind_core``), by blind name
        self.states: dict[str, dict[str, Any]] = {}
        #: "shade now" is on (the thresholds are off)
        self.latch = False
        self.dark_since: float | None = None
        #: what the last execution saw, for the edges of the latch
        self.prev_shade = False
        self.prev_hand = False
        self.prev_auto = False
        self.prev_now = False
        #: profiles: the manual override (index, since when), the last profile_set and the
        #: active profile seen, the last profile_off
        self.ov: int | None = None
        self.ov_since = 0.0
        self.prev_set: int | None = None
        self.prev_active: int | None = None
        self.prev_off = False
        self.profile_end = False
        #: central layer: per blind (hand origin, emitted position), last command id run, report
        self.cstates: dict[str, dict[str, Any]] = {}
        self.c_done = 0
        self._cfb: dict[str, Any] = {}
        #: the last outputs (kept while the sun position is missing)
        self._out: Outputs = dict.fromkeys(self.outputs)
        self._dbg: dict[str, Any] | None = None

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = blind_problems(params.get("blinds", DEFAULT_BLINDS))
        out += profile_problems(params.get("profiles", []))
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        if not isinstance(params.get("title", ""), str):
            out.append("title: a text")
        if not isinstance(params.get("room", ""), str):
            out.append("room: a text")
        tx = params.get("texts", {})
        if not isinstance(tx, dict) or any(not isinstance(v, str) for v in tx.values()):
            out.append("texts: a dict of texts")
        known = texts_for("en")
        if isinstance(tx, dict):
            out += [f"texts: {k!r} is not a text key" for k in tx if k not in known]
        for k, lo, hi in (
            ("elev_dark", -18, 10),
            ("t_dark_min", 0, 1440),
            ("privacy_wind_delay_min", 0, 120),
            ("privacy_wind_now", 0, 300),
        ):
            v = params.get(k, cls.params[k])
            if not num(v) or not lo <= v <= hi:
                out.append(f"{k}: a number from {lo} to {hi}")
        return out

    # -- retain -------------------------------------------------------------------------
    def get_state(self) -> Any:
        return {
            "blinds": coerce(PortType.DATA, self.states),
            "latch": self.latch,
            "dark_since": self.dark_since,
            "prev": [self.prev_shade, self.prev_hand, self.prev_auto],
            "prev_now": self.prev_now,
            "central": {"states": coerce(PortType.DATA, self.cstates)},
            "profile": [
                self.ov,
                self.ov_since,
                self.prev_set,
                self.prev_active,
                self.prev_off,
            ],
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        blinds = state.get("blinds")
        if isinstance(blinds, dict):
            self.states = {k: dict(v) for k, v in blinds.items() if isinstance(v, dict)}
        self.latch = state.get("latch") is True
        ds = state.get("dark_since")
        self.dark_since = float(ds) if num(ds) else None
        self.prev_now = state.get("prev_now") is True
        cen = state.get("central")
        if isinstance(cen, dict):
            cs = cen.get("states")
            if isinstance(cs, dict):
                self.cstates = {k: dict(v) for k, v in cs.items() if isinstance(v, dict)}
        pr = state.get("profile")
        if isinstance(pr, list) and len(pr) == 5:
            ov, since, pset, pact, poff = pr
            self.ov = int(ov) if num(ov) else None
            self.ov_since = float(since) if num(since) else 0.0
            self.prev_set = int(pset) if num(pset) else None
            self.prev_active = int(pact) if num(pact) else None
            self.prev_off = poff is True
        prev = state.get("prev")
        if isinstance(prev, list) and len(prev) == 3:
            self.prev_shade, self.prev_hand, self.prev_auto = (p is True for p in prev)

    # -- execution ----------------------------------------------------------------------
    def _specs(self) -> list[dict[str, Any]]:
        blinds = self.p.get("blinds")
        if not isinstance(blinds, list) or blind_problems(blinds):
            return [dict(b) for b in DEFAULT_BLINDS]
        return [dict(b) for b in blinds]

    def _profiles(self) -> list[dict[str, Any]]:
        profiles = self.p.get("profiles")
        if not isinstance(profiles, list) or profile_problems(profiles):
            return []
        return [dict(p) for p in profiles]

    def _profile_step(self, inp: Inputs, auto: Any, now: float, wakes: list[float]) -> int:
        """The active profile (0 = base): the automatic choice (input ``profile``) unless a manual
        override (input ``profile_set`` >= 0, a change of the value starts it) is on; the override
        ends with a rising edge at ``auto`` or ``profile_off``, after the ``max_h`` of its profile,
        or when ``profile_set`` goes negative / unwired. An end by edge or time pulses
        ``profile_end`` (one execution)."""
        profs = self._profiles()
        raw = inp.get("profile")
        choice = int(round(raw)) if num(raw) and 0 <= round(raw) <= len(profs) else 0
        ps = inp.get("profile_set")
        want = int(round(ps)) if num(ps) and 0 <= round(ps) <= len(profs) else None
        if want is None:
            self.ov = None
            self.prev_set = int(round(ps)) if num(ps) and ps >= 0 else None  # invalid index
        elif want != self.prev_set:
            self.ov, self.ov_since, self.prev_set = want, now, want
        off = inp.get("profile_off") is True
        edge = (auto is True and not self.prev_auto) or (off and not self.prev_off)
        self.prev_off = off
        self.profile_end = False
        if self.ov is not None:
            h = profs[self.ov - 1].get("max_h", 0) if self.ov >= 1 else 0
            timed_out = num(h) and h > 0 and now - self.ov_since >= h * 3600 - 1e-6
            if edge or timed_out:
                self.ov, self.profile_end = None, True
                wakes.append(1.0)  # the pulse is gone at the next execution
            elif num(h) and h > 0:
                wakes.append(self.ov_since + h * 3600 - now)
        return self.ov if self.ov is not None else choice

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        raw = inp.get("env")
        env: dict[str, Any] = raw if isinstance(raw, dict) else {}
        elev, az = env.get("elev"), env.get("az")
        if not (num(elev) and num(az)):
            return dict(self._out)  # without the sun's position nothing runs
        specs = self._specs()
        wakes: list[float] = []
        tx = texts_for(self.p.get("lang"), self.p.get("texts"), str(self.p.get("title") or ""))

        # dark: the sun below elev_dark for t_dark_min (or the env key dark)
        if elev < float(self.p.get("elev_dark", -3.0)):
            if self.dark_since is None:
                self.dark_since = now
        else:
            self.dark_since = None
        t_dark = float(self.p.get("t_dark_min", 5.0)) * 60.0
        dark_int = self.dark_since is not None and now - self.dark_since >= t_dark - 1e-6
        if self.dark_since is not None and not dark_int:
            wakes.append(self.dark_since + t_dark - now)
        dark: Any = dark_int
        if "dark" in env:
            v = env["dark"]
            dark = bool(v) if num(v) or isinstance(v, bool) else None

        # central layer: states and the one new momentary command (run once, never replayed)
        cen = blind_central.parse(inp.get("_central"))
        if cen is None and any(
            c.get("lock_prev") or c.get("hand_c") for c in self.cstates.values()
        ):
            cen = dict(blind_central.NEUTRAL)  # the last central let go: end its effects
        cmd: dict[str, Any] | None = None
        if cen is not None:
            self.c_done = max(self.c_done, cen["seen"])
            cc = cen["cmd"]
            if cc is not None and cc["id"] > self.c_done:
                cmd = cc
                self.c_done = cc["id"]
        c_auto = cmd is not None and cmd.get("kind") == "auto"
        c_now = cmd is not None and cmd.get("kind") == "shade_now"
        # "shade now": set by now; reset by nobody home, night, a rising edge at auto, the end of
        # shading or a manual move (after the blinds ran); reset wins
        auto = inp.get("auto")
        if c_auto:  # a central "back to automatic": an edge for every blind, whatever auto was
            auto, self.prev_auto = True, False
        # (anyone / day arrive as numbers from a Bundle input: 0 = false; null = unknown)
        day = env["day"] if "day" in env else elev >= DEFAULTS["elev_night"]
        anyone = env.get("anyone")
        reset = (anyone is not None and not anyone) or (day is not None and not day)
        # a rising edge at auto ends the held latch only: a shading that the normal conditions
        # carry goes on (its state and timers are not touched), otherwise the normal logic applies
        reset = reset or (auto is True and not self.prev_auto)
        if reset:
            self.latch = False
        # a rising edge at now also ends manual positions and the manual privacy hold
        now_edge = (c_now or (inp.get("now") is True and not self.prev_now)) and not reset
        if now_edge:
            # edge-triggered: a held input sets the latch once and does not keep it alive
            self.latch = True
        self.prev_now = inp.get("now") is True

        active = self._profile_step(inp, auto, now, wakes)
        profs = self._profiles()
        pname = str(profs[active - 1]["name"]) if active >= 1 else ""
        pset = profs[active - 1].get("set") if active >= 1 else None
        profile_edge = self.prev_active is not None and active != self.prev_active
        self.prev_active = active

        cfg = inp.get("cfg")
        close, slats, hold = inp.get("close"), inp.get("slats"), inp.get("privacy")
        raw_ofs = inp.get("tilt_ofs")
        tilt_ofs = max(-100.0, min(100.0, float(raw_ofs))) if num(raw_ofs) else 0.0
        ct = None if slats is None else float(bool(slats))
        status: dict[str, Value] = {}
        results: list[tuple[str, dict[str, Any], Any]] = []
        for spec in specs:
            name = str(spec["name"])
            s = self.states.setdefault(name, {})
            c = resolve_settings(
                cfg, spec.get("override"), pset, NOW_OVERRIDE if self.latch else None
            )
            c["now_hold"] = self.latch
            c["privacy_wind_delay_min"] = self.p.get("privacy_wind_delay_min", 10.0)
            c["privacy_wind_now"] = self.p.get("privacy_wind_now", 0.0)
            cst = self.cstates.setdefault(name, {})
            if cen is not None:
                blind_central.before(cen, s, cst, c, spec, now, cmd)
                if c_auto and "target" in s:
                    s["auto_prev"] = False
            e = dict(env)
            suffix = f"_{name}"
            for k, v in env.items():  # a sensor of this blind only: gust_<name>, wind_ok_<name>
                if k.endswith(suffix) and not k.startswith(("pos_", "door_")):
                    e[k[: -len(suffix)]] = v
            if "dark" not in e:
                e["dark"] = dark
            e["tilt_shut"] = ct
            door = (
                env[f"door_{name}"]
                if f"door_{name}" in env
                else (env.get("door") if spec.get("door") else False)
            )
            pn = env.get(f"pos_{name}")
            pos_now = float(pn) if num(pn) else None
            window = float(spec["window"]) if spec.get("window") else None
            woken: list[float] = []

            def log(*args: Any, _n: str = name) -> None:
                _LOGGER.info("BLINDS %s %s: %s", self.id, _n, " ".join(str(a) for a in args))

            out = blind_step(
                s, c, e, inp.get("facade"), window, door, pos_now, auto, close, tx, now,
                woken.append, log, hold, now_edge, tilt_ofs, profile_edge,
            )  # fmt: skip
            if cen is not None:
                blind_central.after(cen, s, cst, out, tx, now, pos_now)
            if active >= 1:
                out = {
                    **out,
                    "why": tx["why_profile"]
                    .replace("{profile}", pname)
                    .replace("{why}", out["why"]),
                }
            wakes += woken
            results.append((name, out, pos_now))
            for key in (
                "pos",
                "tilt",
                "shade",
                "privacy",
                "privacy_hand",
                "cinema",
                "wind",
                "hand",
                "tilted",
                "lit",
                "why",
                "move",
                "ask_auto",
            ):
                status[f"{key}_{name}"] = out[key]

        outs = [r[1] for r in results]
        shade = any(o["shade"] for o in outs)
        hand = any(o["hand"] for o in outs)
        # the latch ends with the end of the shading (the state, not the output: a hold masks it)
        shade_state = any(o["shade_state"] for o in outs)
        if (self.prev_shade and not shade_state) or (hand and not self.prev_hand):
            self.latch = False
        privacy = any(o["privacy"] for o in outs)
        privacy_hand = any(o["privacy_hand"] for o in outs)
        cinema = any(o["cinema"] for o in outs)
        ask_auto = any(o["ask_auto"] for o in outs)
        wind = any(o["wind"] for o in outs)
        tilted = any(o["tilted"] for o in outs)
        status.update(
            shade=shade,
            privacy=privacy,
            wind=wind,
            frost=any(o["frost"] for o in outs),
            rain=any(o["rain"] for o in outs),
            ice=any(o["ice"] for o in outs),
            hand=hand,
            tilted=tilted,
            privacy_hand=privacy_hand,
            ask_auto=ask_auto,
            cinema=cinema,
            down=privacy or tilted or privacy_hand or cinema,
            open=any(p is not None and p > OPEN_ABOVE for _, _, p in results),
            dark=dark is not False,
            now=self.latch,
            profile=active,
            profile_name=pname,
            profile_manual=self.ov is not None,
            profile_end=self.profile_end,
        )
        if cen is not None:
            status["central"] = (
                cen["lock"]
                or cen["wind"]
                or cen.get("frost", False)
                or cen.get("rain", False)
                or cen["shade_off"]
                or any(c.get("hand_c") for c in self.cstates.values())
            )
        self._cfb = blind_central.feedback(cen, results, self.cstates) if cen is not None else {}
        push: dict[str, Any] = next((o["push"] for o in outs if o["push"]), {})
        whys = [(n, o["why"]) for n, o, _ in results]
        why = (
            whys[0][1]
            if len({w for _, w in whys}) == 1
            else " | ".join(f"{n}: {w}" for n, w in whys)
        )
        self._dbg = {
            "covers": {n: o for n, o, _ in results},
            "profile": active,
            "profile_name": pname,
            "profile_end": self.profile_end,
        }
        self.prev_shade, self.prev_hand = shade_state, hand
        self.prev_auto = inp.get("auto") is True
        if wakes:
            self.schedule(max(min(wakes), MIN_WAKE))
        self._out = {
            "status": coerce(D, status),
            "push": coerce(D, push),
            "shade": shade,
            "privacy": privacy,
            "wind": wind,
            "hand": hand,
            "why": why,
            "profile": float(active),
            "profile_end": self.profile_end,
        }
        return dict(self._out)

    def central_status(self) -> dict[str, Any]:
        """The report to the central blocks (positions, manual, protected, locked, reason)."""
        return dict(self._cfb)

    # -- debug view --
    #: what holds a cover, strongest first (``blind_core``): the layer shown in the debug view
    LAYERS: ClassVar[tuple[str, ...]] = (
        "hand", "protect", "privacy_hand", "privacy", "cinema", "shade", "lit", "auto"
    )  # fmt: skip

    @staticmethod
    def _layer(o: dict[str, Any]) -> str:
        if o["hand"]:
            return "hand"
        if o.get("ice") or o.get("frost") or o.get("rain") or o.get("wind"):
            return "protect"
        for key in ("privacy_hand", "privacy", "cinema", "shade", "lit"):
            if o.get(key):
                return key
        return "auto"

    def debug_sample(self, drain: bool = True) -> dict[str, Any] | None:
        d = self._dbg
        if d is None:
            return None
        fields: dict[str, Any] = {}
        covers: dict[str, Any] = {}
        for name, o in d["covers"].items():
            layer = self._layer(o)
            protect = bool(o.get("ice") or o.get("frost") or o.get("rain") or o.get("wind"))
            fields[f"{name}.pos"] = o["pos"]
            fields[f"{name}.tilt"] = o["tilt"]
            fields[f"{name}.layer"] = layer
            fields[f"{name}.hand"] = bool(o["hand"])
            fields[f"{name}.protect"] = protect
            fields[f"{name}.shade"] = bool(o["shade"])
            fields[f"{name}.privacy"] = bool(o["privacy"])
            covers[name] = {
                "pos": o["pos"],
                "tilt": o["tilt"],
                "layer": layer,
                "why": o["why"],
                "flags": {
                    k: bool(o.get(k))
                    for k in (
                        "shade", "privacy", "privacy_hand", "cinema", "wind", "rain", "frost",
                        "ice", "hand", "lit", "push", "ask_auto", "tilted",
                    )
                },
            }  # fmt: skip
        fields["profile"] = d["profile_name"] or None
        state = {
            "covers": covers,
            "profile": d["profile"],
            "profile_name": d["profile_name"],
            "profile_end": bool(d["profile_end"]),
        }
        return {"fields": fields, "state": state, "events": []}
