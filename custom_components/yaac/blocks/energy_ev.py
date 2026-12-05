"""EV charging: wallbox current and phase control as a member of the load chain
(``EV_CHARGER``) and a simulated car with wallbox (``EV_SIM``). Must not import homeassistant.

Chain conventions as ``LOAD_SWITCH``: ``REST = BUDGET - P_ON``, an invalid budget counts as 0
(``REST`` then invalid), a charger waiting to start keeps its minimum power from the lower loads.
"""

from __future__ import annotations

import math
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import ev
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import EV_CHARGER
from .daytime import _Daytime, _err
from .energy_base import (
    CfgBlock,
    CfgCache,
    cfg_meta,
    cfg_params,
    enabled_state,
    limit_state,
    num,
)

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
EPS = 1e-6
LONG_AGO = 1e9
#: below this measured power a charging car counts as not charging (W)
P_IDLE = 100.0
#: the car takes less than P_IDLE this long while enabled: full (s)
FULL_S = 600.0
MODES = (0, 1, 2, 3, 4)
#: shortest time without a change of enable, current or phases before the phases are learnt (s)
SETTLE_S = 20.0
#: a measurement counts as settled when it moved less than this since the last one (share, W)
STABLE_SHARE = 0.05
STABLE_W = 50.0
#: the power / (current x voltage) ratio must be this close to a whole phase count
RATIO_TOL = 0.2


def _flag(v: Any, default: bool) -> bool:
    return default if v is None else bool(v)


def _held(t: float, dt: float, cond: bool, before: bool) -> float:
    """Time a condition has held: counts only when it also held at the last execution."""
    return t + dt if cond and before else 0.0


