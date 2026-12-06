"""SHADE_LEARN: learns a shading (slat tilt) correction per sun position. No homeassistant.

A new block next to ``SETPOINT_LEARN`` (which stays as it is for heating): that learner counts
*days* over one outdoor-temperature axis, this one counts single corrections over two sun axes.

Fields: the sun's position is mapped to a field of elevation × azimuth. Elevation steps of
``elev_step`` (10°) from 0°; the last field starts at ``elev_max`` (70°) and is open-ended.
Azimuth sectors of ``az_step`` (20°) over the full circle, absolute (0° = north, clockwise),
shifted by ``az_offset``. Absolute, not relative to a facade: what a resident corrects depends on
what the sun does in front of that window (trees, the house opposite, the reveal), which is fixed
by the sun's compass direction. A learner serves one room's blinds, so a facade-relative
axis would only shift every sector by one constant; ``az_offset`` aligns a sector edge with it.

Correction = a manual change of ACT (today's correction helper, *without* the learned offset): a
change of at least ``min_dev`` that stays for ``hold_s`` is one observation, its sign the
direction, its field the one of the sun when the change was made. Several clicks in a row are
one change. A change that returns to the value before the previous change within ``undo_s``
(a trial, taken back) removes that observation instead of adding an opposite one. Observations
need EN on, ELEV and AZ valid and the sun above the horizon (ELEV ≥ 0); everything else only
moves the baseline of ACT (the daily reset of the helper at night is no correction).

Decision: each field has a signed counter: a correction "more shading" (+) adds 1, "more open"
(-) subtracts 1, so an opposite correction cancels one. As soon as the counter reaches
+``n_corr`` or -``n_corr`` (5), the field's offset moves one ``step`` that way (limit
±``max_ofs``) and the counter starts again at 0. With ``confirm`` the step is asked first
(ASK_UP / ASK_DOWN, QUESTION; YES applies, NO and SNZ1..3 snooze that field and direction and
reset its counter); one question at a time, the next ready field follows one execution after an
answer. Without ``confirm`` it applies at once. REMAIN and INFO tell how many corrections the
field of the current sun position still needs (``n_obs`` / ``n_same`` of the old 3-of-5 rule are
accepted and ignored).

Output: OFS is the learned offset at the current sun position, bilinear between the four
neighbouring field centres (azimuth wraps around). A field without data counts as 0 and is not
left out of the weights: next to unlearned fields OFS falls off towards 0, a learned value never
spreads into unknown sun positions. Above the last centre and below the first one the
elevation is held. Invalid sun: OFS holds. TABLE (DATA) holds all fields with data for
debugging and a later editor.

Retain: field offsets, counters, the open question, snoozes. An old state with observation
strings (``obs``) becomes counters (number of "+" minus number of "-"). A retained state of
``SETPOINT_LEARN`` (a curve over the sun elevation) is taken over as the start offsets of all
azimuths of a row; the param ``start_curve`` (the old CURVE_HEAT text) does the same by hand,
filling only fields without data.
"""

from __future__ import annotations

import math
from datetime import date, datetime, time
from typing import Any, ClassVar

from ..engine.calendar import SITE, local, wall
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .math_adv import interpolate, parse_points

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA

#: wake-up after local midnight, so a snooze ending is seen without an input change
_MIDNIGHT_PAD = 5.0
_EPS = 1e-6
#: most fields (elevation rows × azimuth sectors)
MAX_FIELDS = 800
MAX_CORR = 20

Field = tuple[int, int]


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _int(v: Any, default: int = 0) -> int:
    return v if isinstance(v, int) and not isinstance(v, bool) else default


