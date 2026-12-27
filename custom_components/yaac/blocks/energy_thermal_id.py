"""Room time constants ``THERMAL_ID``: samples a room every 15 min, fits the room time constant
``tau`` and the floor lag ``tau_floor`` weekly (the maths is in ``engine.thermal_id``) and runs
an optional step test of the valve. Must not import homeassistant.

Sampling: the block is woken at every quarter of an hour of the wall clock. A sample holds the room
temperature at the start of the quarter and the means over the quarter of the outdoor temperature,
the irradiance and the valve level that was actually applied (``VALVE_OUT``). Missing data is a
gap (a quarter with less than half coverage). The samples are kept as dense columns
(``buffer_days``, 28 days = 2688 quarters) and are retained.

Fit: weekly (``refit_days``, daily until the first accepted fit) over the whole buffer, in an
executor thread (``Block.offload``): ``engine.thermal_id.fit_room`` (time constants by grid and
golden section, gains by constrained least squares on the simulation error, held-out weeks for the
acceptance). Only an accepted fit changes TAU / TAU_FLOOR. Acceptance: at every horizon of
``eval_h`` (default "6,12" h) the validation error beats persistence and stays under the limit of
that horizon.

Partial validity (``OK_FLOOR``): while the full fit is not accepted, a step test whose floor lag is
*identified* (``StepFit.ok``: rise, interval inside the grid, hi/lo <= 2) still sets TAU_FLOOR and
``MODEL.floor_ok``; TAU stays the default and OK / ``MODEL.ok`` stay false.

Step test: a STEP that is true (a rising edge, or already true at start) waits for a quiet
start in a night window, forces the valve to ``step_valve`` for ``step_h`` hours, then to 0
until the room peak has passed, and gives the response to ``engine.thermal_id.fit_step``
whose floor lag seeds the next refit. The request is
retained (``step_want``, ``step_done``): a restart keeps it, only a finished (or timed out /
aborted for another reason) test consumes it; STEP must go false and true again for a new one.

Schedule (``WINDOW``): a wired BOOL input (calendar ``ACTIVE``, ``TIME_WINDOW.Q``, ``SCHEDULE.Q``)
only gives the *allowed* time and replaces ``step_start`` / ``step_window_h`` (daytime included).
WINDOW alone never requests a test; the wait -> heat transition needs WINDOW true and the quiet
conditions, a running test finishes after WINDOW goes false. Requests: ``STEP`` as above (one test
per on-phase, ``step_request_d`` applies; a short pulse outside the window is kept until the next
window); with ``step_auto`` an automatic request is made when WINDOW opens, the floor lag is not
identified by a step test and the last test start is at least ``step_auto_days`` ago (never tested:
allowed). A waiting request is cancelled (``step`` result ``timeout``, reason ``window``)
when WINDOW closes after it was true at some time since the request, so an event without quiet
conditions does not run its test in a later one unasked. WINDOW unknown (None) is no window and no
edge. Without WINDOW the behaviour is the one above (``step_start``, ``step_window_h``,
``step_auto``).

Radiators / TRVs: ``actuator = setpoint`` makes the step test force a setpoint (``SP_STEP``, high
while heating, low while cooling) instead of the valve (the TRV's own two-point control then
produces the duty that is measured at ``VALVE``), and ``preset = radiator`` swaps the defaults of
the test and of the floor lag for those of a radiator (see ``RADIATOR``).

Internal heat gain: an optional ``GAIN`` input (W, e.g. the power of a PC from a smart plug) is
sampled like ``SUN``. When it is wired, measured on at least ``GAIN_MIN_COVER`` of the samples
since it first appeared and varies (std >= ``GAIN_MIN_STD_W``), the fit gets a term ``k_g``
(K per kW at steady state) and a fast term ``k_gf`` (K per kW, direct offset through its own lag
``tau_gain``, see ``engine.thermal_id``); the validation holds GAIN at its start value and fast
falls that GAIN does not explain (windows) are masked. Otherwise the fit is exactly the one
without GAIN.

The fitted model (``MODEL``, ``K_H``) is kept after the fit and retained: it feeds ``PREHEAT``.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import thermal_id as ti
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B, R, D = PortType.BOOL, PortType.REAL, PortType.DATA

#: sampling step (s)
STEP_S = 900.0
STEP_H = STEP_S / 3600.0
#: a quarter needs this share of it covered by valid values
MIN_COVER = 0.5
#: step test: samples before the step that warm up the floor filter / that the fit starts with (h)
STEP_CONTEXT_H = 16.0
STEP_PRE_H = 1.0
#: step test: no room temperature for this long aborts it (s)
STEP_LOST_S = 1800.0
#: the gain term needs the gain measured on this share of the valid samples since its first value,
#: at least ``min_days`` of them, and a standard deviation of at least this many watts
GAIN_MIN_COVER = 0.8
GAIN_MIN_STD_W = 20.0
#: a fit attempt that was not accepted yet is repeated after this many days (at most refit_days)
RETRY_DAYS = 1.0
#: a fit job that failed (no result / exception) is not started again before this many seconds
FAIL_RETRY_S = 6 * 3600.0
MODES = ("idle", "wait", "heat", "cool")
ACTUATORS = ("valve", "setpoint")
PRESETS = ("floor", "radiator")
#: ``preset = radiator``: used instead of the floor heating default of these params as long as
#: the plan leaves them at that default (a radiator warms a room with about 1 K per hour and its
#: lag is minutes, not hours)
RADIATOR: dict[str, Any] = {
    "tau_floor_default": 0.3,
    "step_h": 0.5,
    "step_max_rise_k": 1.5,
    "step_wait_h": 2.0,
    "step_min_wait_h": 0.5,
    "step_auto": False,
}


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _slope(vals: list[float]) -> float:
    """Least-squares slope (K/h) of equally spaced samples (``STEP_H`` apart)."""
    n = len(vals)
    xm, ym = (n - 1) / 2.0, sum(vals) / n
    sxx = sum((i - xm) ** 2 for i in range(n))
    sxy = sum((i - xm) * (v - ym) for i, v in enumerate(vals))
    return sxy / sxx / STEP_H if sxx > 0 else 0.0


def _round(v: float | None, nd: int) -> float | None:
    return None if v is None else round(v, nd)


def _plain_list(v: Any) -> list[float | None]:
    if not isinstance(v, list):
        return []
    return [_num(x) for x in v]


@register("THERMAL_ID", "energy", "τID")
class ThermalId(Block):
    """Learns the time constants of a heated room (room tau, floor lag) from its own history:
    samples every 15 min, refits weekly, optional step test of the valve."""

    retain = True
    handles_invalid = True
    inputs: ClassVar[dict[str, PortType]] = {
        "T_ROOM": R,
        "VALVE": R,
        "T_OUT": R,
        "SUN": R,
        "GAIN": R,
        "STEP": B,
        "WINDOW": B,
        "EN": B,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"STEP": False, "EN": True}
    outputs: ClassVar[dict[str, PortType]] = {
        "TAU": R,
        "TAU_FLOOR": R,
        "RMSE": R,
        "OK": B,
        "OK_FLOOR": B,
        "VALVE_OUT": R,
        "STEP_ACTIVE": B,
        "STATUS": D,
        "MODEL": D,
        "K_H": R,
        "SP_STEP": R,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS", "MODEL")}
    #: only set during a radiator step test: empty is normal, not invalid
    status_ignore: ClassVar[frozenset[str]] = frozenset({"SP_STEP"})
    params: ClassVar[dict[str, Any]] = {
        "refit_days": 7.0,
        "min_days": 7.0,
        "buffer_days": 28.0,
        "tau_default": 60.0,
        "tau_floor_default": 1.5,
        "step_valve": 100.0,
        "step_h": 2.0,
        "step_h_max": 5.0,
        "step_wait_h": 4.0,
        "step_min_wait_h": 1.0,
        "step_max_rise_k": 1.0,
        "step_min_c": 15.0,
        "step_start": "00:00",
        "step_window_h": 3.0,
        "step_request_d": 3.0,
        "step_auto": True,
        "step_auto_days": 7.0,
        "quiet_h": 1.0,
        "quiet_k": 0.3,
        "trend_h": 3.0,
        "trend_k_h": 0.05,
        "out_jump_k": 2.0,
        "peak_drop_k": 0.1,
        "actuator": "valve",
        "step_sp_hi": 30.0,
        "step_sp_lo": 5.0,
        "preset": "floor",
        "eval_h": "6,12",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **{p: {"unit": "°C"} for p in ("T_ROOM", "T_OUT")},
        "VALVE": {"unit": "%", "min": 0, "max": 100},
        "SUN": {"unit": "W/m²"},
        "GAIN": {"unit": "W", "min": 0},
        "VALVE_OUT": {"unit": "%"},
        "TAU": {"unit": "h"},
        "TAU_FLOOR": {"unit": "h"},
        "RMSE": {"unit": "K"},
        "K_H": {"unit": "K"},
        "SP_STEP": {"unit": "°C"},
        "actuator": {"options": list(ACTUATORS)},
        "preset": {"options": list(PRESETS)},
        "eval_h": {"desc": "validation horizons in hours, e.g. 6,12 (1..48 h each)"},
        "step_sp_hi": {"unit": "°C", "min": 10, "max": 40},
        "step_sp_lo": {"unit": "°C", "min": 4, "max": 25},
        "refit_days": {"unit": "d", "min": 1, "max": 90},
        "min_days": {"unit": "d", "min": 3, "max": 90},
        "buffer_days": {"unit": "d", "min": 7, "max": 60},
        "tau_default": {"unit": "h", "min": 1, "max": 2000},
        "tau_floor_default": {"unit": "h", "min": 0, "max": 24},
        "step_valve": {"unit": "%", "min": 0, "max": 100},
        "step_h": {"unit": "h", "min": 0.25, "max": 12},
        "step_h_max": {"unit": "h", "min": 0.25, "max": 12},
        "step_wait_h": {"unit": "h", "min": 0.25, "max": 24},
        "step_min_wait_h": {"unit": "h", "min": 0, "max": 24},
        "step_max_rise_k": {"unit": "K", "min": 0.1, "max": 5},
        "step_min_c": {"unit": "°C"},
        "step_start": {"desc": "earliest start of the step test, local HH:MM"},
        "step_window_h": {"unit": "h", "min": 0.25, "max": 24},
        "step_request_d": {"unit": "d", "min": 0.25, "max": 30},
        "step_auto": {"desc": "request one step test automatically for the first night"},
        "step_auto_days": {"unit": "d", "min": 1, "max": 90},
        "quiet_h": {"unit": "h", "min": 0.25, "max": 6},
        "quiet_k": {"unit": "K", "min": 0.05, "max": 2},
        "trend_h": {"unit": "h", "min": 1, "max": 12},
        "trend_k_h": {"unit": "K/h", "min": 0.01, "max": 1},
        "out_jump_k": {"unit": "K", "min": 0.1, "max": 20},
        "peak_drop_k": {"unit": "K", "min": 0.02, "max": 2},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        # --- retained --------------------------------------------------------------------
        #: epoch seconds of index 0 of the sample columns (None: no samples yet)
        self.t0: float | None = None
        self.c_t: list[float | None] = []  # room temperature at the start of the quarter
        self.c_out: list[float | None] = []  # means over the quarter
        self.c_sun: list[float | None] = []
        self.c_u: list[float | None] = []  # applied valve level in %
        self.c_gain: list[float | None] = []  # internal heat gain in W (None: not measured)
        self.tau: float | None = None  # last accepted fit (None: the defaults apply)
        self.tau_floor: float | None = None
        self.rmse = 0.0
        self.ok = False
        #: gains of the last accepted fit (None: no accepted fit yet / state of an older version)
        self.k_h: float | None = None
        self.k_s: float | None = None
        self.k_0: float | None = None
        self.k_g: float | None = None  # K per kW internal heat gain (None / 0: not modelled)
        #: fast direct offset per kW of the gain through its own lag (None / 0: not modelled)
        self.k_gf: float | None = None
        self.tau_gain: float | None = None
        self.gain_used = False  # the last accepted fit modelled the gain
        self.last_fit: float | None = None
        #: no new fit job before this time (a job failed); retained
        self.retry_at: float | None = None
        self.fit_info: dict[str, Any] = {}
        self.seed_floor: float | None = None
        self.seed_tau: float | None = None
        self.step_info: dict[str, Any] = {}
        #: last step-test floor lag that was identified (``StepFit.to_dict``); retained
        self.floor_step: dict[str, Any] | None = None
        self.step_mode = "idle"
        self.step_req = 0.0
        self.step_t0 = 0.0
        self.step_T0 = 0.0
        self.step_peak = 0.0
        self.step_heat_end = 0.0
        #: the automatic request of this activation was made (or skipped); retained
        self.auto_done = False
        #: end of the night window an automatic request may still start in (None: not auto)
        self.step_auto_until: float | None = None
        #: when the STEP request became true (None: STEP is false); retained, so the request
        #: expiry (``step_request_d``) survives a restart
        self.step_want: float | None = None
        #: a test ran (or ended for a reason other than a restart) for the current STEP request;
        #: STEP must go false and true again for a new one; retained
        self.step_done = False
        #: WINDOW wired: last known WINDOW; WINDOW was true since the request was made; retained
        self.win_last: bool | None = None
        self.win_seen = False
        #: start of the last test that was not aborted by a restart (None: never); retained
        self.step_last: float | None = None
        #: extra heating hours added to ``step_h`` after step tests whose rise was too small;
        #: the last such test was at the maximum; start of the last test counted; ``step_h`` and
        #: ``step_valve`` the extension was built for (all retained)
        self.step_add = 0.0
        self.step_at_max = False
        self.step_counted: float | None = None
        self.step_cfg: tuple[float, float] | None = None
        #: planned heating time of the running test (h)
        self.step_plan = 0.0
        #: WINDOW is wired (set in execute, used by the step state machine)
        self._win_wired = False
        #: state without ``auto_done`` (older version): the first activation requests nothing
        self._auto_legacy = False
        # --- not retained ----------------------------------------------------------------
        self._last_t: float | None = None
        self._iv = 0.0  # start of the running quarter
        self._t_b: float | None = None  # room temperature at its start
        self._acc: dict[str, list[float]] = {}
        self._held: tuple[float | None, ...] | None = None
        self._en_prev = False
        #: the first run after the start: a STEP false may be the input's default, not its state
        self._first = True
        self._lost: float | None = None
        self._fitting = False
        self._pending_step: dict[str, Any] | None = None
        self._dirty = True
        self._cache: dict[str, Any] | None = None
        #: counts changes of the sample columns (cache key of ``valid_days``)
        self._ver = 0
        self._vd: tuple[int, float] = (-1, 0.0)
        self._reset_acc()

    # ---------------------------------------------------------------------------- params

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        for key, m in cls.meta.items():
            if key not in cls.params or "min" not in m and "max" not in m:
                continue
            v = _num(p.get(key))
            lo, hi = m.get("min"), m.get("max")
            if v is None or (lo is not None and v < lo) or (hi is not None and v > hi):
                errors.append(f"{key}: a number from {lo} to {hi}")
        try:
            cal.parse_time(str(p.get("step_start")))
        except ValueError as err:
            errors.append(f"step_start: {err}")
        for key, options in (("actuator", ACTUATORS), ("preset", PRESETS)):
            if p.get(key) not in options:
                errors.append(f"{key}: one of {', '.join(options)}")
        if ti.parse_horizons(p.get("eval_h")) is None:
            errors.append("eval_h: hours from 1 to 48, comma separated (e.g. 6,12)")
        hi, lo = _num(p.get("step_sp_hi")), _num(p.get("step_sp_lo"))
        if hi is not None and lo is not None and hi <= lo:
            errors.append("step_sp_hi must be above step_sp_lo")
        sh, sm = _num(p.get("step_h")), _num(params.get("step_h_max"))
        if sh is not None and sm is not None and sm < sh:
            errors.append("step_h_max must not be below step_h")
        return errors

    def _f(self, key: str) -> float:
        default = float(type(self).params[key])
        v = _num(self.p.get(key))
        if v is None:
            v = default
        if v == default and self.p.get("preset") == "radiator" and key in RADIATOR:
            return float(RADIATOR[key])
        return v

    def _h_cap(self) -> float:
        """Longest planned heating time (h); a ``step_h`` above ``step_h_max`` stays valid."""
        return max(self._f("step_h"), self._f("step_h_max"))

    def _planned_h(self) -> float:
        """Planned heating time of the next test: ``step_h`` plus the extension (h)."""
        return min(self._f("step_h") + self.step_add, self._h_cap())

    def _valve_pct(self) -> float:
        return min(max(self._f("step_valve"), 0.0), 100.0)

    def _check_cfg(self) -> None:
        """Another ``step_h`` or ``step_valve`` than the extension was built for resets it."""
        cfg = (self._f("step_h"), self._valve_pct())
        if self.step_cfg != cfg:
            if self.step_cfg is not None and (self.step_add or self.step_at_max):
                self.step_add, self.step_at_max = 0.0, False
            self.step_cfg = cfg
            self._dirty = True

    def _count_step(self, info: dict[str, Any], fit: dict[str, Any] | None) -> None:
        """Take a finished test's step fit into account once: identified resets the extension,
        ``rise_small`` heats 1 h longer next time (up to ``step_h_max``)."""
        t0 = _num(info.get("t0"))
        if t0 is None or t0 == self.step_counted:
            return
        self.step_counted = t0
        self._dirty = True
        if not isinstance(fit, dict):
            return
        if fit.get("ok") is True:
            self.step_add, self.step_at_max = 0.0, False
            return
        if fit.get("reason") != "rise_small":
            return
        valve = _num(info.get("valve"))
        if valve is not None and abs(valve - self._valve_pct()) > 1e-9:
            return  # measured at another valve level than the one set now
        sh, cap = self._f("step_h"), self._h_cap()
        plan = (
            _num(info.get("test_h")) or _num(info.get("plan_h")) or _num(info.get("heat_h")) or sh
        )
        if plan >= cap - 1e-9:
            self.step_at_max = True
            self.step_add = max(cap - sh, 0.0)
        else:
            self.step_at_max = False
            self.step_add = max(min(plan + 1.0, cap) - sh, 0.0)

    def _auto_on(self) -> bool:
        v = self.p.get("step_auto")
        if v is True and self.p.get("preset") == "radiator":
            # the floor default of step_auto is true, so an explicit true cannot be told from the
            # default: the radiator preset keeps it off (STATUS "note" says so)
            return False
        return v is not False

    @property
    def _setpoint_mode(self) -> bool:
        return self.p.get("actuator") == "setpoint"

    @property
    def _max_n(self) -> int:
        return max(int(self._f("buffer_days") * 86400.0 / STEP_S), 8)

    def tau_now(self) -> float:
        return self.tau if self.tau is not None else self._f("tau_default")

    def tau_floor_now(self) -> float:
        if self.tau_floor is not None:
            return self.tau_floor
        if self.floor_step is not None:
            return float(self.floor_step["tau_floor_h"])
        return self._f("tau_floor_default")

    def _horizons(self) -> tuple[float, ...]:
        return ti.parse_horizons(self.p.get("eval_h")) or (6.0, 12.0)

    def floor_ok(self) -> bool:
        """The floor lag is known: accepted fit, or an identified step test."""
        return self.ok or self.floor_step is not None

    # ---------------------------------------------------------------------------- samples

    def _reset_acc(self) -> None:
        self._acc = {"out": [0.0, 0.0], "sun": [0.0, 0.0], "u": [0.0, 0.0], "gain": [0.0, 0.0]}

    def _acc_add(self, a: float, b: float) -> None:
        h = self._held
        if h is None or b <= a:
            return
        for key, v in (("out", h[1]), ("sun", h[2]), ("u", h[3]), ("gain", h[4])):
            if v is not None:
                self._acc[key][0] += v * (b - a)
                self._acc[key][1] += b - a

    def _mean(self, key: str) -> float | None:
        s, c = self._acc[key]
        return s / c if c >= MIN_COVER * STEP_S else None

    def _cols(self) -> tuple[list[float | None], ...]:
        return self.c_t, self.c_out, self.c_sun, self.c_u, self.c_gain

    def _append(
        self,
        ts: float,
        t: float | None,
        out: float | None,
        sun: float | None,
        u: float | None,
        gain: float | None,
    ) -> None:
        if self.t0 is None or not self.c_t:
            self.t0 = ts
            self.c_t, self.c_out, self.c_sun, self.c_u, self.c_gain = [], [], [], [], []
        idx = round((ts - self.t0) / STEP_S)
        if idx < len(self.c_t):
            return
        if idx - len(self.c_t) > self._max_n:  # long stop: start again
            self.t0 = ts
            self.c_t, self.c_out, self.c_sun, self.c_u, self.c_gain = [], [], [], [], []
            idx = 0
        for col in self._cols():
            col.extend([None] * (idx - len(col)))
        self.c_t.append(_round(t, 2))
        self.c_out.append(_round(out, 2))
        self.c_sun.append(_round(sun, 0))
        self.c_u.append(_round(u, 1))
        self.c_gain.append(_round(gain, 0))
        self._trim()
        self._dirty = True
        self._ver += 1

    def _trim(self) -> None:
        extra = len(self.c_t) - self._max_n
        if extra > 0 and self.t0 is not None:
            for col in self._cols():
                del col[:extra]
            self.t0 += extra * STEP_S

    def _sample(self, now: float) -> bool:
        """Close the quarters that ended up to ``now``; True when at least one ended."""
        if self._last_t is None:
            self._iv = math.floor(now / STEP_S) * STEP_S
            self._t_b = None
            self._last_t = now
            return False
        crossed = False
        while self._iv + STEP_S <= now + 1e-6:
            end = self._iv + STEP_S
            self._acc_add(self._last_t, end)
            self._append(
                self._iv,
                self._t_b,
                self._mean("out"),
                self._mean("sun"),
                self._mean("u"),
                self._mean("gain"),
            )
            self._reset_acc()
            self._t_b = self._held[0] if self._held is not None else None
            self._last_t, self._iv = end, end
            crossed = True
        self._acc_add(self._last_t, now)
        self._last_t = now
        return crossed

    def valid_days(self) -> float:
        """Days of complete samples in the buffer."""
        if self._vd[0] != self._ver:
            n = sum(
                1
                for t, o, s, u in zip(self.c_t, self.c_out, self.c_sun, self.c_u, strict=True)
                if t is not None and o is not None and s is not None and u is not None
            )
            self._vd = (self._ver, n * STEP_H / 24.0)
        return self._vd[1]

    # ---------------------------------------------------------------------------- step test

    def _window_end(self, now: float) -> float:
        """End of the current or next night window (the last start of an automatic request)."""
        h, m = cal.parse_time(str(self.p.get("step_start")))
        loc = cal.local(now)
        since = (loc.hour * 60 + loc.minute - (h * 60 + m)) % 1440
        w = self._f("step_window_h") * 60.0
        left = w - since if since < w else 1440.0 - since + w
        return now + left * 60.0

    def _start_block(self, now: float, t_room: float | None, win: bool | None = None) -> str | None:
        """Why a waiting test may not start now: ``window`` (outside the night window / WINDOW not
        true), ``no_data`` (room temperature or samples missing), ``unquiet`` (room moved more
        than +-``quiet_k`` within ``quiet_h``), ``outdoor`` (outdoor jump) or ``trend`` (room
        temperature slope over ``trend_h`` above ``trend_k_h``); None: start."""
        if self._win_wired:
            if win is not True:
                return "window"
        else:
            h, m = cal.parse_time(str(self.p.get("step_start")))
            loc = cal.local(now)
            minutes = (loc.hour * 60 + loc.minute - (h * 60 + m)) % 1440
            if minutes >= self._f("step_window_h") * 60.0 - 1e-6:
                return "window"
        if t_room is None:
            return "no_data"
        n = max(round(self._f("quiet_h") / STEP_H), 1)
        ts = self.c_t[-n:]
        outs = self.c_out[-n:]
        if len(ts) < n or any(v is None for v in ts) or any(v is None for v in outs):
            return "no_data"
        nt = max(round(self._f("trend_h") / STEP_H), 2)
        tr = self.c_t[-nt:]
        if len(tr) < nt or any(v is None for v in tr):
            return "no_data"
        vals = [*(v for v in ts if v is not None), t_room]
        if max(vals) - min(vals) > 2.0 * self._f("quiet_k") + 1e-9:  # within +-quiet_k of stable
            return "unquiet"
        o = [v for v in outs if v is not None]
        if max(o) - min(o) > self._f("out_jump_k") + 1e-9:
            return "outdoor"
        slope = _slope([*(v for v in tr if v is not None), t_room])
        if abs(slope) > self._f("trend_k_h") + 1e-9:
            return "trend"
        return None

    def _note_block(self, reason: str | None) -> None:
        """Show why the waiting request does not start yet (``step_info['blocked']``)."""
        if self.step_info.get("blocked") != reason:
            self.step_info = {**self.step_info, "blocked": reason}
            self._dirty = True

    def _abort(self, now: float, reason: str) -> None:
        self.step_mode = "idle"
        self.step_done = True
        self.step_last = self.step_t0
        self._lost = None
        self.step_info = {"result": "aborted", "reason": reason, "t": now}
        if reason == "overshoot" and self.step_add > 0.0:
            self.step_add, self.step_at_max = max(self.step_add - 1.0, 0.0), False
        self._dirty = True

    def _step(
        self,
        now: float,
        en: bool,
        t_room: float | None,
        crossed: bool,
        want: bool,
        win: bool | None = None,
        opened: bool = False,
    ) -> float | None:
        """The step test state machine; the valve level to force (None: pass through)."""
        mode = self.step_mode
        was_en, self._en_prev = self._en_prev, en
        if not en:
            # a real on -> off edge ends the activation (the start with EN false does not)
            if was_en and self.auto_done:
                self.auto_done = False
                self._dirty = True
        elif not self._win_wired and not self.auto_done and self._auto_on():
            self.auto_done = True
            self._dirty = True
            if self._auto_legacy:
                self._auto_legacy = False
            elif mode == "idle":
                self.step_mode, self.step_req = "wait", now
                self.step_auto_until = self._window_end(now)
                self.step_info = {"result": "waiting", "t": now, "auto": True}
                mode = "wait"
        if want and en and mode == "idle":
            # level based: a STEP that is (still) true and has no finished test requests one, also
            # after a restart (a restart-aborted test keeps the request, ``step_done`` stays false)
            self.step_mode = "wait"
            self.step_req = self.step_want if self.step_want is not None else now
            self.step_info = {"result": "waiting", "t": now}
            self.win_seen = win is True
            self._dirty = True
            mode = "wait"
        if (
            opened
            and en
            and mode == "idle"
            and self._win_wired
            and self._auto_on()
            and self.floor_step is None
            and (
                self.step_last is None
                or now - self.step_last >= self._f("step_auto_days") * 86400.0 - 1e-6
            )
        ):
            # WINDOW opened and the floor lag is not known: one automatic request for this window
            self.step_mode, self.step_req = "wait", now
            self.step_info = {"result": "waiting", "t": now, "auto": True}
            self.win_seen = True
            self._dirty = True
            mode = "wait"
        if mode != "wait" or self._win_wired:
            self.step_auto_until = None
        if mode == "wait" and self._win_wired:
            if win is True and not self.win_seen:
                self.win_seen, self._dirty = True, True
            elif win is False and self.win_seen:
                # WINDOW closed after it was true while the request was waiting: cancel it
                self.step_mode = "idle"
                self.step_done = True
                self.win_seen = False
                self.step_info = {
                    "result": "timeout",
                    "reason": "window",
                    "t": now,
                    "blocked": self.step_info.get("blocked"),
                }
                self._dirty = True
                return None
        if mode == "idle":
            return None
        if not en:
            if mode != "wait":  # a request only waits while disabled
                self._abort(now, "disabled")
            return None
        if mode == "wait":
            auto = self.step_auto_until
            win_auto = self._win_wired and self.step_info.get("auto") is True
            if not win_auto and (
                (now > auto)
                if auto is not None
                else (now - self.step_req > self._f("step_request_d") * 86400.0)
            ):
                self.step_mode = "idle"
                self.step_done = True
                self.step_auto_until = None
                self.step_info = {
                    "result": "timeout",
                    "t": now,
                    **({"auto": True} if auto else {}),
                    "blocked": self.step_info.get("blocked"),
                }
                self._dirty = True
                return None
            block = self._start_block(now, t_room, win)
            if crossed or block == "window" or self.step_info.get("blocked") in (None, "window"):
                # the quiet checks use the quarter samples: shown at each quarter, the window
                # and the first value at any time
                self._note_block(block)
            if crossed and block is None:
                assert t_room is not None  # _start_block: None means t_room is present
                self.step_mode = mode = "heat"
                self.step_t0, self.step_T0, self.step_peak = now, t_room, t_room
                self.step_plan = self._planned_h()
                self.step_info = {
                    "result": "running",
                    "t": now,
                    "t0": now,
                    "T0": t_room,
                    "plan_h": self.step_plan,
                    "valve": self._valve_pct(),
                }
                self._lost = None
                self._dirty = True
            else:
                return None
        # heat / cool: safety first
        if t_room is None:
            if self._lost is None:
                self._lost = now
            if now - self._lost > STEP_LOST_S:
                self._abort(now, "no_data")
                return None
        else:
            self._lost = None
            if t_room > self.step_T0 + self._f("step_max_rise_k") + 1e-9:
                self._abort(now, "overshoot")
                return None
            if t_room < self._f("step_min_c"):
                self._abort(now, "too_cold")
                return None
            self.step_peak = max(self.step_peak, t_room)
        valve = self._valve_pct()
        if mode == "heat":
            dur = math.ceil(self.step_plan * 3600.0 / STEP_S) * STEP_S
            if now < self.step_t0 + dur - 1e-6:
                return valve
            self.step_mode, self.step_heat_end = "cool", now
            self._dirty = True
        # cool: valve closed until the peak has passed
        waited = now - self.step_heat_end
        passed = (
            t_room is not None
            and waited >= self._f("step_min_wait_h") * 3600.0 - 1e-6
            and t_room <= self.step_peak - self._f("peak_drop_k") + 1e-9
        )
        if crossed and (passed or waited >= self._f("step_wait_h") * 3600.0 - 1e-6):
            self._finish_step(now, "peak" if passed else "max_wait")
            return None
        return 0.0

    def _finish_step(self, now: float, why: str) -> None:
        self.step_mode = "idle"
        self.step_done = True
        self.step_last = self.step_t0
        self.step_info = {
            "result": "done",
            "why": why,
            "t": now,
            "t0": self.step_t0,
            "T0": self.step_T0,
            "rise_k": round(self.step_peak - self.step_T0, 3),
            "heat_h": round((self.step_heat_end - self.step_t0) / 3600.0, 3),
            "test_h": self.step_plan,
            "valve": self._valve_pct(),
        }
        self._dirty = True
        if self.t0 is None:
            return
        i0 = max(round((self.step_t0 - STEP_CONTEXT_H * 3600.0 - self.t0) / STEP_S), 0)
        start = round((self.step_t0 - STEP_PRE_H * 3600.0 - self.t0) / STEP_S) - i0
        self._pending_step = {
            "cols": self._columns(i0),
            "start": max(start, 0),
        }

    # ---------------------------------------------------------------------------- fit

    def _gain_usable(self) -> bool:
        """The gain column is measured well enough and varies enough to be fitted."""
        first = next((i for i, v in enumerate(self.c_gain) if v is not None), None)
        if first is None:
            return False
        rows = [
            (g, o is not None and s is not None and u is not None and t is not None)
            for t, o, s, u, g in zip(
                self.c_t[first:],
                self.c_out[first:],
                self.c_sun[first:],
                self.c_u[first:],
                self.c_gain[first:],
                strict=True,
            )
        ]
        ok = [g for g, v in rows if v]
        got = [g for g in ok if g is not None]
        if not ok or len(got) < GAIN_MIN_COVER * len(ok):
            return False
        if len(got) * STEP_H / 24.0 < self._f("min_days"):
            return False
        m = sum(got) / len(got)
        std = math.sqrt(sum((g - m) ** 2 for g in got) / max(len(got) - 1, 1))
        return std >= GAIN_MIN_STD_W

    def _columns(self, i0: int = 0, i1: int | None = None) -> tuple[list[float | None], ...]:
        """Copies of the columns from ``i0`` (to ``i1``) with short gaps filled; ``u`` as 0..1;
        the last one is the gain in W."""
        t = ti.fill_gaps(self.c_t[i0:i1])
        o = ti.fill_gaps(self.c_out[i0:i1])
        s = ti.fill_gaps(self.c_sun[i0:i1])
        u = ti.fill_gaps([None if v is None else v / 100.0 for v in self.c_u[i0:i1]])
        g = ti.fill_gaps(self.c_gain[i0:i1])
        return t, o, s, u, g

    def _restore_step_refit(self) -> None:
        """Retained step result of an older version (fit without ``ok``): evaluate it once with
        the current rules when the buffer still covers it (a new fit stores ``ok``, so this does
        not repeat). Rebuilds the pending step like ``_finish_step``."""
        si = self.step_info
        fit = si.get("fit")
        t0, t = _num(si.get("t0")), _num(si.get("t"))
        if (
            si.get("result") != "done"
            or not isinstance(fit, dict)
            or "ok" in fit
            or t0 is None
            or t is None
            or self.t0 is None
            or not self.c_t
        ):
            return
        i0 = round((t0 - STEP_CONTEXT_H * 3600.0 - self.t0) / STEP_S)
        i1 = round((t - self.t0) / STEP_S)
        if i0 < 0 or i1 > len(self.c_t) or i1 <= i0:
            return
        start = round((t0 - STEP_PRE_H * 3600.0 - self.t0) / STEP_S) - i0
        self._pending_step = {"cols": self._columns(i0, i1), "start": max(start, 0)}

    def _fit_job(self, now: float, sun_wired: bool) -> None:
        """Hand the fit (and a pending step response) to ``offload``."""
        self._fitting = True
        step = self._pending_step
        self._pending_step = None
        cols = self._columns()
        use_gain = self._gain_usable()
        fixed = {} if sun_wired else {"k_s": 0.0}
        tau_hint = self.tau_now()
        seed_floor, seed_tau = self.seed_floor, self.seed_tau
        pinned = float(self.floor_step["tau_floor_h"]) if self.floor_step else None
        fi = self.fit_info  # the last fit (accepted or not) tells the fast gain term for the step
        fast = None
        if use_gain:
            kf, tg, se = _num(fi.get("k_gf")), _num(fi.get("tau_gain")), _num(fi.get("k_gf_se"))
            if kf and tg and ti.fast_gain_clear(kf, se):
                fast = (kf, tg)
        t0 = self.t0 or now
        horizons = self._horizons()
        extra_floors = ti.RADIATOR_FLOORS if self.p.get("preset") == "radiator" else ()
        floors_fine = (*ti.FLOOR_GRID_FINE, *extra_floors)

        def job() -> dict[str, Any] | None:
            try:
                return run()
            except Exception:  # noqa: BLE001 - a failed fit is retried later, not at once
                return None

        def run() -> dict[str, Any]:
            out: dict[str, Any] = {"t": now}
            sf, st = seed_floor, seed_tau
            fixed_floor = pinned
            if step is not None:
                t, o, s, u = step["cols"][:4]
                sd = ti.IdData(t, o, s, u, step_h=STEP_H, warm_h=ti.ROOM_WARM_H)
                sr = ti.fit_step(
                    sd,
                    tau_hint,
                    {"k_s": 0.0},
                    floors=floors_fine,
                    start=step["start"],
                    gain=step["cols"][4] if fast else None,
                    fast=fast,
                )
                out["step"] = sr.to_dict() if sr is not None else None
                if sr is not None and sr.ok:
                    sf = fixed_floor = sr.tau_floor_h
                    st = sr.tau_h if sr.tau_h is not None else st
            out["seed"] = [sf, st]
            t, o, s, u, gn = cols
            data = ti.IdData(
                t,
                o,
                s,
                u,
                t0=t0,
                step_h=STEP_H,
                warm_h=ti.ROOM_WARM_H,
                gain=gn if use_gain else None,
            )
            res = ti.fit_room(data, fixed, sf, st, extra_floors, horizons, fixed_floor)
            b = res.building
            v = res.validation
            hv = {
                f"{h:g}": [v.get(f"rmse_{h:g}"), v.get(f"persistence_{h:g}"), v.get(f"n_{h:g}")]
                for h in v.get("horizons", [])
            }
            if use_gain:  # the RMSE above holds the gain; with the recorded future gain, as info
                for h in v.get("horizons", []):
                    hv[f"{h:g}"].append(v.get(f"rmse_known_{h:g}"))
            out.update(
                horizons=hv,
                accepted=bool(res.accepted),
                tau=b.tau_h if b else None,
                tau_floor=b.tau_floor_h if b else None,
                k_h=b.k_h if b else None,
                k_s=b.k_s if b else None,
                k_0=b.k_0 if b else None,
                k_g=b.k_g if b else None,
                k_gf=b.k_gf if b else None,
                tau_gain=b.tau_gain_h if b else None,
                k_gf_se=res.stderr.get("k_gf"),
                masked_h=res.fit.get("masked_h"),
                falls=res.fit.get("falls"),
                gain_used=use_gain,
                rmse=res.fit.get("rmse"),
                rmse24=v.get("rmse24"),
                persistence24=v.get("persistence24"),
                hours=res.fit.get("hours"),
                warnings=list(res.warnings),
            )
            return out

        self.offload(job, self._fit_done)

    def _fit_done(self, out: dict[str, Any] | None) -> None:
        self._fitting = False
        self._dirty = True
        if out is None:
            self.ok = False
            self.fit_info = {**self.fit_info, "accepted": False, "failed": True}
            self.retry_at = cal.wall(self.clock) + FAIL_RETRY_S
            return
        self.retry_at = None
        self.last_fit = out["t"]
        step = out.get("step")
        if "step" in out:
            self.step_info = {**self.step_info, "fit": step}
            if self.step_info.get("result") == "done":
                self._count_step(self.step_info, step)
        sf, st = out.get("seed", (None, None))
        if step is not None and step.get("ok") is True:
            self.seed_floor, self.seed_tau = sf, st
            self.floor_step = dict(step)
            self.floor_step["t"] = out["t"]
        info = {
            k: out.get(k)
            for k in (
                "accepted",
                "rmse",
                "horizons",
                "hours",
                "warnings",
                "k_h",
                "gain_used",
                "k_gf",
                "tau_gain",
                "k_gf_se",
                "masked_h",
                "falls",
            )
        }
        info["t"] = out["t"]
        self.fit_info = info
        self.ok = bool(out["accepted"])
        if self.ok:
            self.tau, self.tau_floor = float(out["tau"]), float(out["tau_floor"])
            self.k_h, self.k_s, self.k_0 = (_num(out.get(k)) for k in ("k_h", "k_s", "k_0"))
            self.k_g = _num(out.get("k_g")) or 0.0
            self.k_gf = _num(out.get("k_gf")) or 0.0
            self.tau_gain = _num(out.get("tau_gain")) or 0.0
            self.gain_used = out.get("gain_used") is True
            hv = out.get("horizons") or {}
            last = hv.get(max(hv, key=float)) if hv else None
            r = last[0] if last else None
            self.rmse = float(r if r is not None else out.get("rmse") or 0.0)

    def _next_fit(self) -> float | None:
        if self.last_fit is None:
            return None
        days = (
            self._f("refit_days")
            if self.tau is not None
            else min(self._f("refit_days"), RETRY_DAYS)
        )
        return self.last_fit + days * 86400.0

    def _fit_wanted(self, now: float) -> bool:
        if self._fitting:
            return False
        if self.retry_at is not None and now < self.retry_at:
            return False
        if self._pending_step is not None:
            return True
        if self.valid_days() < self._f("min_days"):
            return False
        nxt = self._next_fit()
        return nxt is None or now >= nxt

    # ---------------------------------------------------------------------------- run

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        wired = self.wired_inputs
        en = bool(inp.get("EN"))
        t_room = _num(inp.get("T_ROOM")) if "T_ROOM" in wired else None
        valve = _num(inp.get("VALVE")) if "VALVE" in wired else None
        t_out = _num(inp.get("T_OUT")) if "T_OUT" in wired else None
        sun_wired = "SUN" in wired
        sun = _num(inp.get("SUN")) if sun_wired else 0.0
        gain = _num(inp.get("GAIN")) if "GAIN" in wired else None
        if gain is not None:
            gain = max(gain, 0.0)

        crossed = self._sample(now)
        step_in = bool(inp.get("STEP"))
        win_wired = "WINDOW" in wired
        self._win_wired = win_wired
        win: bool | None = None
        opened = False
        if win_wired:
            raw = inp.get("WINDOW")
            win = None if raw is None else bool(raw)
            if win is not None:
                opened = win and self.win_last is not True
                if win != self.win_last:
                    self.win_last, self._dirty = win, True
        if step_in:
            if self.step_want is None:
                self.step_want = now
                self._dirty = True
        elif not self._first and (self.step_want is not None or self.step_done):
            self.step_want, self.step_done = None, False
            self._dirty = True
        self._first = False
        want = step_in and not self.step_done
        self._check_cfg()
        forced = self._step(now, en, t_room, crossed, want, win, opened)
        sp_step: float | None = None
        if self._setpoint_mode:
            # the step is forced on the setpoint; the valve (the duty of the TRV) is only measured
            applied = valve
            if forced is not None:
                hi, lo = self._f("step_sp_hi"), self._f("step_sp_lo")
                sp_step = hi if self.step_mode == "heat" else lo
        else:
            applied = forced if forced is not None else valve

        self._held = (
            t_room if en else None,
            t_out if en else None,
            sun if en else None,
            applied if en else None,
            gain if en else None,
        )
        if en and self._fit_wanted(now):
            self._fit_job(now, sun_wired)

        # wake at the next quarter
        self.schedule(max(self._iv + STEP_S - now, 0.0) + 0.001)
        active = self.step_mode in ("heat", "cool")
        return {
            "TAU": self.tau_now(),
            "TAU_FLOOR": self.tau_floor_now(),
            "RMSE": self.rmse,
            "OK": self.ok,
            "OK_FLOOR": self.floor_ok(),
            "VALVE_OUT": applied,
            "STEP_ACTIVE": active,
            "STATUS": self._status(now),
            "MODEL": self.model(),
            "K_H": self.k_h,
            "SP_STEP": sp_step,
        }

    def model(self) -> dict[str, Any]:
        """The fitted room model for ``PREHEAT``: ``ok`` only with an accepted fit and all gains."""
        have = self.k_h is not None and self.k_0 is not None
        fast = (
            {"k_gf": _round(self.k_gf, 4), "tau_gain": _round(self.tau_gain or 0.0, 3)}
            if self.k_gf
            else {}
        )
        return {
            **fast,
            "tau": _round(self.tau_now(), 3),
            "tau_floor": _round(self.tau_floor_now(), 3),
            "k_h": _round(self.k_h, 4),
            "k_s": _round(self.k_s, 5),
            "k_0": _round(self.k_0, 3),
            "k_g": _round(self.k_g or 0.0, 4),
            "gain_used": self.gain_used,
            "ok": bool(self.ok and have),
            "floor_ok": self.floor_ok(),
        }

    def _status(self, now: float) -> dict[str, Any]:
        return {
            "state": self.step_mode,
            "samples": len(self.c_t),
            "days": round(self.valid_days(), 2),
            "source": "fit" if self.tau is not None else "default",
            "ok": self.ok,
            "floor_ok": self.floor_ok(),
            "fitting": self._fitting,
            "tau": self.tau_now(),
            "tau_floor": self.tau_floor_now(),
            "rmse": self.rmse,
            "last_fit": self.last_fit,
            "next_fit": self._next_fit(),
            "failed": self.fit_info.get("failed") is True,
            "retry_at": self.retry_at,
            "fit": dict(self.fit_info),
            "step": {
                **self.step_info,
                "plan_h": self.step_plan
                if self.step_mode in ("heat", "cool")
                else self._planned_h(),
                "at_max": self.step_at_max and self._planned_h() >= self._h_cap() - 1e-9,
            },
            "seed_floor": self.seed_floor,
            "seed_tau": self.seed_tau,
            "note": self._note(),
        }

    def _note(self) -> str | None:
        """Hint about a param the radiator preset overrides (plans cannot mark values explicit)."""
        if self.p.get("preset") == "radiator" and self.p.get("step_auto") is True:
            return "step_auto ignored under radiator preset (use the STEP input)"
        return None

    # ---------------------------------------------------------------------------- retain

    def get_state(self) -> Any:
        if self._dirty or self._cache is None:
            self._cache = {
                "t0": self.t0,
                "t": list(self.c_t),
                "out": list(self.c_out),
                "sun": list(self.c_sun),
                "u": list(self.c_u),
                "gain": list(self.c_gain),
                "tau": self.tau,
                "tau_floor": self.tau_floor,
                "rmse": self.rmse,
                "ok": self.ok,
                "k_h": self.k_h,
                "k_s": self.k_s,
                "k_0": self.k_0,
                "k_g": self.k_g,
                "k_gf": self.k_gf,
                "tau_gain": self.tau_gain,
                "gain_used": self.gain_used,
                "last_fit": self.last_fit,
                "retry_at": self.retry_at,
                "fit_info": dict(self.fit_info),
                "seed_floor": self.seed_floor,
                "seed_tau": self.seed_tau,
                "step_info": dict(self.step_info),
                "floor_step": dict(self.floor_step) if self.floor_step else None,
                "step": [self.step_mode, self.step_req],
                "auto_done": self.auto_done,
                "auto_until": self.step_auto_until,
                "step_want": self.step_want,
                "step_done": self.step_done,
                "win_last": self.win_last,
                "win_seen": self.win_seen,
                "step_last": self.step_last,
                "step_ext": [
                    self.step_add,
                    self.step_at_max,
                    self.step_counted,
                    list(self.step_cfg) if self.step_cfg else None,
                ],
            }
            self._dirty = False
        return self._cache

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        t0 = _num(state.get("t0"))
        cols = [_plain_list(state.get(k)) for k in ("t", "out", "sun", "u")]
        if t0 is not None and len({len(c) for c in cols}) == 1:
            self.t0 = t0
            self.c_t, self.c_out, self.c_sun, self.c_u = cols
            gcol = _plain_list(state.get("gain"))
            # state without the column (older version): not measured
            self.c_gain = gcol if len(gcol) == len(self.c_t) else [None] * len(self.c_t)
            self._trim()
        for key in ("tau", "tau_floor", "last_fit", "retry_at", "seed_floor", "seed_tau"):
            setattr(self, key, _num(state.get(key)))
        self.rmse = _num(state.get("rmse")) or 0.0
        self.ok = state.get("ok") is True
        for key in ("k_h", "k_s", "k_0", "k_g", "k_gf", "tau_gain"):
            setattr(self, key, _num(state.get(key)))
        self.gain_used = state.get("gain_used") is True
        fi = state.get("fit_info")
        if self.k_h is None and isinstance(fi, dict):  # state of an older version
            self.k_h = _num(fi.get("k_h"))
        for key, attr in (("fit_info", "fit_info"), ("step_info", "step_info")):
            v = state.get(key)
            if isinstance(v, dict):
                setattr(self, attr, v)
        fs = state.get("floor_step")
        fit = self.step_info.get("fit")
        if not isinstance(fs, dict) and isinstance(fit, dict):
            fs = fit  # derive from the retained step fit (older state)
        self.floor_step = None
        if isinstance(fs, dict) and fs.get("ok") is True:
            tf = _num(fs.get("tau_floor_h"))
            if tf is not None and 0 < tf < max(ti.FLOOR_GRID_FINE) * 0.9999:
                self.floor_step = fs
        if self.floor_step is None and (self.seed_floor or 0.0) >= max(ti.FLOOR_GRID_FINE) * 0.9999:
            self.seed_floor = None  # beyond the grid: not identified
        if self.floor_step is None and not (isinstance(fit, dict) and fit.get("ok") is True):
            # a seed without an identified step fit (older version) is not trusted
            self.seed_floor = self.seed_tau = None
        st = state.get("step")
        req = _num(st[1]) if isinstance(st, list) and len(st) == 2 else None
        if isinstance(st, list) and st and st[0] == "wait" and req is not None:
            self.step_mode, self.step_req = "wait", req  # a request survives a restart
            self.step_auto_until = _num(state.get("auto_until"))
        elif isinstance(st, list) and st and st[0] in ("heat", "cool"):
            # the valve was forced: the response has a hole now, the test does not go on
            self.step_info = {"result": "aborted", "reason": "restart"}
        self.step_want = _num(state.get("step_want"))
        self.step_done = state.get("step_done") is True
        self.auto_done = state.get("auto_done") is True
        wl = state.get("win_last")
        self.win_last = wl if isinstance(wl, bool) else None
        self.win_seen = state.get("win_seen") is True and self.step_mode == "wait"
        # last test start: retained, else derived from the step result of an older state
        sl = _num(state.get("step_last"))
        self.step_last = sl if sl is not None else _num(self.step_info.get("t0"))
        ext = state.get("step_ext")
        if isinstance(ext, list) and len(ext) == 4:
            self.step_add = max(_num(ext[0]) or 0.0, 0.0)
            self.step_at_max = ext[1] is True
            self.step_counted = _num(ext[2])
            c = ext[3]
            if isinstance(c, list) and len(c) == 2 and all(_num(x) is not None for x in c):
                self.step_cfg = (float(c[0]), float(c[1]))
        else:
            # state of an older version: a finished test with a too small rise counts once
            self.step_cfg = (self._f("step_h"), self._valve_pct())
            fit0 = self.step_info.get("fit")
            if self.step_info.get("result") == "done" and isinstance(fit0, dict) and "ok" in fit0:
                self._count_step(self.step_info, fit0)
        self._check_cfg()
        self._restore_step_refit()
        self._auto_legacy = "auto_done" not in state
        self._dirty = True
        self._ver += 1


# debug recording (engine/trace.py)
ThermalId.debug_data = {"*": "summary"}
