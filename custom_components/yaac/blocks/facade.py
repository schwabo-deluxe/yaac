"""Balcony / facade geometry block: the measurements of a balcony (ceiling, side walls) and its
windows as one DATA value for the blind template; the editor draws it with a sun preview."""

from __future__ import annotations

import math
from typing import Any, ClassVar, cast

from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register

#: balcony keys of the DATA value (metres), as the blind template reads them
GEOMETRY = (
    "ovh_depth",
    "ovh_height",
    "wall_l_depth",
    "wall_l_height",
    "wall_r_x",
    "wall_r_depth",
    "wall_r_height",
)
#: keys of one window (metres from the reference corner / above the floor)
WINDOW_KEYS = ("win_x", "win_w", "win_bottom", "win_top")
MAX_WINDOWS = 20
#: strips across the glass (same as the blind template)
STRIPS = 16
#: the sun counts as on the glass above this cosine of the angle of incidence (vertical glass:
#: the azimuth difference is below 89.5 degrees)
_COS_EDGE = math.cos(math.radians(89.5))


def _num(v: Any) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v)


def window_problems(windows: Any) -> list[str]:
    """Problems of the ``windows`` param (empty = fine)."""
    if not isinstance(windows, list):
        return ["windows: must be a list"]
    if len(windows) > MAX_WINDOWS:
        return [f"windows: at most {MAX_WINDOWS}"]
    out: list[str] = []
    for i, w in enumerate(windows, 1):
        if not isinstance(w, dict):
            out.append(f"windows[{i}]: must be a dict")
            continue
        name = w.get("name", "")
        if not isinstance(name, str) or len(name) > 40:
            out.append(f"windows[{i}].name: text up to 40 characters")
        for k in WINDOW_KEYS:
            v = w.get(k, 0)
            if not _num(v) or v < 0:
                out.append(f"windows[{i}].{k}: a number >= 0")
        if all(_num(w.get(k, 0)) for k in ("win_bottom", "win_top")) and w.get(
            "win_top", 0
        ) <= w.get("win_bottom", 0):
            out.append(f"windows[{i}]: win_top must be above win_bottom")
    return out


@register("FACADE", "io", "FAC")
class Facade(Block):
    """Facade and balcony geometry as DATA for the blind template: optional facade azimuth and
    the windows (FACADE), the inclination of the glass (``tilt_deg``, 90 = a vertical wall, less =
    a roof window) plus the ceiling and side walls of a balcony (OUT, shown as BALCONY); the
    editor draws it and previews the sunlit glass."""

    pure = True

    #: OUT (shown as BALCONY, the port id of the first version): facade + balcony geometry;
    #: FACADE: only the facade (facade_az, windows), for blinds without a balcony in front
    outputs = {"OUT": PortType.DATA, "FACADE": PortType.DATA}
    labels: ClassVar[dict[str, str]] = {"OUT": "BALCONY"}
    named_params: ClassVar[bool] = True
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("OUT", "FACADE")}
    params: ClassVar[dict[str, Any]] = {
        "facade_az": None,
        "tilt_deg": None,
        **dict.fromkeys(GEOMETRY, 0.0),
        "windows": [],
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "facade_az": {"unit": "°", "min": 0, "max": 360},
        "tilt_deg": {"unit": "°", "min": 0, "max": 90},
        **{k: {"unit": "m", "min": 0, "max": 100} for k in GEOMETRY},
        "windows": {"kind": "json"},
    }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out: list[str] = []
        for k in GEOMETRY:
            v = params.get(k, 0.0)
            if not _num(v) or not 0 <= v <= 100:
                out.append(f"{k}: a number from 0 to 100 (m)")
        az = params.get("facade_az")
        if az is not None and (not _num(az) or not 0 <= az <= 360):
            out.append("facade_az: empty or 0 to 360 (°)")
        tilt = params.get("tilt_deg")
        if tilt is not None and (not _num(tilt) or not 0 <= tilt <= 90):
            out.append("tilt_deg: empty or 0 to 90 (°)")
        return out + window_problems(params.get("windows", []))

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        face: dict[str, Value] = {}
        az = self.p.get("facade_az")
        if _num(az):
            face["facade_az"] = float(cast(float, az))
        tilt = self.p.get("tilt_deg")
        if _num(tilt):
            face["tilt_deg"] = float(cast(float, tilt))
        windows = self.p.get("windows")
        face["windows"] = [
            {
                "name": str(w.get("name", "")),
                **{k: float(w.get(k, 0.0)) for k in WINDOW_KEYS},
            }
            for w in (windows if isinstance(windows, list) else [])
            if isinstance(w, dict)
        ]
        value: dict[str, Value] = {k: float(self.p.get(k) or 0.0) for k in GEOMETRY}
        return {
            "OUT": coerce(PortType.DATA, {**value, **face}),
            "FACADE": coerce(PortType.DATA, face),
        }


