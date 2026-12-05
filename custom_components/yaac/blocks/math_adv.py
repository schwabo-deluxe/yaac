"""Further math: ABS (basic) and the advanced section (functions, trigonometry in degrees,
characteristic curve, dew point). A math domain error, overflow or NaN makes OUT invalid."""

from __future__ import annotations

import bisect
import functools
import math
from collections.abc import Callable
from typing import Any, cast

from ..engine.types import PortType, Value
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
ADV = "math_adv"


def _safe(fn: Callable[[], float]) -> Value:
    try:
        v = fn()
    except (ValueError, OverflowError, ZeroDivisionError):
        return None
    return v if math.isfinite(v) else None


def _f(inp: Inputs, port: str) -> float:
    return cast(float, inp[port])


class _Unary(Block):
    pure = True

    inputs = {"IN": R}
    outputs = {"OUT": R}
    fn: Callable[[float], float] = staticmethod(lambda x: x)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        x = _f(inp, "IN")
        return {"OUT": _safe(lambda: type(self).fn(x))}


class _Binary(Block):
    pure = True

    inputs = {"IN1": R, "IN2": R}
    outputs = {"OUT": R}
    fn: Callable[[float, float], float] = staticmethod(lambda a, b: a)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        a, b = _f(inp, "IN1"), _f(inp, "IN2")
        return {"OUT": _safe(lambda: type(self).fn(a, b))}


def _unary(name: str, category: str, symbol: str, fn: Callable[[float], float], doc: str) -> None:
    cls = type(name.title(), (_Unary,), {"fn": staticmethod(fn), "__doc__": doc})
    register(name, category, symbol)(cls)


def _binary(
    name: str,
    symbol: str,
    fn: Callable[[float, float], float],
    doc: str,
    commutative: bool = False,
) -> None:
    attrs = {"fn": staticmethod(fn), "__doc__": doc}
    if commutative:
        attrs["commutative"] = ("IN1", "IN2")
    cls = type(name.title(), (_Binary,), attrs)
    register(name, ADV, symbol)(cls)


def _sign(x: float) -> float:
    return float((x > 0) - (x < 0))


