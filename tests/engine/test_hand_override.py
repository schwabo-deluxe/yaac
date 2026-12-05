"""HAND_OVERRIDE: manual change at the device pauses the automatic (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.graph import validate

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
    r.set(**{"auto": 21.0, "act": 21.0, "en": True, "fr": False, "rst": False, **start})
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
    r.set(act=24.0)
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
    assert r.rt.blocks["ho"].get_state() == {"paused": False}
    r.rt.blocks["ho"].set_state({"paused": True, "t_start": "x"})
    r.rt.blocks["ho"].set_state(None)
    assert r.rt.blocks["ho"].get_state() == {"paused": False}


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
