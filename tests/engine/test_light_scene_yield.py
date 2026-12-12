"""LIGHT_SCENE_MGR lamp entry ``yield`` ("automation may override"): the claim of a manual scene
entry has priority 15, so an active automatic claim (20) of any manager wins and the entry shows
again when the room is empty; time claims (10) lose to it, a non-yielded entry (50) keeps winning.
Pure cores (MgrLogic -> LampLogic) with explicit times, no Home Assistant."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Cfg as LampCfg
from custom_components.yaac.blocks.lamp_core import Ev as LampEv
from custom_components.yaac.blocks.lamp_core import LampLogic

T0 = 1_000_000.0
LAMP = "retro"


def room(yield_: bool, prio: float | None = None) -> sm.MgrLogic:
    """The room manager: manual scene 1 "Kino" at 20 % on the lamp (optionally yielding)."""
    ent: dict[str, Any] = {"bri": 20, "ct": 2200}
    if yield_:
        ent["yield"] = True
    sc: dict[str, Any] = {"id": 1, "name": "Kino", "kind": "manual", "lamps": {LAMP: ent}}
    if prio is not None:
        sc["prio"] = prio
    assert sm.check_scenes([sc]) == []
    return sm.MgrLogic(sm.Cfg(scenes=sm.parse_scenes([sc]), t_run_on=0.0))


def kitchen() -> sm.MgrLogic:
    """The kitchen manager: automatic motion scene at 60 %."""
    sc = {"id": 1, "name": "Motion", "kind": "auto", "lamps": {LAMP: {"bri": 60, "ct": 2700}}}
    return sm.MgrLogic(
        sm.Cfg(
            scenes=sm.parse_scenes([sc]), auto_scene={**sm.DEFAULT_AUTO, "present": 1}, t_run_on=0.0
        )
    )


def tagged(out: sm.Out, src: str) -> list[dict[str, Any]]:
    return [{**c, "src": src} for c in out.claims]


class Rig:
    def __init__(self, *mgrs: tuple[str, sm.MgrLogic]) -> None:
        self.mgrs = dict(mgrs)
        self.lamp = LampLogic(LampCfg(lamp=LAMP, up_s=0.0, down_s=0.0))
        self.t = T0
        self.claims: dict[str, list[dict[str, Any]]] = {k: [] for k in self.mgrs}

    def step(
        self, dt: float = 1.0, pres: bool | None = None, pick: int | None = None, **evk: Any
    ) -> LampEv:
        self.t += dt
        for name, m in self.mgrs.items():
            ev = sm.Ev(
                now=self.t,
                pres=pres if name == "kitchen" else None,
                pick=pick if name == "room" else None,
                **evk,
            )
            self.claims[name] = tagged(m.step(ev), name)
        return LampEv(now=self.t, state=None, claims=[c for v in self.claims.values() for c in v])

    def run(self, **kw: Any):
        out = self.lamp.step(self.step(**kw))
        return out


def level(out: Any) -> tuple[float, str]:
    return out.bri, out.args.get("claim", "")


def test_check_yield_must_be_bool() -> None:
    bad = [{"id": 1, "kind": "manual", "lamps": {"a": {"bri": 10, "yield": "yes"}}}]
    assert sm.check_scenes(bad) == ["scenes[1].lamps[a].yield must be true or false"]


def test_yielded_entry_loses_to_motion_and_returns() -> None:
    r = Rig(("room", room(True)), ("kitchen", kitchen()))
    r.run(pres=False)
    out = r.run(pick=1)
    assert out.bri == 20 and out.args["prio"] == sm.YIELD_PRIO
    out = r.run(pres=True)  # motion in the kitchen: the automatic scene wins
    assert out.bri == 60 and out.args["prio"] == 20.0
    out = r.run(pres=False)  # room empty: the level-less claim does not compete
    out = r.run(dt=5.0)
    assert out.bri == 20 and out.args["prio"] == sm.YIELD_PRIO


def test_plain_entry_keeps_winning() -> None:
    r = Rig(("room", room(False)), ("kitchen", kitchen()))
    r.run(pres=False)
    r.run(pick=1)
    out = r.run(pres=True)
    assert out.bri == 20 and out.args["prio"] == 50.0
    out = r.run(pres=False)
    assert out.bri == 20


def test_yielded_entry_beats_time_claim() -> None:
    r = Rig(("room", room(True)))
    r.run()
    r.run(pick=1)
    time_claim = {
        "src": "other", "source": "time9", "scene": 9, "prio": 10.0, "kind": "time",
        "level": {"bri": 5.0}, "ts": T0, "room_empty": False, "lamp": LAMP,
    }  # fmt: skip
    ev = r.step()
    ev.claims = [*(ev.claims or []), time_claim]
    out = r.lamp.step(ev)
    assert out.bri == 20 and out.args["prio"] == sm.YIELD_PRIO


def test_yield_prio_capped_by_scene_prio_and_off_entry() -> None:
    m = room(True, prio=12.0)
    out = m.step(sm.Ev(now=T0, pick=1))
    assert out.claims[0]["prio"] == 12.0
    # auto scenes ignore the flag
    sc = {"id": 1, "kind": "auto", "lamps": {LAMP: {"bri": 5, "yield": True}}}
    c = sm.MgrLogic(
        sm.Cfg(scenes=sm.parse_scenes([sc]), auto_scene={**sm.DEFAULT_AUTO, "present": 1})
    )
    assert c.step(sm.Ev(now=T0, pres=True)).claims[0]["prio"] == 20.0


def test_hand_change_while_yielded_wins_is_learned() -> None:
    r = Rig(("room", room(True)))
    r.run()
    r.run(pick=1)
    seen = {"on": True, "bri": 20.0, "mode": "ct", "ct": 2200, "hs": None, "rgb": None}
    ev = r.step(dt=5.0)
    ev.state = seen
    r.lamp.step(ev)
    learned = None
    for _ in range(4):  # hand change to 70 % that stays
        ev = r.step(dt=5.0)
        ev.state = {**seen, "bri": 70.0}
        out = r.lamp.step(ev)
        learned = learned or out.learn
    assert learned is not None
    assert learned["scene"] == 1 and learned["source"] == "manual" and learned["lamp"] == LAMP