def incidence(elev: float, az: float, facade_az: float, tilt_deg: float) -> float:
    """Cosine of the angle between the sun and the normal of the glass (> 0 = the sun is in front
    of it): the glass faces ``facade_az`` and is inclined by ``tilt_deg`` from the horizontal (90 =
    a vertical wall: cos(elev) cos(az - facade_az))."""
    t, g, e = math.radians(tilt_deg), math.radians(az - facade_az), math.radians(elev)
    return math.sin(t) * math.cos(e) * math.cos(g) + math.cos(t) * math.sin(e)


def sunlit(
    geo: dict[str, Any], win: dict[str, Any], elev: float, az: float, facade_az: float = 180.0
) -> float:
    """Share of a window's glass in direct sun (0..1), the model of the blind template (its
    ``lit`` output); ``geo`` = the FACADE value (missing keys = 0, its ``facade_az`` wins over
    ``facade_az``). The editor's sun preview ports this to TypeScript (model/facade.ts)."""

    def g_(key: str) -> float:
        v = geo.get(key)
        return float(cast(float, v)) if _num(v) else 0.0

    faz = float(geo["facade_az"]) if _num(geo.get("facade_az")) else facade_az
    win_x, win_w = float(win.get("win_x", 0)), float(win.get("win_w", 0))
    win_bottom, win_top = float(win.get("win_bottom", 0)), float(win.get("win_top", 0))
    g = (az - faz + 180) % 360 - 180
    tilt = float(geo["tilt_deg"]) if _num(geo.get("tilt_deg")) else 90.0
    if abs(tilt - 90.0) > 1e-9:  # a sloped window: only the angle to the glass counts
        return 1.0 if elev > 0 and incidence(elev, az, faz, tilt) > _COS_EDGE else 0.0
    if elev <= 0 or abs(g) >= 89.5:
        return 0.0
    if not geo or win_top <= win_bottom:
        return 1.0
    te = math.tan(math.radians(elev))
    top = win_top
    if g_("ovh_depth") > 0:
        top = min(
            top, (g_("ovh_height") or win_top) - g_("ovh_depth") * te / math.cos(math.radians(g))
        )
    side = "l" if g < 0 else "r"
    depth, high, wx = g_(f"wall_{side}_depth"), g_(f"wall_{side}_height"), g_("wall_r_x")
    sg = math.sin(math.radians(abs(g)))
    lit = 0.0
    for i in range(STRIPS):
        x = win_x + (i + 0.5) / STRIPS * win_w
        d = x if g < 0 else wx - x
        bot = win_bottom
        if (
            depth > 0
            and (g < 0 or wx > 0)
            and sg > 0.01
            and d < depth * sg / math.cos(math.radians(g))
        ):
            bot = max(bot, (high or math.inf) - max(d, 0.0) * te / sg)
        lit += max(0.0, top - bot)
    return min(lit / STRIPS / (win_top - win_bottom), 1.0)
