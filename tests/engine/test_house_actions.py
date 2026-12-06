"""Manager.set_house_mode / house_mode_auto (actions of the house mode) and the select attributes
for the dashboard card (FakeClock, no Home Assistant)."""

from __future__ import annotations

import pytest

from custom_components.yaac.engine.calendar import wall
from custom_components.yaac.engine.runtime import EngineError

from .test_house_engine import HOME, HOUR, MIN, boot, house, out


def test_duration_sets_a_manual_mode_that_ends() -> None:
    mgr, _, clock = boot([house()], **{HOME: "on"})
    res = mgr.set_house_mode("Vacation", minutes=120)
    assert res["mode"] == "vacation" and res["until"] == pytest.approx(wall(clock) + 2 * HOUR)
    assert out(mgr, "MODE", "h", "m") == "vacation"
    assert out(mgr, "SOURCE", "h", "m") == "manual" and out(mgr, "MANUAL", "h", "m") is True
    assert out(mgr, "UNTIL", "h", "m") == pytest.approx(res["until"])
    clock.advance(HOUR)
    assert out(mgr, "MODE", "h", "m") == "vacation"
    clock.advance(HOUR + 1)
    assert out(mgr, "MODE", "h", "m") == "present" and out(mgr, "MANUAL", "h", "m") is False


def test_named_end_holds_while_the_automatic_changes() -> None:
    mgr, io, clock = boot([house()], **{HOME: "on"})
    mgr.set_house_mode("guests", until=wall(clock) + 3 * HOUR)  # id, rule next_auto
    io.set(HOME, "off")
    clock.advance(30 * MIN)  # nobody home: the automatic would say away
    assert out(mgr, "MODE", "h", "m") == "guests"
    clock.advance(3 * HOUR)
    assert out(mgr, "MODE", "h", "m") == "away"


def test_label_in_either_language_and_open_end() -> None:
    mgr, _, clock = boot([house()], **{HOME: "on"})
    assert mgr.set_house_mode("Urlaub", minutes=0)["until"] == 0.0
    clock.advance(500 * HOUR)
    assert out(mgr, "MODE", "h", "m") == "vacation" and out(mgr, "UNTIL", "h", "m") == 0.0
    mgr.house_mode_auto()
    assert out(mgr, "MODE", "h", "m") == "present" and out(mgr, "MANUAL", "h", "m") is False


def test_without_end_the_rule_of_the_block_decides() -> None:
    mgr, _, clock = boot([house(manual_until="until", manual_h=1.0)], **{HOME: "on"})
    mgr.set_house_mode("sleep")
    assert out(mgr, "UNTIL", "h", "m") == pytest.approx(wall(clock) + HOUR)


def test_errors() -> None:
    mgr, _, clock = boot([house()], **{HOME: "on"})
    with pytest.raises(EngineError, match="unknown house mode"):
        mgr.set_house_mode("nonsense")
    with pytest.raises(EngineError, match="past"):
        mgr.set_house_mode("away", until=wall(clock) - 1)
    with pytest.raises(EngineError, match="not both"):
        mgr.set_house_mode("away", minutes=5, until=wall(clock) + 100)
    with pytest.raises(EngineError, match="negative"):
        mgr.set_house_mode("away", minutes=-5)
    with pytest.raises(EngineError, match="no running"):
        mgr.set_house_mode("away", plan_id="nope")
    assert out(mgr, "MODE", "h", "m") == "present"


def test_several_house_blocks_need_a_name() -> None:
    mgr, _, _ = boot([house("h1", targets=[]), house("h2", targets=[])], **{HOME: "on"})
    with pytest.raises(EngineError, match="more than one"):
        mgr.set_house_mode("away", minutes=10)
    with pytest.raises(EngineError, match="more than one"):
        mgr.house_mode_auto()
    mgr.set_house_mode("away", minutes=10, plan_id="h2", block_id="m")
    assert out(mgr, "MODE", "h2", "m") == "away" and out(mgr, "MODE", "h1", "m") == "present"


def test_select_attributes_for_the_card() -> None:
    mgr, _, clock = boot([house()], **{HOME: "on"})
    a = mgr.select_attributes("h", "m", "mode")
    assert a["mode"] == "present" and a["source"] in ("presence", "default")
    assert a["manual"] is False and a["until"] is None and a["since"]
    assert [m["id"] for m in a["modes"]][:2] == ["present", "away"]
    assert a["modes"][0]["label"] == "At home"
    mgr.set_house_mode("away", minutes=60)
    a = mgr.select_attributes("h", "m", "mode")
    assert (a["mode"], a["mode_class"], a["source"], a["manual"]) == (
        "away",
        "away",
        "manual",
        True,
    )
    assert a["until"] is not None and "until" in a["why"]
    assert mgr.select_attributes("h", "nope", "mode") == {}
    clock.advance(1)


def test_fixed_manual_survives_retain() -> None:
    mgr, _, clock = boot([house()], **{HOME: "on"})
    mgr.set_house_mode("vacation", minutes=60)
    state = mgr.plans["h"].runtime.blocks["m"].get_state()  # type: ignore[union-attr]
    assert state["manual"]["fixed"] is True
