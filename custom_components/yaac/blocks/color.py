"""Colour blocks: R/G/B (COLOR) or R/G/B + cold/warm white + brightness (RGBWW) to light data
and a hex text."""

from __future__ import annotations

import math
from typing import Any, ClassVar, cast

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
CHANNELS = ("R", "G", "B")


def channel(value: float, top: float = 255.0) -> int:
    """A channel value clamped to 0..``top`` and rounded half up (as JavaScript ``Math.round``)."""
    return int(math.floor(min(max(value, 0.0), top) + 0.5))


@register("COLOR", "io", "RGB")
class Color(Block):
    """Colour from R, G, B (0..255): the clamped channels, ``{"rgb_color": [r, g, b]}`` and
    ``"#rrggbb"``. The editor mixes the constants of unwired channels with a colour picker."""

    pure = True

    inputs = {c: R for c in CHANNELS}
    outputs: ClassVar[dict[str, PortType]] = {
        "RO": R,
        "GO": R,
        "BO": R,
        "RGB": PortType.DATA,
        "HEX": PortType.TEXT,
    }
    input_defaults = dict.fromkeys(CHANNELS, 255.0)
    meta: ClassVar[dict[str, dict[str, Any]]] = {c: {"min": 0, "max": 255} for c in CHANNELS}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        r, g, b = (channel(cast(float, inp[c])) for c in CHANNELS)
        return {
            "RO": float(r),
            "GO": float(g),
            "BO": float(b),
            "RGB": {"rgb_color": [r, g, b]},
            "HEX": f"#{r:02x}{g:02x}{b:02x}",
        }


WW_CHANNELS = ("R", "G", "B", "CW", "WW")


@register("RGBWW", "io", "RGBWW")
class Rgbww(Block):
    """Light colour from R, G, B, cold white CW, warm white WW (0..255) and brightness BRI
    (0..100 %): the clamped channels, ``{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}``
    and the RGB part as ``"#rrggbb"``. The editor mixes the constants of unwired channels like
    COLOR."""

    pure = True

    inputs = {**{c: R for c in WW_CHANNELS}, "BRI": R}
    outputs: ClassVar[dict[str, PortType]] = {
        **{f"{c}O": R for c in WW_CHANNELS},
        "BRIO": R,
        "LIGHT": PortType.DATA,
        "HEX": PortType.TEXT,
    }
    input_defaults = {"R": 255.0, "G": 255.0, "B": 255.0, "CW": 0.0, "WW": 0.0, "BRI": 100.0}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **{c: {"min": 0, "max": 255} for c in WW_CHANNELS},
        "BRI": {"min": 0, "max": 100, "unit": "%"},
    }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        r, g, b, cw, ww = (channel(cast(float, inp[c])) for c in WW_CHANNELS)
        bri = channel(cast(float, inp["BRI"]), 100.0)
        return {
            "RO": float(r),
            "GO": float(g),
            "BO": float(b),
            "CWO": float(cw),
            "WWO": float(ww),
            "BRIO": float(bri),
            "LIGHT": {"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri},
            "HEX": f"#{r:02x}{g:02x}{b:02x}",
        }
