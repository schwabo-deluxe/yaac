"""Block ``CENTRAL_HEAT``: one central command point for the heating of many rooms and plans.
``OFS`` (a continuous offset in K) and ``FORCE`` (``comfort`` / ``eco`` / ``protect``, optionally
for ``FORCE_H`` hours) are states, an edge at ``RESET`` is a momentary command (every running target
ends its manual pause). The targets are a list of ``{plan, block}`` in the param ``targets`` (the
block dialog); the plans of the targets are not changed, the engine's central bus (domain
``heating``) delivers. Several CENTRAL_HEAT on one target: the offsets add up (the target limits the
sum), the strongest force wins (``protect`` > ``eco`` > ``comfort``), the last command wins. The
outputs count what the targets report. Must not import homeassistant."""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine.central import FORCE_RANK
from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register
from .central import MAX_CMDS, target_problems
from .select_expose import SelectHost, SelectSpec

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
TX = PortType.TEXT

LANGS = ("en", "de")
#: the offset the Home Assistant number can set (K)
HA_OFS_MAX = 3.0
#: forces in the order of the select options
FORCES = ("", "comfort", "eco", "protect")
_OPTIONS: dict[str, tuple[str, ...]] = {
    "en": ("none", "comfort", "eco", "protect"),
    "de": ("keine", "Komfort", "Eco", "Schutz"),
}
_SELECT_NAME = {"en": "heating mode", "de": "Heizungsmodus"}

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "none": "No targets linked",
        "idle": "No central command",
        "ofs": "Offset {ofs:+.1f} K",
        "force": "Mode {mode}",
        "force_left": "Mode {mode} ({h:.1f} h left)",
        "force_end": "Mode {mode} ended after {h:g} h",
        "targets": "{on} of {total} running",
        "eco": "{n} eco",
        "protect": "{n} protection",
        "hand": "{n} manual",
        "offline": "{n} offline",
        "fault": "{n} faulty",
        "comfort_m": "comfort",
        "eco_m": "eco",
        "protect_m": "protection",
    },
    "de": {
        "none": "Keine Ziele verknüpft",
        "idle": "Kein Zentralbefehl",
        "ofs": "Offset {ofs:+.1f} K",
        "force": "Modus {mode}",
        "force_left": "Modus {mode} (noch {h:.1f} h)",
        "force_end": "Modus {mode} nach {h:g} h beendet",
        "targets": "{on} von {total} laufen",
        "eco": "{n} Eco",
        "protect": "{n} Schutz",
        "hand": "{n} Hand",
        "offline": "{n} offline",
        "fault": "{n} gestört",
        "comfort_m": "Komfort",
        "eco_m": "Eco",
        "protect_m": "Schutz",
    },
}


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _force(v: Any) -> str:
    """A force from an input text: comfort / eco / protect, anything else = none."""
    s = v.strip().lower() if isinstance(v, str) else ""
    return s if s in FORCE_RANK else ""


def _strongest(*forces: str) -> str:
    return max(forces, key=lambda f: FORCE_RANK[f])


def heat_counts(items: list[dict[str, Any]]) -> dict[str, Any]:
    """Counters of the target reports (``items`` of the feedback to the central block): each item
    has ``state`` (ok / off / missing / error) and, when it runs, the keys of ``central_status``
    (``os`` and ``sp`` of SETPOINT_MODE, ``hand`` of HAND_OVERRIDE)."""
    names: dict[str, list[str]] = {k: [] for k in ("hand", "offline", "fault")}
    c = {"on": 0, "hand": 0, "eco": 0, "protect": 0, "offline": 0, "fault": 0}
    sps: list[float] = []
    for it in items:
        label = str(it.get("name") or it.get("block") or "")
        state = it.get("state")
        if state == "off":
            c["offline"] += 1
            names["offline"].append(label)
            continue
        if state in ("missing", "error"):
            c["fault"] += 1
            names["fault"].append(label)
            continue
        c["on"] += 1
        if it.get("hand") is True:
            c["hand"] += 1
            names["hand"].append(label)
        if it.get("os") == "eco":
            c["eco"] += 1
        elif it.get("os") == "protect":
            c["protect"] += 1
        sp = _num(it.get("sp"))
        if sp is not None:
            sps.append(sp)
    return {
        **c,
        "sp_min": min(sps) if sps else None,
        "sp_max": max(sps) if sps else None,
        "names": names,
    }


