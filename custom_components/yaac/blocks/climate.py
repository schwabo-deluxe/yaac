"""SETPOINT_LEARN: learns a room's setpoint offset from repeated manual changes. No homeassistant.

Manual change: the thermostat's target temperature (ACT) moves *away* from the setpoint YAAC
commands (SP, the value at the output block's input) by at least ``min_dev`` and stays there for
``hold_s``. YAAC's own writes move ACT towards SP and never count; a later change of SP (the
room plan's hand pause takes over ACT, a ramp, the window setback) neither confirms nor cancels
a change that has started. Its size is ACT minus SP at its start; the outdoor temperature AT at
its start is remembered with it.

Counter: per season and AT segment (one per curve point, centred on it: the point ± ``at_step``/2,
so with points … −4, 0, 4 … the point 0 covers −2…2; below the first and above the last point the
segment of that end point; one segment without AT)
every confirmed change counts +1 (raised) or -1 (lowered); an opposite change cancels one. There
is no time window and nothing expires. Several clicks that form one held change count once.

Offset curve: the learned offset of each season (heating, cooling) is a curve over AT, points
every ``at_step`` K from ``at_min`` to ``at_max`` (linear between them, held outside). OFS is the
curve at the current AT (at the last valid AT while AT is invalid; the mean of the points before
any AT). Without AT (input not wired) every day carries no AT and the curve stays flat: the old
single offset.

Question: as soon as the counter of a segment reaches ±``n_corr``, ASK_UP (or ASK_DOWN) turns
on and QUESTION holds the text with the curve point of that segment (``question_at``, or
``question`` without AT) until YES or NO arrives. YES changes the curve of
the season by ``step`` at that AT and on one side of it (see ``bump``/``warmer_side``): heating
raise → AT and all colder points, heating lowering → AT and all warmer points, cooling mirrored;
the other side stays, blended over one segment. Every point is limited to ±``max_ofs`` (no
question when the curve at that AT is at the limit). Without AT YES changes all points. NO keeps
questions of that direction within ±``band`` K of that point (``band`` 0: ``at_step``) away
for ``snooze_d`` days
(``SNZ1``..``SNZ3``: ``snooze1_d``..``snooze3_d`` days).
``apply: local`` (e.g. a shading correction in % over the sun elevation, AT = elevation): YES
changes only the point of the question's segment (``bump_local`` at that point).
YES, NO and SNZ reset the counter of the segment. REMAIN and INFO tell how many corrections are
still needed in the segment of the current AT. Curves, counters, open question and snoozes survive
a restart (counters of the older bin scheme are dropped); an old flat offset becomes a flat curve;
the old day data and the params n_days, window_days, day_min and window_en_days are ignored.
"""

from __future__ import annotations

import math
from datetime import date, datetime, time
from typing import Any, ClassVar

from ..engine.calendar import SITE, local, wall
from ..engine.types import PortType
from .base import Block, CentralCaps, Inputs, Outputs, register
from .math_adv import MAX_POINTS, interpolate, parse_points

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA

SEASONS = ("heat", "cool")
#: wake-up after local midnight, so an ended snooze is seen without an input change
_MIDNIGHT_PAD = 5.0
_EPS = 1e-6
#: most corrections a segment may need before asking
MAX_CORR = 20
#: version of the segment keys in the retained counters (1: bins of ``band``; 2: curve points)
SEG_VERSION = 2

Curve = list[tuple[float, float]]


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _int(v: Any, default: int = 0) -> int:
    return v if isinstance(v, int) and not isinstance(v, bool) else default


def grid_points(lo: float, hi: float, step: float) -> list[float]:
    """Support points ``lo``, ``lo + step`` … ``hi`` (``hi`` always included)."""
    n = int(math.floor((hi - lo) / step + _EPS))
    xs = [round(lo + i * step, 6) for i in range(n + 1)]
    if hi - xs[-1] > _EPS:
        xs.append(round(hi, 6))
    return xs


def _value(curve: Curve, x: float) -> float:
    return interpolate(curve, x) if len(curve) > 1 else curve[0][1]


def warmer_side(season: str, sign: int) -> bool:
    """Whether a change at AT x also applies to the warmer points (else to the colder ones).

    Heating: too cold at x is at least as cold below x → a raise goes to the colder points, a
    lowering to the warmer ones; the curve falls with AT. Cooling (adaptive comfort: the wanted
    room temperature rises with AT): too cold at x (overcooled, raised) is even more so when it
    is hotter → a raise goes to the warmer points, a lowering to the colder ones; the curve rises
    with AT.
    """
    return (season == "cool") == (sign > 0)


def bump(curve: Curve, at: float | None, amount: float, warmer: bool = False) -> Curve:
    """``curve`` changed by ``amount`` at ``at`` and on one side of it (``warmer`` or colder).

    Anchor: the first point at or above ``at`` (colder side), or the last point at or below it
    (warmer side); ``at`` outside the points counts as the nearest end point. The anchor and
    every point beyond it on that side get the full ``amount``, so the curve changes by exactly
    ``amount`` at ``at`` and on the whole side; on the other side of the anchor the points stay,
    the curve blends linearly over the one segment after the anchor. Then, walking from the
    anchor along the side, a raise lifts every point to at least its neighbour towards the anchor
    (a lowering: at most), so the side never ends up below (above) the anchor's level: the curve
    stays monotonic there. ``at`` None changes every point (flat curve, old behaviour).
    """
    if at is None:
        return [(x, y + amount) for x, y in curve]
    xs = [x for x, _ in curve]
    ys = [y for _, y in curve]
    a = min(max(at, xs[0]), xs[-1])
    if warmer:
        k = max(i for i, x in enumerate(xs) if x <= a + _EPS)
        side = list(range(k, len(xs)))
    else:
        k = min(i for i, x in enumerate(xs) if x >= a - _EPS)
        side = list(range(k, -1, -1))
    pick = max if amount > 0 else min
    for n, i in enumerate(side):
        ys[i] += amount
        if n:
            ys[i] = pick(ys[i], ys[side[n - 1]])
    return list(zip(xs, ys, strict=True))


