"""Simulated heat pump with DHW tank and house (``HP_SIM``), a plant for simulations, backtests
and test rigs. Must not import homeassistant.

The model is ``engine.hp_plant`` on the primitives of ``engine.thermal`` (the same as the
planner's slot model); settings come from two Settings blocks (kinds ``building`` and
``heat_pump``).
"""

from __future__ import annotations

import math
import random
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import sg_rules, thermal
from ..engine.hp_plant import Plant, PlantDrive
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .energy_base import CfgCache, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
#: most sub-steps of one evaluation; a longer gap (restart) holds the state
MAX_STEPS = 2000
#: plant attributes kept across a restart
STATE_KEYS = ("t_room", "u_f", "t_dhw", "run", "t_state", "dhw_on")


@register("HP_SIM", "energy", "HP~")
class HpSim(Block):
    cfg_inputs: ClassVar[dict[str, str]] = {"BUILDING": "building", "HP": "heat_pump"}
    """Simulated heat pump, hot-water tank and house (a model, not a driver): SG Ready
    contacts in, power, heat and temperatures out."""

    retain = True
    handles_invalid = True

    inputs = {
        "SG1": B,
        "SG2": B,
        "T_OUT": R,
        "SUN": R,
        "T_SET": R,
        "ROOM_OFS": R,
        "DRAW": R,
        "BUILDING": D,
        "HP": D,
    }
    outputs = {
        "P_EL": R,
        "Q": R,
        "T_ROOM": R,
        "T_DHW": R,
        "T_FLOW": R,
        "COP": R,
        "RUN": B,
        "MODE": R,
        "STATE": R,
        "VALID": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("BUILDING", "HP")}
    input_defaults = {
        "SG1": False,
        "SG2": False,
        "SUN": 0.0,
        "T_SET": 21.0,
        "ROOM_OFS": 0.0,
        "DRAW": -1.0,
    }
    params: ClassVar[dict[str, Any]] = {
        "step_s": 60.0,
        "time_scale": 1.0,
        "swap": False,
        "t_room0": 21.0,
        "t_dhw0": 48.0,
        "noise_k": 0.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "step_s": {"unit": "s", "min": 1},
        "time_scale": {"min": 0.01},
        "swap": {"kind": "bool"},
        "t_room0": {"unit": "°C"},
        "t_dhw0": {"unit": "°C"},
        "noise_k": {"unit": "K", "min": 0},
        "SUN": {"unit": "W/m²"},
        "DRAW": {"unit": "W"},
        **{p: {"unit": "W"} for p in ("P_EL", "Q")},
        **{p: {"unit": "°C"} for p in ("T_OUT", "T_SET", "T_ROOM", "T_DHW", "T_FLOW")},
        "ROOM_OFS": {"unit": "K"},
    }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = []
        for key, lo in (("step_s", 1.0), ("time_scale", 0.01), ("noise_k", 0.0)):
            v = params.get(key, cls.params[key])
            if isinstance(v, bool) or not isinstance(v, int | float) or not v >= lo:
                out.append(f"{key} must be a number of at least {lo:g}")
        return out

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.plant: Plant | None = None
        self._key: Any = None
        self._b_cfg, self._hp_cfg = CfgCache("building"), CfgCache("heat_pump")
        self._drive: PlantDrive | None = None
        self._t_prev: float | None = None
        self._err: str | None = None
        self._saved: dict[str, Any] = {}
        self._last: Outputs | None = None
        self._rng = random.Random(self.id)

    def error(self) -> str | None:
        return self._err

    def get_state(self) -> Any:
        src = self.plant or None
        if src is None:
            return dict(self._saved)
        return {k: getattr(src, k) for k in STATE_KEYS}

    def set_state(self, state: Any) -> None:
        if isinstance(state, dict):
            self._saved = {k: state[k] for k in STATE_KEYS if k in state}

    def _plant(self, inp: Inputs) -> Plant | None:
        b_src, hp_src = inp.get("BUILDING"), inp.get("HP")
        if self._key is not None and not (
            self._b_cfg.changed(b_src) or self._hp_cfg.changed(hp_src)
        ):
            return self.plant  # same settings values as last time (every step)
        b_cfg, hp_cfg = self._b_cfg.get(b_src), self._hp_cfg.get(hp_src)
        key = (sorted(b_cfg.items()), sorted(hp_cfg.items()))
        if key == self._key:
            return self.plant
        self._key = key
        b = thermal.building_from(b_cfg)
        if b is None:
            self._err = "building model not set (tau_h, k_h)"
            return None
        try:
            # the room raise of boost / force comes on ROOM_OFS (SG_READY.ROOM_OFS), not from
            # the settings, unless an older plan still sets heat_pump room_ofs_k
            hp = thermal.heat_pump_from(hp_cfg, room_ofs_k=0.0)
        except ValueError as err:
            self._err = f"heat pump: {err}"
            return None
        self._err = None
        old = self.plant
        plant = Plant(b, hp, float(self.p.get("t_room0", 21.0)), float(self.p.get("t_dhw0", 48.0)))
        src: dict[str, Any] = (
            {k: getattr(old, k) for k in STATE_KEYS} if old is not None else self._saved
        )
        for k, v in src.items():
            cur = getattr(plant, k)
            if isinstance(v, bool) == isinstance(cur, bool) and isinstance(v, int | float):
                setattr(plant, k, type(cur)(v))
        self.plant = plant
        return plant

    def _invalid(self) -> Outputs:
        out = dict(self._last) if self._last else dict.fromkeys(self.outputs)
        out["VALID"] = False
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        scale = max(float(self.p.get("time_scale") or 1.0), 0.01)
        step = max(float(self.p.get("step_s") or 60.0), 1.0)
        self.schedule(max(step / scale, 1.0))
        plant = self._plant(inp)
        prev, t_prev = self._drive, self._t_prev
        self._t_prev = now
        if plant is None:
            self._drive = None
            return self._invalid()
        sim_dt = max(dt, 0.0) * scale
        if prev is not None and t_prev is not None and sim_dt > 0:
            if math.ceil(sim_dt / step) <= MAX_STEPS:

                def hour_at(offset: float) -> int:
                    return cal.local(t_prev + offset / scale).hour

                plant.run_for(prev, sim_dt, step, hour_at)
        t_out = num(inp, "T_OUT")
        if t_out is None:
            self._drive = None
            return self._invalid()
        swap = bool(self.p.get("swap"))
        state = sg_rules.decode(bool(inp.get("SG1")), bool(inp.get("SG2")), swap)
        draw = num(inp, "DRAW", -1.0)
        drive = PlantDrive(
            state=state,
            t_out=t_out,
            sun=max(num(inp, "SUN", 0.0) or 0.0, 0.0),
            t_set=num(inp, "T_SET", 21.0) or 0.0,
            room_ofs=num(inp, "ROOM_OFS", 0.0) or 0.0,
            draw_w=None if draw is None or draw < 0 else draw,
        )
        self._drive = drive
        dec = plant.decide(drive)
        noise = float(self.p.get("noise_k") or 0.0)
        t_room = plant.t_room + (self._rng.gauss(0.0, noise) if noise > 0 else 0.0)
        out: Outputs = {
            "P_EL": round(dec.p_el_w, 1),
            "Q": round(dec.q_room_w + dec.q_dhw_w, 1),
            "T_ROOM": round(t_room, 3),
            "T_DHW": round(plant.t_dhw, 2) if plant.has_tank else None,
            "T_FLOW": round(dec.t_flow, 2),
            "COP": round(dec.cop, 3) if dec.cop is not None else 0.0,
            "RUN": dec.run,
            "MODE": float(dec.mode),
            "STATE": float(state),
            "VALID": True,
        }
        self._last = out
        return out
