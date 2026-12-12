"""Colour helpers of the LIGHT_CTRL step fade: a colour as ``(mode, value)`` and the blend of two
colours. No Home Assistant imports."""

from __future__ import annotations

import colorsys
import math
from typing import Any

Colour = tuple[str, Any]  # ("ct", kelvin) | ("hs", [h, s]) | ("rgb", [r, g, b]) | ("rgbww", [..])
_KEYS = (
    ("color_temp_kelvin", "ct"),
    ("rgb_color", "rgb"),
    ("hs_color", "hs"),
    ("rgbww_color", "rgbww"),
)


def colour_of_data(d: dict[str, Any] | None) -> Colour | None:
    """The colour carried by a ``light.turn_on`` data dict, or None."""
    if not d:
        return None
    for key, mode in _KEYS:
        v = d.get(key)
        if v is None:
            continue
        if mode == "ct":
            return ("ct", int(v))
        return (mode, [float(x) for x in v])
    return None


def colour_of_state(s: dict[str, Any] | None) -> Colour | None:
    """The colour of a cleaned light state (``clean_state``), or None."""
    if not s or not s.get("on"):
        return None
    if s.get("ct") is not None:
        return ("ct", int(s["ct"]))
    if s.get("hs") is not None:
        return ("hs", [float(x) for x in s["hs"]])
    if s.get("rgb") is not None:
        return ("rgb", [float(x) for x in s["rgb"]])
    return None


def ct_to_rgb(kelvin: float) -> list[float]:
    """Colour temperature to RGB (Tanner Helland approximation)."""
    t = max(1000.0, min(kelvin, 40000.0)) / 100.0
    r = 255.0 if t <= 66 else 329.698727446 * (t - 60) ** -0.1332047592
    g = (
        99.4708025861 * math.log(t) - 161.1195681661
        if t <= 66
        else 288.1221695283 * (t - 60) ** -0.0755148492
    )
    if t >= 66:
        b = 255.0
    elif t <= 19:
        b = 0.0
    else:
        b = 138.5177312231 * math.log(t - 10) - 305.0447927307
    return [max(0.0, min(c, 255.0)) for c in (r, g, b)]


def to_rgb(c: Colour) -> list[float]:
    mode, v = c
    if mode == "ct":
        return ct_to_rgb(float(v))
    if mode == "hs":
        r, g, b = colorsys.hsv_to_rgb((float(v[0]) % 360) / 360.0, float(v[1]) / 100.0, 1.0)
        return [r * 255, g * 255, b * 255]
    return [float(x) for x in v[:3]]  # rgb, rgbww (the colour channels)


def same_colour(a: Colour, b: Colour) -> bool:
    """Same colour mode and equal value."""
    return a[0] == b[0] and list(a[1]) == list(b[1]) if a[0] != "ct" else a == b


def blend(a: Colour, b: Colour, f: float) -> dict[str, Any]:
    """The ``light.turn_on`` colour data ``f`` (0..1) of the way from ``a`` to ``b``."""
    if a[0] == "ct" and b[0] == "ct":
        return {"color_temp_kelvin": int(round(a[1] + (b[1] - a[1]) * f))}
    if a[0] == "hs" and b[0] == "hs":
        dh = (b[1][0] - a[1][0] + 180.0) % 360.0 - 180.0
        h = (a[1][0] + dh * f) % 360.0
        s = a[1][1] + (b[1][1] - a[1][1]) * f
        return {"hs_color": [round(h, 2), round(s, 2)]}
    ra, rb = to_rgb(a), to_rgb(b)
    return {"rgb_color": [int(round(x + (y - x) * f)) for x, y in zip(ra, rb, strict=True)]}


def rgb_distance(a: Colour, b: Colour) -> int:
    """Largest difference of one RGB channel between two colours (the number of 1-unit steps a
    blend needs)."""
    return int(round(max(abs(x - y) for x, y in zip(to_rgb(a), to_rgb(b), strict=True))))


def blend_steps(a: Colour, b: Colour, bri_delta: float, n_max: int) -> int:
    """Steps of a colour blend that must end within the fade time: ``n_max`` (fade time / step
    time) at most, so a large colour distance takes bigger colour steps; fewer when 1-unit steps
    (RGB or brightness) already fit, so a slow fade of a short distance never repeats a value."""
    return max(1, min(n_max, max(rgb_distance(a, b), int(abs(bri_delta)))))