def bump_local(curve: Curve, at: float | None, amount: float) -> Curve:
    """``curve`` changed by ``amount`` at ``at`` only: the two points bracketing ``at`` share
    the change in proportion to their closeness (linear weights, normalised so the curve changes
    by exactly ``amount`` at ``at``); a point at ``at`` takes all of it, ``at`` outside the
    points counts as the nearest end point. No monotonic pass. ``at`` None changes every point.
    """
    if at is None:
        return [(x, y + amount) for x, y in curve]
    xs = [x for x, _ in curve]
    ys = [y for _, y in curve]
    a = min(max(at, xs[0]), xs[-1])
    hi = min(i for i, x in enumerate(xs) if x >= a - _EPS)
    lo = hi if xs[hi] - a <= _EPS or hi == 0 else hi - 1
    if lo == hi:
        ys[hi] += amount
    else:
        w_hi = (a - xs[lo]) / (xs[hi] - xs[lo])
        w_lo = 1.0 - w_hi
        norm = w_lo * w_lo + w_hi * w_hi
        ys[lo] += amount * w_lo / norm
        ys[hi] += amount * w_hi / norm
    return list(zip(xs, ys, strict=True))


def _fmt(v: float) -> str:
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def curve_text(curve: Curve) -> str:
    """``"-16:0; -12:0.5"`` (the INTERP ``POINTS`` format)."""
    return "; ".join(f"{_fmt(x)}:{_fmt(y)}" for x, y in curve)


#: default QUESTION texts per language: ``(without AT, with AT)``; {range}: where it applies
QUESTIONS: dict[str, tuple[str, str]] = {
    "en": (
        "{room}: setpoint permanently {step}{unit}?",
        "{room}: setpoint permanently {step}{unit} at {range}?",
    ),
    "de": (
        "{room}: Sollwert dauerhaft {step}{unit}?",
        "{room}: Sollwert dauerhaft {step}{unit}, {range}?",
    ),
}
#: {range} per language: ``(colder side, warmer side)``; {0} = the outdoor temperature
RANGES = {
    "en": ("around {0} °C outside and colder", "around {0} °C outside and warmer"),
    "de": ("außen um {0} °C und kälter", "außen um {0} °C und wärmer"),
}
#: {range} per language with ``apply: local``: {0} = AT, {1} = its unit
RANGES_LOCAL = {"en": "around {0} {1}", "de": "um {0} {1}"}
#: {dir} per language: ``(raise, lower)``
DIRS = {"en": ("raise", "lower"), "de": ("anheben", "absenken")}
#: INFO texts per language
INFO = {
    "en": {
        "warmer": "Warmer",
        "cooler": "Cooler",
        "more_1": "{dir}: 1 more correction needed{rng}",
        "more": "{dir}: {n} more corrections needed{rng}",
        "enough": "{dir}: enough corrections{rng}",
        "none": "No corrections in this range yet{rng}",
        "none_all": "No corrections yet",
        "outdoor": "outside around {at}",
        "local": "around {at}",
    },
    "de": {
        "warmer": "Wärmer",
        "cooler": "Kühler",
        "more_1": "{dir}: noch 1 Korrektur nötig{rng}",
        "more": "{dir}: noch {n} Korrekturen nötig{rng}",
        "enough": "{dir}: genug Korrekturen{rng}",
        "none": "Noch keine Korrekturen in diesem Bereich{rng}",
        "none_all": "Noch keine Korrekturen",
        "outdoor": "außen um {at}",
        "local": "um {at}",
    },
}