def _fmt(v: float) -> str:
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class Grid:
    """The field grid: elevation rows × azimuth sectors, and the maths on it."""

    def __init__(self, elev_step: float, elev_max: float, az_step: float, az_offset: float):
        self.elev_step = elev_step
        self.elev_max = elev_max
        self.az_step = az_step
        self.az_offset = az_offset
        #: the last (open-ended) row
        self.e_last = int(math.floor(elev_max / elev_step + _EPS))
        self.n_e = self.e_last + 1
        self.n_a = max(int(round(360.0 / az_step)), 1)

    def as_list(self) -> list[float]:
        return [self.elev_step, self.elev_max, self.az_step, self.az_offset]

    def _az(self, az: float) -> float:
        return (az - self.az_offset) % 360.0

    def field(self, elev: float, az: float) -> Field:
        e = min(max(int(math.floor(elev / self.elev_step + _EPS)), 0), self.e_last)
        a = int(math.floor(self._az(az) / self.az_step + _EPS)) % self.n_a
        return e, a

    def centre(self, f: Field) -> tuple[float, float]:
        """Elevation and azimuth (0..360) of the centre of a field."""
        e, a = f
        return (
            (e + 0.5) * self.elev_step,
            (a * self.az_step + self.az_step / 2.0 + self.az_offset) % 360.0,
        )

    def weights(self, elev: float, az: float) -> list[tuple[Field, float]]:
        """The four neighbouring field centres and their bilinear weights (sum 1)."""
        p = min(max(elev / self.elev_step - 0.5, 0.0), float(self.e_last))
        e0 = min(int(math.floor(p + _EPS)), self.e_last)
        te = min(max(p - e0, 0.0), 1.0)
        e1 = min(e0 + 1, self.e_last)
        q = self._az(az) / self.az_step - 0.5
        a0r = int(math.floor(q))
        ta = q - a0r
        a0, a1 = a0r % self.n_a, (a0r + 1) % self.n_a
        out: list[tuple[Field, float]] = []
        for e, we in ((e0, 1.0 - te), (e1, te)):
            for a, wa in ((a0, 1.0 - ta), (a1, ta)):
                if we * wa > 0:
                    out.append(((e, a), we * wa))
        return out

    def interp(self, ofs: dict[Field, float], elev: float, az: float) -> float:
        """Bilinear value; a field without data counts as 0."""
        return sum(ofs.get(f, 0.0) * w for f, w in self.weights(elev, az))

    def elev_range(self, e: int) -> str:
        lo = e * self.elev_step
        if e >= self.e_last:
            return f"{_fmt(lo)}°+"
        return f"{_fmt(lo)}–{_fmt(lo + self.elev_step)}°"

    def az_range(self, a: int) -> str:
        lo = (a * self.az_step + self.az_offset) % 360.0
        hi = (lo + self.az_step) % 360.0
        return f"{_fmt(lo)}–{_fmt(hi)}°"


#: default QUESTION texts per language; {range} = where the correction applies
QUESTIONS: dict[str, str] = {
    "en": "{room}: shading at {range} permanently {step}{unit}?",
    "de": "{room}: Beschattung bei {range} dauerhaft {step}{unit}?",
}
#: {range} per language: {0} = elevation range, {1} = azimuth range
RANGES = {
    "en": "sun elevation {0}, azimuth {1}",
    "de": "Sonnenhöhe {0}, Azimut {1}",
}
#: {dir} per language: (raise, lower)
DIRS = {"en": ("raise", "lower"), "de": ("anheben", "absenken")}
#: INFO texts per language: "more" = (shading, open); {n} corrections still needed; {range}
INFO: dict[str, dict[str, Any]] = {
    "en": {
        "more": ("More shading", "More open"),
        "need": ("{dir}: {n} more correction{s} needed ({range})", "{dir}: step is due ({range})"),
        "none": "No corrections in this field yet ({range})",
        "range": "sun {0}, {1}",
        "plural": ("", "s"),
    },
    "de": {
        "more": ("Mehr beschatten", "Mehr öffnen"),
        "need": ("{dir}: noch {n} {s} nötig ({range})", "{dir}: Schritt fällig ({range})"),
        "none": "Noch keine Korrekturen in diesem Feld ({range})",
        "range": "Sonne {0}, {1}",
        "plural": ("Korrektur", "Korrekturen"),
    },
}
#: STATUS texts
STATUS = ("off", "no_sun", "night", "wait", "ask", "ok")


