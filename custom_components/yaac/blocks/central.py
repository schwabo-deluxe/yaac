"""Block ``CENTRAL_SHADE``: one central command point for the blinds of many rooms and plans.
Edges at UP, DOWN, POS, AUTO and SHADE_NOW are momentary commands (executed once by every running
target), the levels LOCK, WIND and SHADE_OFF are states (the target gets them again when its plan
starts). The targets are a list of ``{plan, block}`` in the param ``targets``; the plans of the
targets are not changed (the engine's central bus delivers). The outputs count what the targets
report. Must not import homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register
from .blind_central import status_counts

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
TX = PortType.TEXT

#: shortest wake-up (s)
MIN_WAKE = 0.1
#: commands kept for the bus (the newest)
MAX_CMDS = 20
HAND_UNTIL = ("rules", "day_end")
#: states the Home Assistant switches of the block set (OR-ed with the inputs)
HA_STATES = ("lock", "wind", "frost", "rain", "shade_off")
#: commands the Home Assistant buttons and the position number send
HA_COMMANDS = ("up", "down", "auto", "shade_now", "pos")
LANGS = ("en", "de")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "none": "No targets linked",
        "down": "{n} of {total} down",
        "hand": "{n} manual",
        "protect": "{n} in protection",
        "lock": "{n} locked",
        "offline": "{n} offline",
        "fault": "{n} faulty",
        "locked": "Lock on",
        "lock_end": "Lock ended after {h:g} h",
        "wind": "Wind protection on",
        "frost": "Frost protection on",
        "rain": "Rain protection on",
    },
    "de": {
        "none": "Keine Ziele verknüpft",
        "down": "{n} von {total} unten",
        "hand": "{n} Hand",
        "protect": "{n} im Schutz",
        "lock": "{n} gesperrt",
        "offline": "{n} offline",
        "fault": "{n} gestört",
        "locked": "Sperre an",
        "lock_end": "Sperre nach {h:g} h beendet",
        "wind": "Windschutz an",
        "frost": "Frostschutz an",
        "rain": "Regenschutz an",
    },
}


def target_problems(targets: Any) -> list[str]:
    """Problems of the ``targets`` param (empty = fine): a list of ``{plan, block}``."""
    if not isinstance(targets, list):
        return ["targets: a list of {plan, block}"]
    out: list[str] = []
    seen: set[tuple[str, str]] = set()
    for i, t in enumerate(targets, 1):
        if not isinstance(t, dict):
            out.append(f"targets[{i}]: must be a dict")
            continue
        plan, block = t.get("plan"), t.get("block")
        if not isinstance(plan, str) or not plan or not isinstance(block, str) or not block:
            out.append(f"targets[{i}]: plan and block (texts)")
        elif (plan, block) in seen:
            out.append(f"targets[{i}]: {plan}/{block} twice")
        else:
            seen.add((plan, block))
    return out


@register("CENTRAL_SHADE", "io", "CSH")
class CentralShade(Block):
    """Central blind control: UP / DOWN / POS / AUTO / SHADE_NOW are commands (edges) and LOCK /
    WIND / SHADE_OFF are states for all linked BLINDS blocks, in any plan. Outputs: how many
    targets are up, down, manual, protected, locked, offline."""

    retain = True
    handles_invalid = True
    bus_domain: ClassVar[str | None] = "shading"

    inputs: ClassVar[dict[str, PortType]] = {
        "UP": B,
        "DOWN": B,
        "POS": R,
        "AUTO": B,
        "SHADE_NOW": B,
        "SHADE_OFF": B,
        "LOCK": B,
        "WIND": B,
        "FROST": B,
        "RAIN": B,
        "_targets": D,
        "_ha": D,
    }
    hidden_ports: ClassVar[tuple[str, ...]] = ("_targets", "_ha")
    outputs: ClassVar[dict[str, PortType]] = {
        "N": R,
        "N_ON": R,
        "N_UP": R,
        "N_DOWN": R,
        "N_HAND": R,
        "N_PROTECT": R,
        "N_LOCK": R,
        "LOCKED": B,
        "FAULT": B,
        "STATUS": D,
        "WHY": TX,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "targets": [],
        "lock_max_h": 4.0,
        "protect_hold_min": 10.0,
        "central_hand_until": "rules",
        "expose": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the central block in lists and Home Assistant entities"},
        "targets": {"kind": "central_targets", "desc": "linked blocks: [{plan, block}]"},
        "lock_max_h": {"unit": "h", "min": 0.1, "max": 72, "desc": "the lock ends after this long"},
        "protect_hold_min": {
            "unit": "min",
            "min": 0,
            "max": 240,
            "desc": "wind and rain protection stay on this long after WIND / RAIN end",
        },
        "central_hand_until": {
            "options": list(HAND_UNTIL),
            "desc": "how long a command's position lasts: rules of a manual position or day end",
        },
        "expose": {
            "kind": "bool",
            "desc": "offer the central functions as Home Assistant entities",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: seconds the lock has been on (counted while the plan runs, not over a downtime)
        self.lock_s = 0.0
        #: the lock ran out while LOCK is still on: off until LOCK goes off and on again
        self.lock_expired = False
        self._wind_until = 0.0
        self._rain_until = 0.0
        self._lock_prev = False
        #: the Home Assistant entities of the block: states (lock, wind, shade_off) are kept over
        #: a restart; ``_ha`` (hidden input) carries them and the commands (id, kind, value)
        self.ha_states: dict[str, bool] = {}
        self._ha_done = 0
        #: the last position sent by the Home Assistant number
        self.ha_pos: float | None = None
        self._lock_t = 0.0
        self._prev: dict[str, Any] | None = None
        self._cmds: list[tuple[str, float | None]] = []
        self._states: dict[str, bool] = dict.fromkeys(
            ("lock", "wind", "frost", "rain", "shade_off"), False
        )
        self._targets_seen: dict[str, Any] = {}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = target_problems(params.get("targets", []))
        for k, lo, hi in (("lock_max_h", 0.1, 72), ("protect_hold_min", 0, 240)):
            v = params.get(k, cls.params[k])
            if isinstance(v, bool) or not isinstance(v, int | float) or not lo <= v <= hi:
                out.append(f"{k}: a number from {lo:g} to {hi:g}")
        if params.get("central_hand_until", "rules") not in HAND_UNTIL:
            out.append(f"central_hand_until: one of {', '.join(HAND_UNTIL)}")
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    # -- retain -----------------------------------------------------------------------
    def get_state(self) -> Any:
        live = self.lock_s
        if self._lock_prev and not self.lock_expired and self.clock is not None:
            live += max(self.clock.now() - self._lock_t, 0.0)  # the lock counts between runs too
        return {
            "lock_s": live,
            "lock_expired": self.lock_expired,
            "ha": {k: v for k, v in self.ha_states.items() if v},
            "ha_pos": self.ha_pos,
            "wind_left": self._wind_left(),
            "rain_left": self._rain_left(),
        }

    def _wind_left(self) -> float:
        """Seconds the wind protection is still held after its input ended."""
        if self.clock is None:
            return 0.0
        return float(max(self._wind_until - self.clock.now(), 0.0))

    def _rain_left(self) -> float:
        """Seconds the rain protection is still held after its input ended."""
        if self.clock is None:
            return 0.0
        return float(max(self._rain_until - self.clock.now(), 0.0))

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        base = self.clock.now() if self.clock is not None else 0.0
        left = state.get("wind_left")
        if isinstance(left, int | float) and not isinstance(left, bool) and left > 0:
            self._wind_until = base + float(left)
        left = state.get("rain_left")
        if isinstance(left, int | float) and not isinstance(left, bool) and left > 0:
            self._rain_until = base + float(left)
        hp = state.get("ha_pos")
        if isinstance(hp, int | float) and not isinstance(hp, bool):
            self.ha_pos = max(0.0, min(100.0, float(hp)))
        ls = state.get("lock_s")
        self.lock_s = float(ls) if isinstance(ls, int | float) and not isinstance(ls, bool) else 0.0
        self.lock_expired = state.get("lock_expired") is True
        ha = state.get("ha")
        if isinstance(ha, dict):
            self.ha_states = {k: True for k, v in ha.items() if v is True and k in HA_STATES}

    # -- for the manager --------------------------------------------------------------
    def target_list(self) -> list[tuple[str, str]]:
        """The linked blocks as (plan id, block id)."""
        raw = self.p.get("targets")
        if not isinstance(raw, list) or target_problems(raw):
            return []
        return [(str(t["plan"]), str(t["block"])) for t in raw]

    def bus_states(self) -> dict[str, bool]:
        return dict(self._states)

    def take_cmds(self) -> list[tuple[str, float | None]]:
        """The commands of the last executions, once."""
        out, self._cmds = self._cmds, []
        return out

    # -- execution --------------------------------------------------------------------
    def _edge(self, key: str, inp: Inputs) -> bool:
        v = inp.get(key) is True
        was = bool(self._prev.get(key)) if self._prev else v  # no edge at the start
        return v and not was

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.clock.now() if self.clock is not None else 0.0
        wakes: list[float] = []
        first = self._prev is None
        cmds: list[tuple[str, float | None]] = []
        for key, kind in (
            ("UP", "up"),
            ("DOWN", "down"),
            ("AUTO", "auto"),
            ("SHADE_NOW", "shade_now"),
        ):
            if self._edge(key, inp):
                cmds.append((kind, None))
        ha = inp.get("_ha")
        if isinstance(ha, dict):
            states = ha.get("states")
            if isinstance(states, dict):
                self.ha_states = {
                    k: True for k, v in states.items() if v is True and k in HA_STATES
                }
            c = ha.get("cmd")
            if isinstance(c, dict) and isinstance(c.get("id"), int) and c["id"] > self._ha_done:
                self._ha_done = c["id"]
                v = c.get("value")
                if c.get("kind") == "pos" and isinstance(v, int | float):
                    self.ha_pos = max(0.0, min(100.0, float(v)))
                    cmds.append(("pos", self.ha_pos))
                elif c.get("kind") in HA_COMMANDS and c.get("kind") != "pos":
                    cmds.append((str(c["kind"]), None))
        pos = inp.get("POS")
        pos_v = float(pos) if isinstance(pos, int | float) and not isinstance(pos, bool) else None
        prev_pos = self._prev.get("POS") if self._prev else pos_v
        if pos_v is not None and prev_pos is not None and not first and pos_v != prev_pos:
            cmds.append(("pos", max(0.0, min(100.0, pos_v))))
        self._cmds = (self._cmds + cmds)[-MAX_CMDS:]  # (nobody takes them in a simulation)

        # lock: counts while the plan runs; ends after lock_max_h even if LOCK stays on
        lock_in = inp.get("LOCK") is True or self.ha_states.get("lock", False)
        if not lock_in and (inp.get("LOCK") is False or self._lock_prev):
            self.lock_s, self.lock_expired = 0.0, False  # (unknown at a start: the count is kept)
        elif not self.lock_expired and self._lock_prev:
            self.lock_s += max(now - self._lock_t, 0.0)
        self._lock_prev, self._lock_t = lock_in, now
        limit = float(self.p.get("lock_max_h", 4.0)) * 3600.0
        ended = False
        if lock_in and not self.lock_expired and self.lock_s >= limit - 1e-6:
            self.lock_expired, ended = True, True
        lock = lock_in and not self.lock_expired
        if lock:
            wakes.append(limit - self.lock_s)

        # wind: held protect_hold_min after the input ended
        hold = float(self.p.get("protect_hold_min", 10.0)) * 60.0
        wind_in = inp.get("WIND") is True or self.ha_states.get("wind", False)
        if wind_in:
            self._wind_until = now + hold
        wind = wind_in or now < self._wind_until
        if wind and not wind_in:
            wakes.append(self._wind_until - now)
        rain_in = inp.get("RAIN") is True or self.ha_states.get("rain", False)
        if rain_in:
            self._rain_until = now + hold
        rain = rain_in or now < self._rain_until
        if rain and not rain_in:
            wakes.append(self._rain_until - now)
        self._states = {
            "lock": lock,
            "wind": wind,
            "frost": inp.get("FROST") is True or self.ha_states.get("frost", False),
            "rain": rain,
            "shade_off": inp.get("SHADE_OFF") is True or self.ha_states.get("shade_off", False),
        }
        self._prev = {k: inp.get(k) for k in ("UP", "DOWN", "AUTO", "SHADE_NOW", "POS")}
        if wakes:
            self.schedule(max(min(wakes), MIN_WAKE))
        return self._outputs(inp, lock, wind, ended)

    def _outputs(self, inp: Inputs, lock: bool, wind: bool, ended: bool) -> Outputs:
        lang = str(self.p.get("lang", "en"))
        tx = _WHY.get(lang, _WHY["en"])
        raw = inp.get("_targets")
        items: list[dict[str, Any]] = (
            [i for i in raw.get("items", []) if isinstance(i, dict)]
            if isinstance(raw, dict)
            else []
        )
        n_all = len(self.target_list())
        c = status_counts(items)
        fault = c["fault"] > 0
        parts: list[str] = []
        if n_all == 0:
            parts.append(tx["none"])
        else:
            parts.append(tx["down"].format(n=c["down"], total=c["on"] or n_all))
            for key, label in (
                ("hand", "hand"),
                ("protect", "protect"),
                ("lock", "lock"),
                ("offline", "offline"),
                ("fault", "fault"),
            ):
                if c[key]:
                    names = ", ".join(c["names"][key][:3])
                    parts.append(tx[label].format(n=c[key]) + (f" ({names})" if names else ""))
        if lock:
            parts.append(tx["locked"])
        if ended:
            parts.append(tx["lock_end"].format(h=float(self.p.get("lock_max_h", 4.0))))
        if wind:
            parts.append(tx["wind"])
        if self._states["frost"]:
            parts.append(tx["frost"])
        if self._states["rain"]:
            parts.append(tx["rain"])
        status: dict[str, Value] = {
            "n": n_all,
            "on": c["on"],
            "up": c["up"],
            "down": c["down"],
            "hand": c["hand"],
            "protect": c["protect"],
            "lock": c["lock"],
            "offline": c["offline"],
            "fault": c["fault"],
            "targets": coerce(D, items),
        }
        return {
            "N": float(n_all),
            "N_ON": float(c["on"]),
            "N_UP": float(c["up"]),
            "N_DOWN": float(c["down"]),
            "N_HAND": float(c["hand"]),
            "N_PROTECT": float(c["protect"]),
            "N_LOCK": float(c["lock"]),
            "LOCKED": lock,
            "FAULT": fault,
            "STATUS": coerce(D, status),
            "WHY": ", ".join(parts),
        }


# debug recording (engine/trace.py)
CentralShade.debug_data = {"_targets": "summary"}
