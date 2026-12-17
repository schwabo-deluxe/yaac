"""LAMP Resume / Save: RESUME ends the hand pause at once (the lamp fades to the winning claim, the
claims stay), the discarded hand change is reverted in the scene manager (manual scene level, time
factor and colour), SAVE keeps it, ASK goes true when the last hand change has settled
(``hand_ask_s``). Pure cores plus the block with a FakeClock."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks import scene_mgr_core as sm
from custom_components.yaac.blocks.lamp_core import Ev as LampEv
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig as BlockRig
from .helpers import plan
from .test_lamp import T0, bus, claim, hand, lamp_plan, light, out, settle
from .test_light_scene_yield import LAMP, Rig, room
from .test_light_time_hand import DAY, start_hold
from .test_light_time_hand import claim as time_claim
from .test_light_time_hand import rig as time_rig
from .test_manager import FakeIO


def resume(r: Rig, save: bool = False) -> Any:
    ev: LampEv = r.step()
    ev.resume, ev.save = not save, save
    o = r.lamp.step(ev)
    if o.learn is not None:
        r.learn.setdefault(o.learn["src"], []).append(o.learn)
    return o


# -- cores: manual and time scenes ---------------------------------------------------------
def manual_rig() -> Rig:
    r = Rig(("room", room(False)))
    r.run(pick=1)
    r.show(20)
    r.run(dt=20.0)
    return r


def test_resume_in_a_manual_scene_goes_back_and_the_learn_is_reverted() -> None:
    r = manual_rig()
    out_ = r.hand(55)
    m = r.mgrs["room"]
    assert out_.hand and m.learned["1"][LAMP]["level"]["bri"] == 55.0
    o = resume(r)
    assert o.hand is False and o.resumed is True
    assert o.learn["revert"] is True and o.learn["scene"] == 1 and o.learn["lamp"] == LAMP
    o = r.run()  # the manager takes the hand change back, the claim is the scene level again
    assert m.learned == {} and m.learn_prev == {}
    assert o.bri == 20.0 and o.owner == "room:1"


def test_resume_keeps_an_earlier_learned_level() -> None:
    r = manual_rig()
    r.hand(55)
    r.run(dt=30.0)
    r.hand(70)  # a second change in the same pause: only the first one is taken back
    resume(r)
    r.run()
    assert r.mgrs["room"].learned == {}  # (nothing was learned before the pause)
    r = manual_rig()
    m = r.mgrs["room"]
    m.learned = {
        "1": {LAMP: {"sig": sm.level_sig(m.cfg.scenes[1].lamps[LAMP]), "level": {"bri": 33.0}}}
    }
    r.run(dt=40.0)
    r.show(33)
    r.run(dt=40.0)
    r.hand(60)
    resume(r)
    r.run()
    assert m.learned["1"][LAMP]["level"] == {"bri": 33.0}


def test_resume_without_a_pause_is_a_no_op() -> None:
    r = manual_rig()
    before = r.lamp.get_state()
    o = resume(r)
    assert o.resumed is False and o.learn is None and r.lamp.get_state() == before


def test_resume_in_a_time_scene_returns_to_the_curve_value() -> None:
    r = time_rig()
    start_hold(r)
    r.hand(30, 2700)
    m = r.mgrs["time"]
    assert time_claim(r)["level"] == {"bri": 30.0, "ct": 2700} and "1" in m.t_adapt
    o = resume(r)
    assert o.learn["revert"] is True
    o = r.run()
    assert time_claim(r)["level"] == {"bri": 15.0, "ct": 2000} and "follow" not in time_claim(r)
    assert o.bri == 15.0
    assert m.t_adapt == {} and m.t_learned == {} and m.learn_prev == {}


def test_resume_in_a_time_scene_restores_the_stored_factor() -> None:
    r = time_rig()
    start_hold(r)
    r.hand(30, 2700)  # learned: factor 2
    m = r.mgrs["time"]
    m.learn_prev = {}  # (the pause of the first evening is over)
    r.lamp.paused, r.lamp.hand_sigs, r.lamp.last_learn = False, set(), None
    r.run(dt=DAY)
    r.show(30, 2700)
    r.run(dt=20.0)
    r.hand(45, 2700)  # factor 3 in this window
    assert m.t_learned["1"][LAMP]["scale"] == 3.0
    resume(r)
    r.run()
    assert m.t_learned["1"][LAMP]["scale"] == 2.0 and m.t_adapt == {}
    assert time_claim(r)["level"] == {"bri": 30.0, "ct": 2700}


def test_save_keeps_the_hand_change_and_a_later_resume_does_not_revert() -> None:
    r = manual_rig()
    r.hand(55)
    m = r.mgrs["room"]
    o = resume(r, save=True)
    # SAVE tells the manager to forget what a revert would have brought back
    assert o.hand is True and o.learn["commit"] is True and o.ask is False
    r.run()
    assert m.learn_prev == {}
    o = resume(r)
    assert o.resumed is True and o.learn is None
    assert m.learned["1"][LAMP]["level"]["bri"] == 55.0


def test_save_then_another_hand_change_then_resume_keeps_the_saved_change() -> None:
    r = manual_rig()
    r.hand(55)
    m = r.mgrs["room"]
    resume(r, save=True)
    r.run(dt=30.0)
    o = r.hand(70)  # a new hand change after SAVE is a fresh one for the manager
    assert o.learn is None or o.learn.get("fresh") is True
    assert m.learned["1"][LAMP]["level"]["bri"] == 70.0
    o = resume(r)
    assert o.resumed is True and o.learn["revert"] is True
    r.run()
    assert m.learned["1"][LAMP]["level"]["bri"] == 55.0  # only the second change is taken back


def test_a_pause_that_ends_by_itself_commits_so_no_stale_revert_is_kept() -> None:
    m = room(False)
    msg = {"source": "manual", "src": "room", "scene": 1, "lamp": LAMP, "level": {"bri": 55.0}}
    m.step(sm.Ev(now=T0, pick=1))
    m.step(sm.Ev(now=T0 + 5, learn=[msg]))
    assert m.learn_prev["1"][LAMP]["kind"] == "level"
    m.step(sm.Ev(now=T0 + 10, learn=[{**msg, "commit": True}]))  # the pause ended without revert
    assert m.learn_prev == {} and m.learned["1"][LAMP]["level"]["bri"] == 55.0
    # a later revert (of another pause that never learned) finds nothing to bring back
    m.step(sm.Ev(now=T0 + 20, learn=[{**msg, "revert": True}]))
    assert m.learned["1"][LAMP]["level"]["bri"] == 55.0


def test_manager_state_with_learn_prev_survives_a_restart() -> None:
    r = manual_rig()
    r.hand(55)
    m = r.mgrs["room"]
    assert m.learn_prev["1"][LAMP]["kind"] == "level"
    m2 = room(False)
    m2.set_state(m.get_state())
    assert m2.learn_prev == m.learn_prev
    st = r.lamp.get_state()
    assert st["last_learn"]["scene"] == 1
    r.lamp.set_state(st)
    assert r.lamp.last_learn == st["last_learn"]


# -- the block: input, ASK timer, SAVE, buttons -------------------------------------------
def brig(params: dict[str, Any] | None = None) -> BlockRig:
    p = plan(
        [
            ("st", "IN_LIGHT"),
            ("rs", "IN_BOOL"),
            ("sv", "IN_BOOL"),
            ("l", "LAMP", {"lamp": "wz", "up_s": 2, "down_s": 4, **(params or {})}),
        ],
        ["st.OUT>l.STATE", "rs.OUT>l.RESUME", "sv.OUT>l.SAVE"],
    )
    r = BlockRig(p, start=T0)
    r.set(st=light(40, ct=2400), rs=False, sv=False)
    return r


def test_resume_input_ends_the_pause_and_fades_to_the_claim() -> None:
    r = brig()
    bus(r, claim("cine", scene=7, bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=2300))
    assert out(r, "HAND") is True and out(r, "LEARN")["level"]["bri"] == 55.0
    r.set(rs=True)
    assert out(r, "HAND") is False
    assert out(r, "LEARN")["revert"] is True and out(r, "LEARN")["scene"] == 7
    assert out(r)["brightness_pct"] == 20 and out(r)["transition"] == 4  # down time of the lamp
    assert out(r, "OWNER") == "p/m:7"
    assert "Resumed" in out(r, "WHY")
    r.set(rs=False)
    r.set(rs=True)  # no pause: nothing happens
    assert out(r, "OWNER") == "p/m:7"


def test_resume_input_high_at_start_is_no_edge() -> None:
    r = brig()
    bus(r, claim("cine", scene=7, bri=20))
    settle(r)
    hand(r, light(55))
    r.set(rs=False)
    assert out(r, "HAND") is True


def test_ask_comes_after_the_settle_time_and_restarts_on_a_new_change() -> None:
    r = brig({"hand_ask_s": 60})
    bus(r, claim("cine", scene=7, bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=2300))
    assert out(r, "ASK") is False
    r.clock.advance(40)
    hand(r, light(70, ct=2500))  # still searching the colour: the timer restarts
    r.clock.advance(50)
    assert out(r, "ASK") is False
    r.clock.advance(15)
    assert out(r, "ASK") is True
    r.clock.advance(300)
    assert out(r, "ASK") is True  # (stays until answered)
    hand(r, light(30, ct=2500))  # a new change: the question ends, comes again later
    assert out(r, "ASK") is False
    r.clock.advance(70)
    assert out(r, "ASK") is True


def test_save_ends_ask_keeps_learn_and_the_pause() -> None:
    r = brig({"hand_ask_s": 60})
    bus(r, claim("cine", scene=7, bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=2300))
    r.clock.advance(60)
    assert out(r, "ASK") is True
    r.set(sv=True)
    assert out(r, "ASK") is False and out(r, "HAND") is True
    r.clock.advance(200)
    assert out(r, "ASK") is False  # answered: not asked again for this change
    r.set(rs=True)  # a later resume: nothing to take back
    assert out(r, "HAND") is False and out(r, "LEARN").get("revert") is None


def test_resume_ends_ask_and_hand_ask_zero_never_asks() -> None:
    r = brig({"hand_ask_s": 60})
    bus(r, claim("cine", scene=7, bri=20))
    settle(r)
    hand(r, light(55))
    r.clock.advance(60)
    assert out(r, "ASK") is True
    r.set(rs=True)
    assert out(r, "ASK") is False
    r = brig({"hand_ask_s": 0})
    bus(r, claim("cine", scene=7, bri=20))
    settle(r)
    hand(r, light(55))
    r.clock.advance(3600)
    assert out(r, "ASK") is False


def test_ha_buttons_resume_and_save() -> None:
    r = brig()
    bus(r, claim("cine", scene=7, bri=20))
    settle(r)
    hand(r, light(55))
    r.rt.set_hidden("l", "_ha", {"save": 5})
    assert out(r, "HAND") is True and out(r, "LEARN").get("revert") is None
    r.rt.set_hidden("l", "_ha", {"save": 5, "resume": 6})
    assert out(r, "HAND") is False


def test_exposed_buttons_of_the_manager() -> None:
    mgr = Manager(FakeClock(), FakeIO())
    mgr.load([])
    mgr.start()
    p = lamp_plan("a", ("l1", {"lamp": "wz", "title": "Stehlampe"}))
    mgr.save(p)
    mgr.set_enabled("a", True)
    ents = {e["key"]: e for e in mgr.central_controls() if e["block_id"] == "l1"}
    assert set(ents) == {"a.l1.central_lamp_resume", "a.l1.central_lamp_save"}
    e = ents["a.l1.central_lamp_resume"]
    assert (e["type"], e["port"], e["name"]) == ("BUTTON", "lamp_resume", "Stehlampe")
    assert mgr.central_state("a", "l1", "lamp_resume") is True
    mgr.central_press("a", "l1", "lamp_resume")
    mgr.central_press("a", "l1", "lamp_save")
    rt = mgr.plans["a"].runtime
    ha = rt.hidden("l1", "_ha")
    assert set(ha) == {"resume", "save"} and ha["resume"] != ha["save"]
    q = lamp_plan("b", ("l1", {"lamp": "kueche", "expose": False}))
    mgr.save(q)
    assert [e for e in mgr.central_controls() if e["plan_id"] == "b"] == []


# -- recent colours (favourite colours) ------------------------------------------------------
from custom_components.yaac.blocks.recent_colours import MAX_COLOURS, RecentColours, entry_of_state  # noqa: E402


def ct(k: int) -> dict[str, Any]:
    return {"color_temp_kelvin": k}


def test_recent_colour_needs_the_minimum_time_and_a_change_restarts_it() -> None:
    rc = RecentColours()
    assert rc.observe(0, ct(2700), 900) == 900
    assert rc.observe(899, ct(2710), 900) == 1  # within the tolerance: the timer goes on
    assert rc.colours == []
    assert rc.observe(1000, ct(3500), 900) == 900  # another colour: restart
    assert rc.observe(1850, ct(3500), 900) == 50 and rc.colours == []
    assert rc.observe(1900, ct(3500), 900) is None and rc.colours == [ct(3500)]
    assert rc.observe(5000, ct(3500), 900) is None and len(rc.colours) == 1  # (once)
    rc.observe(5001, None, 900)  # lamp off: reset
    assert rc.observe(5002, ct(2000), 900) == 900


def test_recent_colours_dedupe_order_and_max() -> None:
    rc = RecentColours()
    t = 0.0
    for k in (2000, 2500, 3000, 2010):  # 2010 merges with 2000 and moves to the front
        rc.observe(t, ct(k), 10)
        t += 20
        rc.observe(t, ct(k), 10)
        t += 20
    assert rc.colours == [ct(2010), ct(3000), ct(2500)]
    for k in range(3200, 3200 + 12 * 100, 100):
        rc.observe(t, ct(k), 10)
        t += 20
        rc.observe(t, ct(k), 10)
        t += 20
    assert len(rc.colours) == MAX_COLOURS and rc.colours[0] == ct(4300)
    # hue wraps around 360, rgb stays rgb
    rc = RecentColours()
    for e in (
        {"hs_color": [359.0, 80.0]},
        {"rgb_color": [10, 20, 30]},
        {"hs_color": [1.0, 81.0]},
    ):
        rc.observe(t, e, 0)
        t += 1
        rc.observe(t, e, 0)
        t += 1
    assert rc.colours == [{"hs_color": [1.0, 81.0]}, {"rgb_color": [10, 20, 30]}]


def test_recent_colours_ignore_brightness_only_and_off_states() -> None:
    assert entry_of_state(light(50)) is None and entry_of_state(light(0, ct=2700)) is None
    assert entry_of_state(light(50, ct=2700)) == ct(2700)
    assert entry_of_state(light(50, hs=[10.0, 20.0])) == {"hs_color": [10.0, 20.0]}


def test_lamp_block_collects_and_retains_recent_colours() -> None:
    r = brig({"recent_min_s": 900})
    got: list[list[dict[str, Any]]] = []
    r.rt.blocks["l"].on_favorites = got.append
    r.set(st=light(40, ct=2400))
    r.clock.advance(800)
    r.set(st=light(70, ct=2400))  # brightness changes do not restart the timer
    r.clock.advance(100)
    assert r.rt.blocks["l"].favorite_colors() == [ct(2400)] and got == [[ct(2400)]]
    r.set(st=light(40, hs=[30.0, 60.0]))  # a new colour: the timer restarts
    r.clock.advance(899)
    assert len(r.rt.blocks["l"].favorite_colors()) == 1
    r.clock.advance(2)
    assert r.rt.blocks["l"].favorite_colors() == [{"hs_color": [30.0, 60.0]}, ct(2400)]
    kept = r.rt.retained_states(every=True)
    r2 = BlockRig(r.rt.plan, start=T0 + 5000, restore=kept)
    assert r2.rt.blocks["l"].favorite_colors() == [{"hs_color": [30.0, 60.0]}, ct(2400)]
    off = brig({"recent_colors": False, "recent_min_s": 1})
    off.set(st=light(40, ct=2400))
    off.clock.advance(100)
    assert off.rt.blocks["l"].favorite_colors() == []


def test_manager_hands_the_colours_to_the_io_for_a_light_entity() -> None:
    class Io(FakeIO):
        def __init__(self) -> None:
            super().__init__()
            self.fav: list[tuple[str, list[dict[str, Any]]]] = []

        def favorite_colors(self, entity_id: str, colours: list[dict[str, Any]]) -> None:
            self.fav.append((entity_id, colours))

    io = Io()
    clock = FakeClock()
    mgr = Manager(clock, io)
    mgr.load([])
    mgr.start()
    p = lamp_plan("a", ("l", {"lamp": "wz", "entity": "light.wz"}))
    q = lamp_plan("b", ("l", {"lamp": "kueche"}))  # no entity: nothing to write
    mgr.save(p)
    mgr.save(q)
    mgr.set_enabled("a", True)
    mgr.set_enabled("b", True)
    for pid in ("a", "b"):
        rt = mgr.plans[pid].runtime
        rt.blocks["l"].logic.recent.colours = [ct(2700)]
        rt.set_hidden("l", "_central", {"claims": [], "sources": []})
    assert io.fav == [("light.wz", [ct(2700)])]
    rt = mgr.plans["a"].runtime
    rt.set_hidden("l", "_central", {"claims": [], "sources": []})
    assert len(io.fav) == 1  # (written when the list changes only)
