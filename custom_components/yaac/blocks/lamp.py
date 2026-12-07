"""LAMP: the single writer of one physical lamp (or light group), in any plan. Scene managers send
claims over the central bus domain ``lamp``; the block arbitrates them (central lock / off / on,
hand pause, priority, base state), fades and writes ``light.turn_on`` data to an ``OUT_DATA``.
The rules live in ``lamp_core``; this block wires them to ports, texts and retain. No homeassistant.
"""

from __future__ import annotations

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
    },
    "de": {
        "lock": "Zentrale Sperre: die Lampe ändert sich nicht",
        "disabled": "Ausgeschaltet (EN): die Lampe ändert sich nicht",
        "central_off": "Zentrale: aus",
        "central_on": "Zentrale: an",
        "claim": "{claim} (Priorität {prio:g})",
        "base": "Kein Anspruch mehr: zurück auf den Zustand davor",
        "hand": "Von Hand geändert: bleibt, bis der Raum leer ist",
        "idle": "Kein Anspruch: die Lampe wird nicht gesteuert",
    },
}


@register("LAMP", "io", "LMP")
class Lamp(Block):
    """One physical lamp: arbitrates the claims of scene managers (any plan) and is its only
    writer. A hand change at the lamp pauses automatic claims; it becomes the base only when no
    claim holds the lamp (during a scene it is learned into the scene instead)."""

    handles_invalid = True
    retain = True
    events = True
    central = CentralCaps("lamp", frozenset({"claims", "lock", "off", "on"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_central",)

    inputs: ClassVar[dict[str, PortType]] = {
        "STATE": D,
        "ACT": R,
        "EN": B,
        "_central": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"EN": True}
    outputs: ClassVar[dict[str, PortType]] = {
        "OUT": D,
        "BRI": R,
        "ON": B,
        "HAND": B,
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
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
        "STATE": {"desc": "state of the lamp (IN_LIGHT bundle)"},
        "ACT": {"unit": "%", "min": 0, "max": 100},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.logic = core.LampLogic(self._cfg())
        self._learn: dict[str, Any] | None = None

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
        )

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
        for k in ("up_s", "down_s", "hand_tol_pct", "hand_settle_s"):
            v = lcore.num(p.get(k))
            if v is None or v < 0:
                out.append(f"{k} must be a number >= 0")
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
        ev = core.Ev(
            now=cal.wall(self.clock),
            state=inp.get("STATE") if "STATE" in self.wired_inputs else None,
            act=lcore.num(inp.get("ACT")) if "ACT" in self.wired_inputs else None,
            claims=claims,
            central=central,
            en=inp.get("EN") is not False,
        )
        res = self.logic.step(ev)
        if res.wake is not None:
            self.schedule(res.wake)
        self.fired = False
        if res.learn is not None:
            self._learn = {**res.learn, "ts": ev.now}
            self.fired = True
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        why = tx.get(res.why, res.why).format(**{"claim": "", "prio": 0.0, **res.args})
        return {
            "OUT": res.data,
            "BRI": res.bri,
            "ON": res.on,
            "HAND": res.hand,
            "OWNER": res.owner,
            "WHY": why,
            "LEARN": self._learn,
            "STATUS": res.status,
        }
