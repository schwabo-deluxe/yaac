"""LIGHT_SCENE_MGR: scenes, triggers and priorities for any number of lamps in any plan. It is a
source of the central bus domain ``lamp``: it sends one claim per lamp and active scene to the
``LAMP`` blocks (the only writers) and never writes a lamp itself. The rules live in
``scene_mgr_core``; this block wires them to ports, texts, retain and Home Assistant (a select of
the manual scenes and the switch "light automation"). No homeassistant."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.central import house_view
from ..engine.types import PortType
from . import scene_mgr_core as core
from .base import Block, HouseCaps, Inputs, Outputs, register
from .central import target_problems
from .select_expose import SceneSpec, SelectHost, SelectSpec

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA
LANGS = ("en", "de")

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "idle": "No scene: nobody there",
        "idle_unwired": "No scene active",
        "idle_away": "No automatic scene in this house mode",
        "bright": "Not switched on: bright enough",
        "auto_on": "Presence: scene {scene}",
        "auto_scene": "House mode: scene {scene}",
        "auto_off": "Nobody there (run-on over): the lamps are released",
        "disabled": "Switched off (EN or automation switch): no claims",
        "manual": "Scene {scene} (manual)",
        "manual_off": "Off (manual)",
        "manual_auto": "Manual scene ended: back to automatic",
        "manual_timeout": "Manual scene timed out: back to automatic",
        "tap_end": "Tap: manual scene ended",
        "end": "End input: manual scene ended",
        "learned": "Learned: {lamp} in scene {scene}",
        "learn_cleared": "Learned levels cleared",
        "learn_reverted": "Resume: hand change at {lamp} in scene {scene} dropped",
        "learn_time": "Not adopted: hand change at {lamp} in time scene {scene}",
        "learned_time": "Time scene {scene}: {lamp} scaled to the hand level",
        "time": "Time scene {scene}",
        "time_hand": "Time scene {scene} (adjusted by hand)",
        "rebased": "Time scene {scene}: {lamp} adjusted by hand, continues from there",
        "time_off_house": "Away or vacation: time scene {scene} is off",
    },
    "de": {
        "idle": "Keine Szene: niemand da",
        "idle_unwired": "Keine Szene aktiv",
        "idle_away": "Keine Automatikszene in diesem Hausmodus",
        "bright": "Nicht eingeschaltet: hell genug",
        "auto_on": "Präsenz: Szene {scene}",
        "auto_scene": "Hausmodus: Szene {scene}",
        "auto_off": "Niemand da (Nachlauf vorbei): die Lampen werden freigegeben",
        "disabled": "Ausgeschaltet (EN oder Automatik-Schalter): keine Anforderungen",
        "manual": "Szene {scene} (manuell)",
        "manual_off": "Aus (manuell)",
        "manual_auto": "Manuelle Szene beendet: zurück auf Automatik",
        "manual_timeout": "Manuelle Szene abgelaufen: zurück auf Automatik",
        "tap_end": "Taster: manuelle Szene beendet",
        "end": "Eingang END: manuelle Szene beendet",
        "learned": "Gelernt: {lamp} in Szene {scene}",
        "learn_cleared": "Gelernte Werte gelöscht",
        "learn_reverted": "Fortsetzen: Handänderung an {lamp} in Szene {scene} verworfen",
        "learn_time": "Nicht übernommen: Handänderung an {lamp} in Zeitszene {scene}",
        "learned_time": "Zeitszene {scene}: {lamp} auf den Handwert skaliert",
        "time": "Zeitszene {scene}",
        "time_hand": "Zeitszene {scene} (von Hand angepasst)",
        "rebased": "Zeitszene {scene}: {lamp} von Hand angepasst, läuft ab hier weiter",
        "time_off_house": "Abwesend oder Urlaub: Zeitszene {scene} ist aus",
    },
}
_AUTO = {"en": "Auto", "de": "Auto"}
_OFF = {"en": "Off", "de": "Aus"}
_SELECT_NAME = {"en": "Light scene", "de": "Lichtszene"}


@register("LIGHT_SCENE_MGR", "io", "LSM")
class LightSceneMgr(SelectHost, Block):
    """Scene manager: sends claims for its scenes to the LAMP blocks (central bus domain
    ``lamp``). The manual scene wins over the automatic one where both have a lamp; a lamp that
    is not in the active scene is not touched. A change at a lamp is learned into the scene."""

    plan_named = True

    handles_invalid = True
    retain = True
    bus_domain: ClassVar[str | None] = "lamp"
    house = HouseCaps(frozenset({"mode"}))
    hidden_ports: ClassVar[tuple[str, ...]] = ("_house", "_select", "_ha")
    debug_kind: ClassVar[str | None] = "scene_mgr"
    debug_fields: ClassVar[dict[str, dict[str, Any]]] = {
        "pres": {"kind": "lane", "group": "pres", "label": "Presence"},
        "mot": {"kind": "lane", "group": "mot", "label": "Motion"},
        "en": {"kind": "lane", "group": "en", "label": "Automation on"},
        "auto": {"kind": "lane", "group": "auto", "label": "Automatic scene"},
        "present": {"kind": "lane", "group": "present", "label": "Present"},
        "house": {"kind": "lane", "group": "house", "label": "House mode"},
        "lux": {"kind": "line", "group": "lux", "unit": "lx", "label": "Lux", "window_s": 60.0},
        "sun": {"kind": "line", "group": "sun", "unit": "h", "label": "Sunset", "db": 0.01,
                "window_s": 60.0},
        "scene": {"kind": "lane", "group": "scene", "label": "Scene"},
        "@state": {"volatile": ["time_adapt"]},
    }  # fmt: skip

    inputs: ClassVar[dict[str, PortType]] = {
        "PRES": B,
        "MOT": B,
        "LUX": R,
        "SUN": R,
        "RISE": R,
        "SCENE": R,
        "TAP": B,
        "END": B,
        "EN": B,
        "LEARN": D,
        "CLEAR_LEARN": B,
        "START": B,
        "_house": D,
        "_select": D,
        "_ha": D,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"EN": True}
    outputs: ClassVar[dict[str, PortType]] = {"SCENE": R, "WHY": T, "STATUS": D}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "title": "",
        "targets": [],
        "scenes": [],
        "auto_scene": core.DEFAULT_AUTO,
        "lux_on": 30.0,
        "t_run_on_s": 900.0,
        "manual_timeout_s": 14400.0,
        "sunset_fallback": "19:00",
        "time_gate": "house",
        "learn": True,
        "expose": True,
        "expose_scenes": True,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "title": {"desc": "name of the scene manager in Home Assistant entities and lists"},
        "targets": {
            "kind": "central_targets",
            "desc": "the LAMP blocks it sends claims to: [{plan, block}]",
        },
        "scenes": {
            "desc": "scenes: id, name, kind (base | auto | manual | time), prio, "
            "lamps {lamp id: {bri, ct | hs | rgb, up_s, down_s, cycle [{ct | hs | rgb, bri}], "
            "period_s}}; time scene: anchor (clock | "
            "sunset | trigger), days, active, window {from HH:MM, to HH:MM | sun} (trigger), lamps "
            "{lamp id: {curve: [{t minutes | at HH:MM, bri 0..100 | keep, ct | hs | rgb}]}}; "
            "any scene except base: override_hand (true: the scene ends a hand pause on its lamps "
            "when it starts and ranks above the claims that started before it); time scene: "
            "hand (pause | rebase: "
            "a hand change at a lamp is no pause, the changed channel runs from the hand value to "
            "the next curve point)"
        },
        "auto_scene": {"desc": "automatic scene (id of an auto scene, 0 = none) per house mode"},
        "lux_on": {"unit": "lx", "min": 0, "desc": "automatic switches on only below this"},
        "t_run_on_s": {"unit": "s", "min": 0, "desc": "run-on after the room is empty"},
        "manual_timeout_s": {
            "unit": "s",
            "min": 0,
            "desc": "a manual scene ends after this time (0 = never)",
        },
        "sunset_fallback": {
            "desc": "sunset (HH:MM) of the time scenes when SUN is not wired or has no valid value"
        },
        "time_gate": {
            "options": list(core.TIME_GATES),
            "desc": "house: time scenes run only while the house is present, asleep or has guests "
            "(off when away or on vacation; without house info they run); always: ignore the "
            "house mode",
        },
        "learn": {"kind": "bool", "desc": "learn a change at a lamp into the active scene"},
        "expose": {
            "kind": "bool",
            "desc": "offer the scene select and the light automation switch to Home Assistant",
        },
        "expose_scenes": {
            "kind": "bool",
            "desc": "with expose: also offer every manual scene as a scene entity (activating it "
            "starts that scene)",
        },
        "lang": {"options": list(LANGS), "desc": "language of WHY and of the select"},
        "LUX": {"unit": "lx"},
        "SUN": {"unit": "h", "desc": "sunset in hours of the day (SET of a SUN block)"},
        "RISE": {
            "unit": "h",
            "desc": "sunrise in hours of the day (RISE of a SUN block): end of a trigger window "
            "with to: sunrise",
        },
        "SCENE": {"desc": "id of a manual scene to start (0 = back to automatic)"},
        "TAP": {"desc": "toggles the last manual scene and automatic"},
        "END": {"desc": "ends the manual scene"},
        "LEARN": {"desc": "LEARN output of the LAMP blocks (a change at a lamp)"},
        "CLEAR_LEARN": {"desc": "drops all learned levels"},
        "START": {
            "desc": "while true, starts the time scenes with anchor trigger (once per day, "
            "inside their window)"
        },
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.logic = core.MgrLogic(self._cfg())
        self.ha_auto = True
        self._pick: int | None = None
        self._scene_now = 0
        self._manual_now: int | None = None
        self._claims: list[dict[str, Any]] = []
        self._learn_seen: set[str] = set()
        self._clear_reqs: list[tuple[int | None, str | None]] = []
        self._dbg: dict[str, Any] | None = None
        self._events: list[dict[str, Any]] = []

    # -- parameters --
    def _cfg(self) -> core.Cfg:
        p = {**type(self).params, **self.p}

        def f(key: str) -> float:
            v = core.num(p.get(key))
            return v if v is not None and v >= 0 else float(type(self).params[key])

        auto = p.get("auto_scene")
        return core.Cfg(
            scenes=core.parse_scenes(p.get("scenes")),
            auto_scene={
                str(k): v
                for k, v in (auto if isinstance(auto, dict) else core.DEFAULT_AUTO).items()
                if isinstance(v, int) and not isinstance(v, bool)
            },
            lux_on=f("lux_on"),
            t_run_on=f("t_run_on_s"),
            manual_timeout=f("manual_timeout_s"),
            learn=p.get("learn") is not False,
            time_gate=str(p["time_gate"]) if p.get("time_gate") in core.TIME_GATES else "house",
            sunset_fallback=self._fallback_hours(p.get("sunset_fallback")),
        )

    @staticmethod
    def _fallback_hours(v: Any) -> float:
        try:
            h, m = cal.parse_time(str(v))
        except ValueError:
            return core.DEFAULT_SUNSET_H
        return h + m / 60.0

    def update_params(self, params: dict[str, Any]) -> None:
        super().update_params(params)
        self.logic.cfg = self._cfg()

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        out = target_problems(p.get("targets"))
        out += core.check_scenes(p.get("scenes"))
        out += core.check_auto_map(p.get("auto_scene"), core.parse_scenes(p.get("scenes")))
        for key in ("lux_on", "t_run_on_s", "manual_timeout_s"):
            v = core.num(p.get(key))
            if v is None or v < 0:
                out.append(f"{key} must be a number >= 0")
        try:
            cal.parse_time(str(p.get("sunset_fallback")))
        except ValueError:
            out.append("sunset_fallback must be a time HH:MM")
        if p.get("time_gate") not in core.TIME_GATES:
            out.append(f"time_gate: one of {', '.join(core.TIME_GATES)}")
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

    # -- Home Assistant: select of the manual scenes and the switch "light automation" --
    @staticmethod
    def _manual_names(params: dict[str, Any]) -> list[tuple[int, str]]:
        """(id, option text) of the manual scenes in list order; equal names get the id."""
        scenes = core.parse_scenes(params.get("scenes"))
        named = [(s.id, s.name) for s in scenes.values() if s.kind == "manual"]
        names = [n for _, n in named]
        return [(i, f"{n} ({i})" if names.count(n) > 1 else n) for i, n in named]

    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        lang = str(params.get("lang") if params.get("lang") in LANGS else "en")
        head = [_AUTO[lang], _OFF[lang]]
        names = [n for _, n in cls._manual_names({**cls.params, **params})]
        opts = [*head, *(f"{n} *" if n in head else n for n in names)]
        name = str(params.get("title") or "") or _SELECT_NAME[lang]
        return [SelectSpec("scene", name, tuple(opts), "mdi:lightbulb-group")]

    def select_current(self, key: str) -> str | None:
        if key != "scene":
            return None
        (spec,) = self.own_selects()
        m = self._manual_now
        if m is None:
            return spec.options[0]
        if m == 0:
            return spec.options[1]
        for (sid, _), opt in zip(
            self._manual_names({**self.params, **self.p}), spec.options[2:], strict=True
        ):
            if sid == m:
                return opt
        return None

    def select_apply(self, key: str, option: str) -> None:
        (spec,) = self.own_selects()
        if key != "scene" or option not in spec.options:
            return
        i = spec.options.index(option)
        if i == 0:
            self._pick = core.PICK_AUTO
        elif i == 1:
            self._pick = core.PICK_OFF
        else:
            self._pick = self._manual_names({**self.params, **self.p})[i - 2][0]

    @classmethod
    def scene_specs(cls, params: dict[str, Any]) -> list[SceneSpec]:
        if params.get("expose_scenes", True) is False:
            return []
        return [
            SceneSpec(str(i), n, "mdi:palette")
            for i, n in cls._manual_names({**cls.params, **params})
        ]

    def scene_activate(self, key: str) -> None:
        ids = {str(i) for i, _ in self._manual_names({**self.params, **self.p})}
        if key in ids:
            self._pick = int(key)

    def select_attributes(self, key: str) -> dict[str, Any]:
        return {"scene": self._scene_now, "automatic": self.ha_auto}

    # -- central bus (source of the domain ``lamp``) --
    def target_list(self) -> list[tuple[str, str]]:
        raw = self.p.get("targets")
        if not isinstance(raw, list) or target_problems(raw):
            return []
        return [(str(t["plan"]), str(t["block"])) for t in raw]

    def bus_states(self) -> dict[str, Any]:
        return {"claims": self._claims, "lock": False, "off": False, "on": False}

    def take_cmds(self) -> list[tuple[str, float | None]]:
        return []

    def request_clear_learned(self, scene: int | None = None, lamp: str | None = None) -> None:
        """Drop learned levels (all, one scene, one lamp or one lamp of a scene) at the next
        step; the caller wakes the block (``Manager.scene_clear_learned``)."""
        self._clear_reqs.append((scene, lamp))

    # -- run --
    def _in(self, inp: Inputs, name: str) -> Any:
        return inp.get(name) if name in self.wired_inputs else None

    def _learn_msgs(self, inp: Inputs) -> list[dict[str, Any]]:
        """The new learn messages of the ``LEARN`` input addressed to this block."""
        raw = self._in(inp, "LEARN")
        msgs = raw if isinstance(raw, list) else [raw]
        mine = f"{self.plan_id}/{self.id}"
        out: list[dict[str, Any]] = []
        seen: set[str] = set()
        for m in msgs:
            if isinstance(m, dict) and str(m.get("src")) == mine:
                sig = repr(sorted(m.items(), key=lambda kv: kv[0]))
                seen.add(sig)
                if sig not in self._learn_seen:  # (one signature per message of a list)
                    out.append(m)
        self._learn_seen = seen
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        ha = inp.get("_ha")
        if isinstance(ha, dict) and isinstance(ha.get("auto"), bool):
            self.ha_auto = ha["auto"]
        pick, self._pick = self._pick, None
        clear_some, self._clear_reqs = self._clear_reqs, []
        pres, mot = self._in(inp, "PRES"), self._in(inp, "MOT")
        ev = core.Ev(
            now=now,
            pres=pres if isinstance(pres, bool) else None,
            mot=mot if isinstance(mot, bool) else None,
            lux=core.num(self._in(inp, "LUX")),
            sunset=core.num(self._in(inp, "SUN")),
            sunrise=core.num(self._in(inp, "RISE")),
            house=house_view(inp.get("_house")),
            en=inp.get("EN") is not False and self.ha_auto,
            scene_in=core.num(self._in(inp, "SCENE")),
            tap=self._in(inp, "TAP") is True,
            end=self._in(inp, "END") is True,
            clear=self._in(inp, "CLEAR_LEARN") is True,
            start=self._in(inp, "START") is True if "START" in self.wired_inputs else None,
            pick=pick,
            learn=self._learn_msgs(inp),
            clear_some=clear_some,
        )
        res = self.logic.step(ev)
        if res.wake is not None:
            self.schedule(res.wake)
        if res.claims != self._claims:  # (the same list object until the content changes)
            self._claims = res.claims
        self._scene_now = res.scene
        self._manual_now = self.logic.manual
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        # no PRES / MOT wired: "nobody there" is no measurement, neutral text, same code
        wired = "PRES" in self.wired_inputs or "MOT" in self.wired_inputs
        key = "idle_unwired" if res.why == "idle" and not wired else res.why
        why = tx.get(key, key).format(**{"scene": "", "lamp": "", **res.args})
        self._dbg = {"res": res, "ev": ev, "en": ev.en, "pres_wired": wired}
        if res.why == "rebased":
            self._events.append(
                {"kind": "rebased", "scene": res.args.get("scene"), "lamp": res.args.get("lamp")}
            )
        elif res.why in ("learned", "learned_time"):
            self._events.append(
                {"kind": "learned", "scene": res.args.get("scene"), "lamp": res.args.get("lamp")}
            )
        elif res.why == "learn_cleared":
            self._events.append({"kind": "learn_cleared"})
        elif res.why == "learn_reverted":
            self._events.append(
                {
                    "kind": "learn_reverted",
                    "scene": res.args.get("scene"),
                    "lamp": res.args.get("lamp"),
                }
            )
        return {"SCENE": float(res.scene), "WHY": why, "STATUS": res.status}

    # -- debug view --
    def debug_sample(self, drain: bool = True) -> dict[str, Any] | None:
        d = self._dbg
        if d is None:
            return None
        res, ev = d["res"], d["ev"]
        lg = self.logic
        scenes = lg.cfg.scenes
        sc = scenes.get(res.scene)
        name = sc.name if sc is not None else ("Off" if lg.manual == 0 else "")
        st = res.status
        fields: dict[str, Any] = {
            "pres": ev.pres,
            "mot": ev.mot,
            "en": bool(ev.en),
            "auto": lg.auto_on,
            "present": bool(st.get("present")),
            "house": str(ev.house.get("mode") or "") or None,
            "lux": ev.lux,
            "sun": ev.sunset,
            "scene": name or None,
        }
        state = {
            "scene": res.scene,
            "scene_name": name,
            "manual": lg.manual,
            "auto": st.get("auto"),
            "present": bool(st.get("present")),
            "why": res.why,
            "pres_wired": bool(d.get("pres_wired", True)),
            "args": dict(res.args),
            "learned": st.get("learned", {}),
            "time_adapt": st.get("time_adapt", {}),
            "rebase": st.get("rebase", {}),
        }
        events = self._events
        if drain:
            self._events = []
        return {
            "fields": fields,
            "state": state,
            "events": list(events),
            # the scene table is the same for every state: only the fresh sample carries it
            "current": {
                "time": st.get("time", {}),
                "scenes": {
                    str(i): {"name": x.name, "kind": x.kind, "prio": x.prio}
                    for i, x in scenes.items()
                },
            },
        }

    @classmethod
    def debug_render(cls, state: dict[str, Any], lang: str) -> dict[str, Any]:
        tx = _WHY.get(lang, _WHY["en"])
        why = str(state.get("why") or "")
        if why == "idle" and state.get("pres_wired") is False:
            why = "idle_unwired"
        text = tx.get(why, why).format(**{"scene": "", "lamp": "", **(state.get("args") or {})})
        return {**state, "why_text": text}
