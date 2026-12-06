"""SETPOINT_MODE: the setpoint of a room from the base setpoint, the house mode, central commands
(offset, force) and a local mode. A thin shell around the pure core ``room_sp.compute``; the
only own logic is the preheat wake-up before the return from a vacation. No homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.calendar import local, wall
from ..engine.central import house_view
from ..engine.types import PortType
from . import room_sp
from .base import Block, CentralCaps, HouseCaps, Inputs, Outputs, register

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA
LANGS = ("en", "de")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "nodata": "No base setpoint",
        "comfort": "Comfort",
        "eco": "Eco",
        "protect": "Protection",
        "off": "Off (frost limit)",
        "hvac_cool": "cooling",
        "ofs": ", offset {ofs:+.1f} K",
        "ofs_c": ", central {ofs:+.1f} K",
        "red": ", {k:.1f} K lower",
        "clamp": ", limited to {lim:.1f} °C",
        "stale": " (house state stale)",
        "off_": "local mode off",
        "local": "local mode {mode}",
        "force": "central command {mode}",
        "map_mode": "house mode {mode} mapped",
        "map_class": "house class {cls} mapped",
        "default": "house {mode} ({cls}), preset default",
        "program": "house {mode}: program says {prog}",
        "preheat": "preheating for the return {when}",
        "none": "no house state, present",
        "prog_comfort": "comfort",
        "prog_eco": "eco",
    },
    "de": {
        "nodata": "Kein Basissollwert",
        "comfort": "Komfort",
        "eco": "Eco",
        "protect": "Schutz",
        "off": "Aus (Frostgrenze)",
        "hvac_cool": "Kühlen",
        "ofs": ", Offset {ofs:+.1f} K",
        "ofs_c": ", zentral {ofs:+.1f} K",
        "red": ", {k:.1f} K tiefer",
        "clamp": ", begrenzt auf {lim:.1f} °C",
        "stale": " (Hauszustand veraltet)",
        "off_": "lokaler Modus Aus",
        "local": "lokaler Modus {mode}",
        "force": "Zentralbefehl {mode}",
        "map_mode": "Hausmodus {mode} zugeordnet",
        "map_class": "Hausklasse {cls} zugeordnet",
        "default": "Haus {mode} ({cls}), Preset-Standard",
        "program": "Haus {mode}: Programm sagt {prog}",
        "preheat": "Vorheizen für die Rückkehr {when}",
        "none": "kein Hauszustand, anwesend",
        "prog_comfort": "Komfort",
        "prog_eco": "Eco",
    },
}


@register("SETPOINT_MODE", "control", "SP◐")
class SetpointMode(Block):
    """Room setpoint from base + house mode + central offset / force + local mode."""

    handles_invalid = True
    #: central heating blocks (CENTRAL_HEAT) can address this block: ``_central`` carries
    #: ``{ofs, force}``; the house mode (``HOUSE_MODE``) arrives at ``_house``
    central = CentralCaps("heating", frozenset({"offset", "force"}))
    house = HouseCaps(frozenset({"mode", "hvac"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_house", "_central")
    _cfb: dict[str, Any]
    inputs: ClassVar[dict[str, PortType]] = {
        "SP": R,
        "SP_COOL": R,
        "OFS": R,
        "MODE": T,
        "COMFORT": B,
        "PRE": B,
        "_house": D,
        "_central": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {
        "OFS": 0.0,
        "MODE": "",
        "COMFORT": True,
        "PRE": False,
    }
    outputs: ClassVar[dict[str, PortType]] = {
        "OUT": R,
        "OS": T,
        "HEAT": B,
        "COOL": B,
        "OFS_C": R,
        "WHY": T,
        "STATUS": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "preset": "radiator",
        # None = the value of the preset (``room_sp.PRESET_DEFAULTS``)
        "eco_k": None,
        "eco_cool_k": None,
        "away_k": None,
        "sleep_k": None,
        "protect_c": None,
        "protect_cool_c": None,
        "frost_c": None,
        "heat_c": None,
        "max_ofs_k": None,
        "cool_delta_k": None,
        "ofs_gain": None,
        "preheat": None,
        "pre_max_lead_h": None,
        "pre_min_per_k_min": None,
        "mode_map": {},
        "defaults_map": None,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "preset": {"options": list(room_sp.PRESETS), "desc": "defaults for the heating system"},
        "eco_k": {"unit": "K", "min": 0, "desc": "eco lowering (heating); empty = preset"},
        "eco_cool_k": {"unit": "K", "min": 0, "desc": "eco raising (cooling); empty = preset"},
        "away_k": {"unit": "K", "min": 0, "desc": "lowering in house class away (eco)"},
        "sleep_k": {"unit": "K", "min": 0, "desc": "lowering in house class sleep (eco)"},
        "protect_c": {"unit": "°C", "desc": "building protection setpoint (heating)"},
        "protect_cool_c": {"unit": "°C", "desc": "building protection setpoint (cooling)"},
        "frost_c": {"unit": "°C", "desc": "hard lower limit, also the setpoint of mode off"},
        "heat_c": {"unit": "°C", "desc": "hard upper limit"},
        "max_ofs_k": {"unit": "K", "min": 0, "desc": "limit of the central offset"},
        "cool_delta_k": {"unit": "K", "desc": "comfort cooling = SP + this, without SP_COOL"},
        "ofs_gain": {"min": 0, "desc": "weight of the central offset (0 = ignore)"},
        "preheat": {"kind": "bool", "desc": "heat up for the return from a vacation"},
        "pre_max_lead_h": {"unit": "h", "min": 0, "desc": "longest preheat lead time"},
        "pre_min_per_k_min": {"unit": "min", "min": 0, "desc": "preheat minutes per K"},
        "mode_map": {
            "kind": "json",
            "desc": "behaviour per house mode id or class: comfort, eco, protect, off, schedule",
        },
        "defaults_map": {
            "kind": "json",
            "advanced": True,
            "desc": "behaviour per house class; empty = preset (merged key by key)",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._cfb = {}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out = room_sp.check_params({**cls.params, **params})
        if params.get("lang", "en") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    def _why(self, r: room_sp.Result, view: dict[str, Any], ofs_local: float) -> str:
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        mode, cls = str(view["mode"]), str(view["class"])
        head = tx[r.os] + (f" ({tx['hvac_cool']})" if r.cooling else "")
        if r.layer == "off":
            src = tx["off_"]
        elif r.layer == "local":
            src = tx["local"].format(mode=tx[r.os])
        elif r.layer == "force":
            src = tx["force"].format(mode=tx[r.os])
        elif r.layer == "preheat":
            until = float(view.get("until") or 0.0)
            when = local(until).strftime("%d.%m. %H:%M") if until > 0 else ""
            src = tx["preheat"].format(when=when).strip()
        elif not view["known"]:
            src = tx["none"]
        elif r.layer == "program":
            src = tx["program"].format(mode=mode, prog=tx["prog_" + r.os])
        else:
            key = r.where if r.where in ("map_mode", "map_class") else "default"
            src = tx[key].format(mode=mode, cls=cls)
        text = f"{head}: {src}"
        if r.reduction:
            text += tx["red"].format(k=r.reduction)
        if r.os in ("comfort", "eco") and ofs_local:
            text += tx["ofs"].format(ofs=ofs_local)
        if r.ofs_c:
            text += tx["ofs_c"].format(ofs=r.ofs_c)
        if r.clamped:
            text += tx["clamp"].format(lim=r.out)
        if view["stale"]:
            text += tx["stale"]
        return text

    def central_status(self) -> dict[str, Any]:
        """The report to the central heating blocks: the operating mode and the setpoint."""
        return dict(self._cfb)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        self._cfb = {}
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        sp = room_sp.num(inp.get("SP"))
        if sp is None:
            return {
                "OUT": None,
                "OS": "",
                "HEAT": False,
                "COOL": False,
                "OFS_C": 0.0,
                "WHY": tx["nodata"],
                "STATUS": {},
            }
        p = room_sp.resolve(self.p)
        view = house_view(inp.get("_house"))
        hv = view["hvac"] if "hvac" in self.house_features() else {}
        hmode = room_sp.num(hv.get("mode")) if isinstance(hv, dict) else None
        cen = inp.get("_central")
        cen = (
            {
                k: v
                for k, v in cen.items()
                if (k != "ofs" or "offset" in self.central_features())
                and (k != "force" or "force" in self.central_features())
            }
            if isinstance(cen, dict)
            else None
        )
        ofs_local = room_sp.num(inp.get("OFS")) or 0.0
        sp_cool = room_sp.num(inp.get("SP_COOL"))  # unwired reads 0: not set
        now = wall(self.clock)
        mode_in = inp.get("MODE")
        r = room_sp.compute(
            p,
            sp=sp,
            sp_cool=sp_cool if sp_cool is not None and sp_cool > 0 else None,
            ofs=ofs_local,
            local_mode=mode_in.strip().lower() if isinstance(mode_in, str) else "",
            comfort=inp.get("COMFORT") is not False,
            pre=inp.get("PRE") is True,
            house=view,
            central=cen,
            hvac_mode=int(hmode) if hmode in (0.0, 1.0, 2.0) else None,
            now=now,
        )
        if r.preheat_at > now:
            self.schedule(r.preheat_at - now)
        self._cfb = {"os": r.os, "sp": r.out}
        status = {
            "os": r.os,
            "layer": r.layer,
            "where": r.where,
            "preset": p["preset"],
            "house_mode": view["mode"],
            "house_class": view["class"],
            "house_known": view["known"],
            "house_stale": view["stale"],
            "base": sp,
            "ofs": ofs_local,
            "ofs_c": r.ofs_c,
            "reduction": r.reduction,
            "raw": round(r.raw, 3),
            "clamped": r.clamped,
            "preheat_at": r.preheat_at or None,
            "cooling": r.cooling,
        }
        return {
            "OUT": r.out,
            "OS": r.os,
            "HEAT": r.heat,
            "COOL": r.cool,
            "OFS_C": r.ofs_c,
            "WHY": self._why(r, view, ofs_local),
            "STATUS": status,
        }
