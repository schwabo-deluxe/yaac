"""LAMP: the single writer of one physical lamp (or light group), in any plan. Scene managers send
claims over the central bus domain ``lamp``; the block arbitrates them (central lock / off / on,
hand pause, priority, base state), fades and writes ``light.turn_on`` data to an ``OUT_DATA``.
The rules live in ``lamp_core``; this block wires them to ports, texts and retain. No homeassistant.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.types import PortType
from . import lamp_core as core
from . import light_core as lcore
from .base import Block, CentralCaps, Inputs, Outputs, register

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA
LANGS = ("en", "de")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "lock": "Central lock: the lamp does not change",
        "disabled": "Switched off (EN): the lamp does not change",
        "central_off": "Central: off",
        "central_on": "Central: on",
        "claim": "{claim} (priority {prio:g})",
        "base": "No claim left: back to the state before",
        "hand": "Changed by hand: kept until the room is empty",
        "idle": "No claim: the lamp is not driven",
        "resume_claim": "Resumed: {claim} (priority {prio:g})",
        "resume_base": "Resumed: no claim left, back to the state before",
        "preview": "Preview in the scene editor",
    },
    "de": {
        "lock": "Zentrale Sperre: die Lampe ändert sich nicht",
        "disabled": "Ausgeschaltet (EN): die Lampe ändert sich nicht",
        "central_off": "Zentrale: aus",
        "central_on": "Zentrale: an",
        "claim": "{claim} (Priorität {prio:g})",
        "base": "Keine Anforderung mehr: zurück auf den Zustand davor",
        "hand": "Von Hand geändert: bleibt, bis der Raum leer ist",
        "idle": "Keine Anforderung: die Lampe wird nicht gesteuert",
        "resume_claim": "Fortgesetzt: {claim} (Priorität {prio:g})",
        "resume_base": "Fortgesetzt: keine Anforderung mehr, zurück auf den Zustand davor",
        "preview": "Vorschau im Szeneneditor",
    },
}


@register("LAMP", "io", "LMP")
class Lamp(Block):
    """One physical lamp: arbitrates the claims of scene managers (any plan) and is its only
    writer. A hand change at the lamp pauses automatic claims; it becomes the base only when no
    claim holds the lamp (during a scene it is learned into the scene instead)."""

    handles_invalid = True
    status_ignore = frozenset({"LEARN", "OUT"})  # no message / not driven: no write, not invalid
    retain = True
    events = True
    central = CentralCaps("lamp", frozenset({"claims", "lock", "off", "on"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_central", "_ha")
    debug_kind: ClassVar[str | None] = "lamp"
    debug_coarse: ClassVar[frozenset[str]] = frozenset({"BRI"})
    debug_fields: ClassVar[dict[str, dict[str, Any]]] = {
        "cmd_bri": {"kind": "line", "group": "bri", "unit": "%", "label": "Set",
                    "db": 0.5, "window_s": 2.0},
        "act_bri": {"kind": "line", "group": "bri", "unit": "%", "label": "Read back",
                    "db": 1.0, "window_s": 5.0},
        "cmd_col": {"kind": "colour", "group": "col", "label": "Colour (set)"},
        "act_col": {"kind": "colour", "group": "col", "label": "Colour (read back)"},
        "owner": {"kind": "lane", "group": "owner", "label": "Owner"},
        "hand": {"kind": "lane", "group": "hand", "label": "Hand pause"},
        "lock": {"kind": "lane", "group": "lock", "label": "Locked"},
        "@state": {"volatile": ["claims.*.level"]},
    }  # fmt: skip

    inputs: ClassVar[dict[str, PortType]] = {
        "STATE": D,
        "ACT": R,
        "EN": B,
        "RESUME": B,
        "SAVE": B,
        "_central": D,
        "_ha": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"EN": True}
    outputs: ClassVar[dict[str, PortType]] = {
        "OUT": D,
        "BRI": R,
        "ON": B,
        "HAND": B,
        "ASK": B,
        "OWNER": T,
        "WHY": T,
        "LEARN": D,
        "STATUS": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS", "LEARN")}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "lamp": "",
        "entity": "",
        "up_s": 1.0,
        "down_s": 1.0,
        "fade_mode": "transition",
        "fade_step_s": 0.5,
        "hand_tol_pct": 5.0,
        "hand_settle_s": 10.0,
        "hand_ask_s": 60.0,
        "recent_colors": True,
        "recent_min_s": 900.0,
        "hand_reset_at": "",
        "expose": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the lamp in lists"},
        "lamp": {"desc": "lamp id, unique over all plans (the scene managers address it)"},
        "entity": {"desc": "light entity of the lamp (only for the duplicate check)"},
        "up_s": {"unit": "s", "min": 0, "desc": "default fade time up (a claim may bring its own)"},
        "down_s": {
            "unit": "s",
            "min": 0,
            "desc": "default fade time down (a claim may bring its own)",
        },
        "fade_mode": {
            "options": list(lcore.FADE_MODES),
            "desc": "transition = the lamp fades itself; steps = the block ramps brightness and "
            "colour in small steps (for lamps that shorten the transition)",
        },
        "fade_step_s": {
            "unit": "s",
            "min": 0.2,
            "max": 5,
            "desc": "steps mode: shortest time between two steps",
        },
        "hand_tol_pct": {
            "unit": "%",
            "min": 0,
            "desc": "read-back deviation that counts as a change at the lamp",
        },
        "hand_settle_s": {
            "unit": "s",
            "min": 0,
            "desc": "no hand detection this long after a write",
        },
        "hand_ask_s": {
            "unit": "s",
            "min": 0,
            "desc": "ASK goes true when the last hand change is this old (0 = never)",
        },
        "hand_reset_at": {
            "desc": "HH:MM: a hand pause ends every day at this time (empty = never), so a hand "
            "change in the evening does not block the time scenes of the next day"
        },
        "recent_colors": {
            "kind": "bool",
            "desc": "remember the colours that stayed on the lamp and offer them as the "
            "favourite colours of the light entity in Home Assistant (needs entity)",
        },
        "recent_min_s": {
            "unit": "s",
            "min": 0,
            "desc": "a colour must stay unchanged and on this long to be remembered",
        },
        "expose": {
            "kind": "bool",
            "desc": "offer the buttons Resume (ends the hand pause) and Save (keeps the hand "
            "change) to Home Assistant",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
        "RESUME": {
            "desc": "rising edge ends the hand pause: the lamp fades to the winning claim again "
            "and what the pause learned is dropped"
        },
        "SAVE": {
            "desc": "rising edge keeps the hand change: it stays learned and the question ASK "
            "ends; the hand pause goes on as before"
        },
        "ASK": {
            "desc": "true while a hand pause is on and the last hand change is hand_ask_s old "
            "and not yet answered (wire to the TRIG of an ASK block)"
        },
        "STATE": {"desc": "state of the lamp (IN_LIGHT bundle)"},
        "ACT": {"unit": "%", "min": 0, "max": 100},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.logic = core.LampLogic(self._cfg())
        self._learn: dict[str, Any] | None = None
        self._dbg: dict[str, Any] | None = None
        self._events: list[dict[str, Any]] = []
        self._resume_prev: dict[str, bool] = {}
        self._ha_seen: dict[str, Any] = {}
        self._ha_init = False
        #: set by the manager: called with the favourite colours (HA form) when they change
        self.on_favorites: Callable[[list[dict[str, Any]]], None] | None = None
        self._fav_sent: list[dict[str, Any]] | None = None

    def _cfg(self) -> core.Cfg:
        p = {**type(self).params, **self.p}

        def f(key: str, lo: float = 0.0) -> float:
            v = lcore.num(p.get(key))
            return v if v is not None and v >= lo else float(type(self).params[key])

        return core.Cfg(
            lamp=str(p.get("lamp") or "").strip(),
            up_s=f("up_s"),
            down_s=f("down_s"),
            fade_mode=str(p["fade_mode"])
            if p.get("fade_mode") in lcore.FADE_MODES
            else "transition",
            fade_step=min(max(f("fade_step_s"), 0.2), 5.0),
            hand_tol=f("hand_tol_pct"),
            hand_settle=f("hand_settle_s"),
            hand_ask=f("hand_ask_s"),
            hand_reset=self._reset_hours(p.get("hand_reset_at")),
            recent=p.get("recent_colors") is not False,
            recent_min=f("recent_min_s"),
        )

    @staticmethod
    def _reset_hours(v: Any) -> float | None:
        if v is None or str(v).strip() == "":
            return None
        try:
            h, m = cal.parse_time(str(v))
        except ValueError:
            return None
        return h + m / 60.0

    def update_params(self, params: dict[str, Any]) -> None:
        super().update_params(params)
        self.logic.set_cfg(self._cfg())

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        out: list[str] = []
        if not str(p.get("lamp") or "").strip():
            out.append("lamp: an id is required")
        ent = str(p.get("entity") or "").strip()
        if ent and not ent.startswith("light."):
            out.append("entity must be a light entity (light.*)")
        for k in ("up_s", "down_s", "hand_tol_pct", "hand_settle_s", "hand_ask_s", "recent_min_s"):
            v = lcore.num(p.get(k))
            if v is None or v < 0:
                out.append(f"{k} must be a number >= 0")
        if str(p.get("hand_reset_at") or "").strip():
            try:
                cal.parse_time(str(p["hand_reset_at"]))
            except ValueError:
                out.append("hand_reset_at must be a time HH:MM (or empty)")
        step = lcore.num(p.get("fade_step_s"))
        if step is None or not 0.2 <= step <= 5:
            out.append("fade_step_s must be between 0.2 and 5")
        if p.get("fade_mode") not in lcore.FADE_MODES:
            out.append(f"fade_mode: one of {', '.join(lcore.FADE_MODES)}")
        if p.get("lang") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    # -- retain --
    def get_state(self) -> Any:
        return self.logic.get_state()

    def set_state(self, state: Any) -> None:
        self.logic.set_state(state)

    # -- central bus --
    def central_status(self) -> dict[str, Any]:
        lg = self.logic
        return {"owner": lg.owner, "hand": lg.paused, "claims": len(lg.claims)}

    # -- editor preview --
    def set_preview(self, level: dict[str, Any] | None, ttl_s: float = 60.0) -> bool:
        """Preview ``level`` (``{"bri": .., "ct"|"hs"|"rgb": ..}``) for ``ttl_s`` seconds, None
        ends it. False when the level is malformed. The manager runs the block afterwards."""
        if level is None:
            self.logic.set_preview(None, 0.0)
            return True
        lev = lcore.level_from_data(level)
        if lev is None or "bri" not in lev:
            return False
        self.logic.set_preview(lev, cal.wall(self.clock) + max(1.0, min(ttl_s, 300.0)))
        return True

    # -- recent colours --
    def favorite_colors(self) -> list[dict[str, Any]]:
        """The remembered colours, newest first (empty when the feature is off)."""
        return list(self.logic.recent.colours) if self.logic.cfg.recent else []

    def _favorites(self) -> None:
        cols = self.favorite_colors()
        if cols and cols != self._fav_sent:
            self._fav_sent = cols
            if self.on_favorites is not None:
                self.on_favorites(cols)

    # -- resume --
    def _edges(self, inp: Inputs) -> tuple[bool, bool]:
        """(resume, save): a rising edge of ``RESUME`` / ``SAVE`` (the value of the first run is
        no edge) or a press of the Home Assistant button (``_ha`` = {"resume": counter, "save":
        counter}, a new counter is a press)."""
        ha = inp.get("_ha")
        out: list[bool] = []
        for name in ("resume", "save"):
            port = name.upper()
            cur = inp.get(port) is True if port in self.wired_inputs else False
            was = self._resume_prev.get(name, cur)
            self._resume_prev[name] = cur
            seq = ha.get(name) if isinstance(ha, dict) else None
            pressed = self._ha_init and seq is not None and seq != self._ha_seen.get(name)
            if seq is not None:
                self._ha_seen[name] = seq
            out.append((cur and not was) or pressed)
        self._ha_init = True  # (a counter left over from before a restart is no press)
        return out[0], out[1]

    # -- run --
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        raw = inp.get("_central")
        claims: list[Any] | None = None
        central: dict[str, bool] | None = None
        mine = self.logic.cfg.lamp
        if isinstance(raw, dict) and "sources" in raw:  # (an unwired input reads as {})
            allc = raw.get("claims")
            claims = [
                c
                for c in (allc if isinstance(allc, list) else [])
                if isinstance(c, dict) and str(c.get("lamp") or mine) == mine
            ]
            central = {k: raw.get(k) is True for k in ("lock", "off", "on")}
        resume, save = self._edges(inp)
        ev = core.Ev(
            now=cal.wall(self.clock),
            state=inp.get("STATE") if "STATE" in self.wired_inputs else None,
            act=lcore.num(inp.get("ACT")) if "ACT" in self.wired_inputs else None,
            claims=claims,
            central=central,
            en=inp.get("EN") is not False,
            resume=resume,
            save=save,
        )
        res = self.logic.step(ev)
        self._favorites()
        if res.wake is not None:
            self.schedule(res.wake)
        self.fired = False
        if res.learn is not None:
            self._learn = {**res.learn, "ts": ev.now}
            self.fired = True
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        why_key = res.why
        if res.resumed and why_key in ("claim", "base"):
            why_key = "resume_claim" if why_key == "claim" else "resume_base"
        why = tx.get(why_key, why_key).format(**{"claim": "", "prio": 0.0, **res.args})
        self._dbg = {"res": res, "ev": ev}
        if res.resumed:
            self._events.append({"kind": "resume", "reverted": bool(res.learn)})
        if res.learn is not None and not res.learn.get("revert") and not res.learn.get("commit"):
            self._events.append(
                {
                    "kind": "learn",
                    "src": res.learn.get("src"),
                    "scene": res.learn.get("scene"),
                    "level": res.learn.get("level"),
                }
            )
        return {
            "OUT": res.data,
            "BRI": res.bri,
            "ON": res.on,
            "HAND": res.hand,
            "ASK": res.ask,
            "OWNER": res.owner,
            "WHY": why,
            "LEARN": self._learn,
            "STATUS": res.status,
        }

    # -- debug view --
    def debug_sample(self, drain: bool = True) -> dict[str, Any] | None:
        d = self._dbg
        if d is None:
            return None
        res, ev = d["res"], d["ev"]
        lg = self.logic
        cmd = lcore.level_from_data(lg.fader.last) if lg.owned else None
        st = lcore.clean_state(ev.state)
        act: float | None = None
        act_lev: dict[str, Any] | None = None
        if st is not None:
            act = float(st["bri"]) if st["on"] else 0.0
            act_lev = lcore.state_level(st) if st["on"] else None
        elif ev.act is not None:
            act = float(ev.act)
        cmd_col, act_col = core.colour_list(cmd), core.colour_list(act_lev)
        fields: dict[str, Any] = {
            "cmd_bri": cmd.get("bri") if cmd else None,
            "act_bri": act,
            "cmd_col": cmd_col,
            "act_col": act_col,
            "owner": res.owner or None,
            "hand": bool(res.hand),
            "lock": bool(res.status.get("lock")),
        }
        state = {
            "owner": res.owner,
            "why": res.why,
            "args": dict(res.args),
            "hand": bool(res.hand),
            "lock": bool(res.status.get("lock")),
            "owned": lg.owned,
            "fading": bool(res.status.get("fading")),
            "base": dict(lg.base) if lg.base else None,
            "claims": lg.explain(ev.central, ev.en),
        }
        events = self._events
        if drain:
            self._events = []
        return {"fields": fields, "state": state, "events": list(events)}

    @classmethod
    def debug_render(cls, state: dict[str, Any], lang: str) -> dict[str, Any]:
        tx = _WHY.get(lang, _WHY["en"])
        why = str(state.get("why") or "")
        text = tx.get(why, why).format(**{"claim": "", "prio": 0.0, **(state.get("args") or {})})
        return {**state, "why_text": text}
