"""LIGHT_CTRL: the light of one room (up to four circuits) with scenes, presence and motion
automatic, lux check only while off, manual pause, re-arm lock, night mode, constant light and the
house mode. The rules live in ``light_core``; this block wires them to ports, texts and retain.
No homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.central import house_view
from ..engine.types import PortType
from . import light_core as core
from .base import Block, CentralCaps, HouseCaps, Inputs, Outputs, register
from .select_expose import SelectHost, SelectSpec

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA
LANGS = ("en", "de")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "lock": "Central lock: the light does not change",
        "central_off": "Central: all off",
        "central_on": "Central: all on",
        "central_scene": "Central: scene {scene}",
        "central_auto": "Central: back to automatic",
        "manual_off": "Off (input): automatic rests until the room is empty",
        "tap": "Tap: scene {scene}",
        "tap_off": "Tap: off, automatic rests until the room was empty for a while",
        "scene": "Scene {scene} (manual)",
        "scene_off": "Off (manual), automatic rests until the room was empty for a while",
        "hand": "Changed at the lamp: automatic paused",
        "hand_off": "Off at the lamp: automatic rests until the room was empty for a while",
        "hand_end": "Manual pause over (room empty): off",
        "leave": "House left: off",
        "disabled": "Automatic is off",
        "rearm": "Automatic rests after a manual off ({s:.0f} s of empty room missing)",
        "idle": "Off: nobody there",
        "idle_away": "Off: no automatic scene in this house mode",
        "bright": "Off: bright enough ({lux:.0f} lx)",
        "auto_on": "On by presence: scene {scene}",
        "auto_off": "Off: nobody there (run-on over)",
        "night": "Night mode: scene {scene}",
        "auto_scene": "House mode: scene {scene}",
        "off": "Off",
        "hand_hold": "Manual: the lamps stay as set",
        "scene_hold": "Scene {scene}",
        "override": "Presence: scene {scene} over the light that was on",
        "restore": "Nobody there: the light is back as it was before",
        "idle_scene": "Nobody there: idle scene {scene}",
    },
    "de": {
        "lock": "Zentrale Sperre: das Licht ändert sich nicht",
        "central_off": "Zentrale: alles aus",
        "central_on": "Zentrale: alles an",
        "central_scene": "Zentrale: Szene {scene}",
        "central_auto": "Zentrale: zurück auf Automatik",
        "manual_off": "Aus (Eingang): Automatik ruht, bis der Raum leer ist",
        "tap": "Taster: Szene {scene}",
        "tap_off": "Taster: aus, Automatik ruht, bis der Raum eine Weile leer war",
        "scene": "Szene {scene} (manuell)",
        "scene_off": "Aus (manuell), Automatik ruht, bis der Raum eine Weile leer war",
        "hand": "An der Lampe verstellt: Automatik pausiert",
        "hand_off": "An der Lampe ausgeschaltet: Automatik ruht, bis der Raum eine Weile leer war",
        "hand_end": "Handpause vorbei (Raum leer): aus",
        "leave": "Haus verlassen: aus",
        "disabled": "Automatik ist aus",
        "rearm": "Automatik ruht nach manuell Aus (noch {s:.0f} s leerer Raum)",
        "idle": "Aus: niemand da",
        "idle_away": "Aus: keine Automatikszene in diesem Hausmodus",
        "bright": "Aus: hell genug ({lux:.0f} lx)",
        "auto_on": "Durch Präsenz an: Szene {scene}",
        "auto_off": "Aus: niemand da (Nachlauf vorbei)",
        "night": "Nachtmodus: Szene {scene}",
        "auto_scene": "Hausmodus: Szene {scene}",
        "off": "Aus",
        "hand_hold": "Manuell: die Lampen bleiben wie eingestellt",
        "scene_hold": "Szene {scene}",
        "override": "Präsenz: Szene {scene} über dem bereits eingeschalteten Licht",
        "restore": "Niemand da: das Licht ist wieder wie vorher",
        "idle_scene": "Niemand da: Ruheszene {scene}",
    },
}
_BAD_SCENES: dict[str, str] = {
    "en": " (SCENES input invalid: last valid scenes kept)",
    "de": " (SCENES-Eingang ungültig: letzte gültige Szenen bleiben)",
}
_CONST: dict[str, str] = {
    "en": " (constant light {target:.0f} lx, now {lux:.0f} lx)",
    "de": " (Konstantlicht {target:.0f} lx, jetzt {lux:.0f} lx)",
}


def _check_int_map(raw: Any, scenes: set[int], name: str = "auto_scene") -> list[str]:
    if not isinstance(raw, dict):
        return [f"{name} must be an object {{house mode: scene id}}"]
    out = []
    for k, v in raw.items():
        if isinstance(v, bool) or not isinstance(v, int) or (v != 0 and v not in scenes):
            out.append(f"{name}[{k}]: 0 or the id of a scene")
    return out


def _int_map(raw: Any, default: dict[str, int]) -> dict[str, int]:
    return {
        str(k): v
        for k, v in (raw if isinstance(raw, dict) else default).items()
        if isinstance(v, int) and not isinstance(v, bool)
    }


_OFF = {"en": "Off", "de": "Aus"}
_SELECT_NAME = {"en": "Light scene", "de": "Lichtszene"}


@register("LIGHT_CTRL", "io", "LGT")
class LightCtrl(SelectHost, Block):
    """Room light: scenes, presence / motion automatic, manual pause, night mode, constant light.
    With ``expose`` it offers a select of the scene and a switch "light automatic" (EN) to Home
    Assistant."""

    #: the select name gets the plan name in front when the block has no ``title``
    plan_named = True

    handles_invalid = True
    retain = True
    #: central blocks of the light domain address it (``_central``); the house mode comes in
    #: over ``_house``
    central = CentralCaps("light", frozenset({"off", "on", "scene", "auto", "lock", "night"}))
    house = HouseCaps(frozenset({"mode"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_house", "_central", "_select", "_ha")

    inputs: ClassVar[dict[str, PortType]] = {
        "PRES": B,
        "MOT": B,
        "LUX": R,
        "TAP": B,
        "SCENE": R,
        "OFF": B,
        "ACT1": R,
        "ACT2": R,
        "ACT3": R,
        "ACT4": R,
        "STATE1": D,
        "STATE2": D,
        "STATE3": D,
        "STATE4": D,
        "SCENES": D,
        "EN": B,
        "_house": D,
        "_central": D,
        "_select": D,
        "_ha": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"EN": True}
    outputs: ClassVar[dict[str, PortType]] = {
        "L1": D,
        "L2": D,
        "L3": D,
        "L4": D,
        "BRI": R,
        "SCENE": R,
        "ON": B,
        "HAND": B,
        "NIGHT": B,
        "WHY": T,
        "STATUS": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "circuits": 1,
        "scenes": core.DEFAULT_SCENES,
        "auto_scene": core.DEFAULT_AUTO,
        "pres_mode": "off_only",
        "idle_scene": {},
        "t_run_on_s": 900.0,
        "t_run_on_night_s": 120.0,
        "lux_on": 30.0,
        "t_hand_min": 60.0,
        "t_rearm_s": 300.0,
        "hand_tol_pct": 5.0,
        "hand_settle_s": 10.0,
        "night": "house",
        "night_program": "",
        "night_scene": 2,
        "night_max_pct": 100.0,
        "on_leave": "off",
        "const_lux": 0.0,
        "const_kp": 0.05,
        "const_ti_s": 120.0,
        "const_min_pct": 5.0,
        "const_step_s": 10.0,
        "fade_s": 1.0,
        "fade_mode": "transition",
        "fade_up_s": -1.0,
        "fade_down_s": -1.0,
        "fade_step_s": 0.5,
        "expose": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the room light in Home Assistant entities (default: plan name)"},
        "circuits": {"min": 1, "max": 4, "desc": "number of circuits (L1..L4)"},
        "scenes": {"desc": "scenes: id, name, per circuit brightness / colour"},
        "auto_scene": {"desc": "scene of the presence automatic per house mode (0 = none)"},
        "pres_mode": {
            "options": list(core.PRES_MODES),
            "desc": "off_only = presence switches on a light that is off; override = also over a "
            "light that is on, the state before comes back when the room is empty",
        },
        "idle_scene": {
            "desc": "override only: scene shown when the room is empty per house mode (0 = none: "
            "restore the state before)"
        },
        "t_run_on_s": {"unit": "s", "min": 0, "desc": "motion run-on"},
        "t_run_on_night_s": {"unit": "s", "min": 0, "desc": "motion run-on at night"},
        "lux_on": {"unit": "lx", "min": 0, "desc": "automatic switches on only below this"},
        "t_hand_min": {
            "unit": "min",
            "min": 0,
            "desc": "manual pause, ends when the room is empty",
        },
        "t_rearm_s": {"unit": "s", "min": 0, "desc": "empty time that re-arms after a manual off"},
        "hand_tol_pct": {
            "unit": "%",
            "min": 0,
            "desc": "read-back deviation that counts as manual",
        },
        "hand_settle_s": {
            "unit": "s",
            "min": 0,
            "desc": "no hand detection this long after a write",
        },
        "night": {"options": list(core.NIGHT_MODES), "desc": "where night mode comes from"},
        "night_program": {"desc": "night programme (SCHEDULE syntax, 1 = night)"},
        "night_scene": {"desc": "scene of the automatic at night (0 = as the house mode)"},
        "night_max_pct": {"unit": "%", "min": 1, "max": 100, "desc": "brightness cap at night"},
        "on_leave": {"options": list(core.LEAVE_MODES), "desc": "when the house is left"},
        "const_lux": {"unit": "lx", "min": 0, "desc": "constant light target (0 = off)"},
        "const_kp": {"min": 0, "desc": "constant light: % per lx"},
        "const_ti_s": {"unit": "s", "min": 1, "desc": "constant light: integral time"},
        "const_min_pct": {"unit": "%", "min": 0, "max": 100, "desc": "constant light: lowest"},
        "const_step_s": {"unit": "s", "min": 1, "desc": "constant light: control interval"},
        "fade_s": {"unit": "s", "min": 0, "desc": "transition time"},
        "fade_mode": {
            "options": list(core.FADE_MODES),
            "desc": "transition = the lamp fades itself (transition time); steps = the block ramps "
            "the brightness in small steps (for lamps that shorten the transition)",
        },
        "fade_up_s": {"unit": "s", "min": -1, "desc": "fade time up (-1 = fade_s)"},
        "fade_down_s": {"unit": "s", "min": -1, "desc": "fade time down (-1 = fade_s)"},
        "fade_step_s": {
            "unit": "s",
            "min": 0.2,
            "max": 5,
            "desc": "steps mode: shortest time between two steps",
        },
        "expose": {
            "kind": "bool",
            "desc": "offer the scene select and the light automatic switch to Home Assistant",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY and of the select"},
        "BRI": {"unit": "%"},
        "SCENE": {"desc": "scene id; 0 = off"},
        "LUX": {"unit": "lx"},
        "ACT1": {"unit": "%", "min": 0, "max": 100},
        "ACT2": {"unit": "%", "min": 0, "max": 100},
        "ACT3": {"unit": "%", "min": 0, "max": 100},
        "ACT4": {"unit": "%", "min": 0, "max": 100},
        "STATE1": {"desc": "state of the lamp of circuit 1 (IN_LIGHT)"},
        "SCENES": {"desc": "scene list of a LIGHT_SCENES block, replaces the scenes param"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: the last valid list of the ``SCENES`` input (replaces the ``scenes`` param)
        self._scenes_in: list[Any] | None = None
        self._scenes_bad = False
        self.logic = core.LightLogic(self._cfg())
        self._cen_done = 0
        self._fb: dict[str, Any] = {}
        #: Home Assistant: the switch "light automatic" (retained) and the chosen scene (select)
        self.ha_auto = True
        self._ha_scene: int | None = None
        self._scene_now = 0

    # -- parameters --
    def _cfg(self) -> core.Cfg:
        p = {**type(self).params, **self.p}

        def f(key: str, lo: float = 0.0) -> float:
            v = core.num(p.get(key))
            return v if v is not None and v >= lo else float(type(self).params[key])

        def fade_opt(key: str) -> float:  # -1 (or invalid) = use fade_s
            v = core.num(p.get(key))
            return v if v is not None and v >= 0 else -1.0

        circuits = p.get("circuits")
        n = circuits if isinstance(circuits, int) and not isinstance(circuits, bool) else 1
        points: list[cal.Point] = []
        if p.get("night") == "program":
            try:
                points = cal.parse_program(str(p.get("night_program", "")))
            except ValueError:
                points = []
        auto = p.get("auto_scene")
        ns = p.get("night_scene")
        return core.Cfg(
            circuits=min(max(n, 1), core.MAX_CIRCUITS),
            scenes=core.parse_scenes(
                self._scenes_in if self._scenes_in is not None else p.get("scenes")
            ),
            auto_scene=_int_map(auto, core.DEFAULT_AUTO),
            pres_mode=str(p["pres_mode"]) if p.get("pres_mode") in core.PRES_MODES else "off_only",
            idle_scene=_int_map(p.get("idle_scene"), {}),
            t_run_on=f("t_run_on_s"),
            t_run_on_night=f("t_run_on_night_s"),
            lux_on=f("lux_on"),
            t_hand=f("t_hand_min") * 60.0,
            t_rearm=f("t_rearm_s"),
            hand_tol=f("hand_tol_pct"),
            hand_settle=f("hand_settle_s"),
            night=str(p["night"]) if p.get("night") in core.NIGHT_MODES else "house",
            night_points=points,
            night_scene=ns if isinstance(ns, int) and not isinstance(ns, bool) else 0,
            night_max=min(max(f("night_max_pct"), 1.0), 100.0),
            on_leave=str(p["on_leave"]) if p.get("on_leave") in core.LEAVE_MODES else "off",
            const_lux=f("const_lux"),
            const_kp=f("const_kp"),
            const_ti=max(f("const_ti_s"), 1.0),
            const_min=min(f("const_min_pct"), 100.0),
            const_step=max(f("const_step_s"), 1.0),
            fade=f("fade_s"),
            fade_up=fade_opt("fade_up_s"),
            fade_down=fade_opt("fade_down_s"),
            fade_mode=str(p["fade_mode"])
            if p.get("fade_mode") in core.FADE_MODES
            else "transition",
            fade_step=min(max(f("fade_step_s"), 0.2), 5.0),
        )

    def update_params(self, params: dict[str, Any]) -> None:
        super().update_params(params)
        self.logic.cfg = self._cfg()

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        out: list[str] = []
        n = p.get("circuits")
        if isinstance(n, bool) or not isinstance(n, int) or not 1 <= n <= core.MAX_CIRCUITS:
            out.append(f"circuits must be an integer 1..{core.MAX_CIRCUITS}")
            n = core.MAX_CIRCUITS
        out += core.check_scenes(p.get("scenes"), n)
        ids = set(core.parse_scenes(p.get("scenes")))
        out += _check_int_map(p.get("auto_scene"), ids)
        out += _check_int_map(p.get("idle_scene"), ids, "idle_scene")
        if p.get("pres_mode") not in core.PRES_MODES:
            out.append(f"pres_mode: one of {', '.join(core.PRES_MODES)}")
        for key in (
            "t_run_on_s",
            "t_run_on_night_s",
            "lux_on",
            "t_hand_min",
            "t_rearm_s",
            "hand_tol_pct",
            "hand_settle_s",
            "const_lux",
            "const_kp",
            "fade_s",
        ):
            v = core.num(p.get(key))
            if v is None or v < 0:
                out.append(f"{key} must be a number >= 0")
        for key, lo in (("const_ti_s", 1.0), ("const_step_s", 1.0)):
            v = core.num(p.get(key))
            if v is None or v < lo:
                out.append(f"{key} must be a number >= {lo:g}")
        for key in ("fade_up_s", "fade_down_s"):
            v = core.num(p.get(key))
            if v is None or (v < 0 and v != -1):
                out.append(f"{key} must be -1 (= fade_s) or a number >= 0")
        v = core.num(p.get("fade_step_s"))
        if v is None or not 0.2 <= v <= 5:
            out.append("fade_step_s must be 0.2..5")
        if p.get("fade_mode") not in core.FADE_MODES:
            out.append(f"fade_mode: one of {', '.join(core.FADE_MODES)}")
        v = core.num(p.get("night_max_pct"))
        if v is None or not 1 <= v <= 100:
            out.append("night_max_pct must be 1..100")
        v = core.num(p.get("const_min_pct"))
        if v is None or not 0 <= v <= 100:
            out.append("const_min_pct must be 0..100")
        if p.get("night") not in core.NIGHT_MODES:
            out.append(f"night: one of {', '.join(core.NIGHT_MODES)}")
        elif p.get("night") == "program":
            try:
                cal.parse_program(str(p.get("night_program", "")))
            except ValueError as err:
                out.append(f"night_program: {err}")
        ns = p.get("night_scene")
        if isinstance(ns, bool) or not isinstance(ns, int) or (ns != 0 and ns not in ids):
            out.append("night_scene must be 0 or the id of a scene")
        if p.get("on_leave") not in core.LEAVE_MODES:
            out.append(f"on_leave: one of {', '.join(core.LEAVE_MODES)}")
        if p.get("lang") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    # -- retain --
    def get_state(self) -> Any:
        state = self.logic.get_state()
        if not self.ha_auto:
            state["ha_auto"] = False
        return state

    def set_state(self, state: Any) -> None:
        self.logic.set_state(state)
        self.ha_auto = not (isinstance(state, dict) and state.get("ha_auto") is False)

    # -- Home Assistant: scene select and switch "light automatic" --
    @staticmethod
    def _scene_names(params: dict[str, Any]) -> list[tuple[int, str]]:
        """(id, option text) of the scenes in list order; equal names get the id appended."""
        scenes = core.parse_scenes(params.get("scenes"))
        raw = params.get("scenes")
        named: list[tuple[int, str]] = []
        for s in raw if isinstance(raw, list) else []:
            sid = s.get("id") if isinstance(s, dict) else None
            if isinstance(sid, int) and not isinstance(sid, bool) and sid in scenes:
                if sid in (core.SCENE_WAKE, core.SCENE_ALL) or any(sid == i for i, _ in named):
                    continue
                name = str(s.get("name") or "").strip() or f"Scene {sid}"
                named.append((sid, name))
        counts = [n for _, n in named]
        return [(i, f"{n} ({i})" if counts.count(n) > 1 else n) for i, n in named]

    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        lang = params.get("lang") if params.get("lang") in LANGS else "en"
        off = _OFF[str(lang)]
        names = [n for _, n in cls._scene_names({**cls.params, **params})]
        if off in names:
            off = f"{off} (0)"
        name = str(params.get("title") or "") or _SELECT_NAME[str(lang)]
        return [SelectSpec("scene", name, (off, *names), "mdi:lightbulb-group")]

    def _option(self, scene: int) -> str | None:
        (spec,) = self.own_selects()
        if scene == 0:
            return spec.options[0]
        for (sid, _), opt in zip(
            self._scene_names({**self.params, **self.p}), spec.options[1:], strict=True
        ):
            if sid == scene:
                return opt
        return None  # hand, scene 99 or an unknown scene: nothing of the list

    def select_current(self, key: str) -> str | None:
        return self._option(self._scene_now) if key == "scene" else None

    def select_apply(self, key: str, option: str) -> None:
        (spec,) = self.own_selects()
        if key != "scene" or option not in spec.options:
            return
        if option == spec.options[0]:
            self._ha_scene = 0
            return
        names = self._scene_names({**self.params, **self.p})
        self._ha_scene = names[spec.options.index(option) - 1][0]

    def select_attributes(self, key: str) -> dict[str, Any]:
        return {"scene": self._scene_now, "automatic": self.ha_auto}

    # -- central bus (``CENTRAL_LIGHT`` is a later package: the contract is states lock / night
    # and one momentary command {id, kind: off | on | scene | auto, value}) --
    def central_status(self) -> dict[str, Any]:
        return dict(self._fb)

    # -- run --
    def _in(self, inp: Inputs, name: str) -> Any:
        return inp.get(name) if name in self.wired_inputs else None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        house = house_view(inp.get("_house"))
        raw = inp.get("_central")
        cen: dict[str, Any] | None = None
        cmd: dict[str, Any] | None = None
        if isinstance(raw, dict) and "sources" in raw:
            cen = {"lock": raw.get("lock") is True, "night": raw.get("night") is True}
            seen: int = raw["seen"] if isinstance(raw.get("seen"), int) else 0
            self._cen_done = max(self._cen_done, seen)
            c = raw.get("cmd")
            if isinstance(c, dict) and isinstance(c.get("id"), int) and c["id"] > self._cen_done:
                self._cen_done = c["id"]
                cmd = {"kind": c.get("kind"), "value": c.get("value")}
        ha = inp.get("_ha")
        if isinstance(ha, dict) and isinstance(ha.get("auto"), bool):
            self.ha_auto = ha["auto"]
        self._take_scenes(inp)
        ha_scene, self._ha_scene = self._ha_scene, None
        ev = core.Ev(
            now=now,
            pres=self._bool(self._in(inp, "PRES")),
            mot=self._bool(self._in(inp, "MOT")),
            lux=core.num(self._in(inp, "LUX")),
            tap=self._in(inp, "TAP") is True,
            scene_in=core.num(self._in(inp, "SCENE")),
            off=self._in(inp, "OFF") is True,
            acts=[core.num(self._in(inp, f"ACT{i + 1}")) for i in range(core.MAX_CIRCUITS)],
            states=[self._in(inp, f"STATE{i + 1}") for i in range(core.MAX_CIRCUITS)],
            scene_ha=ha_scene,
            en=inp.get("EN") is not False and self.ha_auto,
            house=house,
            central=cen,
            cmd=cmd,
        )
        res = self.logic.step(ev)
        if res.wake is not None:
            self.schedule(res.wake)
        why = tx.get(res.why, res.why).format(
            **{"scene": res.scene, "s": 0, "lux": 0.0, "target": 0.0, **res.args}
        )
        if "target" in res.args:
            why += _CONST.get(str(self.p.get("lang", "en")), _CONST["en"]).format(**res.args)
        if self._scenes_bad:
            why += _BAD_SCENES.get(str(self.p.get("lang", "en")), _BAD_SCENES["en"])
        self._fb = {
            "on": res.on,
            "hand": res.hand,
            "lock": bool(cen and cen["lock"]),
            "night": res.night,
            "scene": res.scene,
        }
        self._scene_now = res.scene
        res.status["scenes"] = (
            "input_invalid" if self._scenes_bad else "input" if self._scenes_in else "param"
        )
        out: Outputs = {
            "BRI": res.bri[0],
            "SCENE": float(res.scene),
            "ON": res.on,
            "HAND": res.hand,
            "NIGHT": res.night,
            "WHY": why,
            "STATUS": res.status,
        }
        for i in range(core.MAX_CIRCUITS):
            out[f"L{i + 1}"] = res.data[i]
        return out

    def _take_scenes(self, inp: Inputs) -> None:
        """The ``SCENES`` input replaces the param when it is a valid list; an invalid one keeps
        the last valid list (``_scenes_bad`` for the WHY note), a missing value changes nothing."""
        if "SCENES" not in self.wired_inputs:
            return
        raw = inp.get("SCENES")
        if raw is None:
            return
        if isinstance(raw, dict) and isinstance(raw.get("scenes"), list):
            raw = raw["scenes"]
        n = self.logic.cfg.circuits
        if isinstance(raw, list) and not core.check_scenes(raw, n):
            self._scenes_bad = False
            if raw != self._scenes_in:
                self._scenes_in = raw
                self.logic.cfg = self._cfg()
        else:
            self._scenes_bad = True

    @staticmethod
    def _bool(v: Any) -> bool | None:
        return v if isinstance(v, bool) else None
