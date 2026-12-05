"""Energy blocks for drives and heat: a multi-stage drive (``STAGES``: heating rod elements,
pump or fan speeds, compressor or ventilation stages, or one 0-100 % controller) and the SG
Ready contacts of a heat pump (``SG_READY``). Must not import homeassistant.

Both are members of the load chain conventions: budgets in W, an invalid budget counts as 0
(``REST`` then invalid), a missing temperature never runs the drive.
"""

from __future__ import annotations

import math
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import sg_rules
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import SG_READY, STAGES
from .daytime import _Daytime
from .energy_base import CfgBlock, cfg_meta, cfg_params, enabled_state, limit_state, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
EPS = 1e-6
LONG_AGO = 1e9
INF = math.inf
#: stage outputs
QS = ("Q1", "Q2", "Q3", "Q4")
#: window of the switch-on count (s)
HOUR = 3600.0


def _flag(v: Any, default: bool) -> bool:
    return default if v is None else bool(v)


def levels(powers: list[float], switching: str) -> list[tuple[int, float]]:
    """The stages of the drive as (bit mask of the outputs, power); the index is the stage
    number. ``cumulative``: Q1, Q1+Q2, ...; ``selector``: Q1, Q2, ... alone (a speed switch);
    ``binary``: every combination, stage number = bit mask (Q1 = 1, Q2 = 2, Q3 = 4, Q4 = 8)."""
    n = len(powers)
    if switching == "binary":
        return [(m, sum(p for i, p in enumerate(powers) if m >> i & 1)) for m in range(1 << n)]
    if switching == "selector":
        return [(0, 0.0)] + [(1 << i, float(powers[i])) for i in range(n)]
    return [((1 << k) - 1, float(sum(powers[:k]))) for k in range(n + 1)]


