"""Heat-pump planner ``THERMAL_PLAN``: SG Ready states per stage over the price, PV and weather
forecast (the maths is in ``engine.thermal_plan``), with season detection. Must not import
homeassistant."""

from __future__ import annotations

import dataclasses
import math
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import grid_rules as gr
from ..engine import slots as sl
from ..engine import thermal as th
from ..engine import thermal_plan as tp
from ..engine.sg_rules import SgRules
from ..engine.thermal import BOOST, FORCE, LOCK, NORMAL
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import FLOOR_CURVE_MAX_C, FLOOR_FORCE_MAX_C, THERMAL_PLAN
from .daytime import _Daytime
from .energy_base import CfgBlock, CfgCache, cfg_meta, cfg_params, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
#: temperatures below this count as "not known" (input sentinel −273)
_UNKNOWN_C = -200.0
SEASONS = {"heating": tp.HEATING, "off": tp.NO_SEASON, "cooling": tp.COOLING}


def _series(v: Any) -> dict[str, Any] | None:
    return v if isinstance(v, dict) and v else None


def _filled(series: dict[str, Any] | None, st: sl.Stages, now_v: float | None) -> list[float]:
    """One value per stage: the forecast, gaps hold the last known value (``now_v`` first)."""
    raw = sl.resample(series, st) if series else [None] * len(st)
    out: list[float] = []
    last = now_v
    for v in raw:
        if v is not None:
            last = v
        out.append(0.0 if last is None else last)
    if now_v is None and out:
        first = next((v for v in raw if v is not None), None)
        if first is not None:  # before the first forecast value: the first one
            k = 0
            while k < len(raw) and raw[k] is None:
                out[k] = first
                k += 1
    return out


