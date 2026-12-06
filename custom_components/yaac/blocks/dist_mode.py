"""``DIST_MODE``: a house mode from the distance of the nearest resident. Each stage (mode id,
``far_km`` / ``on`` time, ``near_km`` / ``off`` time) switches on after the distance stayed
beyond ``far_km`` for its on time and off after it stayed closer than ``near_km`` for its off
time; the first active stage in list order wins. The result (``MODE``) goes to the input
``AUTO_MODE`` of ``HOUSE_MODE``. The stage maths is ``house_core.stage_step``. Must not import
homeassistant."""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.types import PortType
from . import house_core as core
from .base import Block, Inputs, Outputs, register

B = PortType.BOOL
R = PortType.REAL
TX = PortType.TEXT

LANGS = ("en", "de")
#: wake at least this often
MAX_SLEEP = 3600.0
_WHY: dict[str, dict[str, str]] = {
    "en": {
        "idle": "no distance stage active",
        "active": "{mode}: farther than {km:g} km, on after {on}",
        "pend_on": "{mode}: farther than {km:g} km since {el}, on after {on}",
        "pend_off": "{mode}: closer than {km:g} km since {el}, off after {off}",
        "hold": "distance invalid, state held; ",
    },
    "de": {
        "idle": "keine Entfernungsstufe aktiv",
        "active": "{mode}: weiter als {km:g} km, an nach {on}",
        "pend_on": "{mode}: seit {el} weiter als {km:g} km, an nach {on}",
        "pend_off": "{mode}: seit {el} näher als {km:g} km, aus nach {off}",
        "hold": "Entfernung ungültig, Zustand gehalten; ",
    },
}


def _dur(seconds: float) -> str:
    """12 h, 30 min, 90 s: the unit that shows the value best."""
    if seconds >= 3600 and seconds % 3600 == 0:
        return f"{seconds / 3600:g} h"
    if seconds >= 60:
        return f"{seconds / 60:g} min"
    return f"{seconds:g} s"


def _valid(v: Any) -> float | None:
    """A usable distance in km (a finite number from 0); None otherwise."""
    if isinstance(v, bool) or not isinstance(v, int | float):
        return None
    f = float(v)
    return f if math.isfinite(f) and f >= 0 else None


def _stages(params: dict[str, Any]) -> list[core.Stage]:
    stages, problems = core.parse_stages(params.get("stages"))
    return stages if not problems else core.parse_stages(core.DEFAULT_STAGES)[0]


@register("DIST_MODE", "control", "DST")
class DistMode(Block):
    """Stages of the distance of the nearest resident (``DIST`` in km, e.g. the minimum of the
    proximity sensors) as a house mode: farther than ``far_km`` for the on time switches a stage
    on, closer than ``near_km`` for the off time switches it off. ``MODE`` is the mode id of the
    first active stage (empty = none) for ``AUTO_MODE`` of ``HOUSE_MODE``. An invalid distance
    holds all stages."""

    retain = True
    handles_invalid = True

    inputs: ClassVar[dict[str, PortType]] = {"DIST": R}
    outputs: ClassVar[dict[str, PortType]] = {
        "MODE": TX,
        "S1": B,
        "S2": B,
        "S3": B,
        "S4": B,
        "WHY": TX,
        "STATUS": TX,
    }
    params: ClassVar[dict[str, Any]] = {"stages": core.DEFAULT_STAGES, "lang": "en"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "stages": {
            "kind": "json",
            "desc": "stages: [{mode, far_km, on_min, near_km, off_min}], first active wins",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: per mode id: [active, start of the running timer or None]
        self._st: dict[str, list[Any]] = {}
        #: since when the distance is invalid (running timers are paused meanwhile)
        self._invalid_since: float | None = None

    @classmethod
    def output_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        n = len(_stages(params))
        return {
            k: v
            for k, v in cls.outputs.items()
            if not (k[0] == "S" and k[1:].isdigit() and int(k[1:]) > n)
        }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = core.parse_stages(params.get("stages", core.DEFAULT_STAGES))[1]
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    # -- retain ---------------------------------------------------------------------------
    def get_state(self) -> Any:
        return {"stages": {k: {"active": v[0], "since": v[1]} for k, v in self._st.items()}}

    def set_state(self, state: Any) -> None:
        raw = state.get("stages") if isinstance(state, dict) else None
        if not isinstance(raw, dict):
            return
        for mid, v in raw.items():
            if not isinstance(v, dict):
                continue
            since = v.get("since")
            ts = (
                float(since)
                if isinstance(since, int | float) and not isinstance(since, bool)
                else None
            )
            self._st[str(mid)] = [v.get("active") is True, ts]

    # -- execution ------------------------------------------------------------------------
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        lang = self.p.get("lang") if self.p.get("lang") in LANGS else "en"
        stages = _stages(self.p)
        dist = _valid(inp.get("DIST"))
        if dist is None and self._invalid_since is None:
            self._invalid_since = now
        elif dist is not None and self._invalid_since is not None:
            gap, self._invalid_since = max(now - self._invalid_since, 0.0), None
            for v in self._st.values():
                if v[1] is not None:
                    v[1] += gap
        wakes: list[float] = []
        pending: list[tuple[core.Stage, bool, float]] = []
        for stage in stages:
            active, since = self._st.get(stage.mode, [False, None])
            active, since, wake = core.stage_step(stage, bool(active), since, dist, now)
            self._st[stage.mode] = [active, since]
            if wake is not None:
                wakes.append(wake)
                pending.append((stage, active, since if since is not None else now))
        for gone in set(self._st) - {s.mode for s in stages}:
            del self._st[gone]
        due = [w - now for w in wakes if w > now]
        self.schedule(min([*due, MAX_SLEEP]) + 0.001)

        flags = [bool(self._st[s.mode][0]) for s in stages]
        first = next((s for s, f in zip(stages, flags, strict=True) if f), None)
        out: Outputs = {"MODE": first.mode if first is not None else ""}
        for i in range(core.MAX_STAGES):
            if i < len(stages):
                out[f"S{i + 1}"] = flags[i]
        out["WHY"] = self._why(str(lang), dist is None, first, pending, now)
        status = "pending" if pending else "active" if first else "idle"
        out["STATUS"] = "hold" if dist is None else status
        return out

    @staticmethod
    def _why(
        lang: str,
        hold: bool,
        first: core.Stage | None,
        pending: list[tuple[core.Stage, bool, float]],
        now: float,
    ) -> str:
        tx = _WHY[lang]
        head = tx["hold"] if hold else ""
        if first is not None:
            return head + tx["active"].format(mode=first.mode, km=first.far_km, on=_dur(first.on_s))
        if pending:
            st, active, start = pending[0]
            key = "pend_off" if active else "pend_on"
            km = st.near_km if active else st.far_km
            return head + tx[key].format(
                mode=st.mode,
                km=km,
                el=_dur(round(now - start)),
                on=_dur(st.on_s),
                off=_dur(st.off_s),
            )
        return head + tx["idle"]
