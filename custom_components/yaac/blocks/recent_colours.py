"""Recent colours of one lamp: a colour that stayed on the lamp (on, colour unchanged) for a
minimum time is remembered, newest first, near duplicates merged. Pure: no clock, no Home
Assistant; the time comes in with every ``observe``. Entries have the shape of the favourite
colours of a Home Assistant light: ``{"color_temp_kelvin": n}``, ``{"hs_color": [h, s]}`` or
``{"rgb_color": [r, g, b]}`` (brightness is ignored)."""

from __future__ import annotations

from typing import Any

from . import light_core as core

MAX_COLOURS = 8
DEFAULT_MIN_S = 900.0
#: two colours of one mode closer than this are the same (ct in K, hs in degrees / percent,
#: rgb per channel)
TOL = {"ct": 20.0, "hs": 3.0, "rgb": 8.0}
_KEYS = {"ct": "color_temp_kelvin", "hs": "hs_color", "rgb": "rgb_color"}
_MODES = {v: k for k, v in _KEYS.items()}


def entry_of_state(st: Any) -> dict[str, Any] | None:
    """The favourite-colour entry of a light state bundle (``IN_LIGHT``), None when the lamp is
    off, unknown or shows no colour."""
    s = core.clean_state(st)
    if s is None or not s["on"]:
        return None
    for mode in ("ct", "hs", "rgb"):
        if s.get(mode) is not None:
            v = s[mode]
            return {_KEYS[mode]: v if mode == "ct" else [round(float(x), 1) for x in v]}
    return None


def _mode(e: dict[str, Any]) -> str:
    return _MODES[next(iter(e))]


def _vals(e: dict[str, Any]) -> list[float]:
    v = next(iter(e.values()))
    return [float(x) for x in v] if isinstance(v, list) else [float(v)]


def same(a: dict[str, Any], b: dict[str, Any]) -> bool:
    """Two entries are the same colour (same mode and within the tolerance)."""
    if _mode(a) != _mode(b):
        return False
    va, vb = _vals(a), _vals(b)
    if _mode(a) == "hs":
        dh = abs((va[0] - vb[0] + 180.0) % 360.0 - 180.0)
        return dh <= TOL["hs"] and abs(va[1] - vb[1]) <= TOL["hs"]
    return all(abs(x - y) <= TOL[_mode(a)] for x, y in zip(va, vb, strict=True))


def clean(raw: Any) -> list[dict[str, Any]]:
    """A retained list, reduced to valid entries (at most ``MAX_COLOURS``)."""
    out: list[dict[str, Any]] = []
    for e in raw if isinstance(raw, list) else []:
        if not isinstance(e, dict) or len(e) != 1:
            continue
        key, v = next(iter(e.items()))
        n = {"color_temp_kelvin": 1, "hs_color": 2, "rgb_color": 3}.get(key)
        if n is None:
            continue
        if n == 1 and core.valid_ct(core.num(v)):
            out.append({key: int(v)})
        elif (
            n > 1
            and isinstance(v, list)
            and len(v) == n
            and all(core.num(x) is not None for x in v)
        ):
            out.append({key: [float(x) if n == 2 else int(x) for x in v]})
    return out[:MAX_COLOURS]


class RecentColours:
    def __init__(self) -> None:
        self.colours: list[dict[str, Any]] = []
        #: the colour on the lamp now and since when (not retained: a restart starts again)
        self._cand: dict[str, Any] | None = None
        self._since = 0.0
        self._done = False

    def get_state(self) -> list[dict[str, Any]]:
        return self.colours

    def set_state(self, raw: Any) -> None:
        self.colours = clean(raw)

    def observe(self, now: float, entry: dict[str, Any] | None, min_s: float) -> float | None:
        """The colour on the lamp now (None = off / unknown / no colour). Returns the seconds
        until the colour has stayed long enough (None when nothing is pending)."""
        if entry is None:
            self._cand, self._done = None, False
            return None
        if self._cand is None or not same(self._cand, entry):
            self._cand, self._since, self._done = entry, now, False
        if self._done:
            return None
        left = self._since + min_s - now
        if left > 0:
            return left
        self._done = True
        self._add(self._cand)
        return None

    def _add(self, e: dict[str, Any]) -> None:
        self.colours = [e, *(c for c in self.colours if not same(c, e))][:MAX_COLOURS]