def _mod(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError
    return a - b * math.floor(a / b)  # result has the sign of IN2 (-1 mod 24 = 23)


_unary("ABS", "math", "|x|", abs, "Absolute value of IN.")
_unary("SIGN", ADV, "SGN", _sign, "-1, 0 or 1 by the sign of IN.")
_unary("SQRT", ADV, "√", math.sqrt, "Square root; IN < 0 -> invalid.")
_unary("EXP", ADV, "eˣ", math.exp, "e to the power of IN.")
_unary("LN", ADV, "LN", math.log, "Natural logarithm; IN <= 0 -> invalid.")
_unary("LOG10", ADV, "LOG", math.log10, "Base-10 logarithm; IN <= 0 -> invalid.")
_unary("SIN", ADV, "SIN", lambda d: math.sin(math.radians(d)), "Sine of IN in degrees.")
_unary("COS", ADV, "COS", lambda d: math.cos(math.radians(d)), "Cosine of IN in degrees.")
_binary("POW", "xʸ", math.pow, "IN1 to the power of IN2.")
_binary("MOD", "MOD", _mod, "Remainder of IN1 / IN2 with the sign of IN2; IN2 = 0 -> invalid.")
_binary("HYPOT", "HYP", math.hypot, "Vector length sqrt(IN1² + IN2²).", commutative=True)


@register("ATAN2", ADV, "ATAN2")
class Atan2(Block):
    """Angle of the vector (X, Y) in degrees 0..360 (0 = +X, 90 = +Y); (0, 0) -> invalid."""

    pure = True

    inputs = {"Y": R, "X": R}
    outputs = {"OUT": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        y, x = _f(inp, "Y"), _f(inp, "X")
        if x == 0 and y == 0:
            return {"OUT": None}
        return {"OUT": math.degrees(math.atan2(y, x)) % 360}


MAX_POINTS = 20
OUTSIDE = ("hold", "extrapolate")


def parse_points(text: str) -> list[tuple[float, float]]:
    """``"-10:60; 0:45; 15:30"`` -> [(x, y)], x strictly increasing, 2 to MAX_POINTS points."""
    pts = []
    for part in (text or "").replace("\n", ";").split(";"):
        part = part.strip()
        if not part:
            continue
        x, sep, y = part.partition(":")
        if not sep:
            raise ValueError(f"missing ':' in {part!r}")
        try:
            pt = (float(x.replace(",", ".")), float(y.replace(",", ".")))
        except ValueError:
            raise ValueError(f"not a number in {part!r}") from None
        if not all(math.isfinite(v) for v in pt):
            raise ValueError(f"not a finite number in {part!r}")
        pts.append(pt)
    if len(pts) < 2:
        raise ValueError("at least 2 points x:y needed")
    if len(pts) > MAX_POINTS:
        raise ValueError(f"at most {MAX_POINTS} points x:y allowed, got {len(pts)}")
    if any(b[0] <= a[0] for a, b in zip(pts, pts[1:], strict=False)):
        raise ValueError("x values must increase")
    return pts


def interpolate(pts: list[tuple[float, float]], x: float, extrapolate: bool = False) -> float:
    """Piecewise linear through ``pts``; outside hold the end value or continue the end segment."""
    if x <= pts[0][0] and not extrapolate:
        return pts[0][1]
    if x >= pts[-1][0] and not extrapolate:
        return pts[-1][1]
    if x <= pts[0][0]:
        (x0, y0), (x1, y1) = pts[0], pts[1]
    elif x >= pts[-1][0]:
        (x0, y0), (x1, y1) = pts[-2], pts[-1]
    else:
        i = bisect.bisect_left([p[0] for p in pts], x)
        (x0, y0), (x1, y1) = pts[i - 1], pts[i]
    return y0 + (y1 - y0) * (x - x0) / (x1 - x0)


@register("INTERP", ADV, "INTERP")
class Interp(Block):
    """Characteristic curve: linear between 2 to 20 points x:y (e.g. heating curve).

    Outside the points OUT holds the first/last value (``OUTSIDE`` = hold) or continues
    the first/last segment (extrapolate).
    """

    pure = True

    inputs = {"IN": R}
    outputs = {"OUT": R}
    params = {"POINTS": "-10:55; 0:45; 10:35; 20:25", "OUTSIDE": "hold"}
    meta = {"OUTSIDE": {"options": list(OUTSIDE)}}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        try:
            parse_points(str(params.get("POINTS", "")))
        except ValueError as err:
            return [str(err)]
        return []

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        pts = _points(str(self.p.get("POINTS", "")))
        extra = self.p.get("OUTSIDE") == "extrapolate"
        return {"OUT": _safe(lambda: interpolate(pts, _f(inp, "IN"), extra))}


@functools.lru_cache(maxsize=128)
def _points(text: str) -> list[tuple[float, float]]:
    """Parsed once per parameter text, not every run (the list is never changed)."""
    return parse_points(text)


@register("DEWPOINT", ADV, "DEW")
class Dewpoint(Block):
    """Dew point in °C from temperature T (°C) and relative humidity RH (%), Magnus formula."""

    pure = True

    inputs = {"T": R, "RH": R}
    outputs = {"OUT": R}
    input_defaults = {"T": 20.0, "RH": 50.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        t, rh = _f(inp, "T"), _f(inp, "RH")
        if not 0 < rh <= 100:
            return {"OUT": None}
        a, b = (17.62, 243.12) if t >= 0 else (22.46, 272.62)
        g = math.log(rh / 100) + a * t / (b + t)
        return {"OUT": _safe(lambda: b * g / (a - g))}