@register("SETPOINT_LEARN", "control", "SP±")
class SetpointLearn(Block):
    """Learns a room's setpoint offset curve over the outdoor temperature from manual changes."""

    handles_invalid = True
    retain = True
    inputs = {
        "ACT": R,
        "SP": R,
        "AT": R,
        "COOL": B,
        "EN": B,
        "YES": B,
        "NO": B,
        "SNZ1": B,
        "SNZ2": B,
        "SNZ3": B,
    }
    input_defaults = {
        "COOL": False,
        "EN": True,
        "YES": False,
        "NO": False,
        "SNZ1": False,
        "SNZ2": False,
        "SNZ3": False,
    }
    outputs = {
        "OFS": R,
        "OFS_HEAT": R,
        "OFS_COOL": R,
        "COUNT": R,
        "REMAIN": R,
        "ASK_UP": B,
        "ASK_DOWN": B,
        "QUESTION": T,
        "CURVE_HEAT": T,
        "CURVE_COOL": T,
        "INFO": T,
    }
    optional_outputs = {"ASK_DOWN": "lower"}
    #: sensor attributes when ``REMAIN`` is exposed (port name or ``param:<name>``)
    expose_attrs: ClassVar[dict[str, dict[str, str]]] = {
        "REMAIN": {"info": "INFO", "counter": "COUNT", "n_corr": "param:n_corr"}
    }
    #: the 5-of-7-days rule of older versions
    legacy_params = frozenset({"n_days", "window_days", "day_min", "window_en_days"})
    params: ClassVar[dict[str, Any]] = {
        "room": "",
        "n_corr": 5,
        "step": 0.5,
        "min_dev": 0.3,
        "hold_s": 600.0,
        "max_ofs": 2.0,
        "snooze_d": 14,
        "snooze1_d": 7,
        "snooze2_d": 14,
        "snooze3_d": 28,
        "lower": False,
        "at_min": -16.0,
        "at_max": 32.0,
        "at_step": 4.0,
        "band": 5.0,
        "ofs_heat": 0.0,
        "ofs_cool": 0.0,
        "curve_heat": "",
        "curve_cool": "",
        "question": "",
        "question_at": "",
        "lang": "en",
        "decimal": ".",
        "apply": "season",
        "unit": "K",
        "at_unit": "°C",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "n_corr": {"min": 1, "max": MAX_CORR, "desc": "corrections per AT segment"},
        "step": {"unit": "K", "min": 0.1, "max": 100, "desc": "added on YES"},
        "min_dev": {"unit": "K", "min": 0.1, "desc": "smallest manual change"},
        "hold_s": {"unit": "s", "min": 0, "desc": "change must stay this long"},
        "max_ofs": {"unit": "K", "min": 0, "max": 100, "desc": "limit of the learned offset"},
        "snooze_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after NO"},
        "snooze1_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ1"},
        "snooze2_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ2"},
        "snooze3_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after SNZ3"},
        "lower": {"desc": "also learn lowering"},
        "at_min": {"unit": "°C", "desc": "first point of the curve (outdoor temperature)"},
        "at_max": {"unit": "°C", "desc": "last point of the curve"},
        "at_step": {"unit": "K", "min": 0.5, "desc": "distance of the curve points"},
        "band": {"unit": "K", "min": 0, "desc": "snooze reach around the AT (0: at_step)"},
        "ofs_heat": {"unit": "K", "desc": "set the heating curve flat (applied when changed)"},
        "ofs_cool": {"unit": "K", "desc": "set the cooling curve flat (applied when changed)"},
        "curve_heat": {"desc": "set the heating curve x:y (applied when changed)"},
        "curve_cool": {"desc": "set the cooling curve x:y (applied when changed)"},
        "question": {"desc": "text of QUESTION without AT: {room}, {step}, {dir}; empty = by lang"},
        "question_at": {
            "desc": "QUESTION with AT: {room}, {step}, {dir}, {at}, {range}; empty = by lang"
        },
        "lang": {"options": list(QUESTIONS), "desc": "language of the default question texts"},
        "decimal": {"options": [".", ","], "desc": "decimal sign in QUESTION"},
        "apply": {
            "options": ["season", "local"],
            "desc": "YES changes one side of the curve (season) or only around the question's AT",
        },
        "unit": {"desc": "unit of step in the default QUESTION texts"},
        "at_unit": {"desc": "unit of AT in the default QUESTION texts (apply local)"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: learned offset curves per season (points sorted by x)
        self.curves: dict[str, Curve] = {}
        #: grid (at_min, at_max, at_step) the curves were last built on
        self.seen_grid: list[float] | None = None
        #: param values last applied to the curves (None: never)
        self.seen_heat: float | None = None
        self.seen_cool: float | None = None
        self.seen_curve_heat: str | None = None
        self.seen_curve_cool: str | None = None
        #: season → AT segment → [signed counter, sum of AT, number of AT values]
        self.counts: dict[str, dict[str, list[float]]] = {}
        #: last valid AT (OFS while AT is invalid)
        self.last_at: float | None = None
        #: open question: +1 raise / −1 lower / 0 none, for ``pending_season`` at ``pending_at``
        self.pending = 0
        self.pending_season = "heat"
        self.pending_at: float | None = None
        self.pending_seg = ""
        #: ``<season>_<up|down>`` → [[first day ordinal a question may come again, AT or None]]
        self.snooze: dict[str, list[list[Any]]] = {}
        # not retained: a change in progress
        self._last_act: float | None = None
        self._cand = 0
        self._cand_sp = 0.0
        self._cand_t = 0.0
        self._cand_at: float | None = None
        self._yes: bool | None = None
        self._no: bool | None = None
        self._snz: dict[int, bool | None] = {}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        n = p.get("n_corr")
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= MAX_CORR:
            errors.append(f"n_corr must be a whole number from 1 to {MAX_CORR}")
        numbers = ("step", "min_dev", "hold_s", "max_ofs", "ofs_heat", "ofs_cool")
        for key in (*numbers, "at_min", "at_max", "at_step", "band"):
            if _num(p.get(key)) is None:
                errors.append(f"{key} must be a number")
        if (_num(p.get("step")) or 0.0) <= 0:
            errors.append("step must be > 0")
        lo, hi, st = _num(p.get("at_min")), _num(p.get("at_max")), _num(p.get("at_step"))
        if lo is not None and hi is not None and st is not None:
            if hi <= lo or st <= 0:
                errors.append("at_max must be above at_min and at_step > 0")
            elif len(grid_points(lo, hi, st)) > MAX_POINTS:
                errors.append(f"at most {MAX_POINTS} curve points (at_min … at_max by at_step)")
        for key in ("curve_heat", "curve_cool"):
            text = str(p.get(key) or "").strip()
            if text:
                try:
                    parse_points(text)
                except ValueError as err:
                    errors.append(f"{key}: {err}")
        if p.get("apply") not in ("season", "local"):
            errors.append("apply must be season or local")
        for key in ("unit", "at_unit"):
            if not isinstance(p.get(key), str):
                errors.append(f"{key} must be a text")
        if p.get("decimal") not in (".", ","):
            errors.append("decimal must be . or ,")
        return errors

    # -- helpers -------------------------------------------------------------
    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(self.params[key])

    def _n(self) -> int:
        return min(max(_int(self.p.get("n_corr"), self.params["n_corr"]), 1), MAX_CORR)

    def _limit(self, v: float) -> float:
        m = abs(self._f("max_ofs"))
        return round(min(max(v, -m), m), 3)

    def _grid(self) -> list[float]:
        lo, hi, st = self._f("at_min"), self._f("at_max"), self._f("at_step")
        if hi <= lo or st <= 0 or len(grid_points(lo, hi, st)) > MAX_POINTS:
            lo, hi, st = (float(self.params[k]) for k in ("at_min", "at_max", "at_step"))
        return [lo, hi, st]

    def _flat(self, v: float) -> Curve:
        return [(x, self._limit(v)) for x in grid_points(*self._grid())]

    def _curve(self, season: str) -> Curve:
        c = self.curves.get(season)
        if not c:
            c = self.curves[season] = self._flat(0.0)
        return c

    def _set_curve(self, season: str, curve: Curve) -> None:
        self.curves[season] = [(x, self._limit(y)) for x, y in curve]

    def _at(self, at: float | None) -> float | None:
        return at if at is not None else self.last_at

    def _ofs(self, season: str, at: float | None) -> float:
        """Curve value at ``at`` (else the last AT, else the mean of the points)."""
        c = self._curve(season)
        x = self._at(at)
        v = _value(c, x) if x is not None else sum(y for _, y in c) / len(c)
        return round(v, 3)

    def _apply_params(self) -> None:
        """The grid or an offset/curve param changed (or the first start): taken over."""
        grid = self._grid()
        if self.seen_grid != grid:
            xs = grid_points(*grid)
            for season in SEASONS:
                old = self.curves.get(season)
                if old:  # the learned curve moves to the new points
                    self._set_curve(season, [(x, _value(old, x)) for x in xs])
            self._remap_counts(self.seen_grid)
            self.seen_grid = grid
        elif self.pending:
            self.pending_seg = self._seg(self.pending_at)
        for season in SEASONS:
            v = _num(self.p.get(f"ofs_{season}"))
            if v is not None and getattr(self, f"seen_{season}") != v:
                setattr(self, f"seen_{season}", v)
                self.curves[season] = self._flat(v)
            text = str(self.p.get(f"curve_{season}") or "").strip()
            if getattr(self, f"seen_curve_{season}") != text:
                setattr(self, f"seen_curve_{season}", text)
                if text:
                    try:
                        self._set_curve(season, parse_points(text))
                    except ValueError:
                        pass  # check_params reports it

    def _remap_counts(self, old: list[float] | None) -> None:
        """The grid changed: the counters move to the nearest point of the new grid.

        Each counter goes by its mean AT (else by the temperature of its old point); counters
        that fall together are summed, an unplaceable one is dropped. An open question gets its
        segment from its pending AT.
        """
        if old is not None and old != self._grid():
            xs_old = grid_points(*old)
            moved: dict[str, dict[str, list[float]]] = {}
            for season, segs in self.counts.items():
                for seg, e in segs.items():
                    if seg == "x":
                        new = "x"
                    elif e[2] > 0:
                        new = self._seg(e[1] / e[2])
                    else:
                        try:
                            new = self._seg(xs_old[int(seg)])
                        except (ValueError, IndexError):
                            continue
                    t = moved.setdefault(season, {}).setdefault(new, [0.0, 0.0, 0])
                    t[0] += e[0]
                    t[1] = round(t[1] + e[1], 3)
                    t[2] += e[2]
            self.counts = moved
        if self.pending:
            self.pending_seg = self._seg(self.pending_at)

    @staticmethod
    def _day(ts: float) -> int:
        return local(ts).date().toordinal()

    def _next_midnight(self, ts: float) -> float:
        d = date.fromordinal(self._day(ts) + 1)
        return datetime.combine(d, time(0), tzinfo=SITE.tz).timestamp() + _MIDNIGHT_PAD

    def _signed(self, v: float, fmt: str) -> str:
        text = fmt.format(v).replace("-", "−")
        return text.replace(".", ",") if self.p.get("decimal") == "," else text

    def _question(self) -> str:
        if not self.pending:
            return ""
        step = self._f("step") * self.pending
        fine = abs(step * 10 - round(step * 10)) < _EPS
        whole = abs(step - round(step)) < _EPS
        unit = str(self.p.get("unit") if self.p.get("unit") is not None else "K")
        fmt = "{:+.0f}" if whole and unit != "K" else "{:+.1f}" if fine else "{:+.2f}"
        text = self._signed(step, fmt)
        room = str(self.p.get("room") or "").strip() or self.id
        at = self.pending_at
        key = "question" if at is None else "question_at"
        lang = str(self.p.get("lang") or "en")
        lang = lang if lang in QUESTIONS else "en"
        tpl = str(self.p.get(key) or "") or QUESTIONS[lang][0 if at is None else 1]
        tpl = tpl.replace("{unit}", f" {unit}" if unit else "").replace("{room}", room)
        tpl = tpl.replace("{step}", text)
        tpl = tpl.replace("{dir}", DIRS[lang][0 if self.pending > 0 else 1])
        if at is not None:
            num = self._signed(float(round(at)) + 0.0, "{:.0f}")
            at_unit = str(self.p.get("at_unit") if self.p.get("at_unit") is not None else "°C")
            if self.p.get("apply") == "local":
                rng = RANGES_LOCAL[lang].format(num, at_unit).rstrip()
            else:
                warmer = warmer_side(self.pending_season, self.pending)
                rng = RANGES[lang][1 if warmer else 0].format(num)
            tpl = tpl.replace("{range}", rng)
            tpl = tpl.replace("{at}", num)
        return tpl

    def _near(self, a: float | None, b: float | None) -> bool:
        """Two ATs within ``band`` (0: ``at_step``) for the snooze; an unknown AT fits every AT."""
        return a is None or b is None or abs(a - b) <= self._width() + _EPS

    def _width(self) -> float:
        band = abs(self._f("band"))
        return band if band > _EPS else abs(self._f("at_step")) or 1.0

    def _seg(self, at: float | None) -> str:
        """AT segment: index of the curve point nearest to ``at`` (centred on the point, the ends
        open); one segment without AT."""
        if at is None:
            return "x"
        xs = grid_points(*self._grid())
        return str(sum(1 for a, b in zip(xs, xs[1:], strict=False) if at >= (a + b) / 2 - _EPS))

    def _seg_point(self, seg: str) -> float | None:
        """The curve point of a segment (None: no AT or a stale index)."""
        if seg == "x":
            return None
        xs = grid_points(*self._grid())
        i = int(seg)
        return xs[i] if 0 <= i < len(xs) else None

    def _entry(self, season: str, seg: str) -> list[float]:
        return self.counts.get(season, {}).get(seg) or [0.0, 0.0, 0]

    def _count(self, season: str, seg: str) -> int:
        return int(self._entry(season, seg)[0])

    def _reset(self, season: str, seg: str) -> None:
        self.counts.get(season, {}).pop(seg, None)

    def _tick(self, season: str, seg: str, sign: int, at: float | None) -> None:
        """One confirmed change: +1 raised, −1 lowered (without ``lower`` only cancels)."""
        e = list(self._entry(season, seg))
        n = int(e[0]) + sign
        if not self.p.get("lower"):
            n = max(n, 0)
        e[0] = n
        if at is not None:
            e[1], e[2] = round(e[1] + at, 3), e[2] + 1
        self.counts.setdefault(season, {})[seg] = e

    def _snoozed(self, key: str, today: int, at: float | None) -> bool:
        return any(today < s[0] and self._near(s[1], at) for s in self.snooze.get(key, []))

    def _maybe_ask(self, season: str, today: int) -> None:
        if self.pending:
            return
        n = self._n()
        ready = sorted(
            (
                (-abs(int(e[0])), seg)
                for seg, e in self.counts.get(season, {}).items()
                if abs(e[0]) >= n and (e[0] > 0 or self.p.get("lower"))
            )
        )
        for _, seg in ready:
            e = self.counts[season][seg]
            sign = 1 if e[0] > 0 else -1
            at = self._seg_point(seg)
            if self._snoozed(f"{season}_{'up' if sign > 0 else 'down'}", today, at):
                continue
            ofs = self._ofs(season, at)
            if abs(ofs + sign * self._f("step")) > abs(self._f("max_ofs")) + _EPS:
                continue  # at the limit: nothing to ask
            self.pending, self.pending_season = sign, season
            self.pending_at, self.pending_seg = at, seg
            return

    def _fmt_at(self, v: float) -> str:
        return self._signed(float(_fmt(v)), "{:g}")

    def _info(self, season: str, at: float | None) -> str:
        lang = str(self.p.get("lang") or "en")
        t = INFO[lang if lang in INFO else "en"]
        seg = self._seg(at)
        count = self._count(season, seg)
        rng = ""
        point = self._seg_point(seg)
        if point is not None:
            unit = str(self.p.get("at_unit") if self.p.get("at_unit") is not None else "°C")
            key = "local" if self.p.get("apply") == "local" else "outdoor"
            text = t[key].format(at=self._fmt_at(point))
            rng = f" ({text}{' ' + unit if unit else ''})"
        if count == 0:
            return t["none"].format(rng=rng) if point is not None else t["none_all"]
        left = self._n() - abs(count)
        word = t["warmer" if count > 0 else "cooler"]
        if left <= 0:
            return t["enough"].format(dir=word, rng=rng)
        if left == 1:
            return t["more_1"].format(dir=word, rng=rng)
        return t["more"].format(dir=word, n=left, rng=rng)

    # -- run -----------------------------------------------------------------
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        today = self._day(now)
        self._apply_params()
        season = "cool" if inp.get("COOL") else "heat"
        enabled = inp.get("EN") is not False and inp.get("EN") is not None
        at = _num(inp.get("AT")) if "AT" in self.wired_inputs else None
        if at is not None:
            self.last_at = at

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
        if self.pending and yes and self._yes is False:
            ps = self.pending_season
            amount = self.pending * self._f("step")
            if self.p.get("apply") == "local":
                raised = bump_local(self._curve(ps), self.pending_at, amount)
            else:
                raised = bump(
                    self._curve(ps), self.pending_at, amount, warmer_side(ps, self.pending)
                )
            self._set_curve(ps, raised)
            self._reset(ps, self.pending_seg)
            self.pending, gap = 0, True
        elif self.pending and days is not None:
            key = f"{self.pending_season}_{'up' if self.pending > 0 else 'down'}"
            until = today + max(days, 0)
            kept = [s for s in self.snooze.get(key, []) if s[0] > today]
            self.snooze[key] = [*kept, [until, self.pending_at]]
            self._reset(self.pending_season, self.pending_seg)
            self.pending, gap = 0, True
        self._yes, self._no = yes, no

        # manual change detection
        act, sp = _num(inp.get("ACT")), _num(inp.get("SP"))
        min_dev = abs(self._f("min_dev"))
        if not enabled:
            self._cand = 0
        elif act is not None and sp is not None:
            last = self._last_act
            if self._cand and (act - self._cand_sp) * self._cand < min_dev - _EPS:
                self._cand = 0  # changed back
            if last is not None and abs(act - last) > _EPS and not self._cand:
                dev = act - sp
                if abs(dev) >= min_dev - _EPS and (act - last) * dev > 0:  # away from SP
                    self._cand = 1 if dev > 0 else -1
                    self._cand_sp, self._cand_t, self._cand_at = sp, now, at
        if act is not None:
            self._last_act = act
        hold = max(self._f("hold_s"), 0.0)
        if self._cand and act is not None and now >= self._cand_t + hold - 1e-3:
            self._tick(season, self._seg(self._cand_at), self._cand, self._cand_at)
            self._cand = 0
        elif self._cand and now >= self._cand_t + hold - 1e-3:
            self._cand = 0  # ACT unreadable at the end of the hold time: not confirmed, dropped
        # no new question in the execution of an answer: ASK_UP / ASK_DOWN go low, so that the
        # next question (another band is ready) gives ASK a rising edge one execution later
        if not gap:
            self._maybe_ask(season, today)

        # wake-ups: confirmation of a change, local midnight, the question after an answer
        wake = self._next_midnight(now) - now
        if self._cand:
            wake = min(wake, self._cand_t + hold - now)
        if gap:
            wake = 0.0
        self.schedule(max(wake, 0.0))

        cur = self._at(at)
        count = self._count(season, self._seg(cur))
        out: Outputs = {
            "OFS": self._ofs(season, at),
            "OFS_HEAT": self._ofs("heat", at),
            "OFS_COOL": self._ofs("cool", at),
            "COUNT": float(count),
            "REMAIN": float(max(self._n() - abs(count), 0)),
            "INFO": self._info(season, cur),
            "ASK_UP": self.pending > 0,
            "QUESTION": self._question(),
            "CURVE_HEAT": curve_text(self._curve("heat")),
            "CURVE_COOL": curve_text(self._curve("cool")),
        }
        if "ASK_DOWN" in self.out_ports:
            out["ASK_DOWN"] = self.pending < 0
        return out

    def get_state(self) -> Any:
        return {
            "curves": {s: [[x, y] for x, y in c] for s, c in self.curves.items()},
            "seen_grid": self.seen_grid,
            "seen_heat": self.seen_heat,
            "seen_cool": self.seen_cool,
            "seen_curve_heat": self.seen_curve_heat,
            "seen_curve_cool": self.seen_curve_cool,
            "counts": {s: {k: list(v) for k, v in segs.items()} for s, segs in self.counts.items()},
            "last_at": self.last_at,
            "pending": self.pending,
            "pending_season": self.pending_season,
            "pending_at": self.pending_at,
            "pending_seg": self.pending_seg,
            "seg_v": SEG_VERSION,
            "snooze": {k: [list(s) for s in v] for k, v in self.snooze.items()},
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        self.curves = {}
        curves = state.get("curves")
        if isinstance(curves, dict):
            for season in SEASONS:
                pts = curves.get(season)
                if isinstance(pts, list):
                    c = [
                        (float(p[0]), float(p[1]))
                        for p in pts
                        if isinstance(p, list | tuple)
                        and len(p) == 2
                        and _num(p[0]) is not None
                        and _num(p[1]) is not None
                    ]
                    if c and all(b[0] > a[0] for a, b in zip(c, c[1:], strict=False)):
                        self.curves[season] = c
        else:  # before the curve: one flat offset per season
            for season in SEASONS:
                v = _num(state.get(f"ofs_{season}"))
                if v is not None:
                    self.curves[season] = self._flat(v)
            self.seen_grid = self._grid()
            # the curve params did not exist: the defaults are not a change
            for season in SEASONS:
                setattr(
                    self, f"seen_curve_{season}", str(self.p.get(f"curve_{season}") or "").strip()
                )
        grid = state.get("seen_grid")
        if isinstance(grid, list) and len(grid) == 3 and all(_num(g) is not None for g in grid):
            self.seen_grid = [float(g) for g in grid]
        for key in ("seen_heat", "seen_cool", "last_at", "pending_at"):
            setattr(self, key, _num(state.get(key)))
        for key in ("seen_curve_heat", "seen_curve_cool"):
            v = state.get(key)
            if isinstance(v, str):
                setattr(self, key, v)
        self.counts = {}
        counts = state.get("counts")  # the old "days" are dropped
        # counters of the bin scheme (no ``seg_v``) are dropped: their keys mean other ATs now
        if isinstance(counts, dict) and state.get("seg_v") == SEG_VERSION:
            for season in SEASONS:
                segs = counts.get(season)
                if not isinstance(segs, dict):
                    continue
                for k, v in segs.items():
                    if (
                        isinstance(v, list)
                        and len(v) == 3
                        and all(_num(x) is not None for x in v)
                        and (k == "x" or str(k).lstrip("-").isdigit())
                    ):
                        self.counts.setdefault(season, {})[str(k)] = [
                            float(int(v[0])),
                            float(v[1]),
                            int(v[2]),
                        ]
        seg = state.get("pending_seg")
        if isinstance(seg, str) and state.get("seg_v") == SEG_VERSION:
            self.pending_seg = seg
        else:  # open question of the bin scheme: its counter is gone, the segment follows its AT
            self.pending_seg = self._seg(self.pending_at)
        pending = _int(state.get("pending"))
        self.pending = 1 if pending > 0 else -1 if pending < 0 else 0
        v = state.get("pending_season")
        self.pending_season = v if v in SEASONS else "heat"
        self.snooze = {}
        snooze = state.get("snooze")
        if isinstance(snooze, dict):
            for k, v in snooze.items():
                if isinstance(v, int) and not isinstance(v, bool):  # before the curve
                    self.snooze[str(k)] = [[v, None]]
                elif isinstance(v, list):
                    self.snooze[str(k)] = [
                        [s[0], _num(s[1])]
                        for s in v
                        if isinstance(s, list) and len(s) == 2 and _int(s[0], -1) >= 0
                    ]


@register("HAND_OVERRIDE", "control", "HND")
class HandOverride(Block):
    """Manual override: a value changed by hand at the device pauses the automatic for a while."""

    handles_invalid = True
    retain = True
    #: central heating blocks (CENTRAL_HEAT) can end the manual pause (feature ``reset``): the
    #: hidden input ``_central`` carries the bus value, its command ``reset`` acts like a RST edge
    central = CentralCaps("heating", frozenset({"reset"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_central",)
    debug_kind: ClassVar[str | None] = "hand_override"
    debug_coarse: ClassVar[frozenset[str]] = frozenset({"REMAIN"})
    debug_fields: ClassVar[dict[str, dict[str, Any]]] = {
        "auto": {"kind": "line", "group": "val", "label": "Automatic value", "window_s": 5.0},
        "act": {"kind": "line", "group": "val", "label": "Actual value", "window_s": 5.0},
        "out": {"kind": "line", "group": "val", "label": "Output", "window_s": 5.0},
        "dev": {"kind": "line", "group": "dev", "label": "Deviation", "window_s": 5.0},
        "hand": {"kind": "lane", "group": "hand", "label": "Hand"},
        "frozen": {"kind": "lane", "group": "frozen", "label": "Frozen"},
        "phase": {"kind": "lane", "group": "phase", "label": "Phase"},
    }  # fmt: skip
    inputs = {"AUTO": R, "ACT": R, "EN": B, "FREEZE": B, "RST": B, "_central": D}
    input_defaults = {"EN": True, "FREEZE": False, "RST": False}
    outputs = {"OUT": R, "HAND": B, "REMAIN": R}
    params: ClassVar[dict[str, Any]] = {
        "tol": 0.3,
        "t_stable_s": 900.0,
        "t_pause_s": 14400.0,
        "end_on_auto_change": True,
        "hold_pending": True,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "tol": {"min": 0, "desc": "deviation |ACT - last OUT| above this counts"},
        "t_stable_s": {"unit": "s", "min": 1, "desc": "deviation must stay this long"},
        "t_pause_s": {"unit": "s", "min": 1, "desc": "length of the pause"},
        "REMAIN": {"unit": "min"},
    }

    # an ACT change this soon after an own change of OUT is the echo of a downstream offset
    ECHO_S = 120.0
    # AUTO must have stood away from its value at the start of the pause this long
    AUTO_SETTLE_S = 5.0

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        # retained: the pause
        self.paused = False
        self.t_start = 0.0
        self.manual = 0.0
        self.auto0 = 0.0
        # not retained
        self._en = True  # last valid EN: an invalid EN keeps the state
        self._off = 0.0  # offset applied downstream of OUT, learned from the echo
        self._out_at: float | None = None  # when OUT last changed in the pause
        self._pc: float | None = None  # since when ACT stands away from OUT + offset
        self._pc_act = 0.0
        self._auto_since: float | None = None  # since when AUTO stands away from auto0
        self._auto_val = 0.0
        self._cand: float | None = None  # since when the deviation stands
        self._hold: float | None = None  # OUT kept while the deviation is pending
        self._last_out: float | None = None  # OUT of the last run (retained)
        self._first = True  # first run after the start
        self._quiet_until: float | None = None  # ignore deviations until matched or this time
        self._freeze: bool | None = None
        self._ref: float | None = None  # ACT at the rising edge of FREEZE
        self._rst: bool | None = None
        self._c_done = 0  # id of the last central command run
        self._dbg: dict[str, Any] | None = None
        self._end_why = ""  # why the last pause ended (debug view)

    def central_status(self) -> dict[str, Any]:
        """The report to the central heating blocks: whether a manual pause is on."""
        return {"hand": self.paused}

    def _central_reset(self, raw: Any) -> bool:
        """A new central command ``reset`` (run once, never replayed)."""
        if not isinstance(raw, dict) or "reset" not in self.central_features():
            return False
        seen = raw.get("seen")
        if isinstance(seen, int) and not isinstance(seen, bool):
            self._c_done = max(self._c_done, seen)
        cmd = raw.get("cmd")
        if not isinstance(cmd, dict) or not isinstance(cmd.get("id"), int):
            return False
        if cmd["id"] <= self._c_done:
            return False
        self._c_done = cmd["id"]
        return cmd.get("kind") == "reset"

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors = []
        for key in ("tol", "t_stable_s", "t_pause_s"):
            v = _num(p.get(key))
            if v is None or v < 0:
                errors.append(f"{key} must be a number >= 0")
        if (_num(p.get("t_pause_s")) or 0.0) <= 0:
            errors.append("t_pause_s must be > 0")
        ts = _num(p.get("t_stable_s"))
        if ts is not None and 0 <= ts < 1:
            errors.append("t_stable_s must be >= 1")  # 0: every own write would count at once
        return errors

    def get_state(self) -> Any:
        # last_out: what the device should show; at a start a deviating ACT is judged against it
        last = {"last_out": self._last_out} if self._last_out is not None else {}
        if not self.paused:
            return {"paused": False, **last}
        return {
            "paused": True,
            "t_start": self.t_start,
            "manual": self.manual,
            "auto0": self.auto0,
            **last,
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        last = _num(state.get("last_out"))
        if last is not None:
            self._last_out = last
        vals = [_num(state.get(k)) for k in ("t_start", "manual", "auto0")]
        if state.get("paused") is True and None not in vals:
            self.paused = True
            self.t_start, self.manual, self.auto0 = (float(v) for v in vals if v is not None)

    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None and v >= 0 else float(type(self).params[key])

    def _track_manual(
        self,
        act: float | None,
        now: float,
        tol: float,
        t_stable: float,
        freeze: bool,
        wakes: list[float],
    ) -> None:
        """In the pause: ACT becomes the new manual value only when it leaves what the block put
        out (plus the offset learned from downstream) and stays away for t_stable_s."""
        if freeze:
            self._pc = None
            return
        if act is None:
            return  # keep the state
        assert self._out_at is not None
        if abs(act - (self.manual + self._off)) <= tol:
            self._pc = None
            return
        if self._pc is None or abs(act - self._pc_act) > tol:
            if now - self._out_at <= self.ECHO_S:
                # the answer to our own write: an offset applied after the block, not a hand
                self._off = act - self.manual
                self._pc = None
                return
            self._pc, self._pc_act = now, act
        if now - self._pc >= t_stable:
            self.manual = act - self._off
            self._out_at = now
            self._pc = None
        else:
            wakes.append(self._pc + t_stable - now)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        tol, t_stable, t_pause = self._f("tol"), self._f("t_stable_s"), self._f("t_pause_s")
        t_stable = max(t_stable, 1.0)  # plans saved with 0: every own write would count at once
        auto, act = _num(inp.get("AUTO")), _num(inp.get("ACT"))
        if inp.get("EN") is not None:  # invalid (a thermostat dropped out) keeps the last state
            self._en = inp.get("EN") is not False
        en = self._en
        freeze = en and inp.get("FREEZE") is True
        rst = inp.get("RST") is True
        rst_edge = (rst and self._rst is False) or self._central_reset(inp.get("_central"))
        self._rst = rst
        freeze_start = freeze and not self._freeze
        freeze_end = self._freeze is True and not freeze
        self._freeze = freeze
        if freeze_start:
            self._ref = act  # remembered: the plan's own setback is no manual change
        wakes: list[float] = []

        def end() -> None:
            self.paused = False
            self._cand = self._pc = self._auto_since = self._out_at = None
            self._off = 0.0
            # the device has not been written yet: ignore the deviation until ACT matched AUTO
            # once or t_stable_s passed
            self._quiet_until = now + t_stable

        if not en:
            self.paused = False
            self._cand = self._quiet_until = self._pc = self._auto_since = self._out_at = None
            self._off = 0.0
        elif self.paused:
            left = t_pause - (now - self.t_start)
            if self._out_at is None:
                self._out_at = now  # restored pause: the writer may write again
            if rst_edge or left <= 0:
                self._end_why = "reset" if rst_edge else "timeout"
                end()
            else:
                if (
                    self.p.get("end_on_auto_change") is not False
                    and auto is not None
                    and abs(auto - self.auto0) > tol
                ):
                    # a transient AUTO (restart, upstream not settled) must not end the pause
                    if self._auto_since is None or abs(auto - self._auto_val) > tol:
                        self._auto_since, self._auto_val = now, auto
                    if now - self._auto_since >= self.AUTO_SETTLE_S:
                        self._end_why = "auto_changed"
                        end()
                    else:
                        wakes.append(self._auto_since + self.AUTO_SETTLE_S - now)
                elif auto is not None:
                    self._auto_since = None
                if self.paused:
                    self._track_manual(act, now, tol, t_stable, freeze, wakes)
        elif rst_edge:
            self._cand = None
        if en and freeze_end:
            self._cand = None
            self._quiet_until = now + t_stable  # the device may still hold the setback
        if freeze_start:
            self._cand = None

        if en and not self.paused:
            seen = self._ref if freeze else act
            if freeze or seen is None:
                pass  # no new pause during FREEZE; no ACT: keep the state
            elif auto is None:
                self._cand = None
            else:
                # a hand change is a device that left what the block last sent (not an AUTO step);
                # without a last value (first start) AUTO is the reference
                ref = self._last_out if self._last_out is not None else auto
                dev = abs(seen - ref) > tol and abs(seen - auto) > tol
                if self._quiet_until is not None:
                    if not dev or now >= self._quiet_until:
                        self._quiet_until = None
                    else:
                        wakes.append(self._quiet_until - now)
                        self._cand = None
                if self._quiet_until is None:
                    if not dev:
                        self._cand = None
                    else:
                        if self._cand is None:
                            self._cand = now
                            # the value the device was last written with stays until decided;
                            # first run after a start with a retained value: the device left it
                            # while the plan was down, hold that (a pending hand change); without
                            # a retained value it is unknown whether the device value is a hand
                            # change or an old setpoint: write AUTO
                            if self._last_out is None:
                                self._hold = auto
                            else:
                                self._hold = seen if self._first else self._last_out
                        if now - self._cand >= t_stable:
                            self.paused, self.t_start = True, now
                            self._end_why = ""
                            self.manual, self.auto0 = seen, auto
                            self._cand = self._pc = self._auto_since = None
                            self._off, self._out_at = 0.0, now
                        else:
                            wakes.append(self._cand + t_stable - now)
        held = False
        if en and self.paused:
            left = t_pause - (now - self.t_start)
            wakes.append(min(left, 60.0))
            out: float | None = self.manual
            remain = round(max(left, 0.0) / 60.0, 1)
        else:
            out, remain = auto, 0.0
            if en and self._cand is not None and self._hold is not None:
                if self.p.get("hold_pending") is not False:
                    out = self._hold  # a downstream writer must not overwrite the hand value
                    held = True  # not an own value: the reference stays what was sent before
            else:
                self._hold = None
            if (
                en
                and self._cand is None
                and out is not None
                and self._last_out is not None
                and abs(out - self._last_out) > 1e-9
            ):
                # an own change (AUTO step): the device has not followed yet, no hand change
                self._quiet_until = now + t_stable
                wakes.append(t_stable)
        if out is not None and not held:  # an invalid AUTO must not drop the retained value
            self._last_out = out
        if auto is not None and act is not None:
            self._first = False  # the start is over once both values were seen
        if wakes:
            self.schedule(max(min(wakes), 0.01))
        self._dbg = {
            "auto": auto,
            "act": act,
            "out": out,
            "en": en,
            "freeze": freeze,
            "t_pause": t_pause,
            "t_stable": t_stable,
            "tol": tol,
        }
        return {"OUT": out, "HAND": self.paused, "REMAIN": remain}

    # -- debug view --
    def debug_sample(self, drain: bool = True) -> dict[str, Any] | None:
        d = self._dbg
        if d is None:
            return None
        if not d["en"]:
            phase, reason = "off", "disabled"
        elif d["freeze"]:
            phase, reason = "frozen", "freeze"
        elif self.paused:
            phase, reason = "paused", "hand"
        elif self._cand is not None:
            phase, reason = "deviating", "deviation"
        else:
            phase, reason = "auto", self._end_why
        last = self._last_out
        dev = abs(d["act"] - last) if d["act"] is not None and last is not None else None
        since = self.t_start if phase == "paused" else self._cand if phase == "deviating" else None
        until = self.t_start + d["t_pause"] if phase == "paused" else None
        fields = {
            "auto": d["auto"],
            "act": d["act"],
            "out": d["out"],
            "dev": dev,
            "hand": self.paused,
            "frozen": bool(d["freeze"]),
            "phase": phase,
        }
        state = {
            "phase": phase,
            "since": since,
            "until": until,
            "tol": d["tol"],
            "t_stable_s": d["t_stable"],
            "t_pause_s": d["t_pause"],
            "reason": reason or None,
        }
        return {"fields": fields, "state": state, "events": []}
