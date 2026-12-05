"""SETPOINT_LEARN + ASK: restart, two ready bands, withdrawn question, invalid ACT while confirming."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime

from .helpers import plan
from .test_setpoint_learn import BERLIN, DAY, H, L, ts


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.8, 9.8)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


START = ts(2026, 12, 1, 8, 0)


def build(
    params: dict[str, Any], state: Any = None, start: float = START
) -> tuple[Runtime, FakeClock]:
    """The wiring of the block type ``learn_ask``: learner -> OR -> ASK, answers back (delayed)."""
    p = plan(
        [
            ("act", "IN_REAL"),
            ("sp", "IN_REAL"),
            ("at", "IN_REAL"),
            ("sl", "SETPOINT_LEARN", {"lower": True, **params}),
            ("orq", "OR", {"n_inputs": 2}),
            ("ask", "ASK", {"channel": "repair", "timeout_s": 0, "alt_label": "a"}),
            ("no", "OR", {"n_inputs": 2}),
        ],
        [
            "act.OUT>sl.ACT",
            "sp.OUT>sl.SP",
            "at.OUT>sl.AT",
            "sl.ASK_UP>orq.IN1",
            "sl.ASK_DOWN>orq.IN2",
            "orq.OUT>ask.TRIG",
            "sl.QUESTION>ask.MSG",
            "ask.YES>sl.YES~",
            "ask.NO>no.IN1",
            "ask.TIMEOUT>no.IN2",
            "no.OUT>sl.NO~",
            "ask.ALT>sl.SNZ1~",
        ],
    )
    assert validate(p) == []
    clock = FakeClock(start)
    rt = Runtime(p, clock, lambda b, v: None)
    if state:
        rt.restore(state)
    rt.start()
    rt.set_input("sp", 21.0)
    rt.set_input("act", 21.0)
    rt.set_input("at", 0.0)
    return rt, clock


def hand(rt: Runtime, clock: FakeClock, day: int, at: float, by: float = 0.5) -> None:
    clock.advance(ts(2026, 12, 1) + day * DAY + 18 * H - clock.now())
    rt.set_input("at", at)
    rt.set_input("act", 21.0 + by)
    clock.advance(700)
    rt.set_input("act", 21.0)


def answer(rt: Runtime, button: str) -> None:
    ask = rt.blocks["ask"]
    rt.deliver("ask", {"answer": {"nonce": ask.nonce, "button": button}})


def test_restart_with_pending_question_and_closed_ask_asks() -> None:
    rt, clock = build({"n_days": 5})
    for d in range(3):
        hand(rt, clock, d, 0.0)
    state = {b: rt.blocks[b].get_state() for b in ("sl", "ask")}
    assert state["sl"]["pending"] == 0 and rt.blocks["ask"].asked == 0
    rt.stop()
    # n_days lowered in the dialog, plan saved: the question is true in the first execution
    rt2, _ = build({"n_days": 3}, state=state, start=clock.now() + 10)
    assert rt2.blocks["sl"].pending == 1
    assert rt2.get_output("ask", "OPEN") is True and rt2.blocks["ask"].asked == 1
    # a retained pending question whose ASK was closed (answer lost, old state) is asked as well
    state2 = {b: rt2.blocks[b].get_state() for b in ("sl", "ask")}
    state2["ask"] = {**state2["ask"], "open": False, "nonce": "", "asked": 1}
    rt2.stop()
    rt3, _ = build({"n_days": 3}, state=state2, start=clock.now() + 20)
    assert rt3.get_output("ask", "OPEN") is True and rt3.blocks["ask"].asked == 2


def test_open_ask_at_restart_is_not_asked_twice() -> None:
    rt, clock = build({"n_days": 3})
    for d in range(3):
        hand(rt, clock, d, 0.0)
    ask = rt.blocks["ask"]
    assert rt.get_output("ask", "OPEN") is True and ask.asked == 1
    nonce = ask.nonce
    state = {b: rt.blocks[b].get_state() for b in ("sl", "ask")}
    rt.stop()
    rt2, clock2 = build({"n_days": 3}, state=state, start=clock.now() + 10)
    assert rt2.blocks["ask"].asked == 1 and rt2.blocks["ask"].nonce == nonce
    clock2.advance(3600)
    assert rt2.blocks["ask"].asked == 1
    answer(rt2, "yes")  # the answer to the restored question still counts
    clock2.advance(5)
    assert rt2.blocks["sl"].pending == 0 and rt2.get_output("sl", "OFS") == 0.5


def test_second_ready_group_is_asked_after_the_first_answer() -> None:
    rt, clock = build({"n_days": 2})
    hand(rt, clock, 0, -10.0)
    hand(rt, clock, 1, 15.0)
    hand(rt, clock, 2, -10.0)
    ask = rt.blocks["ask"]
    assert ask.asked == 1
    hand(rt, clock, 3, 15.0)  # the second band is complete while the first question is open
    assert ask.asked == 1
    answer(rt, "yes")
    clock.advance(5)
    assert ask.asked == 2 and rt.get_output("ask", "OPEN") is True
    assert rt.get_output("sl", "ASK_UP") is True
    answer(rt, "no")
    clock.advance(5)
    assert rt.get_output("ask", "OPEN") is False and rt.get_output("sl", "ASK_UP") is False


def test_asks_go_low_for_one_execution_after_an_answer() -> None:
    lr = L({"n_days": 2, "lower": True}, at=0.0)
    for day, at in enumerate((-10.0, 15.0, -10.0, 15.0)):
        lr.day_at(day, 18)
        lr.set(at=at)
        lr.raise_by_hand()
    assert lr.out("ASK_UP") is True
    seen: list[bool] = []
    block = lr.rt.blocks["sl"]
    run = block.execute

    def spy(inp: Any, dt: float) -> Any:
        out = run(inp, dt)
        seen.append(out["ASK_UP"])
        return out

    block.execute = spy  # type: ignore[method-assign]
    lr.answer("yes")
    lr.clock.advance(1)
    assert seen[:2] == [False, True]
    assert lr.out("ASK_UP") is True


def test_ask_waits_while_not_allowed_and_asks_again_after_a_withdrawal() -> None:
    p = plan(
        [
            ("trig", "IN_BOOL"),
            ("en", "IN_BOOL"),
            ("ask", "ASK", {"channel": "repair", "timeout_s": 0}),
        ],
        ["trig.OUT>ask.TRIG", "en.OUT>ask.EN"],
    )
    clock = FakeClock(START)
    rt = Runtime(p, clock, lambda b, v: None)
    rt.start()
    ask = rt.blocks["ask"]
    rt.set_input("en", False)
    rt.set_input("trig", True)
    assert ask.asked == 0
    rt.set_input("en", True)  # allowed while TRIG is still true
    assert ask.asked == 1 and rt.get_output("ask", "OPEN") is True
    rt.set_input("en", False)  # withdrawn: no answer
    assert rt.get_output("ask", "OPEN") is False and rt.get_output("ask", "ANSWER") == "cancel"
    assert rt.get_output("ask", "YES") is False and rt.get_output("ask", "NO") is False
    rt.set_input("en", True)  # TRIG still true: asked again
    assert ask.asked == 2 and rt.get_output("ask", "OPEN") is True
    rt.set_input("en", False)
    rt.set_input("trig", False)  # trigger gone while withdrawn: nothing comes back
    rt.set_input("en", True)
    assert ask.asked == 2 and rt.get_output("ask", "OPEN") is False


def test_trig_true_at_plan_start_asks_once() -> None:
    p = plan(
        [("trig", "IN_BOOL"), ("ask", "ASK", {"channel": "repair", "timeout_s": 0})],
        ["trig.OUT>ask.TRIG"],
    )
    clock = FakeClock(START)
    rt = Runtime(p, clock, lambda b, v: None)
    rt.start()
    rt.set_input("trig", True)
    assert rt.blocks["ask"].asked == 1
    clock.advance(3600)
    assert rt.blocks["ask"].asked == 1


def test_invalid_act_during_a_change_does_not_spin() -> None:
    lr = L({"hold_s": 600.0})
    lr.day_at(0, 18)
    count = 0
    block = lr.rt.blocks["sl"]
    run = block.execute

    def spy(inp: Any, dt: float) -> Any:
        nonlocal count
        count += 1
        return run(inp, dt)

    block.execute = spy  # type: ignore[method-assign]
    lr.set(act=21.5)  # a change starts ...
    lr.clock.advance(60)
    lr.set(act=None)  # ... and ACT becomes unreadable before it is confirmed
    lr.clock.advance(2 * H)
    assert count < 20
    assert lr.out("TODAY") == 0.0 and lr.out("UP_DAYS") == 0.0
    assert block.get_state()["days"] == {}
    lr.clock.advance(DAY)
    assert count < 30