@register("CENTRAL_HEAT", "io", "CHT")
class CentralHeat(SelectHost, Block):
    """Central heating: ``OFS`` and ``FORCE`` are states, ``RESET`` is a command for all linked
    SETPOINT_MODE / HAND_OVERRIDE blocks, in any plan. Outputs: how many targets are in eco,
    protection, manual pause, offline, and the lowest and highest setpoint."""

    retain = True
    handles_invalid = True
    bus_domain: ClassVar[str | None] = "heating"
    #: the select gets the plan name in front unless the block has a title
    plan_named = True

    inputs: ClassVar[dict[str, PortType]] = {
        "OFS": R,
        "FORCE": TX,
        "FORCE_H": R,
        "RESET": B,
        "_targets": D,
        "_ha": D,
        "_select": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"OFS": 0.0, "FORCE": "", "FORCE_H": 0.0}
    hidden_ports: ClassVar[tuple[str, ...]] = ("_targets", "_ha", "_select")
    outputs: ClassVar[dict[str, PortType]] = {
        "N": R,
        "N_ON": R,
        "N_HAND": R,
        "N_ECO": R,
        "N_PROTECT": R,
        "SP_MIN": R,
        "SP_MAX": R,
        "FAULT": B,
        "WHY": TX,
        "STATUS": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "targets": [],
        "expose": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the central block in lists and Home Assistant entities"},
        "targets": {"kind": "central_targets", "desc": "linked blocks: [{plan, block}]"},
        "FORCE_H": {"unit": "h", "min": 0, "desc": "duration of the mode; 0 = until taken back"},
        "expose": {
            "kind": "bool",
            "desc": "offer the central functions as Home Assistant entities",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY and the select options"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: the Home Assistant entities: the offset number and the mode select (kept over a restart;
        #: the offset adds to the input, the mode is the strongest of both)
        self.ha_ofs = 0.0
        self.ha_force = ""
        self._ha_done = 0
        self._cmds: list[tuple[str, float | None]] = []
        self._prev_reset: bool | None = None
        #: the requested force (strongest of input and Home Assistant) and when it ends
        self._req = ""
        self._force_end: float | None = None
        self._exp_val = ""  # the force that ran out: ignored while it is still requested
        self._ended = ""  # for WHY: a mode that ran out just now
        self._ended_h = 0.0
        self._states: dict[str, Any] = {"ofs": 0.0, "force": ""}
        self._eff_force = ""

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = target_problems(params.get("targets", []))
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        if not isinstance(params.get("title", ""), str):
            out.append("title: a text")
        return out

    # -- retain -----------------------------------------------------------------------
    def get_state(self) -> Any:
        left = None
        if self._force_end is not None and self.clock is not None:
            left = max(self._force_end - self.clock.now(), 0.0)
        return {
            "ha_ofs": self.ha_ofs,
            "ha_force": self.ha_force,
            "req": self._req,
            "force_left": left,
            "exp_val": self._exp_val,
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        ofs = _num(state.get("ha_ofs"))
        self.ha_ofs = max(-HA_OFS_MAX, min(HA_OFS_MAX, ofs)) if ofs is not None else 0.0
        self.ha_force = _force(state.get("ha_force"))
        self._req = _force(state.get("req"))
        self._exp_val = _force(state.get("exp_val"))
        left = _num(state.get("force_left"))
        base = self.clock.now() if self.clock is not None else 0.0
        self._force_end = base + left if left is not None and self._req else None

    # -- select (Home Assistant) ------------------------------------------------------
    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        lang = str(params.get("lang")) if params.get("lang") in LANGS else "en"
        title = str(params.get("title") or "")
        word = _SELECT_NAME[lang]
        name = f"{title} {word}" if title else word
        return [SelectSpec("force", name, _OPTIONS[lang], "mdi:radiator")]

    def _lang(self) -> str:
        return str(self.p.get("lang")) if self.p.get("lang") in LANGS else "en"

    def select_current(self, key: str) -> str | None:
        if key != "force":
            return None
        return _OPTIONS[self._lang()][FORCES.index(self._eff_force)]

    def select_apply(self, key: str, option: str) -> None:
        opts = _OPTIONS[self._lang()]
        if key == "force" and option in opts:
            self.ha_force = FORCES[opts.index(option)]

    # -- for the manager --------------------------------------------------------------
    def target_list(self) -> list[tuple[str, str]]:
        """The linked blocks as (plan id, block id)."""
        raw = self.p.get("targets")
        if not isinstance(raw, list) or target_problems(raw):
            return []
        return [(str(t["plan"]), str(t["block"])) for t in raw]

    def bus_states(self) -> dict[str, Any]:
        return dict(self._states)

    def take_cmds(self) -> list[tuple[str, float | None]]:
        """The commands of the last executions, once."""
        out, self._cmds = self._cmds, []
        return out

    # -- execution --------------------------------------------------------------------
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.clock.now() if self.clock is not None else 0.0
        cmds: list[tuple[str, float | None]] = []
        reset = inp.get("RESET") is True
        if reset and self._prev_reset is False:  # (no edge at the start)
            cmds.append(("reset", None))
        self._prev_reset = reset
        ha = inp.get("_ha")
        if isinstance(ha, dict):
            ofs_ha = _num(ha.get("ofs"))
            if ofs_ha is not None:
                self.ha_ofs = max(-HA_OFS_MAX, min(HA_OFS_MAX, ofs_ha))
            c = ha.get("cmd")
            if isinstance(c, dict) and isinstance(c.get("id"), int) and c["id"] > self._ha_done:
                self._ha_done = c["id"]
                if c.get("kind") == "reset":
                    cmds.append(("reset", None))
        self._cmds = (self._cmds + cmds)[-MAX_CMDS:]  # (nobody takes them in a simulation)

        # offset: the input and the Home Assistant number add up
        ofs = (_num(inp.get("OFS")) or 0.0) + self.ha_ofs

        # force: the strongest of input and select, for FORCE_H hours when set
        req = _strongest(_force(inp.get("FORCE")), self.ha_force)
        hours = max(_num(inp.get("FORCE_H")) or 0.0, 0.0)
        self._ended = ""
        if req != self._req:
            self._req, self._force_end = req, None
        if req != self._exp_val:
            self._exp_val = ""
        active = req if req and req != self._exp_val else ""
        if not active or hours <= 0:
            self._force_end = None
        else:
            if self._force_end is None:
                self._force_end = now + hours * 3600.0
            if now >= self._force_end - 1e-6:  # ran out: ignored until the request changes
                self._exp_val, self._ended, self._ended_h = req, req, hours
                if self.ha_force == req:
                    self.ha_force = ""  # the select goes back to none
                self._force_end = None
                active = ""
            else:
                self.schedule(max(self._force_end - now, 0.1))
        self._eff_force = active
        self._states = {"ofs": round(ofs, 6), "force": active}
        return self._outputs(inp, ofs, active, now)

    def _outputs(self, inp: Inputs, ofs: float, force: str, now: float) -> Outputs:
        tx = _WHY.get(self._lang(), _WHY["en"])
        raw = inp.get("_targets")
        items: list[dict[str, Any]] = (
            [i for i in raw.get("items", []) if isinstance(i, dict)]
            if isinstance(raw, dict)
            else []
        )
        n_all = len(self.target_list())
        c = heat_counts(items)
        mode = {"comfort": tx["comfort_m"], "eco": tx["eco_m"], "protect": tx["protect_m"]}
        parts: list[str] = []
        if ofs:
            parts.append(tx["ofs"].format(ofs=ofs))
        if force:
            if self._force_end is not None:
                left = (self._force_end - now) / 3600.0
                parts.append(tx["force_left"].format(mode=mode[force], h=left))
            else:
                parts.append(tx["force"].format(mode=mode[force]))
        if self._ended:
            parts.append(tx["force_end"].format(mode=mode[self._ended], h=self._ended_h))
        if not parts:
            parts.append(tx["idle"])
        if n_all == 0:
            parts.append(tx["none"])
        else:
            parts.append(tx["targets"].format(on=c["on"], total=n_all))
            for key in ("eco", "protect", "hand", "offline", "fault"):
                if c[key]:
                    names = ", ".join(c["names"].get(key, [])[:3])
                    parts.append(tx[key].format(n=c[key]) + (f" ({names})" if names else ""))
        status: dict[str, Value] = {
            "n": n_all,
            "on": c["on"],
            "hand": c["hand"],
            "eco": c["eco"],
            "protect": c["protect"],
            "offline": c["offline"],
            "fault": c["fault"],
            "sp_min": c["sp_min"],
            "sp_max": c["sp_max"],
            "ofs": ofs,
            "force": force,
            "targets": coerce(D, items),
        }
        return {
            "N": float(n_all),
            "N_ON": float(c["on"]),
            "N_HAND": float(c["hand"]),
            "N_ECO": float(c["eco"]),
            "N_PROTECT": float(c["protect"]),
            "SP_MIN": c["sp_min"],
            "SP_MAX": c["sp_max"],
            "FAULT": c["fault"] > 0,
            "WHY": ", ".join(parts),
            "STATUS": coerce(D, status),
        }


# debug recording (engine/trace.py)
CentralHeat.debug_data = {"_targets": "summary"}
