"""Covers (blinds, shutters, venetian blinds) in the I/O blocks: reading, write service, output
gate start value, simulation write-back. FakeClock only, no HA."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.io import (
    COVER_TILT,
    entity_value,
    write_service,
    written_attribute,
)
from custom_components.yaac.engine.sim import SimSession
from custom_components.yaac.engine.types import PortType, Value
from custom_components.yaac.engine.writeback import Effect, EntityModel, write_effect

from .helpers import plan
from .test_manager import setup

R, B, D = PortType.REAL, PortType.BOOL, PortType.DATA
BLIND = "cover.yaac_test_blind"
POS = {"current_position": 40, "current_tilt_position": 70}
OUT = "input_number.yaac_test_out"


@pytest.mark.parametrize(
    ("state", "attrs", "attribute", "ptype", "match", "expected"),
    [
        ("open", POS, "", R, "", 40.0),
        ("opening", POS, "", R, "", 40.0),  # while moving: the reported position
        ("closed", {"current_position": 0}, "", R, "", 0.0),
        ("open", {}, "", R, "", None),  # a cover without position
        ("unavailable", POS, "", R, "", None),
        ("unknown", POS, "", R, "", None),
        ("open", POS, "current_tilt_position", R, "", 70.0),
        ("open", POS, "", B, "", True),
        ("opening", POS, "", B, "", True),
        ("closing", POS, "", B, "", True),
        ("closed", POS, "", B, "", False),
        ("unavailable", POS, "", B, "", None),
        ("stuck", POS, "", B, "", None),
        ("opening", POS, "", B, "opening", True),
        ("closing", POS, "", B, "opening", False),
    ],
)
def test_reading_a_cover(
    state: str, attrs: dict[str, Any], attribute: str, ptype: PortType, match: str, expected: Value
) -> None:
    assert entity_value(BLIND, state, attrs, attribute, ptype, match) == expected


def test_write_service_and_gate_attribute() -> None:
    assert write_service(BLIND, {}, R) == ""
    assert write_service(BLIND, {"cover": "position"}, R) == ""
    assert write_service(BLIND, {"cover": "tilt"}, R) == COVER_TILT
    assert write_service(BLIND, {"cover": "tilt", "service": "x.y"}, R) == "x.y"
    assert write_service("input_number.yaac_test_x", {"cover": "tilt"}, R) == ""
    assert write_service(BLIND, {"cover": "tilt"}, B) == ""
    assert written_attribute(BLIND, COVER_TILT, R) == "current_tilt_position"
    assert written_attribute(BLIND, "", R) == ""
    assert written_attribute("input_number.yaac_test_x", COVER_TILT, R) == ""


def read_after(effect: Effect | None, attribute: str = "", port: PortType = R) -> Any:
    assert effect is not None
    model = EntityModel()
    model.apply(BLIND, effect)
    known, value = model.read(BLIND, attribute, port)
    return value if known else "unknown"


def test_cover_write_effects() -> None:
    pos = write_effect(BLIND, "", R, 37.4)
    assert pos == Effect("open", {"current_position": 37})
    assert read_after(pos) == 37.0 and read_after(pos, port=B) is True
    assert read_after(pos, "current_tilt_position") == "unknown"
    shut = write_effect(BLIND, "", R, -5)  # clamped to 0: closed
    assert read_after(shut) == 0.0 and read_after(shut, port=B) is False
    assert write_effect(BLIND, "", R, 250) == Effect("open", {"current_position": 100})
    tilt = write_effect(BLIND, COVER_TILT, R, 55)
    assert tilt == Effect(None, {"current_tilt_position": 55})
    assert read_after(tilt, "current_tilt_position") == 55.0
    assert read_after(tilt) == "unknown"  # the position was not written
    assert read_after(write_effect(BLIND, "", B, True)) == 100.0
    assert read_after(write_effect(BLIND, "", B, False), port=B) is False
    data = write_effect(BLIND, "cover.set_cover_position", D, {"position": 20})
    assert read_after(data) == 20.0
    assert read_after(write_effect(BLIND, "cover.open_cover", D, {}), port=B) is True
    assert write_effect(BLIND, "cover.stop_cover", D, {}) is None
    assert write_effect(BLIND, "cover.set_cover_position", D, {"tilt_position": 3}) is None


def blind_plan() -> Any:
    """``h`` drives the position, ``t`` the tilt, ``s`` opens/closes; ``pos``/``tilt``/``open``
    read the blind back."""
    return plan(
        [
            ("h", "IN_REAL", {"entity_id": "input_number.yaac_test_h"}),
            ("t", "IN_REAL", {"entity_id": "input_number.yaac_test_t"}),
            ("o", "OUT_REAL", {"entity_id": BLIND}),
            ("ot", "OUT_REAL", {"entity_id": BLIND, "cover": "tilt"}),
            ("pos", "IN_REAL", {"entity_id": BLIND}),
            ("tilt", "IN_REAL", {"entity_id": BLIND, "attribute": "current_tilt_position"}),
            ("open", "IN_BOOL", {"entity_id": BLIND}),
        ],
        ["h.OUT>o.IN", "t.OUT>ot.IN"],
    )


def test_sim_write_back_moves_the_readers() -> None:
    start = {
        "h": [(0, 30.0)],
        "t": [(0, 70.0)],
        "pos": [(0, 30.0)],
        "tilt": [(0, 10.0)],
        "open": [(0, True)],
    }
    sim = SimSession(blind_plan(), start, 0, 86400, keys=[], write_back=True)
    # the gates start at the values the readers see: the position is no write, the tilt is
    assert sim.result.writes["o"] == [] and sim.result.writes["ot"] == [(0, 70.0)]
    sim.run_until(1)
    assert sim.values()["tilt.OUT"] == 70.0 and sim.values()["pos.OUT"] == 30.0
    sim.set_input("h", 0)
    sim.run_until(2)
    v = sim.values()
    assert v["pos.OUT"] == 0.0 and v["open.OUT"] is False and v["tilt.OUT"] == 70.0
    sim.set_input("t", 25)
    sim.run_until(3)
    assert sim.values()["tilt.OUT"] == 25.0 and sim.values()["pos.OUT"] == 0.0


def test_sim_open_close_write_back() -> None:
    p = plan(
        [
            ("s", "IN_BOOL", {"entity_id": "input_boolean.yaac_test_s"}),
            ("o", "OUT_BOOL", {"entity_id": BLIND}),
            ("pos", "IN_REAL", {"entity_id": BLIND}),
            ("open", "IN_BOOL", {"entity_id": BLIND}),
        ],
        ["s.OUT>o.IN"],
    )
    sim = SimSession(p, {"s": [(0, False)], "open": [(0, True)]}, 0, 3600, keys=[], write_back=True)
    sim.run_until(1)
    assert sim.values()["open.OUT"] is False and sim.values()["pos.OUT"] == 0.0
    sim.set_input("s", True)
    sim.run_until(2)
    assert sim.values()["open.OUT"] is True and sim.values()["pos.OUT"] == 100.0


def cover_plan() -> dict[str, Any]:
    return {
        "id": "c",
        "name": "Blind",
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": "input_number.yaac_test_h"}},
            {"id": "t", "type": "IN_REAL", "params": {"entity_id": "input_number.yaac_test_t"}},
            {"id": "s", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_s"}},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": BLIND, "deadband": 2}},
            {"id": "ot", "type": "OUT_REAL", "params": {"entity_id": BLIND, "cover": "tilt"}},
            {"id": "ob", "type": "OUT_BOOL", "params": {"entity_id": "cover.yaac_test_shutter"}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["o", "IN"]},
            {"from": ["t", "OUT"], "to": ["ot", "IN"]},
            {"from": ["s", "OUT"], "to": ["ob", "IN"]},
        ],
    }


def test_manager_writes_covers_and_ignores_the_moving_position() -> None:
    mgr, io, clock, _ = setup()
    io.states.update(
        {
            "input_number.yaac_test_h": "80",
            "input_number.yaac_test_t": "50",
            "input_boolean.yaac_test_s": "on",
            BLIND: "20",  # FakeIO reads the raw state: the current position
            f"{BLIND}#current_tilt_position": "50",  # the tilt gate starts here
        }
    )
    mgr.start()
    mgr.save(cover_plan())
    mgr.set_enabled("c", True)
    # a plan start never moves a cover: the gates take over 80, 50 and True
    assert io.writes == []
    io.set("input_number.yaac_test_h", "60")
    io.set("input_boolean.yaac_test_s", "off")
    assert sorted(io.writes) == [
        (BLIND, "", 60.0),  # position: by domain (set_cover_position)
        ("cover.yaac_test_shutter", "", False),  # close_cover
    ]
    io.writes.clear()
    # the cover reports intermediate positions while it moves: the gate compares with what it
    # wrote (60), not with the entity, so nothing is sent again
    for moving in ("75", "70", "65", "60"):
        io.set(BLIND, moving)
        clock.advance(1)
    assert io.writes == []
    # a simulation from now starts the gates at the same values
    out = mgr.sim_outputs(mgr.get("c").plan)  # type: ignore[arg-type]
    assert out["o"] == 60.0 and out["ot"] == 50.0
    io.set("input_number.yaac_test_h", "61")  # within the deadband
    io.set("input_number.yaac_test_t", "30")
    clock.advance(1)
    assert io.writes == [(BLIND, COVER_TILT, 30.0)]


def test_cover_without_a_start_value_adopts_the_first_value_after_the_start() -> None:
    mgr, io, _clock, _ = setup()
    io.states.update({"input_number.yaac_test_h": "unavailable", BLIND: "20"})
    mgr.start()
    mgr.save(cover_plan())
    mgr.set_enabled("c", True)
    assert io.writes == []
    io.set("input_number.yaac_test_h", "40")  # first valid value after the start: adopted
    assert io.writes == []
    io.set("input_number.yaac_test_h", "70")  # then a normal write
    assert io.writes == [(BLIND, "", 70.0)]


def held_plan(**extra: Any) -> dict[str, Any]:
    """``h`` -> MOVE ``mem`` (retained, follows ``h`` while ``en``) -> the blind; an input
    ``h2`` -> ``o2`` on sheet b (a non-cover output, written at the start as before)."""
    en = "input_boolean.yaac_test_en"
    return {
        "id": "m", "name": "Held", "enabled": True,
        "sheets": [{"id": "a", "name": "Main"}, {"id": "b", "name": "Blind"}],
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": "input_number.yaac_test_h"}},
            {"id": "e", "type": "IN_BOOL", "params": {"entity_id": en}},
            {"id": "mem", "type": "MOVE", "params": {"mode": "level"}, "sheet": "b"},
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": BLIND, **extra}, "sheet": "b"},
            {"id": "o2", "type": "OUT_REAL",
             "params": {"entity_id": OUT}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["mem", "IN"]},
            {"from": ["e", "OUT"], "to": ["mem", "EN"]},
            {"from": ["mem", "OUT"], "to": ["o", "IN"]},
            {"from": ["h", "OUT"], "to": ["o2", "IN"]},
        ],
    }  # fmt: skip


def test_restart_takes_over_the_restored_value_and_never_moves_the_cover() -> None:
    """The blind block computed 0 and the user moved the blind up by hand: saving (restart)
    or an HA restart restores 0, which must not drive the blind down again."""
    en = "input_boolean.yaac_test_en"
    mgr, io, clock, _ = setup()
    io.states.update({"input_number.yaac_test_h": "100", en: "on", BLIND: "100", OUT: "100"})
    mgr.load([held_plan()])
    mgr.start()
    io.set("input_number.yaac_test_h", "0")
    assert sorted(io.writes) == [(BLIND, "", 0.0), (OUT, "", 0.0)]
    io.set(en, "off")  # mem holds 0
    io.set(BLIND, "100")  # moved up by hand
    io.writes.clear()
    # save with a real change: the plan restarts with the restored 0
    data = mgr.dump()[0]
    data["blocks"][3]["params"]["deadband"] = 1
    rt = mgr.get("m").runtime
    mgr.save(data, int(mgr.get("m").data.get("rev", 0)))
    assert mgr.get("m").runtime is not rt  # restarted
    assert mgr.value("m", "mem", "OUT") == 0.0
    assert io.writes == []
    clock.advance(60)
    assert io.writes == []
    # a later change is written as usual (compared with the taken over 0)
    io.set(en, "on")
    io.set("input_number.yaac_test_h", "50")
    assert sorted(io.writes) == [(BLIND, "", 50.0), (OUT, "", 50.0)]
    io.set(en, "off")
    io.set("input_number.yaac_test_h", "0")
    io.set(BLIND, "100")
    io.writes.clear()
    mgr.stop()

    # HA restart: a new manager with the retained states, the blind still up
    mgr2, io2, _clock2, _ = setup()
    io2.states.update({"input_number.yaac_test_h": "20", en: "off", BLIND: "100"})
    mgr2.load(mgr.dump())
    mgr2.retained = mgr.retained
    mgr2.start()
    assert mgr2.value("m", "mem", "OUT") == 50.0
    assert io2.writes == [(OUT, "", 20.0)]  # only the non-cover


def test_sheet_switched_on_never_moves_the_cover() -> None:
    en = "input_boolean.yaac_test_en"
    mgr, io, _clock, _ = setup()
    io.states.update({"input_number.yaac_test_h": "30", en: "on", BLIND: "100"})
    data = held_plan()
    data["sheets"][1]["enabled"] = False
    mgr.load([data])
    mgr.start()
    state = mgr.get("m")
    sheets = [{"id": "a", "name": "Main"}, {"id": "b", "name": "Blind"}]
    mgr.set_sheets("m", sheets, int(state.data.get("rev", 0)))
    assert mgr.value("m", "mem", "OUT") == 30.0
    assert writes_to_blind(io) == []  # switched on like a plan start: taken over
    io.set("input_number.yaac_test_h", "40")
    assert writes_to_blind(io) == [40.0]


def writes_to_blind(io: Any) -> list[Any]:
    return [v for e, _s, v in io.writes if e == BLIND]