@register("EV_CHARGER", "energy", "EV")
class EvCharger(CfgBlock):
    """Wallbox control in the load chain: charging current and 1/3-phase switching from the
    budget (modes off, PV only, min + PV, fast, planned), start/stop delays, §14a cap."""

    cfg_kind = EV_CHARGER.kind
    retain = True

    inputs = {
        "BUDGET": R,
        "MODE": R,
        "PLAN": B,
        "CONNECTED": B,
        "P_ACT": R,
        "SOC": R,
        "SOC_MAX": R,
        "LIMIT": B,
        "LIMIT_W": R,
        "EN": B,
        "CFG": D,
    }
    outputs = {
        "ENABLE": B,
        "AMPS": R,
        "PHASES": R,
        "P_SET": R,
        "P_ON": R,
        "REST": R,
        "CHARGING": B,
        "E": R,
        "STATE": T,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {
        "MODE": 1.0,
        "P_ACT": -1.0,
        "PLAN": False,
        "CONNECTED": True,
        "SOC_MAX": 100.0,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "EN": True,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(EV_CHARGER.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(EV_CHARGER.kind),
        **{p: {"unit": "W"} for p in ("BUDGET", "P_ACT", "LIMIT_W", "P_SET", "P_ON", "REST")},
        **{p: {"unit": "%"} for p in ("SOC", "SOC_MAX")},
        "AMPS": {"unit": "A"},
        "E": {"unit": "kWh"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.on = False
        self.phases = 1
        self.amps = 0.0
        #: phases the car really uses (learnt from P_ACT; 0 = unknown)
        self.ph_eff = 0
        self.t_state = LONG_AGO
        self.t_amps = LONG_AGO
        self.t_phase = LONG_AGO
        #: time without a change of enable, current or phases (for learning the phases)
        self.t_settle = 0.0
        #: P_ACT at the last execution (a settled measurement hardly moves)
        self.p_seen = -1.0
        self.t_on = self.t_off = self.t_up = self.t_down = self.t_low = 0.0
        self.covered = self.short = self.up = self.down = False
        #: running phase switch: seconds left (2 x phase_pause_s) and the new phases
        self.pause_left = 0.0
        self.pause_to = 0
        self.full = False
        self.e = 0.0
        self.p_prev = 0.0
        self.connected_prev: bool | None = None
        self.limit_prev = False
        self._pt: float | None = None

    def timer(self) -> float | None:
        return self._pt

    def _stop(self) -> None:
        if self.on:
            self.on, self.t_state = False, 0.0
        self.t_on = self.t_off = self.t_up = self.t_down = self.t_low = 0.0
        self.covered = self.short = self.up = self.down = False
        self.pause_left, self.pause_to, self.ph_eff, self.full = 0.0, 0, 0, False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        dt = max(dt, 0.0)
        self.e += self.p_prev * dt / 3.6e6
        for k in ("t_state", "t_amps", "t_phase", "t_settle"):
            setattr(self, k, min(getattr(self, k) + dt, LONG_AGO))
        self._pt = None
        waits: list[float] = []
        volt = c["volt"]
        budget_in = num(inp, "BUDGET")
        budget = 0.0 if budget_in is None else budget_in
        mode_raw = num(inp, "MODE")
        mode = int(round(mode_raw)) if mode_raw is not None else 0
        plan = bool(inp.get("PLAN"))
        connected = _flag(inp.get("CONNECTED"), True)
        p_act = num(inp, "P_ACT")
        if p_act is not None and p_act < 0:
            p_act = None  # unwired (-1): not measured
        soc, soc_max = num(inp, "SOC"), num(inp, "SOC_MAX", 100.0)
        limit, limit_bad = limit_state(inp, c)  # an invalid LIMIT counts as limited
        limit_w = max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0)
        if connected and self.connected_prev is False:
            self.e, self.full = 0.0, False
        self.connected_prev = connected
        self.limit_prev = limit
        #: §14a: the power the charger may draw while LIMIT
        cap = max(budget, limit_w) if limit else math.inf

        fixed = c["phases"] in ("1", "3")
        if fixed:
            self.phases = int(c["phases"])

        def p_min(ph: int) -> float:
            return ev.power_w(c["amps_min"], ph, volt)

        def p_max(ph: int) -> float:
            return ev.power_w(c["amps_max"], ph, volt)

        stop_state = None
        en, en_bad = enabled_state(inp, c)  # an invalid EN counts as off
        if not en or mode not in MODES or mode == 0:
            stop_state = "en_invalid" if en_bad and mode in MODES and mode != 0 else "off"
        elif not connected:
            stop_state = "no_car"
        elif soc is not None and soc_max is not None and soc >= soc_max:
            stop_state = "full"
        if stop_state is not None:
            self._stop()
            self.p_prev = 0.0
            return self._out(budget_in, 0.0, False, p_act, stop_state, volt)

        top = 3 if not fixed else self.phases
        planned = mode == 4 and plan
        if mode == 1:
            p_want = budget
        elif mode == 2:
            p_want = max(budget, p_min(1 if not fixed else self.phases))
        elif mode == 3 or planned:
            p_want = p_max(top)
        else:
            p_want = budget
        capped = False
        if p_want > cap:
            p_want, capped = cap, True
        at_once = mode in (2, 3) or planned
        # the lowest power the box can charge with
        lowest = p_min(1 if not fixed else self.phases)

        if not self.on:
            want = p_want >= lowest - EPS
            self.t_on = _held(self.t_on, dt, want, self.covered)
            self.covered = want
            if want:
                left_min = c["min_off_min"] * 60 - self.t_state
                left_delay = 0.0 if at_once else c["on_delay_s"] - self.t_on
                if left_min <= EPS and left_delay <= EPS:
                    self.on, self.t_state = True, 0.0
                    if not fixed:
                        self.phases = 3 if p_want >= p_min(3) else 1
                    self.t_on, self.covered, self.ph_eff, self.t_amps = 0.0, False, 0, LONG_AGO
                    self.t_settle = 0.0
                else:
                    waits.append(max(left_min, left_delay))
                    self._pt = c["on_delay_s"] if left_delay > EPS else c["min_off_min"] * 60
        if self.on and limit and self.pause_left <= EPS:
            # §14a: the minimum power of the phases in use above the cap: phase down or pause at
            # once, without delays and minimum times
            ph_use = min(self.phases, self.ph_eff) if c["measured"] and self.ph_eff else self.phases
            if p_min(ph_use) > cap + EPS:
                if not fixed and self.phases == 3 and p_min(1) <= cap + EPS:
                    self._phase_to(c, 1, waits)
                    if self.pause_left > EPS:
                        self.p_prev = 0.0
                        self._wake(waits)
                        out = self._out(budget_in, 0.0, False, p_act, "phase_switch", volt)
                        if budget_in is not None:
                            out["REST"] = budget_in - p_min(1)
                        return out
                else:
                    self._stop()
                    self.p_prev = 0.0
                    self._wake(waits)
                    state = "limit_invalid" if limit_bad else "limit"
                    return self._out(budget_in, 0.0, False, p_act, state, volt)
        if self.on:
            short = p_want < lowest - c["hyst_w"]
            self.t_off = _held(self.t_off, dt, short, self.short)
            self.short = short
            if short:
                left_min = c["min_on_min"] * 60 - self.t_state
                left_delay = c["off_delay_s"] - self.t_off
                if left_min <= EPS and left_delay <= EPS:
                    self._stop()
                    self.p_prev = 0.0
                    return self._out(budget_in, 0.0, False, p_act, "wait_surplus", volt)
                waits.append(max(left_min, left_delay))
                self._pt = c["off_delay_s"] if left_delay > EPS else c["min_on_min"] * 60
        if not self.on:
            self.amps = ev.amps_for(
                p_want, self.phases, volt, c["amps_step"], c["amps_min"], c["amps_max"]
            )
            self.p_prev = 0.0
            out = self._out(budget_in, 0.0, False, p_act, "wait_surplus", volt)
            if self.covered and budget_in is not None:
                out["REST"] = budget_in - lowest
            self._wake(waits)
            return out

        # phase switching (auto)
        if self.pause_left > 0:
            self.pause_left = max(self.pause_left - dt, 0.0)
            if self.pause_left <= c["phase_pause_s"] + EPS and self.pause_to:
                self.phases, self.pause_to, self.ph_eff = self.pause_to, 0, 0
                # the current for the new phases applies with them, not after amps_hold_s
                self.t_amps, self.t_settle = LONG_AGO, 0.0
            if self.pause_left > EPS:
                waits.append(
                    self.pause_left - c["phase_pause_s"] if self.pause_to else self.pause_left
                )
        elif not fixed:
            up = self.phases == 1 and p_want >= p_min(3) + c["hyst_w"]
            down = self.phases == 3 and p_want < p_min(3)
            self.t_up = _held(self.t_up, dt, up, self.up)
            self.t_down = _held(self.t_down, dt, down, self.down)
            self.up, self.down = up, down
            if up or down:
                left = max(
                    (c["phase_up_s"] - self.t_up) if up else (c["phase_down_s"] - self.t_down),
                    c["phase_hold_min"] * 60 - self.t_phase,
                )
                if left <= EPS:
                    self._phase_to(c, 3 if up else 1, waits)
                else:
                    waits.append(left)
        if self.pause_left > EPS:
            self.p_prev = 0.0
            self._wake(waits)
            out = self._out(budget_in, 0.0, False, p_act, "phase_switch", volt)
            if budget_in is not None:
                # keep the minimum power of the new phases from the lower loads during the pause
                out["REST"] = budget_in - p_min(self.pause_to or self.phases)
            return out

        # what the car really does (with the current it was offered): learnt only from a
        # settled measurement, so a car still ramping up is not taken for fewer phases
        lowered = urgent = False
        if c["measured"] and p_act is not None and p_act > P_IDLE and self.amps > 0:
            ratio = p_act / (self.amps * volt)
            settle = max(c["amps_hold_s"], SETTLE_S)
            stable = abs(p_act - self.p_seen) <= max(STABLE_SHARE * p_act, STABLE_W)
            if self.ph_eff and ratio > self.ph_eff + RATIO_TOL:
                # the car takes more phases than learnt: back to the phases of the box at once
                self.ph_eff, urgent, self.t_settle = 0, True, 0.0
            elif (
                self.t_settle >= settle - EPS and stable and abs(ratio - round(ratio)) <= RATIO_TOL
            ):
                n = min(max(round(ratio), 1), self.phases)
                lowered = n < (self.ph_eff or self.phases)
                self.ph_eff = n
            elif self.t_settle < settle:
                waits.append(settle - self.t_settle)
        self.p_seen = p_act if p_act is not None else -1.0
        # current
        ph = self.phases
        if c["measured"] and self.ph_eff:
            ph = min(ph, self.ph_eff)
        target = ev.amps_for(p_want, ph, volt, c["amps_step"], c["amps_min"], c["amps_max"])
        if lowered and target > self.amps:
            # never raise in the evaluation that learnt it: at the next one
            target = self.amps
            waits.append(max(c["amps_hold_s"] - self.t_amps, 1.0))
        if abs(target - self.amps) > EPS:
            left = c["amps_hold_s"] - self.t_amps
            # a reduction under LIMIT (§14a) or after an overdraw does not wait
            if left <= EPS or ((limit or urgent) and target < self.amps):
                self.amps, self.t_amps, self.t_settle = target, 0.0, 0.0
            else:
                waits.append(left)
        if p_act is not None and p_act < P_IDLE:
            self.t_low += dt
            if self.t_low >= FULL_S - EPS:
                self.full = True
            else:
                waits.append(FULL_S - self.t_low)
        else:
            self.t_low, self.full = 0.0, False
        p_set = ev.power_w(self.amps, ph, volt)
        if self.full:
            p_on = 0.0
        elif c["measured"] and p_act is not None:
            p_on = max(p_act, 0.0)
        else:
            p_on = p_set
        self.p_prev = max(p_act, 0.0) if p_act is not None else p_set
        state = "limit_invalid" if capped and limit_bad else "limit" if capped else "charging"
        state = "full" if self.full else state
        self._wake(waits)
        return self._out(budget_in, p_on, True, p_act, state, volt, p_set)

    def _phase_to(self, c: dict[str, Any], new: int, waits: list[float]) -> None:
        """Start a phase switch: a pause of 2 x phase_pause_s around the new PHASES, or at
        once (the current for the new phases applies with them)."""
        self.t_phase, self.t_up, self.t_down = 0.0, 0.0, 0.0
        self.up = self.down = False
        if c["phase_pause_s"] > 0:
            self.pause_left, self.pause_to = 2 * c["phase_pause_s"], new
            waits.append(c["phase_pause_s"])
        else:
            self.phases, self.ph_eff, self.t_amps, self.t_settle = new, 0, LONG_AGO, 0.0

    def _wake(self, waits: list[float]) -> None:
        if waits:
            self.schedule(max(min(waits), 0.0) + 0.001)

    def _out(
        self,
        budget_in: float | None,
        p_on: float,
        enable: bool,
        p_act: float | None,
        state: str,
        volt: float,
        p_set: float = 0.0,
    ) -> Outputs:
        charging = (p_act > P_IDLE) if p_act is not None else enable
        return {
            "ENABLE": enable,
            "AMPS": self.amps,
            "PHASES": float(self.phases),
            "P_SET": round(p_set, 1),
            "P_ON": round(p_on, 1),
            "REST": None if budget_in is None else budget_in - p_on,
            "CHARGING": bool(charging and enable),
            "E": round(self.e, 3),
            "STATE": state,
        }


def _program(text: str, now: float) -> tuple[Any, float | None]:
    """Value of a weekly program at ``now`` and the time of its next switching point."""
    points = cal.parse_program(text)
    start = cal.local(now).date() - timedelta(days=8)
    value: Any = None
    for ts, v in cal.occurrences(points, start, 17):
        if ts <= now:
            value = v
        else:
            return value, ts
    return value, None


@register("EV_SIM", "energy", "EV~")
class EvSim(_Daytime):
    """Simulated car with wallbox (a model, not a driver): charges with the offered current
    and phases, drives away by a weekly program and comes back with less charge."""

    cfg_inputs: ClassVar[dict[str, str]] = {"CFG": "ev_charger"}

    retain = True
    handles_invalid = True

    inputs = {"ENABLE": B, "AMPS": R, "PHASES": R, "PLUG": B, "CFG": D}
    outputs = {"P": R, "SOC": R, "CONNECTED": B, "CHARGING": B, "E": R, "FAULT": B}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {"ENABLE": False, "AMPS": 0.0, "PHASES": 3.0, "PLUG": True}
    params: ClassVar[dict[str, Any]] = {
        "car_phases": 3.0,
        "car_amps_max": 16.0,
        "soc0": 50.0,
        "home_program": "Mo-Fr 07:30=0; Mo-Fr 17:30=1",
        "trip_kwh": 8.0,
        "taper_soc": 90.0,
        "ramp_s": 10.0,
        "time_scale": 1.0,
        "step_s": 60.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "car_phases": {"min": 1, "max": 3},
        "car_amps_max": {"unit": "A", "min": 6},
        "soc0": {"unit": "%", "min": 0, "max": 100},
        "trip_kwh": {"unit": "kWh", "min": 0},
        "taper_soc": {"unit": "%", "min": 0, "max": 100},
        "ramp_s": {"unit": "s", "min": 0},
        "time_scale": {"min": 0.01},
        "step_s": {"unit": "s", "min": 1},
        "AMPS": {"unit": "A"},
        "P": {"unit": "W"},
        "SOC": {"unit": "%"},
        "E": {"unit": "kWh"},
    }
    #: seconds a hot phase change keeps the box in fault
    FAULT_S = 60.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        prog = params.get("home_program", "")
        return _err(cal.parse_program, prog) if str(prog).strip() else []

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.soc = min(max(float(self.p.get("soc0") or 0.0), 0.0), 100.0)
        self.p_w = 0.0
        self.e = 0.0
        self.home: bool | None = None
        self.connected = False
        self.fault_left = 0.0
        self.enable_prev = False
        self.phases_prev = 0
        #: target power and phases of the last execution (held until the next)
        self.p_target = 0.0
        self._inp: tuple[float, int, bool] = (0.0, 0, False)
        self._cfg = CfgCache("ev_charger")

    def _car(self, c: dict[str, Any]) -> tuple[float, float]:
        return max(c["capacity_kwh"], 0.1), c["efficiency"]

    def _target(self, c: dict[str, Any]) -> float:
        amps, phases, on = self._inp
        if not (on and self.connected and self.fault_left <= EPS):
            return 0.0
        car_ph = int(min(max(round(float(self.p.get("car_phases") or 3)), 1), 3))
        return ev.car_power_w(
            amps,
            phases,
            c["volt"],
            car_ph,
            float(self.p.get("car_amps_max") or 16.0),
            self.soc,
            float(self.p.get("taper_soc") or 90.0),
        )

    def _advance(self, c: dict[str, Any], sim_dt: float, step: float) -> None:
        cap, eff = self._car(c)
        ramp = max(float(self.p.get("ramp_s") or 0.0), 0.0)
        done = 0.0
        while sim_dt - done > 1e-9:
            h = min(step, sim_dt - done)
            self.fault_left = max(self.fault_left - h, 0.0)
            pt = self._target(c)
            p0 = self.p_w
            if ramp > 0:
                a = math.exp(-h / ramp)
                p1 = pt + (p0 - pt) * a
                avg = pt + (p0 - pt) * ramp / h * (1.0 - a)
            else:
                p1 = avg = pt
            room_wh = (100.0 - self.soc) / 100.0 * cap * 1000.0 / eff
            e_wh = min(max(avg, 0.0) * h / 3600.0, room_wh)
            self.e += e_wh / 1000.0
            self.soc = min(self.soc + e_wh * eff / (cap * 10.0), 100.0)
            self.p_w = p1 if self.soc < 100.0 else 0.0
            done += h

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self._cfg.get(inp.get("CFG"))
        scale = max(float(self.p.get("time_scale") or 1.0), 0.01)
        step = max(float(self.p.get("step_s") or 60.0), 1.0)
        sim_dt = max(dt, 0.0) * scale
        if sim_dt > 0:
            self._advance(c, sim_dt, step)
        now = self.now()
        prog = str(self.p.get("home_program") or "").strip()
        nxt: float | None = None
        home = True
        if prog:
            try:
                value, nxt = _program(prog, now)
            except ValueError:
                value = 1
            home = value is None or bool(value)
        if home and self.home is False:
            cap, _ = self._car(c)
            trip = max(float(self.p.get("trip_kwh") or 0.0), 0.0)
            self.soc = max(self.soc - trip / cap * 100.0, 0.0)
        self.home = home
        connected = home and _flag(inp.get("PLUG"), True)
        if connected and not self.connected:
            self.e = 0.0
        self.connected = connected
        amps = num(inp, "AMPS", 0.0) or 0.0
        ph_in = num(inp, "PHASES", 3.0)
        phases = int(min(max(round(ph_in if ph_in is not None else 3.0), 1), 3))
        enable = bool(inp.get("ENABLE"))
        if connected and enable and self.enable_prev and phases != self.phases_prev:
            self.fault_left = self.FAULT_S
        self.enable_prev, self.phases_prev = enable, phases
        self._inp = (amps, phases, enable)
        pt = self._target(c)
        ramp = float(self.p.get("ramp_s") or 0.0)
        if not connected or self.fault_left > EPS or ramp <= 0:
            self.p_w = pt  # no ramp (or cut off): the new power applies at once
        waits: list[float] = []
        if pt > 0 or self.p_w > 0:
            waits.append(step / scale)
        if abs(pt - self.p_w) > 1.0 and ramp > 0:
            waits.append(ramp / scale)
        if self.fault_left > EPS:
            waits.append(self.fault_left / scale)
        if nxt is not None:
            waits.append(nxt - now)
        self.wake_at(now, now + min(waits) if waits else None)
        return {
            "P": round(self.p_w, 1),
            "SOC": round(self.soc, 2),
            "CONNECTED": connected,
            "CHARGING": self.p_w > P_IDLE,
            "E": round(self.e, 3),
            "FAULT": self.fault_left > EPS,
        }