@register("SHADE_LEARN", "control", "SH±")
class ShadeLearn(Block):
    """Learns a shading correction (slat tilt in %) per sun position from manual corrections."""

    handles_invalid = True
    retain = True
    inputs: ClassVar[dict[str, PortType]] = {
        "ACT": R,
        "ELEV": R,
        "AZ": R,
        "EN": B,
        "YES": B,
        "NO": B,
        "SNZ1": B,
        "SNZ2": B,
        "SNZ3": B,
    }
    input_defaults: ClassVar[dict[str, Any]] = {
        "EN": True,
        "YES": False,
        "NO": False,
        "SNZ1": False,
        "SNZ2": False,
        "SNZ3": False,
    }
    outputs: ClassVar[dict[str, PortType]] = {
        "OFS": R,
        "REMAIN": R,
        "INFO": T,
        "COUNT": R,
        "FIELD": T,
        "STATUS": T,
        "ASK_UP": B,
        "ASK_DOWN": B,
        "QUESTION": T,
        "TABLE": D,
    }
    params: ClassVar[dict[str, Any]] = {
        "room": "",
        "elev_step": 10.0,
        "elev_max": 70.0,
        "az_step": 20.0,
        "az_offset": 0.0,
        "n_corr": 5,
        "step": 5.0,
        "max_ofs": 40.0,
        "min_dev": 5.0,
        "hold_s": 600.0,
        "undo_s": 3600.0,
        "confirm": True,
        "snooze_d": 14,
        "snooze1_d": 7,
        "snooze2_d": 14,
        "snooze3_d": 28,
        "start_curve": "",
        "question": "",
        "lang": "en",
        "decimal": ".",
        "unit": "%",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "elev_step": {"unit": "°", "min": 1, "max": 90, "desc": "height of an elevation field"},
        "elev_max": {"unit": "°", "min": 1, "max": 90, "desc": "start of the last, open field"},
        "az_step": {"unit": "°", "min": 1, "max": 360, "desc": "width of an azimuth sector"},
        "az_offset": {"unit": "°", "min": 0, "max": 360, "desc": "azimuth of the first edge"},
        "n_corr": {"min": 1, "max": MAX_CORR, "desc": "net corrections in one direction per step"},
        "step": {"unit": "%", "min": 0.1, "max": 100, "desc": "offset change per decision"},
        "max_ofs": {"unit": "%", "min": 0, "max": 100, "desc": "limit of a field's offset"},
        "min_dev": {"unit": "%", "min": 0.1, "desc": "smallest manual correction"},
        "hold_s": {"unit": "s", "min": 0, "desc": "correction must stay this long"},
        "undo_s": {"unit": "s", "min": 0, "desc": "taking back a correction within this time"},
        "confirm": {"desc": "ask (ASK) before a step is applied"},
        "snooze_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after NO"},
        "snooze1_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ1"},
        "snooze2_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ2"},
        "snooze3_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ3"},
        "start_curve": {"desc": "start offsets per elevation (x:y; …), only empty fields"},
        "lang": {"options": ["en", "de"], "desc": "language of the default question"},
        "decimal": {"options": [".", ","], "desc": "decimal sign in QUESTION"},
        "unit": {"desc": "unit of step in the default QUESTION text"},
    }

    #: Home Assistant sensor of an exposed port: attribute -> output port or "param:<name>"
    expose_attrs: ClassVar[dict[str, dict[str, str]]] = {
        "REMAIN": {
            "info": "INFO",
            "field": "FIELD",
            "counter": "COUNT",
            "n_corr": "param:n_corr",
        }
    }
    #: params of the former 3-of-5 rule: accepted in old plans, ignored
    _OLD_PARAMS: ClassVar[dict[str, Any]] = {"n_obs": 5, "n_same": 3}

    @classmethod
    def params_for(cls, params: dict[str, Any]) -> dict[str, Any]:
        return {**cls.params, **cls._OLD_PARAMS}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: learned offset per field (only fields with data)
        self.ofs: dict[Field, float] = {}
        #: signed correction counter per field (+ more shading, - more open), only non-zero
        self.cnt: dict[Field, int] = {}
        #: grid the offsets were last built on (None: not yet known)
        self.seen_grid: list[float] | None = None
        #: start_curve text last applied
        self.seen_start: str | None = None
        #: open question: (field, +1 raise / -1 lower)
        self.pending: tuple[Field, int] | None = None
        #: (field, sign) → first local day ordinal a question may come again
        self.snooze: dict[tuple[Field, int], int] = {}
        #: the last observation: (field, sign, time, ACT value before that change)
        self.last_obs: tuple[Field, int, float, float] | None = None
        #: last valid output (OFS holds while the sun is invalid)
        self.last_out = 0.0
        # not retained
        self._base: float | None = None
        self._cand: tuple[float, float, Field | None] | None = None  # (since, ACT, field)
        self._yes: bool | None = None
        self._no: bool | None = None
        self._snz: dict[int, bool | None] = {}

    # -- parameters --------------------------------------------------------------------
    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        for key in (
            "elev_step", "elev_max", "az_step", "az_offset", "step", "max_ofs", "min_dev",
            "hold_s", "undo_s",
        ):  # fmt: skip
            if _num(p.get(key)) is None:
                errors.append(f"{key} must be a number")
        if errors:
            return errors
        es, em = float(p["elev_step"]), float(p["elev_max"])
        az = float(p["az_step"])
        if not 0 < es <= 90:
            errors.append("elev_step must be above 0 and at most 90")
        if not 0 < em <= 90:
            errors.append("elev_max must be above 0 and at most 90")
        if not 0 < az <= 360 or abs(360.0 / az - round(360.0 / az)) > 1e-6:
            errors.append("az_step must divide 360 (e.g. 10, 15, 20, 30, 45)")
        if not errors and (
            (int(math.floor(em / es + _EPS)) + 1) * int(round(360.0 / az)) > MAX_FIELDS
        ):
            errors.append(f"at most {MAX_FIELDS} fields (elevation rows × azimuth sectors)")
        n = p.get("n_corr")
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= MAX_CORR:
            errors.append(f"n_corr must be a whole number from 1 to {MAX_CORR}")
        if float(p["step"]) <= 0:
            errors.append("step must be > 0")
        if float(p["min_dev"]) <= 0:
            errors.append("min_dev must be > 0")
        for key in ("max_ofs", "hold_s", "undo_s"):
            if float(p[key]) < 0:
                errors.append(f"{key} must be >= 0")
        if not isinstance(p.get("confirm"), bool):
            errors.append("confirm must be true or false")
        text = str(p.get("start_curve") or "").strip()
        if text:
            try:
                parse_points(text)
            except ValueError as err:
                errors.append(f"start_curve: {err}")
        if p.get("decimal") not in (".", ","):
            errors.append("decimal must be . or ,")
        if not isinstance(p.get("unit"), str):
            errors.append("unit must be a text")
        return errors

    def _confirm(self) -> bool:
        return self.p.get("confirm") is not False

    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(self.params[key])

    def _n(self) -> int:
        return min(max(_int(self.p.get("n_corr"), self.params["n_corr"]), 1), MAX_CORR)

    def _grid(self) -> Grid:
        g = Grid(*(self._f(k) for k in ("elev_step", "elev_max", "az_step", "az_offset")))
        if g.elev_step <= 0 or g.az_step <= 0 or g.n_e * g.n_a > MAX_FIELDS:
            g = Grid(
                *(float(self.params[k]) for k in ("elev_step", "elev_max", "az_step", "az_offset"))
            )
        return g

    def _limit(self, v: float) -> float:
        m = abs(self._f("max_ofs"))
        return round(min(max(v, -m), m), 3)

    def _apply_params(self) -> None:
        """The grid or the start curve changed (or the first start): taken over."""
        grid = self._grid()
        if self.seen_grid is None:
            self.seen_grid = grid.as_list()
        elif self.seen_grid != grid.as_list():
            old = Grid(*self.seen_grid)
            new: dict[Field, float] = {}
            if self.ofs:  # the learned offsets move to the new fields' centres
                for e in range(grid.n_e):
                    for a in range(grid.n_a):
                        v = self._limit(old.interp(self.ofs, *grid.centre((e, a))))
                        if abs(v) >= 0.0005:
                            new[(e, a)] = v
            self.ofs, self.cnt, self.snooze = new, {}, {}
            self.pending = self.last_obs = None
            self._cand = None
            self.seen_grid = grid.as_list()
        text = str(self.p.get("start_curve") or "").strip()
        if self.seen_start != text:
            self.seen_start = text
            if text:
                try:
                    self._fill_from_curve(parse_points(text))
                except ValueError:
                    pass  # check_params reports it

    def _fill_from_curve(self, curve: list[tuple[float, float]]) -> None:
        """Fields without data start with the curve's value at their elevation centre."""
        grid = self._grid()
        for e in range(grid.n_e):
            v = self._limit(interpolate(curve, (e + 0.5) * grid.elev_step))
            for a in range(grid.n_a):
                self.ofs.setdefault((e, a), v)

    # -- helpers -----------------------------------------------------------------------
    @staticmethod
    def _day(ts: float) -> int:
        return local(ts).date().toordinal()

    def _next_midnight(self, ts: float) -> float:
        d = date.fromordinal(self._day(ts) + 1)
        return datetime.combine(d, time(0), tzinfo=SITE.tz).timestamp() + _MIDNIGHT_PAD

    def _lang(self) -> str:
        lang = str(self.p.get("lang") or "en")
        return lang if lang in QUESTIONS else "en"

    def _range(self, f: Field) -> str:
        g = self._grid()
        return RANGES[self._lang()].format(g.elev_range(f[0]), g.az_range(f[1]))

    def _signed(self, v: float, fmt: str) -> str:
        text = fmt.format(v).replace("-", "−")
        return text.replace(".", ",") if self.p.get("decimal") == "," else text

    def _question(self) -> str:
        if self.pending is None:
            return ""
        f, sign = self.pending
        step = self._f("step") * sign
        fine = abs(step * 10 - round(step * 10)) < _EPS
        whole = abs(step - round(step)) < _EPS
        unit = str(self.p.get("unit") if self.p.get("unit") is not None else "%")
        fmt = "{:+.0f}" if whole else "{:+.1f}" if fine else "{:+.2f}"
        room = str(self.p.get("room") or "").strip() or self.id
        tpl = str(self.p.get("question") or "") or QUESTIONS[self._lang()]
        tpl = tpl.replace("{unit}", f" {unit}" if unit else "")
        tpl = tpl.replace("{room}", room).replace("{step}", self._signed(step, fmt))
        tpl = tpl.replace("{dir}", DIRS[self._lang()][0 if sign > 0 else 1])
        g = self._grid()
        tpl = tpl.replace("{elev}", g.elev_range(f[0])).replace("{az}", g.az_range(f[1]))
        return tpl.replace("{range}", self._range(f))

    def _add(self, f: Field, d: int) -> None:
        """Counter of ``f`` changes by ``d``, limited to ±n_corr; 0 is not stored."""
        n = self._n()
        v = min(max(self.cnt.get(f, 0) + d, -n), n)
        if v:
            self.cnt[f] = v
        else:
            self.cnt.pop(f, None)

    def _due(self, f: Field, sign: int) -> bool:
        return self.cnt.get(f, 0) * sign >= self._n()

    def _at_limit(self, f: Field, sign: int) -> bool:
        return self.ofs.get(f, 0.0) * sign >= abs(self._f("max_ofs")) - _EPS

    def _move(self, f: Field, sign: int) -> None:
        """One step: the field's offset moves, its counter starts again."""
        self.ofs[f] = self._limit(self.ofs.get(f, 0.0) + sign * self._f("step"))
        self.cnt.pop(f, None)
        if self.last_obs is not None and self.last_obs[0] == f:
            self.last_obs = None

    def _snoozed(self, f: Field, sign: int, today: int) -> bool:
        return today < self.snooze.get((f, sign), 0)

    def _maybe_ask(self, today: int) -> None:
        if self.pending is not None:
            return
        for f in sorted(self.cnt):
            for sign in (1, -1):
                if (
                    self._due(f, sign)
                    and not self._snoozed(f, sign, today)
                    and not self._at_limit(f, sign)
                ):
                    self.pending = (f, sign)
                    return

    # -- observations --------------------------------------------------------------------
    def _observe(self, f: Field | None, sign: int, act: float, before: float, now: float) -> None:
        """One confirmed correction: a trial that is taken back, or an observation in field
        ``f`` (None: learning was not allowed, nothing to count)."""
        undo = self._f("undo_s")
        last = self.last_obs
        if (
            last is not None
            and undo > 0
            and now - last[2] <= undo
            and sign == -last[1]
            and abs(act - last[3]) < self._f("min_dev") - _EPS
        ):
            self._add(last[0], -last[1])
            self.last_obs = None
            return
        if f is None:
            return
        self._add(f, sign)
        self.last_obs = (f, sign, now, before)
        if not self._confirm() and self._due(f, sign):
            if not self._at_limit(f, sign):
                self._move(f, sign)
            else:
                self.cnt.pop(f, None)

    # -- run ---------------------------------------------------------------------------
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        today = self._day(now)
        self._apply_params()
        grid = self._grid()
        enabled = inp.get("EN") is not False and inp.get("EN") is not None
        elev = _num(inp.get("ELEV")) if "ELEV" in self.wired_inputs else None
        az = _num(inp.get("AZ")) if "AZ" in self.wired_inputs else None
        sun_ok = elev is not None and az is not None and -90.0 <= elev <= 90.0
        day = sun_ok and elev is not None and elev >= 0.0
        learn = enabled and day

        # answers (rising edges; not at the plan start)
        yes, no = bool(inp.get("YES")), bool(inp.get("NO"))
        gap = False  # an answer was taken: ASK_UP / ASK_DOWN stay low for this execution
        days = None  # snooze length of a NO / SNZ1..3 answer (None: none arrived)
        if no and self._no is False:
            days = _int(self.p.get("snooze_d"), 14)
        for i in (1, 2, 3):
            on = bool(inp.get(f"SNZ{i}"))
            if on and self._snz.get(i) is False and days is None:
                days = _int(self.p.get(f"snooze{i}_d"), (7, 14, 28)[i - 1])
            self._snz[i] = on
        if self.pending is not None and yes and self._yes is False:
            self._move(*self.pending)
            self.pending, gap = None, True
        elif self.pending is not None and days is not None:
            f, sign = self.pending
            self.snooze = {k: v for k, v in self.snooze.items() if v > today}
            self.snooze[(f, sign)] = today + max(days, 0)
            self.cnt.pop(f, None)
            if self.last_obs is not None and self.last_obs[0] == f:
                self.last_obs = None
            self.pending, gap = None, True
        self._yes, self._no = yes, no

        # manual correction: ACT settles on a new value
        act = _num(inp.get("ACT")) if "ACT" in self.wired_inputs else None
        min_dev = abs(self._f("min_dev"))
        hold = max(self._f("hold_s"), 0.0)
        here = grid.field(elev, az) if learn and elev is not None and az is not None else None
        if act is not None:
            if self._base is None:
                self._base = act
            elif self._cand is None:
                if abs(act - self._base) >= min_dev - _EPS:
                    self._cand = (now, act, here)
            elif abs(act - self._cand[1]) > _EPS:  # changed again: the hold time starts over
                if abs(act - self._base) < min_dev - _EPS:
                    self._cand = None  # back before it was confirmed: nothing
                else:
                    self._cand = (now, act, here)
        if self._cand is not None and now >= self._cand[0] + hold - 1e-3:
            _, value, field = self._cand
            self._cand = None
            # ACT unreadable at the end of the hold time: not confirmed, dropped
            if act is not None and self._base is not None and abs(act - value) <= _EPS:
                before, self._base = self._base, act
                sign = 1 if act > before else -1
                self._observe(field if enabled else None, sign, act, before, now)

        if not self._confirm():
            self.pending = None
        elif not gap:
            self._maybe_ask(today)

        # wake-ups: confirmation of a change, local midnight, the question after an answer
        wake = self._next_midnight(now) - now
        if self._cand is not None:
            wake = min(wake, self._cand[0] + hold - now)
        if gap:
            wake = 0.0
        self.schedule(max(wake, 0.0))

        cur = grid.field(elev, az) if sun_ok and elev is not None and az is not None else None
        if cur is not None and elev is not None and az is not None:
            self.last_out = round(grid.interp(self.ofs, elev, az), 3)
        remain, info, count = self._remain(grid, cur)
        if not enabled:
            status = "off"
        elif not sun_ok:
            status = "no_sun"
        elif not day:
            status = "night"
        elif self.pending is not None:
            status = "ask"
        elif self._cand is not None:
            status = "wait"
        else:
            status = "ok"
        return {
            "OFS": self.last_out,
            "REMAIN": remain,
            "INFO": info,
            "COUNT": count,
            "FIELD": self._range(cur) if cur is not None else "",
            "STATUS": status,
            "ASK_UP": self.pending is not None and self.pending[1] > 0,
            "ASK_DOWN": self.pending is not None and self.pending[1] < 0,
            "QUESTION": self._question(),
            "TABLE": self._table(grid, here if sun_ok else None),
        }

    def _remain(self, grid: Grid, cur: Field | None) -> tuple[float, str, float]:
        """Corrections still needed in the field of the sun, the text about it, the counter."""
        n = self._n()
        if cur is None:
            return float(n), "", 0.0
        c = self.cnt.get(cur, 0)
        tx = INFO[self._lang()]
        rng = tx["range"].format(grid.elev_range(cur[0]), grid.az_range(cur[1]))
        if c == 0:
            return float(n), tx["none"].format(range=rng), 0.0
        left = max(n - abs(c), 0)
        d = tx["more"][0 if c > 0 else 1]
        if left == 0:
            text = tx["need"][1].format(dir=d, range=rng)
        else:
            s = tx["plural"][0 if left == 1 else 1]
            text = tx["need"][0].format(dir=d, n=left, s=s, range=rng)
        return float(left), text, float(c)

    def _table(self, grid: Grid, cur: Field | None) -> dict[str, Any]:
        keys = sorted({*self.ofs, *self.cnt})
        return {
            "elev_step": grid.elev_step,
            "elev_max": grid.elev_max,
            "az_step": grid.az_step,
            "az_offset": grid.az_offset,
            "n_elev": grid.n_e,
            "n_az": grid.n_a,
            "max_ofs": self._f("max_ofs"),
            "step": self._f("step"),
            "cur": list(cur) if cur is not None else None,
            "ask": [*self.pending[0], self.pending[1]] if self.pending is not None else None,
            "fields": {
                f"{e},{a}": {"ofs": self.ofs.get((e, a), 0.0), "cnt": self.cnt.get((e, a), 0)}
                for e, a in keys
            },
        }

    # -- retain ------------------------------------------------------------------------
    def get_state(self) -> Any:
        return {
            "v": 2,
            "grid": self.seen_grid,
            "start": self.seen_start,
            "ofs": {f"{e},{a}": v for (e, a), v in sorted(self.ofs.items())},
            "cnt": {f"{e},{a}": c for (e, a), c in sorted(self.cnt.items()) if c},
            "pend": [*self.pending[0], self.pending[1]] if self.pending is not None else None,
            "snz": [[e, a, s, u] for ((e, a), s), u in sorted(self.snooze.items())],
            "last": (
                [*self.last_obs[0], self.last_obs[1], self.last_obs[2], self.last_obs[3]]
                if self.last_obs is not None
                else None
            ),
            "out": self.last_out,
        }

    @staticmethod
    def _key(k: Any) -> Field | None:
        parts = str(k).split(",")
        if len(parts) == 2 and all(p.strip().lstrip("-").isdigit() for p in parts):
            e, a = int(parts[0]), int(parts[1])
            if e >= 0 and a >= 0:
                return e, a
        return None

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        if "curves" in state and "v" not in state:  # a SETPOINT_LEARN over the sun elevation
            self.seen_grid = self._grid().as_list()
            curve = state["curves"].get("heat") if isinstance(state["curves"], dict) else None
            pts = [
                (float(p[0]), float(p[1]))
                for p in curve or []
                if isinstance(p, list | tuple) and len(p) == 2 and _num(p[0]) is not None
                and _num(p[1]) is not None
            ]  # fmt: skip
            if len(pts) >= 2 and all(b[0] > a[0] for a, b in zip(pts, pts[1:], strict=False)):
                self._fill_from_curve(pts)
            return
        grid = state.get("grid")
        if isinstance(grid, list) and len(grid) == 4 and all(_num(g) is not None for g in grid):
            self.seen_grid = [float(g) for g in grid]
        start = state.get("start")
        if isinstance(start, str):
            self.seen_start = start
        self.ofs, self.cnt, self.snooze = {}, {}, {}
        ofs, obs, cnt = state.get("ofs"), state.get("obs"), state.get("cnt")
        for k, v in ofs.items() if isinstance(ofs, dict) else []:
            f = self._key(k)
            if f is not None and _num(v) is not None:
                self.ofs[f] = float(v)
        if isinstance(cnt, dict) and _int(state.get("v"), 1) >= 2:
            for k, c in cnt.items():
                f = self._key(k)
                if f is not None and _int(c) != 0:
                    self.cnt[f] = _int(c)
        else:  # v1: observation strings "+-+" become counters
            for k, s in obs.items() if isinstance(obs, dict) else []:
                f = self._key(k)
                if f is not None and isinstance(s, str) and set(s) <= {"+", "-"}:
                    c = s.count("+") - s.count("-")
                    if c:
                        self.cnt[f] = c
        pend = state.get("pend")
        self.pending = None
        if (
            isinstance(pend, list)
            and len(pend) == 3
            and all(_int(x, -99) != -99 for x in pend)
            and pend[2] in (1, -1)
            and pend[0] >= 0
            and pend[1] >= 0
        ):
            self.pending = ((pend[0], pend[1]), pend[2])
        snz = state.get("snz")
        for s in snz if isinstance(snz, list) else []:
            if isinstance(s, list) and len(s) == 4 and all(_int(x, -99) != -99 for x in s):
                self.snooze[((s[0], s[1]), 1 if s[2] > 0 else -1)] = s[3]
        last = state.get("last")
        self.last_obs = None
        if (
            isinstance(last, list)
            and len(last) == 5
            and all(_num(x) is not None for x in last)
            and last[2] in (1, -1)
        ):
            self.last_obs = (
                (int(last[0]), int(last[1])),
                int(last[2]),
                float(last[3]),
                float(last[4]),
            )
        out = _num(state.get("out"))
        self.last_out = out if out is not None else 0.0