def _changes(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def _bits(m: int) -> list[int]:
    return [i for i in range(len(QS)) if m >> i & 1]


@register("STAGES", "energy", "▤")
class Stages(CfgBlock):
    """Multi-stage drive: up to four stage outputs (cumulative, selector or binary) or one
    0-100 % controller, from the budget (load chain) or a demand, with delays, minimum times,
    a switch-on limit and a temperature limit; passes the rest of the budget on."""

    cfg_kind = STAGES.kind
    retain = True

    inputs = {
        "BUDGET": R,
        "DEMAND": R,
        "T": R,
        "T_MAX": R,
        "EN": B,
        "FORCE": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "P_ACT": R,
        "CFG": D,
    }
    outputs = {
        "Q1": B,
        "Q2": B,
        "Q3": B,
        "Q4": B,
        "STAGE": R,
        "PCT": R,
        "P_ON": R,
        "REST": R,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    #: DEMAND -1 (unwired) = budget mode; P_ACT -1 (unwired) = not measured
    input_defaults = {
        "DEMAND": -1.0,
        "T": 0.0,
        "T_MAX": 60.0,
        "EN": True,
        "FORCE": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "P_ACT": -1.0,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(STAGES.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(STAGES.kind),
        **{p: {"unit": "W"} for p in ("BUDGET", "P_ON", "REST", "LIMIT_W", "P_ACT")},
        "T": {"unit": "°C"},
        "T_MAX": {"unit": "°C"},
        "PCT": {"unit": "%"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: active outputs (bit mask; analog: Q1) / analog percentage
        self.mask = 0
        self.pct = 0.0
        #: temperature limit reached (latched until T_MAX - t_hyst)
        self.hot = False
        #: seconds since the last change; the wanted stage and how long it has been wanted
        self.t_change = LONG_AGO
        self.cand = -1
        self.t_cand = 0.0
        #: seconds since each output last changed; ages of the switch-ons within the hour
        self._t_out = [LONG_AGO] * len(QS)
        self._starts: list[float] = []
        self._pt: float | None = None

    def get_state(self) -> Any:
        return {
            **super().get_state(),
            "t_out": ",".join(f"{t:g}" for t in self._t_out),
            "starts": ",".join(f"{t:g}" for t in self._starts),
        }

    def set_state(self, state: Any) -> None:
        super().set_state(state)
        if not isinstance(state, dict):
            return
        try:
            t_out = [float(x) for x in str(state.get("t_out", "")).split(",") if x]
            starts = [float(x) for x in str(state.get("starts", "")).split(",") if x]
        except ValueError:
            return
        if len(t_out) == len(QS):
            self._t_out = t_out
        self._starts = [a for a in starts if 0 <= a < HOUR]

    def timer(self) -> float | None:
        return self._pt

    # --- state changes ------------------------------------------------------------------

    def _age(self, dt: float) -> None:
        self.t_change = min(self.t_change + dt, LONG_AGO)
        self._t_out = [min(t + dt, LONG_AGO) for t in self._t_out]
        self._starts = [a + dt for a in self._starts if a + dt < HOUR]

    def _set(self, mask: int, pct: float) -> None:
        changed = mask ^ self.mask
        if changed or abs(pct - self.pct) > EPS:
            self.t_change = 0.0
        for i in _bits(changed):
            self._t_out[i] = 0.0
        if mask & ~self.mask:
            self._starts.append(0.0)
        self.mask, self.pct = mask, pct
        self.cand, self.t_cand = -1, 0.0

    def _blocked(self, c: dict[str, Any], old: int, new: int) -> tuple[float, float]:
        """Wait (s) the minimum times and the switch-on limit impose on going from ``old`` to
        ``new``, and the period of the dominating one (for the timer display)."""
        waits = [(c["min_on_s"] - self._t_out[i], c["min_on_s"]) for i in _bits(old & ~new)]
        on = new & ~old
        waits += [(c["min_off_s"] - self._t_out[i], c["min_off_s"]) for i in _bits(on)]
        n_max = int(c["max_starts_h"])
        if on and n_max > 0 and len(self._starts) >= n_max:
            waits.append((HOUR - max(self._starts), HOUR))
        return max(waits, default=(0.0, 0.0))

    # --- execute ------------------------------------------------------------------------

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        dt = max(dt, 0.0)
        self._age(dt)
        self._pt = None
        n = min(max(int(c["stages"]), 1), len(QS))
        table = levels([c[f"p{i + 1}"] for i in range(n)], c["switching"])
        p_max = max(p for _, p in table)
        analog = c["mode"] == "analog"
        budget_in = num(inp, "BUDGET")
        budget = budget_in or 0.0
        raw_demand = inp.get("DEMAND")
        demand = num(inp, "DEMAND")
        #: DEMAND wired (also invalid) = demand mode; invalid demand = off
        use_demand = raw_demand is None or demand is None or demand >= 0
        force = bool(inp.get("FORCE"))
        #: §14a: power allowed while LIMIT (also for FORCE); above it the drive sheds at once
        cap = INF
        if limit_state(inp, c)[0]:  # an invalid LIMIT counts as limited (invalid_inputs)
            cap = max(budget, max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0))
        if force:
            budget = cap
        t, t_max = num(inp, "T"), num(inp, "T_MAX")
        if t is None or t_max is None:
            self.hot = True
        elif t >= t_max:
            self.hot = True
        elif t <= t_max - c["t_hyst"]:
            self.hot = False
        # a mask that is no stage any more (settings changed) is off at once
        if analog:
            self.mask &= 1
        elif self.mask not in {m for m, _ in table}:
            self._set(0, 0.0)
        # an invalid EN counts as off (invalid_inputs)
        if not enabled_state(inp, c)[0] or self.hot or (not use_demand and p_max <= 0):
            if self.mask or self.pct:
                self._set(0, 0.0)
            self.cand, self.t_cand = -1, 0.0
        elif analog:
            self._analog(c, budget, p_max, n, force, cap, use_demand, demand)
        else:
            self._steps(c, budget, table, dt, force, cap, use_demand, demand)
        if analog:
            p_cmd = self.pct / 100.0 * p_max
            stage = 1.0 if self.pct > 0 else 0.0
            pct = self.pct
        else:
            idx = next((i for i, (m, _) in enumerate(table) if m == self.mask), 0)
            p_cmd = table[idx][1]
            stage = float(idx)
            top = len(table) - 1
            pct = round(p_cmd / p_max * 100.0 if p_max > 0 else idx / top * 100.0, 1)
        p_act = num(inp, "P_ACT")
        p_on = p_cmd
        if p_act is not None and p_act >= 0:
            p_on = p_act if self.mask else 0.0
        return {
            **{q: bool(self.mask >> i & 1) for i, q in enumerate(QS)},
            "STAGE": stage,
            "PCT": pct,
            "P_ON": p_on,
            "REST": None if budget_in is None else budget_in - p_on,
        }

    def _wanted_index(
        self,
        c: dict[str, Any],
        top: int,
        cur: int,
        force: bool,
        demand: float | None,
    ) -> int:
        """Stage index the demand asks for (0..top), with the percentage hysteresis."""
        if force:
            return top
        if demand is None:
            return 0
        if c["demand_unit"] == "stage":
            return min(max(round(demand), 0), top)
        want = min(max(int(demand / 100.0 * top + 1e-9), 0), top)
        if want < cur and demand >= cur / top * 100.0 - c["hyst_pct"]:
            want = cur  # hysteresis: a small drop below the threshold keeps the stage
        return want

    def _steps(
        self,
        c: dict[str, Any],
        budget: float,
        table: list[tuple[int, float]],
        dt: float,
        force: bool,
        cap: float,
        use_demand: bool,
        demand: float | None,
    ) -> None:
        self.pct = 0.0
        cur = next(i for i, (m, _) in enumerate(table) if m == self.mask)
        p_cur = table[cur][1]
        if use_demand:
            want = self._wanted_index(c, len(table) - 1, cur, force, demand)
            while want > 0 and table[want][1] > cap + EPS:
                want -= 1  # §14a: the highest stage up to the cap
            target = table[want][0]
        else:
            # a negative budget (a load above sheds, a fast-charging car) fits stage 0 (off)
            fitting = [(m, p) for m, p in table if p <= max(min(budget, cap), 0.0) + EPS]
            best = max(p for _, p in fitting)
            target = min(
                (m for m, p in fitting if abs(p - best) < EPS),
                key=lambda m: (_changes(m, self.mask), m),
            )
            if (
                p_cur > 0
                and best <= p_cur + EPS
                and budget >= p_cur - c["hyst_w"]
                and p_cur <= cap + EPS
            ):
                target = self.mask  # hysteresis: no larger stage fits, small shortfall tolerated
        if target == self.mask:
            self.cand, self.t_cand = -1, 0.0
            return
        self.t_cand = self.t_cand + dt if target == self.cand else 0.0
        self.cand = target
        if p_cur > cap + EPS:
            self._set(target, 0.0)  # §14a: a reduction under LIMIT does not wait
            return
        new = next(i for i, (m, _) in enumerate(table) if m == target)
        up = table[new][1] > p_cur + EPS or (abs(table[new][1] - p_cur) <= EPS and new > cur)
        delay = c["up_delay_s"] if up else c["down_delay_s"]
        waits = [
            (0.0 if force else delay - self.t_cand, delay),
            (c["hold_s"] - self.t_change, c["hold_s"]),
            self._blocked(c, self.mask, target),
        ]
        left, period = max(waits)
        if left <= EPS:
            self._set(target, 0.0)
        else:
            self._pt = period
            self.schedule(left)

    def _analog(
        self,
        c: dict[str, Any],
        budget: float,
        p_max: float,
        n: int,
        force: bool,
        cap: float,
        use_demand: bool,
        demand: float | None,
    ) -> None:
        if force:
            raw = 100.0
        elif use_demand:
            if demand is None:
                raw = 0.0
            elif c["demand_unit"] == "stage":
                raw = demand / n * 100.0
            else:
                raw = demand
        else:
            raw = budget / p_max * 100.0 if p_max > 0 else 0.0
        if p_max > 0 and cap < INF:
            raw = min(raw, cap / p_max * 100.0)
        raw = min(max(raw, 0.0), 100.0)
        step = c["pct_step"]
        want = (int(raw / step + 1e-9) * step) if step > 0 else raw
        want = round(want, 3)
        if want < c["pct_min"]:
            want = 0.0
        if abs(want - self.pct) < EPS:
            return
        mask = 1 if want > 0 else 0
        if self.pct / 100.0 * p_max > cap + EPS:
            self._set(mask, want)  # §14a: at once
            return
        waits = [(c["hold_s"] - self.t_change, c["hold_s"]), self._blocked(c, self.mask, mask)]
        left, period = max(waits)
        if left <= EPS:
            self._set(mask, want)
        else:
            self._pt = period
            self.schedule(left)


#: veto hysteresis: a room / tank veto ends this far above its minimum (K)
ROOM_VETO_HYST_K = 0.3
DHW_VETO_HYST_K = 2.0
#: a gap this much longer than the time since the last execution is a stop of the plan / of
#: Home Assistant (s); the wall clock and the loop clock differ by less
WALL_GAP_S = 5.0
#: temperatures below this count as "not measured" (input sentinel −273)
_UNKNOWN_C = -200.0
_STATES = {1: "lock", 2: "normal", 3: "boost", 4: "force"}


@register("SG_READY", "energy", "SG")
class SgReady(_Daytime, CfgBlock):
    """SG Ready contacts of a heat pump from lock / boost / force requests, with hold times,
    lock limits (single lock, pause, daily budget), hard vetoes, the external (utility) lock and
    §14a dimming."""

    cfg_kind = SG_READY.kind
    retain = True

    inputs = {
        "LOCK": B,
        "BOOST": B,
        "FORCE": B,
        "EN": B,
        "COOL": B,
        "EXT_LOCK": B,
        "LIMIT": B,
        "T_ROOM": R,
        "T_DHW": R,
        "RUN": B,
        "DATA_OK": B,
        "CFG": D,
    }
    outputs = {
        "SG1": B,
        "SG2": B,
        "STATE": R,
        "LOCK_LEFT": R,
        "ROOM_OFS": R,
        "WHY": T,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {
        "LOCK": False,
        "BOOST": False,
        "FORCE": False,
        "EN": True,
        "COOL": False,
        "EXT_LOCK": False,
        "LIMIT": False,
        #: -273 = not measured (no veto check)
        "T_ROOM": -273.0,
        "T_DHW": -273.0,
        "RUN": False,
        "DATA_OK": True,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(SG_READY.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(SG_READY.kind),
        "LOCK_LEFT": {"unit": "min"},
        "ROOM_OFS": {"unit": "K"},
        "T_ROOM": {"unit": "°C"},
        "T_DHW": {"unit": "°C"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.m = sg_rules.SgMachine()
        #: local date (ordinal) of the daily lock counter
        self.day: int | None = None
        #: veto flags with hysteresis
        self._veto_room = False
        self._veto_dhw = False
        #: upper veto flags (tank / room too warm) with hysteresis
        self._warm_room = False
        self._warm_dhw = False
        #: per temperature input: last value and since when it is unchanged (frozen sensor)
        self._seen: dict[str, tuple[float, float]] = {}
        #: compressor (RUN): last value and since when
        self._run: tuple[bool, float] | None = None
        #: wall time of the last execution (retained): a stop of the plan or of Home Assistant
        #: counts into the lock, boost and pause times
        self.t_wall: float | None = None

    def get_state(self) -> Any:
        return {**super().get_state(), **{f"m_{k}": v for k, v in vars(self.m).items()}}

    def set_state(self, state: Any) -> None:
        super().set_state(state)
        if isinstance(state, dict):
            for k, cur in vars(self.m).items():
                v = state.get(f"m_{k}")
                if isinstance(cur, bool):
                    if isinstance(v, bool):
                        setattr(self.m, k, v)
                elif isinstance(v, int | float) and not isinstance(v, bool):
                    setattr(self.m, k, type(cur)(v))

    def _temp(self, inp: Inputs, port: str, now: float) -> float | None:
        """A measured temperature (None = not measured); tracks how long it is unchanged."""
        v = num(inp, port, -273.0)
        if v is None or v <= _UNKNOWN_C:
            self._seen.pop(port, None)
            return None
        old = self._seen.get(port)
        if old is None or abs(old[0] - v) > EPS:
            self._seen[port] = (v, now)
        return v

    def _safety(
        self, inp: Inputs, c: dict[str, Any], now: float
    ) -> tuple[list[str], list[str], bool, bool, list[float]]:
        """Hard vetoes against a lock (reasons), vetoes against boost / force (reasons: stale or
        invalid data, tank / room too warm), lock start blocked (minimum run), force blocked
        (minimum off) and the times when one of them may change."""
        why: list[str] = []
        warm: list[str] = []
        due: list[float] = []
        t_room = self._temp(inp, "T_ROOM", now)
        t_dhw = self._temp(inp, "T_DHW", now)
        room_min, dhw_min = float(c["room_min_c"]), float(c["dhw_min_c"])
        if t_room is None:
            self._veto_room = False
        elif t_room < room_min - EPS or (
            self._veto_room and t_room < room_min + ROOM_VETO_HYST_K - EPS
        ):
            self._veto_room = True
            why.append("veto_room")
        else:
            self._veto_room = False
        if t_dhw is None:
            self._veto_dhw = False
        elif t_dhw < dhw_min - EPS or (self._veto_dhw and t_dhw < dhw_min + DHW_VETO_HYST_K - EPS):
            self._veto_dhw = True
            why.append("veto_dhw")
        else:
            self._veto_dhw = False
        room_max, dhw_max = float(c["room_max_c"]), float(c["dhw_max_c"])
        cooling = _flag(inp.get("COOL"), False)  # a hot room is no reason against cooling boost
        if t_room is None or room_max <= 0 or cooling:
            self._warm_room = False
        elif t_room >= room_max - EPS or (
            self._warm_room and t_room > room_max - ROOM_VETO_HYST_K + EPS
        ):
            self._warm_room = True
            warm.append("veto_room_max")
        else:
            self._warm_room = False
        if t_dhw is None or dhw_max <= 0:
            self._warm_dhw = False
        elif t_dhw >= dhw_max - EPS or (self._warm_dhw and t_dhw > dhw_max - DHW_VETO_HYST_K + EPS):
            self._warm_dhw = True
            warm.append("veto_dhw_max")
        else:
            self._warm_dhw = False
        max_age = float(c["max_age_min"]) * 60.0
        if max_age > 0:
            for _, since in self._seen.values():
                if now - since >= max_age - EPS:
                    why.append("veto_stale")
                    break
                due.append(since + max_age)
        if not enabled_state(inp, c, "DATA_OK")[0]:  # an invalid DATA_OK is not "data ok"
            why.append("veto_data")
        no_start = no_force = False
        if "RUN" in self.wired_inputs and inp.get("RUN") is not None:
            run = bool(inp.get("RUN"))
            if self._run is None:
                self._run = (run, now - LONG_AGO)  # unknown since when: long ago
            elif self._run[0] != run:
                self._run = (run, now)
            since = self._run[1]
            limit = 60.0 * float(c["min_run_min" if run else "min_off_min"])
            if now - since < limit - EPS:
                if run:
                    no_start = True
                else:
                    no_force = True
                due.append(since + limit)
        stale = [w for w in why if w in ("veto_stale", "veto_data")]
        return why, stale + warm, no_start, no_force, due

    @staticmethod
    def _unsupported(r: sg_rules.SgRules, lock: bool, boost: bool, force: bool, ext: bool) -> bool:
        """A request the heat pump's states (``sg_states``) cannot show."""
        s = r.states
        return (
            ((lock or ext) and 1 not in s)
            or (force and r.use_force and 4 not in s)
            or ((boost or force) and 3 not in s)
        )

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        r = sg_rules.SgRules.from_cfg(c)
        now = self.now()
        lock, boost, force = bool(inp.get("LOCK")), bool(inp.get("BOOST")), bool(inp.get("FORCE"))
        # invalid_inputs = safe: an invalid EN counts as off (state 2), an invalid LIMIT as §14a
        # dimming and an invalid EXT_LOCK as "the utility may be locking": boost / force end,
        # no own lock is derived from either (the real lock is hardwired to the heat pump)
        en, en_bad = enabled_state(inp, c)
        limit_in, limit_bad = limit_state(inp, c)
        ext_in, ext_bad = limit_state(inp, c, "EXT_LOCK")
        ext_set = ext_in and not ext_bad
        vetoes, boost_vetoes, no_start, no_force, due = self._safety(inp, c, now)
        floor = bool(c.get("floor_heating"))
        # downtime of the plan or of Home Assistant counts into the lock, boost and pause times
        elapsed = dt
        if self.t_wall is not None and now - self.t_wall > dt + WALL_GAP_S:
            elapsed = now - self.t_wall
        self.t_wall = now
        kw = {
            "ext": ext_set,
            "veto": bool(vetoes),
            "no_start": no_start,
            "limit": limit_in,
            "no_boost": bool(boost_vetoes) or (ext_bad and ext_in),
            # floor heating: state 4 drives the flow to the heat pump's maximum (Viessmann
            # 74 °C), never set it there
            "no_force": no_force or floor,
        }
        args = (lock, boost, force, en)
        wait = self.m.step(r, elapsed, *args, **kw)
        today = cal.local(now).date()
        if self.day is not None and today.toordinal() != self.day:
            self.m.new_day()
            wait = self.m.step(r, 0.0, *args, **kw)
        self.day = today.toordinal()
        midnight = cal.at(today + timedelta(days=1), (0, 0))
        nxt = [midnight] + [t for t in due if t > now]
        if wait is not None:
            nxt.append(now + wait)
        self.wake_at(now, min(nxt))
        state = self.m.state
        # an external lock is only ever OR-ed: the own contacts show the lock as well (several
        # brands share the lock terminal with the utility signal; YAAC never releases it)
        swap = c.get("contacts") == "swapped" or c.get("swap") is True
        sg1, sg2 = sg_rules.contacts(state, swap)
        # boost / force store heat in the rooms: setpoint +K heating (−K cooling only with
        # boost_cool)
        ofs = 0.0
        if state in (3, 4):  # boost, force
            if not _flag(inp.get("COOL"), False):
                ofs = float(c["boost_room_k"])
            elif bool(c.get("boost_cool")):
                ofs = -float(c["boost_room_k"])
        reasons = ["ext_lock"] if self.m.ext or ext_set else []
        if not en:
            reasons.append("en_invalid" if en_bad else "off")
        if limit_in:
            reasons.append("limit_invalid" if limit_bad else "limit")
        if ext_bad and ext_in:
            reasons.append("ext_lock_invalid")
        if lock or self.m.ext:
            reasons += vetoes
            if no_start and state != 1:
                reasons.append("min_run")
        if boost or force:
            reasons += [w for w in boost_vetoes if w not in reasons]
        if (boost or force) and (self.m.boost_spent or self.m.force_spent):
            reasons.append("boost_max" if self.m.boost_spent else "force_max")
        if force and no_force:
            reasons.append("min_off")
        if force and floor and self.m.state != 1:
            reasons.append("floor")
        if self._unsupported(r, lock, boost, force, ext_set):
            reasons.append("unsupported")
        if c.get("lock_is_evu") is True and "EXT_LOCK" not in self.wired_inputs:
            reasons.append("evu_unwired")
        name = _STATES.get(state, "normal")
        return {
            "SG1": sg1,
            "SG2": sg2,
            "STATE": float(state),
            "LOCK_LEFT": round(self.m.lock_left_min(r), 1),
            "ROOM_OFS": ofs + 0.0,
            "WHY": f"{name} ({', '.join(reasons)})" if reasons else name,
        }


@register("ROOM_RAISE", "energy", "R+")
class RoomRaise(_Daytime):
    """Per-room setpoint raise during heat-pump boost (``SG_READY.ROOM_OFS``), applied after
    the setpoint learner, with a cap, an overheat / sun guard and a minimum boost length."""

    retain = True

    inputs = {
        "OFS": R,
        "SP": R,
        "T_ROOM": R,
        "SUN": R,
        "BOOST_H": R,
        "EN": B,
    }
    outputs = {"OUT": R, "RAISE": R, "LEARN": B, "WHY": T}
    input_defaults = {
        "OFS": 0.0,
        #: -273 / -1 = not measured / not known (no check)
        "T_ROOM": -273.0,
        "SUN": -1.0,
        "BOOST_H": -1.0,
        "EN": True,
    }
    params: ClassVar[dict[str, Any]] = {
        "room_k": 1.0,
        "room_max_c": 23.0,
        "margin_k": 0.5,
        "sun_max": 300.0,
        "min_boost_h": 2.0,
        "cool": False,
        "learn_pause_h": 3.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "OFS": {"unit": "K"},
        "SP": {"unit": "°C"},
        "T_ROOM": {"unit": "°C"},
        "BOOST_H": {"unit": "h"},
        "OUT": {"unit": "°C"},
        "RAISE": {"unit": "K"},
        "room_k": {"unit": "K", "min": 0, "max": 5},
        "room_max_c": {"unit": "°C", "min": 5, "max": 35},
        "margin_k": {"unit": "K", "min": 0, "max": 5},
        "sun_max": {"unit": "W/m²", "min": 0},
        "min_boost_h": {"unit": "h", "min": 0, "max": 24},
        "learn_pause_h": {"unit": "h", "min": 0, "max": 48},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: inside a boost block (OFS not 0) / the room takes part in this block
        self.block = False
        self.active = False
        #: why the room does not take part in the running block
        self.skip = ""
        #: clock time when the last raise ended (learner pause)
        self.ended: float | None = None

    def get_state(self) -> Any:
        return {"block": self.block, "active": self.active, "skip": self.skip, "ended": self.ended}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        self.block = state.get("block") is True
        self.active = state.get("active") is True
        self.skip = str(state.get("skip") or "")
        e = state.get("ended")
        self.ended = float(e) if isinstance(e, int | float) and not isinstance(e, bool) else None

    def _f(self, key: str) -> float:
        v = self.p.get(key)
        default = type(self).params[key]
        return float(v) if isinstance(v, int | float) and not isinstance(v, bool) else default

    def _stop(self, now: float, why: str) -> None:
        if self.active:
            self.ended = now
        self.active, self.skip = False, why

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = self.now()
        sp = num(inp, "SP")
        ofs = num(inp, "OFS", 0.0) or 0.0
        sign = 1 if ofs > EPS else -1 if ofs < -EPS else 0
        on = sign != 0 and _flag(inp.get("EN"), True)
        t_room = num(inp, "T_ROOM", -273.0)
        t_room = t_room if t_room is not None and t_room > -200.0 else None
        sun = num(inp, "SUN", -1.0)
        sun = sun if sun is not None and sun >= 0 else None
        boost_h = num(inp, "BOOST_H", -1.0)
        boost_h = boost_h if boost_h is not None and boost_h >= 0 else None
        k = max(self._f("room_k"), 0.0)
        margin = max(self._f("margin_k"), 0.0)
        sun_max = self._f("sun_max")
        sunny = sun is not None and sun_max > 0 and sun >= sun_max
        if not on or sp is None:
            self.block = False
            self._stop(now, "")
        elif not self.block:  # a boost block starts: does the room take part?
            self.block = True
            self.skip = ""
            if sign < 0 and not bool(self.p.get("cool")):
                self.skip = "cool_off"
            elif k <= 0:
                self.skip = "no_raise"
            elif boost_h is not None and boost_h < self._f("min_boost_h") - EPS:
                self.skip = "short"
            elif sunny:
                self.skip = "sun"
            elif t_room is not None and (t_room - sp) * sign >= margin - EPS:
                self.skip = "warm"
            self.active = not self.skip
        elif self.active:  # during the block: overheating or sun ends it for this block
            if sunny:
                self._stop(now, "sun")
            elif t_room is not None and (t_room - sp) * sign >= k + margin - EPS:
                self._stop(now, "warm")
        rise = 0.0
        why = self.skip if self.block else "off"
        if self.active and sp is not None:
            rise = sign * k
            if sign > 0:
                cap = max(self._f("room_max_c") - sp, 0.0)
                if rise > cap + EPS:
                    rise, why = cap, "max"
                else:
                    why = "raise"
            else:
                why = "raise"
        pause = max(self._f("learn_pause_h"), 0.0) * 3600.0
        learn = not self.active
        if learn and self.ended is not None and now < self.ended + pause - EPS:
            learn = False
            self.wake_at(now, self.ended + pause)
        return {
            "OUT": None if sp is None else round(sp + rise, 3) + 0.0,
            "RAISE": round(rise, 3) + 0.0,
            "LEARN": learn,
            "WHY": why,
        }
