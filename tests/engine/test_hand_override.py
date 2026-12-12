"""HAND_OVERRIDE: manual change at the device pauses the automatic (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime

from .helpers import Rig, plan

MIN = 60.0


def rig(params: dict[str, Any] | None = None, **start: Any) -> Rig:
    p = plan(
        [
            ("auto", "IN_REAL"),
            ("act", "IN_REAL"),
            ("en", "IN_BOOL"),
            ("fr", "IN_BOOL"),
            ("rst", "IN_BOOL"),
            (
                "ho",
                "HAND_OVERRIDE",
                {"tol": 0.3, "t_stable_s": 900, "t_pause_s": 14400, **(params or {})},
            ),
        ],
        [
            "auto.OUT>ho.AUTO",
            "act.OUT>ho.ACT",
            "en.OUT>ho.EN",
            "fr.OUT>ho.FREEZE",
            "rst.OUT>ho.RST",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"act": 21.0, "auto": 21.0, "en": True, "fr": False, "rst": False, **start})
    return r


def o(r: Rig, port: str = "OUT") -> Any:
    return r.out("ho", port)


def hand(r: Rig, to: float = 23.0) -> None:
    """The user changes the device and the deviation stands long enough."""
    r.set(act=to)
    r.clock.advance(901)


def test_detection_after_t_stable() -> None:
    r = rig()
    assert o(r) == 21.0 and o(r, "HAND") is False
    r.set(act=23.0)
    r.clock.advance(899)
    assert o(r) == 21.0 and o(r, "HAND") is False
    r.clock.advance(2)
    assert o(r) == 23.0 and o(r, "HAND") is True
    assert o(r, "REMAIN") > 238  # about 240 min


def test_short_deviation_is_ignored() -> None:
    r = rig()
    r.set(act=23.0)
    r.clock.advance(600)
    r.set(act=21.0)  # our own write came back
    r.clock.advance(2000)
    assert o(r, "HAND") is False
    r.set(act=23.0)  # the timer starts anew
    r.clock.advance(600)
    assert o(r, "HAND") is False
    r.set(act=21.2)  # within the tolerance
    r.clock.advance(2000)
    assert o(r, "HAND") is False and o(r) == 21.0


def test_out_follows_manual_changes_in_the_pause() -> None:
    r = rig()
    hand(r)
    r.clock.advance(300)  # outside the echo window of our own write
    r.set(act=24.0)
    r.clock.advance(800)
    assert o(r) == 23.0 and o(r, "HAND") is True  # not yet: has to stay for t_stable_s
    r.clock.advance(101)
    assert o(r) == 24.0 and o(r, "HAND") is True


def test_pause_expires() -> None:
    r = rig({"t_pause_s": 3600})
    hand(r)
    r.clock.advance(3590)
    assert o(r, "HAND") is True
    assert o(r, "REMAIN") <= 1.0
    r.clock.advance(10)
    assert o(r, "HAND") is False and o(r) == 21.0 and o(r, "REMAIN") == 0.0


def test_remain_counts_down() -> None:
    r = rig()
    hand(r)
    r.clock.advance(30 * MIN)
    assert 208 < o(r, "REMAIN") < 211


def test_ends_on_auto_change() -> None:
    r = rig()
    hand(r)
    r.set(auto=21.2)  # within the tolerance: pause goes on
    assert o(r, "HAND") is True and o(r) == 23.0
    r.set(auto=20.0)
    r.clock.advance(6)  # AUTO has to stand for a few seconds
    assert o(r, "HAND") is False and o(r) == 20.0


def test_end_on_auto_change_off() -> None:
    r = rig({"end_on_auto_change": False})
    hand(r)
    r.set(auto=18.0)
    assert o(r, "HAND") is True and o(r) == 23.0


def test_rst_rising_edge_ends_the_pause() -> None:
    r = rig()
    hand(r)
    r.set(rst=True)
    assert o(r, "HAND") is False and o(r) == 21.0
    r.set(rst=False)
    assert o(r, "HAND") is False


def test_rst_held_does_not_block_a_later_pause() -> None:
    r = rig({"t_stable_s": 60})
    r.set(rst=True)  # already high: no edge to come
    r.set(act=23.0)
    r.clock.advance(61)
    assert o(r, "HAND") is True


def test_en_false() -> None:
    r = rig()
    hand(r)
    r.set(en=False)
    assert o(r, "HAND") is False and o(r) == 21.0
    r.set(act=25.0)
    r.clock.advance(5000)
    assert o(r, "HAND") is False and o(r) == 21.0


def test_freeze_window_setback_is_no_manual_change() -> None:
    r = rig()
    r.set(fr=True)  # window opens: remembered ACT = 21
    r.set(act=16.0)  # the plan writes the setback
    r.clock.advance(3000)
    assert o(r, "HAND") is False and o(r) == 21.0
    r.set(fr=False)  # window closed, the device is written back
    r.clock.advance(5)
    r.set(act=21.0)
    r.clock.advance(3000)
    assert o(r, "HAND") is False and o(r) == 21.0


def test_freeze_end_with_device_still_at_setback() -> None:
    r = rig()
    r.set(fr=True)
    r.set(act=16.0)
    r.clock.advance(100)
    r.set(fr=False)
    r.clock.advance(800)  # ACT still 16, within the grace time
    assert o(r, "HAND") is False
    r.set(act=21.0)
    r.clock.advance(3000)
    assert o(r, "HAND") is False


def test_freeze_keeps_the_manual_value_of_a_running_pause() -> None:
    r = rig()
    hand(r)
    r.set(fr=True)
    r.set(act=16.0)  # setback during the pause
    assert o(r) == 23.0 and o(r, "HAND") is True
    r.set(fr=False)
    r.set(act=23.0)
    assert o(r) == 23.0


def test_freeze_compares_the_remembered_value() -> None:
    """A deviation that existed at the rising edge does not start a pause during FREEZE."""
    r = rig()
    r.set(act=23.0)
    r.clock.advance(500)
    r.set(fr=True)
    r.clock.advance(3000)
    assert o(r, "HAND") is False
    r.set(fr=False)
    r.clock.advance(901)  # grace time: ignored, then counted anew
    r.clock.advance(901)
    assert o(r, "HAND") is True


def test_no_immediate_redetection_after_the_pause() -> None:
    r = rig({"t_pause_s": 3600})
    hand(r)
    r.clock.advance(3600)  # pause over, device still holds 23 (not written yet)
    assert o(r, "HAND") is False and o(r) == 21.0
    r.clock.advance(800)
    assert o(r, "HAND") is False
    r.set(act=21.0)  # the write arrived: matched once
    r.clock.advance(3000)
    assert o(r, "HAND") is False


def test_no_redetection_after_auto_change_until_written() -> None:
    r = rig()
    hand(r)
    r.set(auto=20.0)  # pause ends, the device still shows 23
    r.clock.advance(6)
    r.clock.advance(800)
    assert o(r, "HAND") is False and o(r) == 20.0
    r.set(act=20.0)
    r.set(act=23.0)  # a real new manual change after matching
    r.clock.advance(901)
    assert o(r, "HAND") is True and o(r) == 23.0


def test_grace_time_ends_without_a_match() -> None:
    """The device never follows: after t_stable_s it counts as a manual change again."""
    r = rig({"t_pause_s": 3600})
    hand(r)
    r.clock.advance(3600)
    assert o(r, "HAND") is False
    r.clock.advance(901)  # grace over
    r.clock.advance(901)  # deviation stood for t_stable_s
    assert o(r, "HAND") is True


def test_retain_across_restart() -> None:
    r = rig()
    hand(r)
    r.clock.advance(3600)
    state = r.rt.blocks["ho"].get_state()
    assert state["paused"] is True and state["manual"] == 23.0 and state["auto0"] == 21.0
    r2 = rig()
    r2.clock.advance(r.clock.now())  # same wall time
    assert o(r2, "HAND") is False
    r2.rt.blocks["ho"].set_state(state)
    r2.set(act=23.0)  # execute again
    assert o(r2, "HAND") is True and o(r2) == 23.0
    assert 178 < o(r2, "REMAIN") < 182  # 3 h left
    r2.clock.advance(3 * 3600 + 10)
    assert o(r2, "HAND") is False and o(r2) == 21.0


def test_state_without_pause_and_bad_state() -> None:
    r = rig()
    assert r.rt.blocks["ho"].get_state() == {"paused": False, "last_out": 21.0}
    r.rt.blocks["ho"].set_state({"paused": True, "t_start": "x"})
    r.rt.blocks["ho"].set_state(None)
    assert r.rt.blocks["ho"].get_state() == {"paused": False, "last_out": 21.0}


def test_invalid_auto() -> None:
    r = rig()
    r.set(auto=None)
    assert o(r) is None and o(r, "HAND") is False
    r.set(auto=21.0)
    hand(r)
    r.set(auto=None)  # paused: the manual value stays
    assert o(r) == 23.0 and o(r, "HAND") is True


def test_invalid_act_keeps_the_state() -> None:
    r = rig()
    r.set(act=None)
    r.clock.advance(5000)
    assert o(r) == 21.0 and o(r, "HAND") is False
    hand(r)
    r.set(act=None)  # paused: manual value stays, pause runs on
    assert o(r) == 23.0 and o(r, "HAND") is True
    r.clock.advance(60)
    assert o(r) == 23.0 and o(r, "HAND") is True


def test_invalid_act_does_not_reset_a_running_deviation() -> None:
    r = rig()
    r.set(act=23.0)
    r.clock.advance(500)
    r.set(act=None)
    r.clock.advance(100)
    r.set(act=23.0)
    r.clock.advance(301)
    assert o(r, "HAND") is True


def test_check_params() -> None:
    from custom_components.yaac.blocks import get_block_class

    cls = get_block_class("HAND_OVERRIDE")
    assert cls.check_params({}) == []
    assert cls.check_params({"t_pause_s": 0})
    assert cls.check_params({"tol": -1})
    assert cls.check_params({"t_stable_s": "x"})


# --- review I4 -------------------------------------------------------------------------------


def loop_rig(
    params: dict[str, Any] | None = None,
    state: Any = None,
    t0: float = 1_800_000_000.0,
) -> tuple[Runtime, FakeClock]:
    """auto, act -> ho -> ADD(+ofs) -> device; the device confirms OUT + ofs on ACT after 5 s."""
    p = plan(
        [
            ("auto", "IN_REAL"),
            ("act", "IN_REAL"),
            ("frz", "IN_BOOL"),
            ("ofs", "IN_REAL"),
            ("ho", "HAND_OVERRIDE", params or {}),
            ("add", "ADD", {}),
            ("out", "OUT_REAL", {}),
        ],
        [
            "auto.OUT>ho.AUTO",
            "act.OUT>ho.ACT",
            "frz.OUT>ho.FREEZE",
            "ho.OUT>add.IN1",
            "ofs.OUT>add.IN2",
            "add.OUT>out.IN",
        ],
    )
    assert validate(p) == []
    clock = FakeClock(t0)
    box: dict[str, Runtime] = {}

    def on_out(_bid: str, v: Any) -> None:
        if v is not None:
            clock.call_later(5.0, lambda v=v: box["rt"].set_input("act", v))

    rt = Runtime(p, clock, on_out)
    box["rt"] = rt
    if state:
        rt.restore(state)
    rt.start()
    rt.set_input("frz", False)
    rt.set_input("ofs", 0.0)
    return rt, clock


def test_offset_downstream_does_not_run_away() -> None:
    """Probe: +1 K applied after the block in a pause made OUT 22 -> 238."""
    rt, clock = loop_rig()
    rt.set_input("auto", 21.0)
    rt.set_input("act", 21.0)
    clock.advance(60)
    rt.set_input("act", 22.0)
    clock.advance(1000)
    assert rt.get_output("ho", "HAND") is True and rt.get_output("ho") == 22.0
    rt.set_input("ofs", 1.0)  # a raise behind the block
    for _ in range(40):
        clock.advance(600)
    assert rt.get_output("ho", "HAND") is True
    assert rt.get_output("ho") <= 23.0  # at most the one step it could not tell from a hand
    assert rt.get_output("act") <= 24.0


def test_hand_change_behind_an_offset_is_still_followed() -> None:
    rt, clock = loop_rig()
    rt.set_input("ofs", 1.0)
    rt.set_input("auto", 21.0)
    rt.set_input("act", 21.0)
    clock.advance(60)
    rt.set_input("act", 23.0)
    clock.advance(1000)  # pause with manual 23, the device echoes 24
    clock.advance(300)
    assert rt.get_output("act") == 24.0
    rt.set_input("act", 20.0)  # the user takes it down (outside the echo window)
    clock.advance(1000)
    assert rt.get_output("ho") == 19.0  # ACT minus the learned offset, the device echoes 20
    clock.advance(3000)
    assert rt.get_output("ho") == 19.0 and rt.get_output("act") == 20.0


def test_t_stable_zero_is_rejected_and_clamped() -> None:
    from custom_components.yaac.blocks import get_block_class

    cls = get_block_class("HAND_OVERRIDE")
    assert cls.check_params({"t_stable_s": 0})
    assert cls.check_params({"t_stable_s": 0.5})
    assert cls.check_params({"t_stable_s": 1}) == []
    # a stored plan with 0: acts as 1 s, the pause ends with AUTO and does not come back at once
    r = rig({"t_stable_s": 1})
    r.rt.blocks["ho"].p["t_stable_s"] = 0  # cannot be saved any more; the block still guards
    r.set(act=23.0)
    r.clock.advance(2)
    assert o(r, "HAND") is True
    r.set(auto=19.0)
    r.clock.advance(6)
    assert o(r, "HAND") is False and o(r) == 19.0


def restored(paused_state: Any) -> Rig:
    r = rig()
    r.clock.advance(1000)
    r.rt.blocks["ho"].set_state(paused_state)
    return r


def test_restart_transient_auto_keeps_the_pause() -> None:
    r = rig()
    hand(r)
    state = r.rt.blocks["ho"].get_state()
    rt, clock = loop_rig(t0=r.clock.now() + 30)
    rt.blocks["ho"].set_state(state)
    # the restart: AUTO not settled in the first evaluations, then back
    rt.set_input("act", 23.0)
    rt.set_input("auto", 20.0)
    assert rt.get_output("ho", "HAND") is True and rt.get_output("ho") == 23.0
    rt.set_input("auto", 21.0)
    clock.advance(30)
    assert rt.get_output("ho", "HAND") is True and rt.get_output("ho") == 23.0


def test_restart_auto_change_that_stands_ends_the_pause() -> None:
    r = rig()
    hand(r)
    r.set(auto=20.0)
    assert o(r, "HAND") is True  # first execution after the change: not yet
    r.clock.advance(4)
    assert o(r, "HAND") is True
    r.clock.advance(2)
    assert o(r, "HAND") is False and o(r) == 20.0


def test_auto_flicker_restarts_the_settle_time() -> None:
    r = rig()
    hand(r)
    r.set(auto=20.0)
    r.clock.advance(4)
    r.set(auto=21.0)  # back
    r.clock.advance(4)
    r.set(auto=20.0)
    r.clock.advance(4)
    assert o(r, "HAND") is True
    r.clock.advance(2)
    assert o(r, "HAND") is False


def test_invalid_en_keeps_the_pause_and_timers() -> None:
    r = rig()
    hand(r)
    r.set(en=None)  # thermostat dropped out, the mode input is invalid
    r.clock.advance(100)
    assert o(r, "HAND") is True and o(r) == 23.0
    r.set(en=True)
    assert o(r, "HAND") is True and o(r) == 23.0
    r.set(en=False)  # only an explicit false ends it
    assert o(r, "HAND") is False and o(r) == 21.0


def test_invalid_en_keeps_a_running_detection() -> None:
    r = rig()
    r.set(act=23.0)
    r.clock.advance(500)
    r.set(en=None)
    r.clock.advance(100)
    r.set(en=True)
    r.clock.advance(301)  # the deviation had stood for 901 s
    assert o(r, "HAND") is True


def test_invalid_en_after_en_false_stays_off() -> None:
    r = rig()
    r.set(en=False)
    r.set(en=None)
    r.set(act=25.0)
    r.clock.advance(5000)
    assert o(r, "HAND") is False and o(r) == 21.0


def test_documentation_names_deadband_and_freeze() -> None:
    """The long description lives in the block documentation (summary stays short)."""
    from custom_components.yaac.blocks.docs.render import render_page

    en, de = render_page("HAND_OVERRIDE", "en") or "", render_page("HAND_OVERRIDE", "de") or ""
    assert "dead band" in en and "FREEZE is needed for every setback" in en
    assert "Totzone" in de and "FREEZE ist für jede Absenkung nötig" in de


def test_hold_pending_keeps_out_while_auto_ramps() -> None:
    r = rig()
    r.set(act=24.0)
    r.clock.advance(200)
    assert o(r) == 21.0
    for i in range(1, 4):  # AUTO ramps up during the candidate
        r.set(auto=21.0 + 0.1 * i)
        r.clock.advance(200)
        assert o(r) == 21.0 and o(r, "HAND") is False
    r.clock.advance(400)
    assert o(r, "HAND") is True and o(r) == 24.0


def test_hold_pending_big_auto_change_still_holds() -> None:
    r = rig()
    r.set(act=24.0)
    r.clock.advance(100)
    r.set(auto=22.0)
    r.clock.advance(100)
    assert o(r) == 21.0


def test_hold_pending_released_when_deviation_goes() -> None:
    r = rig()
    r.set(act=24.0)
    r.clock.advance(100)
    r.set(auto=21.5)
    assert o(r) == 21.0
    r.set(act=21.5)
    assert o(r) == 21.5 and o(r, "HAND") is False


def test_hold_pending_off_is_old_behaviour() -> None:
    r = rig({"hold_pending": False})
    r.set(act=24.0)
    r.clock.advance(100)
    r.set(auto=21.4)
    assert o(r) == 21.4


def test_start_without_retained_value_writes_auto() -> None:
    # first ever start: ACT differs from AUTO, unknown whether hand change or old setpoint: AUTO
    r2 = rig(auto=21.4, act=24.0)
    assert o(r2) == 21.4 and o(r2, "HAND") is False
    r2.set(act=21.4)  # the device followed
    r2.clock.advance(2000)
    assert o(r2) == 21.4 and o(r2, "HAND") is False


def started(last_out: float, **start: Any) -> Rig:
    """A plan start after a run that last sent ``last_out``: the retained state is restored."""
    r = rig(auto=last_out, act=last_out)
    r2 = Rig(r.rt.plan, restore=r.rt.retained_states())
    r2.set(**{"act": 21.0, "auto": 21.0, "en": True, "fr": False, "rst": False, **start})
    return r2


def test_start_with_retained_value_and_deviating_act_holds_act() -> None:
    # the device left the retained OUT (21.0) while the plan was down: a hand change
    r2 = started(21.0, auto=21.0, act=24.0)
    assert o(r2) == 24.0 and o(r2, "HAND") is False
    r2.clock.advance(899)
    assert o(r2) == 24.0 and o(r2, "HAND") is False
    r2.clock.advance(2)
    assert o(r2, "HAND") is True and o(r2) == 24.0


def test_start_with_retained_value_deviating_act_released_when_it_returns() -> None:
    r2 = started(21.0, auto=21.4, act=24.0)
    r2.clock.advance(100)
    r2.set(act=21.0)
    assert o(r2) == 21.4 and o(r2, "HAND") is False


def test_start_with_changed_auto_and_unchanged_device_writes_auto() -> None:
    # a new base setpoint saved while the device still shows the retained OUT
    r2 = started(21.0, auto=22.0, act=21.0)
    assert o(r2) == 22.0 and o(r2, "HAND") is False
    r2.clock.advance(800)  # the device is slow (grace time): still no hand change
    assert o(r2) == 22.0 and o(r2, "HAND") is False
    r2.set(act=22.0)
    r2.clock.advance(2000)
    assert o(r2) == 22.0 and o(r2, "HAND") is False


def test_start_with_unknown_act_follows_auto() -> None:
    r2 = rig(auto=21.4, act=None)
    assert o(r2) == 21.4 and o(r2, "HAND") is False


def test_last_out_is_retained() -> None:
    r = rig()
    r.set(auto=22.0)
    assert r.rt.blocks["ho"].get_state() == {"paused": False, "last_out": 22.0}


def follow(r: Rig, auto: float) -> None:
    """AUTO steps and the device follows after 5 s (the writer's echo)."""
    r.set(auto=auto)
    assert o(r) == auto  # OUT follows at once, no candidate
    r.clock.advance(5)
    r.set(act=auto)


def test_auto_steps_pass_straight_through() -> None:
    for a0, a1 in ((21.0, 21.5), (21.0, 20.0), (21.24, 21.31)):
        r = rig(auto=a0, act=a0)
        follow(r, a1)
        r.clock.advance(5000)
        assert o(r) == a1 and o(r, "HAND") is False, (a0, a1)


def test_auto_step_device_never_follows_is_no_hand_change() -> None:
    r = rig()
    r.set(auto=22.0)
    assert o(r) == 22.0
    r.clock.advance(5000)  # ACT stays at 21.0 (grace, then a candidate holds the old value)
    assert o(r, "HAND") is False or o(r) == 21.0


def test_auto_step_with_rounding_behind_follows() -> None:
    r = rig(auto=21.24, act=21.0)  # ROUND 0.5 behind: the device shows 21.0 / 21.5
    r.set(auto=21.31)
    r.clock.advance(5)
    r.set(act=21.5)  # within tol of 21.31
    r.clock.advance(5000)
    assert o(r) == 21.31 and o(r, "HAND") is False


def test_hand_change_during_an_auto_step_is_still_detected() -> None:
    r = rig()
    r.set(act=24.0)  # hand change and AUTO step at the same time
    r.set(auto=22.0)
    assert o(r) == 21.0  # held while pending
    r.clock.advance(901)
    assert o(r, "HAND") is True and o(r) == 24.0
    r = rig()
    follow(r, 22.0)
    r.set(act=24.0)  # hand change after the step
    r.clock.advance(901)
    assert o(r, "HAND") is True and o(r) == 24.0