@register("THERMAL_PLAN", "energy", "HP€")
class ThermalPlan(_Daytime, CfgBlock):
    """Heat-pump plan over the price, PV and weather forecast: one SG Ready state per stage
    (15 min for 8 h, then hourly up to 36 h) that keeps the room in its comfort band and the
    tank above its minimum at the lowest cost: heat stored in cheap hours (boost), locks in
    dear ones. LOCK / BOOST / FORCE drive ``SG_READY``; USED = TAKEN + the planned heat-pump
    power for lower planners. The season (heating / hot water only / cooling) comes from the
    outdoor forecast and the heating limit with hysteresis; COOL forces cooling."""

    cfg_kind = THERMAL_PLAN.kind
    cfg_inputs: ClassVar[dict[str, str]] = {
        "BUILDING": "building",
        "HP": "heat_pump",
        "SG": "sg_ready",
        "GRID": "grid",
    }
    retain = True

    inputs = {
        "T_ROOM": R,
        "T_DHW": R,
        "T_OUT": R,
        "T_OUT_FC": D,
        "SUN_FC": D,
        "T_SET": R,
        "PRICES": D,
        "SPOT_SERIES": D,
        "PV": D,
        "LOAD": R,
        "FEED_IN": R,
        "TAKEN": D,
        "SG_STATE": R,
        "LOCK_LEFT": R,
        "EXT_LOCK": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "COOL": B,
        "EN": B,
        "BUILDING": D,
        "HP": D,
        "SG": D,
        "GRID": D,
        "CFG": D,
    }
    outputs = {
        "LOCK": B,
        "BOOST": B,
        "FORCE": B,
        "STATE": R,
        "BOOST_H": R,
        "COOLING": B,
        "SEASON": R,
        "USED": D,
        "PLAN": D,
        "COST": R,
        "SAVING": R,
        "WHY": T,
        "VALID": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("BUILDING", "HP", "SG", "GRID", "CFG")}
    input_defaults = {
        #: -273 = not known
        "T_ROOM": -273.0,
        "T_DHW": -273.0,
        "T_OUT": -273.0,
        "T_SET": 21.0,
        "LOAD": 400.0,
        "FEED_IN": 8.0,
        #: -1 = not known (the planner follows its own requests)
        "SG_STATE": -1.0,
        "LOCK_LEFT": -1.0,
        "EXT_LOCK": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "COOL": False,
        "EN": True,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(THERMAL_PLAN.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(THERMAL_PLAN.kind),
        **{p: {"unit": "°C"} for p in ("T_ROOM", "T_DHW", "T_OUT", "T_SET")},
        "LOAD": {"unit": "W"},
        "LIMIT_W": {"unit": "W"},
        "BOOST_H": {"unit": "h"},
        "FEED_IN": {"unit": "ct/kWh"},
        "LOCK_LEFT": {"unit": "min"},
        **{p: {"unit": "€"} for p in ("COST", "SAVING")},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: season with hysteresis (retained): 1 heating, 0 hot water only, -1 cooling
        self.season: int | None = None
        self._b_cfg, self._hp_cfg = CfgCache("building"), CfgCache("heat_pump")
        self._sg_cfg = CfgCache("sg_ready")
        self._grid_cfg = CfgCache("grid")
        self._st: sl.Stages | None = None
        self._plan: tp.Plan | None = None
        self._sig: Any = None
        self._taken: dict[str, Any] | None = None
        self._pv: dict[str, Any] | None = None
        self._t_plan = -math.inf
        self._pending = False
        #: SG state seen (SG_STATE or the own request), since when, end of the last lock
        self._obs: int | None = None
        self._since = -math.inf
        self._lock_end: float | None = None
        #: start of the running external lock (None = none)
        self._ext_since: float | None = None

    def get_state(self) -> Any:
        return {"season": self.season}

    def set_state(self, state: Any) -> None:
        if isinstance(state, dict) and state.get("season") in (-1, 0, 1):
            self.season = int(state["season"])

    # --- inputs ---------------------------------------------------------------------------

    def _model(self, inp: Inputs, sg: dict[str, Any]) -> th.Model | None:
        b = th.building_from(self._b_cfg.get(inp.get("BUILDING")))
        if b is None:
            return None
        try:
            hp = th.heat_pump_from(
                self._hp_cfg.get(inp.get("HP")), room_ofs_k=float(sg["boost_room_k"])
            )
        except ValueError:
            return None
        dhw_k = num(sg, "boost_dhw_k")  # brand preset (e.g. Vaillant: 0 = charge to the setpoint)
        if dhw_k is not None:
            hp = dataclasses.replace(hp, boost_dhw_k=dhw_k)
        return th.Model(th.with_buffer(b, hp.buffer_l), hp)

    def _season(
        self, inp: Inputs, c: dict[str, Any], st: sl.Stages, t_out: list[float], known: bool
    ) -> int:
        """Season now: the setting, COOL, or (auto) the mean outdoor forecast over
        ``season_h`` against the heating / cooling limit with hysteresis."""
        if bool(inp.get("COOL")):
            return tp.COOLING
        mode = str(c["season"])
        if mode in SEASONS:
            return SEASONS[mode]
        horizon = st.t0 + float(c["season_h"]) * 3600.0
        w = [
            (min(s + dt, horizon) - s, t)
            for s, dt, t in zip(st.starts, st.dts, t_out, strict=True)
            if s < horizon
        ]
        mean = math.fsum(a * t for a, t in w) / math.fsum(a for a, _ in w) if w and known else None
        cool = c.get("cool_limit_c")
        return tp.season(
            self.season,
            mean,
            float(c["heat_limit_c"]),
            None if cool is None else float(cool),
            float(c["season_hyst_k"]),
        )

    def _track_sg(self, inp: Inputs, now: float) -> int:
        """SG state running now (SG_STATE, else the own last request) and its timing."""
        v = num(inp, "SG_STATE", -1.0)
        obs = int(v) if v is not None and v in (LOCK, NORMAL, BOOST, FORCE) else None
        if bool(inp.get("EXT_LOCK")):
            obs = LOCK  # the heat pump is locked by the utility, whatever SG_STATE says
            if self._ext_since is None:
                self._ext_since = now
        else:
            self._ext_since = None
        if obs is None:
            obs = self._obs if self._obs is not None else NORMAL
        if obs != self._obs:
            if self._obs == LOCK:
                self._lock_end = now
            same = self._obs in (BOOST, FORCE) and obs in (BOOST, FORCE)
            if not same:
                self._since = now if self._obs is not None else -math.inf
            self._obs = obs
        return obs

    # --- execute --------------------------------------------------------------------------

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        now = self.now()
        st = sl.stages(now)
        nxt = st.starts[1] if len(st) > 1 else now + 900.0
        self.wake_at(now, nxt)
        taken = _series(inp.get("TAKEN"))
        a0 = self._track_sg(inp, now)
        t_now = num(inp, "T_OUT")
        t_now = t_now if t_now is not None and t_now > _UNKNOWN_C else None
        t_out = _filled(_series(inp.get("T_OUT_FC")), st, t_now)
        has_fc = _series(inp.get("T_OUT_FC")) is not None
        season = self._season(inp, c, st, t_out, t_now is not None or has_fc)
        self.season = season if not bool(inp.get("COOL")) else self.season
        if inp.get("EN") is not None and not bool(inp.get("EN")):
            self._plan = None
            return self._idle(taken, season, "off", True)
        sg = self._sg_cfg.get(inp.get("SG"))
        model = self._model(inp, sg)
        if model is None:
            self._plan = None
            return self._idle(taken, season, "no_model", False)
        t_room = num(inp, "T_ROOM")
        if t_room is None or t_room <= _UNKNOWN_C:
            self._plan = None
            return self._idle(taken, season, "no_room", False)
        if t_now is None and not has_fc:
            self._plan = None
            return self._idle(taken, season, "no_weather", False)
        grid = gr.from_cfg(self._grid_cfg.get(inp.get("GRID")), cal.local(now).date())
        sig = (
            _series(inp.get("PRICES")),
            _series(inp.get("SPOT_SERIES")),
            grid,
            num(inp, "T_SET"),
            num(inp, "LOAD"),
            num(inp, "FEED_IN"),
            season,
            bool(inp.get("EXT_LOCK")),
            (bool(inp.get("LIMIT")), num(inp, "LIMIT_W", 4200.0)),
            tuple(sorted((k, str(v)) for k, v in c.items())),
            tuple(sorted((k, str(v)) for k, v in sg.items())),
            model,
        )
        pv = _series(inp.get("PV"))
        if self._replan_due(c, now, sig, taken, pv, t_room, a0) and not self._pending:
            self._replan(inp, c, now, st, sig, model, sg, season, t_out, t_room, a0, grid)
        return self._outputs(now, taken, season, c)

    def _replan_due(
        self,
        c: dict[str, Any],
        now: float,
        sig: Any,
        taken: dict[str, Any] | None,
        pv: dict[str, Any] | None,
        t_room: float,
        a0: int,
    ) -> bool:
        plan, st = self._plan, self._st
        if plan is None or st is None:
            return True
        k = st.index(now)
        if k is None or sig != self._sig:
            return True
        if sl.changed(self._taken, taken, now) or sl.changed(self._pv, pv, now):
            return True
        if k == 0:
            return False
        # a new stage of an older plan: re-plan after replan_min, when the room left the
        # predicted course or the SG state is not the planned one
        return (
            now - self._t_plan >= float(c["replan_min"]) * 60.0 - 1e-6
            or abs(t_room - plan.t_b[k - 1]) > float(c["replan_dev_k"])
            or a0 != plan.actions[k - 1]
        )

    def _replan(
        self,
        inp: Inputs,
        c: dict[str, Any],
        now: float,
        st: sl.Stages,
        sig: Any,
        model: th.Model,
        sg: dict[str, Any],
        season: int,
        t_out: list[float],
        t_room: float,
        a0: int,
        grid: gr.GridRules,
    ) -> None:
        taken = _series(inp.get("TAKEN"))
        pv = _series(inp.get("PV"))
        led = sl.build(
            st,
            _series(inp.get("PRICES")),
            pv,
            num(inp, "LOAD", 400.0),
            taken,
            num(inp, "FEED_IN", 8.0),
            export_max_w=grid.export_max_w,
            spot=_series(inp.get("SPOT_SERIES")),
            zero_feed_in_on_negative=grid.zero_on_negative,
        )
        # §14a dimming: assumed to last limit_h from now (re-planned while LIMIT stays on)
        limit_n = 0
        if bool(inp.get("LIMIT")):
            lim_end = now + float(c["limit_h"]) * 3600.0
            limit_n = sum(1 for s in st.starts if s < lim_end - 1e-6)
            cap = grid.limit_w(max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0))
            led = dataclasses.replace(
                led,
                cap_w=tuple(min(x, cap) if k < limit_n else x for k, x in enumerate(led.cap_w)),
            )
        sun = _filled(_series(inp.get("SUN_FC")), st, None)
        hp, b = model.hp, model.b
        t_set = num(inp, "T_SET", 21.0) or 21.0
        heating = season == tp.HEATING
        # floor lag: the heat that holds the room now (steady state), none outside heating
        u_f = 0.0
        if heating and b.k_h > 0:
            u_f = min(max((t_room - t_out[0] - b.k_s * sun[0] - b.k_0) / b.k_h, 0.0), 1.0)
        t_dhw = num(inp, "T_DHW")
        assumed = led.assumed
        if t_dhw is None or t_dhw <= _UNKNOWN_C:
            t_dhw = hp.dhw_set - hp.dhw_hyst
            assumed = (*assumed, "no_dhw")
        draw = tuple(
            th.draw_wh(hp, cal.local(s).hour, st.hours(k)) for k, s in enumerate(st.starts)
        )
        midnight = cal.at(cal.local(now).date() + timedelta(days=1), (0, 0))
        day_k = next((k for k, s in enumerate(st.starts) if s >= midnight - 1e-6), None)
        rules = SgRules.from_cfg(sg)
        pause = 0.0
        if self._lock_end is not None and a0 != LOCK:
            pause = max(rules.lock_pause_min * 60.0 - (now - self._lock_end), 0.0)
        t_state = now - self._since if math.isfinite(self._since) else 1e9
        left = num(inp, "LOCK_LEFT", -1.0)
        # external lock: assumed to last up to lock_max_min in all (utility rule ≤ 2 h)
        ext_n = 0
        if self._ext_since is not None:
            ext_end = self._ext_since + rules.lock_max_min * 60.0
            ext_n = max(sum(1 for s in st.starts if s < ext_end - 1e-6), 1)
        n = len(st)
        pr = tp.Problem(
            led,
            model,
            tuple(t_out),
            tuple(sun),
            (t_set,) * n,
            draw,
            (t_room, u_f, t_dhw),
            a0=a0,
            t_state_s=t_state,
            lock_s=t_state if a0 == LOCK else 0.0,
            pause_s=pause,
            lock_left_min=None if left is None or left < 0 else left,
            day_k=day_k,
            rules=rules,
            settings=_settings(c, sg, hp),
            heating=heating,
            ext_lock_n=ext_n,
            limit_n=limit_n,
        )
        self._sig, self._taken, self._pv = sig, taken, pv
        self._pending = True

        def done(plan: tp.Plan | None) -> None:
            self._pending = False
            if plan is None:
                return
            plan.assumed = assumed
            self._plan, self._st, self._t_plan = plan, st, now

        self.offload(lambda: tp.solve(pr), done)

    # --- outputs --------------------------------------------------------------------------

    @staticmethod
    def _idle(taken: dict[str, Any] | None, season: int, why: str, valid: bool) -> Outputs:
        return {
            "LOCK": False,
            "BOOST": False,
            "FORCE": False,
            "STATE": float(NORMAL),
            "BOOST_H": 0.0,
            "COOLING": season == tp.COOLING,
            "SEASON": float(season),
            "USED": taken,
            "PLAN": None,
            "COST": 0.0,
            "SAVING": 0.0,
            "WHY": why,
            "VALID": valid,
        }

    def _outputs(
        self, now: float, taken: dict[str, Any] | None, season: int, c: dict[str, Any]
    ) -> Outputs:
        plan, st = self._plan, self._st
        k = st.index(now) if st is not None else None
        if plan is None or st is None or k is None:
            return self._idle(taken, season, "wait", True)
        if now - self._t_plan > float(c["plan_max_age_min"]) * 60.0 + 1e-6:
            # no new plan for too long (solver failing): plain operation, no old locks
            return self._idle(taken, season, "stale_plan", False)
        a = plan.actions[k]
        boost_h = 0.0
        if a in (BOOST, FORCE):
            j = k
            while j < len(st) and plan.actions[j] in (BOOST, FORCE):
                boost_h += st.hours(j)
                j += 1
            boost_h -= (now - st.starts[k]) / 3600.0
        used = sl.emit(st, [t + p for t, p in zip(_taken_w(taken, st), plan.p_w, strict=True)])
        if taken is not None and "hold" in taken:
            used["hold"] = taken["hold"]
        fine = st.dts.count(sl.FINE_S)
        why = plan.why
        if why in ("plan", "no_gain") and season != tp.HEATING:
            why = "hot_water" if season == tp.NO_SEASON else "cooling"
        # an external lock is no own request (SG_READY must not continue it on its own)
        ext = self._ext_since is not None
        return {
            "LOCK": a == LOCK and not ext,
            "BOOST": a == BOOST,
            "FORCE": a == FORCE,
            "STATE": float(a),
            "BOOST_H": round(max(boost_h, 0.0), 2),
            "COOLING": season == tp.COOLING,
            "SEASON": float(season),
            "USED": used,
            "PLAN": {
                "t0": st.t0,
                "n": [fine, len(st) - fine],
                "step": [sl.FINE_S, sl.COARSE_S],
                "now": now,
                "a": list(plan.actions),
                "t_room": [round(x, 2) for x in plan.t_b],
                "t_dhw": [round(x, 1) for x in plan.t_w],
                "p": [round(x, 1) for x in plan.p_w],
                "season": season,
                "money": round(plan.money, 1),
                "cost": round(plan.cost, 1),
                "saving": round(plan.saving, 1),
                "why": why,
                "assumed": list(plan.assumed),
            },
            "COST": round(plan.money / 100.0, 2),
            "SAVING": round(plan.saving / 100.0, 2),
            "WHY": why,
            "VALID": plan.valid,
        }


def _taken_w(taken: dict[str, Any] | None, st: sl.Stages) -> list[float]:
    if taken is None:
        return [0.0] * len(st)
    return [0.0 if v is None or not math.isfinite(v) else v for v in sl.resample(taken, st)]


def force_ok(sg: dict[str, Any], hp: th.HeatPump) -> bool:
    """State 4 may be planned: not with ``floor_heating``, and not when it drives the flow
    above FLOOR_FORCE_MAX_C (``force_flow_max_c``, e.g. Viessmann 74 °C) while the heating
    curve is a floor heating one (``flow_at_m12`` up to FLOOR_CURVE_MAX_C)."""
    if sg.get("floor_heating") is True:
        return False
    top = sg.get("force_flow_max_c")
    hot = isinstance(top, int | float) and not isinstance(top, bool) and top > FLOOR_FORCE_MAX_C
    return not (hot and hp.flow_at_m12 <= FLOOR_CURVE_MAX_C)


def _settings(c: dict[str, Any], sg: dict[str, Any], hp: th.HeatPump) -> tp.Settings:
    s = tp.settings_from(c)
    return s if force_ok(sg, hp) else dataclasses.replace(s, use_force=False)


# debug recording (engine/trace.py)
ThermalPlan.debug_data = {"*": "summary"}
