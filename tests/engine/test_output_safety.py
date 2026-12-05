"""Safe outputs: lost writes are repeated (refused, target unavailable), a value on stop, the
fallback after a time, the check after a write (``verify_s``)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.io import (
    RETRY_FIRST,
    RETRY_MAX,
    OutputGate,
    written_check,
)
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import EngineError
from custom_components.yaac.engine.types import CodePolicy, PortType, Value

from .test_manager import DST, SRC, FakeIO, ramp_plan

R, B = PortType.REAL, PortType.BOOL
RELAY = "switch.heater"
BSRC = "input_boolean.yaac_test_in"


class SafeIO(FakeIO):
    """FakeIO with availability and a read-back (what ``HassIO`` offers)."""

    def __init__(self) -> None:
        super().__init__()
        self.down: set[str] = set()
        #: entity -> what it shows after a write (default: the value written); None = unchanged
        self.shows: dict[str, Any] = {}
        self.checks: list[tuple[str, Value]] = []

    def available(self, entity_id: str) -> bool:
        return entity_id not in self.down

    def verify(
        self, entity_id: str, service: str, port_type: PortType, value: Value
    ) -> tuple[str, str]:
        self.checks.append((entity_id, value))
        raw = self.states.get(entity_id)
        state = (("on" if raw else "off") if isinstance(raw, bool) else None) or (
            None if raw is None else str(raw)
        )
        if entity_id in self.down:
            state = "unavailable"
        return written_check(entity_id, service, port_type, value, state, {})

    def write(self, entity_id: str, service: str, port_type: PortType, value: Value, *a: Any, **k: Any) -> None:  # fmt: skip
        if entity_id in self.shows and entity_id not in self.refuse:
            self.writes.append((entity_id, service, value))
            self.origins.append(k.get("origin") or (a[1] if len(a) > 1 else None))
            return  # the device ignores the command: the state stays
        super().write(entity_id, service, port_type, value, *a, **k)

    def back(self, entity_id: str) -> None:
        self.down.discard(entity_id)
        for cb in list(self.subs.get(entity_id, [])):
            cb()


def relay_plan(entity: str = RELAY, **params: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "Relay",
        "enabled": True,
        "rev": 1,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": BSRC}},
            {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": entity, **params}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["o", "IN"]}],
    }


def setup(**kw: Any) -> tuple[Manager, SafeIO, FakeClock]:
    clock, io = FakeClock(), SafeIO()
    return Manager(clock, io, dev_only_test_entities=False, **kw), io, clock


def started(data: dict[str, Any], **kw: Any) -> tuple[Manager, SafeIO, FakeClock]:
    mgr, io, clock = setup(**kw)
    mgr.load([data])
    return mgr, io, clock


def writes(io: FakeIO, entity: str = RELAY) -> list[Value]:
    return [v for e, _s, v in io.writes if e == entity]


def texts(mgr: Manager, kind: str) -> list[str]:
    return [str(e["text"]) for e in mgr.log.query(kind=kind)]


# -- H1: lost writes -----------------------------------------------------------------------
def real_plan() -> dict[str, Any]:
    plan = ramp_plan(enabled=True)
    plan["blocks"].pop(1)
    plan["wires"] = [{"from": ["i", "OUT"], "to": ["o", "IN"]}]
    return plan


def test_refused_write_is_repeated_with_backoff_until_it_goes_through() -> None:
    mgr, io, clock = started(real_plan())
    mgr.dev_only = True
    io.states[SRC] = "5"
    io.refuse[DST] = "device busy"
    mgr.start()
    clock.advance(0.5)
    gate = mgr.get("p").gates["o"]
    assert writes(io, DST) == [] and len(texts(mgr, "write_failed")) == 1
    assert gate.last != 5.0  # a refused value does not count as written
    refused = len(texts(mgr, "write_failed"))
    clock.advance(RETRY_FIRST)  # first retry: refused again, next one after twice the delay
    assert len(texts(mgr, "write_failed")) == refused + 1
    del io.refuse[DST]
    clock.advance(RETRY_FIRST * 3 - clock.now() - 0.1)  # the next retry comes at 5 s + 10 s
    assert writes(io, DST) == []
    clock.advance(0.2)
    assert writes(io, DST) == [5.0] and gate.last == 5.0
    retried = [e for e in mgr.log.query(kind="write") if e["text"] == "retry"]
    assert len(retried) == 2  # the refused retry and the one that went through
    clock.advance(1000)
    assert len(writes(io, DST)) == 1  # nothing more once it went through


def test_backoff_doubles_up_to_the_maximum_and_never_bursts() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[BSRC] = "on"
    io.refuse[RELAY] = "no"
    mgr.start()
    clock.advance(4 * 3600)
    attempts = len(texts(mgr, "write_failed"))
    # 5 + 10 + ... + 160 s, then every 300 s
    assert attempts == 1 + 6 + int((4 * 3600 - 315) // RETRY_MAX)
    assert writes(io) == []


def test_unavailable_target_keeps_the_write_pending_and_sends_it_when_back() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[BSRC] = "on"
    io.down.add(RELAY)
    mgr.start()
    assert writes(io) == []
    assert texts(mgr, "write_failed") == ["target unavailable: pending"]
    clock.advance(20)  # polls with the back-off, writes nothing, logs nothing more
    assert writes(io) == [] and len(texts(mgr, "write_failed")) == 1
    gate = mgr.get("p").gates["o"]
    assert gate.waiting and gate.last is not True
    io.back(RELAY)  # the state change of the target sends it at once
    assert writes(io) == [True]
    assert not gate.waiting and gate.last is True
    assert [e["text"] for e in mgr.log.query(kind="write")] == ["retry"]


def test_pending_write_goes_out_by_the_timer_without_a_state_change() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[BSRC] = "on"
    io.down.add(RELAY)
    mgr.start()
    io.down.discard(RELAY)  # back, but no state change reaches the plan
    clock.advance(RETRY_FIRST + 0.1)
    assert writes(io) == [True]


def test_newest_value_wins_while_the_target_is_unavailable() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[BSRC] = "on"
    io.down.add(RELAY)
    mgr.start()
    for raw in ("off", "on", "off"):
        io.set(BSRC, raw)
        clock.advance(1)
    assert writes(io) == []
    clock.advance(600)
    assert writes(io) == []
    io.back(RELAY)
    assert writes(io) == [False]  # one write: the newest value


def test_a_value_back_at_the_state_of_the_entity_cancels_the_pending_write() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[RELAY] = False
    io.states[BSRC] = "off"
    mgr.start()
    io.set(BSRC, "on")
    assert writes(io) == [True]
    io.down.add(RELAY)
    io.set(BSRC, "off")  # pending: the target is unavailable
    assert mgr.get("p").gates["o"].waiting
    io.set(BSRC, "on")  # the entity still shows on: nothing left to do
    assert not mgr.get("p").gates["o"].waiting
    io.back(RELAY)
    assert writes(io) == [True]


def test_gate_failed_write_is_taken_back_and_a_newer_write_replaces_the_retry() -> None:
    clock = FakeClock()
    out: list[Value] = []
    g = OutputGate(clock, lambda v: out.append(v) or None, R, current=1.0)
    g.update(2.0)
    assert g.last == 2.0 and out == [2.0]
    assert g.write_failed(g.seq) == RETRY_FIRST
    assert g.last == 1.0 and g.waiting and not g.unavailable
    g.update(3.0)  # newest wins: the retry of 2.0 is gone
    clock.advance(100)
    assert out == [2.0, 3.0]
    assert g.write_failed(g.seq - 1) is None  # a refusal of an older write is ignored


# -- H2: value on stop ---------------------------------------------------------------------
def running(**params: Any) -> tuple[Manager, SafeIO, FakeClock]:
    mgr, io, clock = started(relay_plan(on_stop=False, **params))
    io.states[BSRC] = "on"
    mgr.start()
    assert writes(io) == [True]
    return mgr, io, clock


def last_write(io: FakeIO) -> Value:
    return io.writes[-1][2]


def test_disabling_the_plan_writes_on_stop() -> None:
    mgr, io, _ = running()
    mgr.set_enabled("p", False)
    assert writes(io) == [True, False]
    entry = mgr.log.query(kind="write")[-1]
    assert (entry["trigger"], entry["text"]) == ("stop", "on_stop")
    assert io.origins[-1]["trigger"] == "stop"


def test_shutdown_and_unload_write_on_stop_once() -> None:
    mgr, io, _ = running()
    mgr.stop()
    assert writes(io) == [True, False]
    mgr.stop()  # (shutdown, then unload)
    assert writes(io) == [True, False]


def test_deleting_the_plan_writes_on_stop() -> None:
    mgr, io, _ = running()
    mgr.delete("p")
    assert writes(io) == [True, False]


def test_error_without_a_last_working_version_writes_on_stop() -> None:
    mgr, io, _ = running()
    mgr._fail(mgr.get("p"), EngineError("boom"))
    assert mgr.get("p").status == "error"
    assert writes(io) == [True, False]


def test_error_with_a_last_working_version_hands_over_without_writing() -> None:
    mgr, io, clock = running()
    clock.advance(700)  # promoted to the last working version
    new = relay_plan(on_stop=False)
    new["blocks"][1]["params"]["fallback_after_s"] = 5  # another version
    state = mgr.get("p")
    mgr.save({**new, "enabled": True}, state.data["rev"])
    assert writes(io) == [True]  # the restart did not write
    mgr._fail(mgr.get("p"), EngineError("boom"))
    assert mgr.get("p").status == "fallback"
    assert writes(io) == [True]  # the old version took over: no stop value
    mgr._fail(mgr.get("p"), EngineError("boom again"))
    assert mgr.get("p").status == "error"
    assert writes(io) == [True, False]


def test_save_and_restart_of_a_running_plan_do_not_write_on_stop() -> None:
    mgr, io, _ = running()
    state = mgr.get("p")
    data = relay_plan(on_stop=False)
    data["name"] = "Renamed relay"
    data["blocks"][1]["params"]["fallback_after_s"] = 5
    mgr.save({**data, "enabled": True}, state.data["rev"])
    assert mgr.get("p").status == "running"
    assert last_write(io) is True and writes(io) == [True]
    mgr.reload([mgr.get("p").data])  # reload: the plans start again at once
    assert writes(io) == [True]


def test_saving_a_running_plan_as_disabled_writes_on_stop() -> None:
    mgr, io, _ = running()
    state = mgr.get("p")
    mgr.save({**relay_plan(on_stop=False), "enabled": False}, state.data["rev"])
    assert writes(io) == [True, False]


def test_switching_a_sheet_off_writes_on_stop_of_its_blocks() -> None:
    data = relay_plan(on_stop=False)
    data["sheets"] = [{"id": "a", "name": "Main"}, {"id": "b", "name": "Extra"}]
    data["blocks"][0]["sheet"] = "a"
    data["blocks"][1]["sheet"] = "b"
    mgr, io, _ = started({**data, "rev": 1})
    io.states[BSRC] = "on"
    mgr.start()
    assert writes(io) == [True]
    mgr.set_sheets(
        "p", [{"id": "a", "name": "Main"}, {"id": "b", "name": "Extra", "enabled": False}], 1
    )
    assert writes(io) == [True, False]
    mgr.stop()
    assert writes(io) == [True, False]  # the sheet was off already


def test_outputs_without_on_stop_hold_their_state() -> None:
    mgr, io, _ = started(relay_plan(fallback=False))
    io.states[BSRC] = "on"
    mgr.start()
    mgr.set_enabled("p", False)
    mgr.stop()
    assert writes(io) == [True]


def test_on_stop_respects_dev_mode_and_the_value_type() -> None:
    mgr, io, _ = started(relay_plan(entity="input_boolean.yaac_test_r", on_stop="false"))
    mgr.dev_only = True
    io.states[BSRC] = "on"
    mgr.start()
    mgr.stop()
    assert writes(io, "input_boolean.yaac_test_r") == [True, False]
    mgr2, io2, _ = started(relay_plan(on_stop=False))
    mgr2.dev_only = True  # the switch is not a test entity
    io2.states[BSRC] = "on"
    mgr2.start()
    mgr2.stop()
    assert writes(io2) == [] and mgr2.log.query(kind="write_blocked")


# -- H3: fallback after a time ----------------------------------------------------------------
def test_fallback_after_writes_when_the_source_is_invalid_from_the_start() -> None:
    mgr, io, clock = started(relay_plan(fallback=False, fallback_after_s=300))
    mgr.start()  # the input entity has no state: invalid, never valid before
    clock.advance(299)
    assert writes(io) == []
    clock.advance(2)
    assert writes(io) == [False]


def test_without_fallback_after_the_fallback_waits_for_a_first_valid_value() -> None:
    mgr, io, clock = started(relay_plan(fallback=False))
    mgr.start()
    clock.advance(3600)
    assert writes(io) == []  # as before: no fallback before a first valid value


def test_fallback_after_bridges_short_dropouts_and_acts_on_long_ones() -> None:
    mgr, io, clock = started(relay_plan(fallback=False, fallback_after_s=300))
    io.states[BSRC] = "on"
    mgr.start()
    assert writes(io) == [True]
    io.set(BSRC, "unavailable")
    clock.advance(100)
    io.set(BSRC, "on")  # back after 100 s: nothing switched
    clock.advance(1000)
    assert writes(io) == [True]
    io.set(BSRC, "unavailable")
    clock.advance(299)
    assert writes(io) == [True]
    clock.advance(2)
    assert writes(io) == [True, False]
    io.set(BSRC, "on")  # valid again: back to the plan
    assert writes(io) == [True, False, True]


def test_fallback_after_is_counted_again_after_a_save_restart() -> None:
    mgr, io, clock = started(relay_plan(fallback=False, fallback_after_s=300))
    mgr.start()
    clock.advance(200)
    state = mgr.get("p")
    mgr.save(
        {**relay_plan(fallback=False, fallback_after_s=300), "name": "x", "enabled": True},
        state.data["rev"],
    )
    clock.advance(200)
    assert writes(io) == []  # a restart is no stop and no instant fallback
    clock.advance(101)
    assert writes(io) == [False]


# -- relay plan warning ------------------------------------------------------------------------
def test_switch_output_without_fallback_or_on_stop_gets_a_warning() -> None:
    mgr, _io, _ = started(relay_plan())
    mgr.start()
    assert any("without fallback and on_stop" in w for w in mgr.get("p").warnings)
    for params in ({"fallback": False}, {"on_stop": False}):
        mgr2, _io2, _ = started(relay_plan(**params))
        mgr2.start()
        assert not any("without fallback" in w for w in mgr2.get("p").warnings)
    mgr3, _io3, _ = started(relay_plan(entity="input_boolean.yaac_test_r"))
    mgr3.start()
    assert not any("without fallback" in w for w in mgr3.get("p").warnings)


# -- step 9: verify ---------------------------------------------------------------------------
def test_verify_ok_checks_once_and_raises_nothing() -> None:
    mgr, io, clock = started(relay_plan(verify_s=30))
    io.states[BSRC] = "on"
    mgr.start()
    clock.advance(29)
    assert io.checks == []
    clock.advance(2)
    assert io.checks == [(RELAY, True)]
    assert mgr.verify_problems() == [] and writes(io) == [True]


def test_verify_mismatch_writes_once_more_then_raises_a_problem_and_clears_it() -> None:
    mgr, io, clock = started(relay_plan(verify_s=30))
    io.shows[RELAY] = "ignores"  # the device does not follow
    io.states[RELAY] = "off"
    io.states[BSRC] = "on"
    mgr.start()
    assert writes(io) == [True]
    clock.advance(31)
    assert writes(io) == [True, True]  # one repeat
    assert [e["text"] for e in mgr.log.query(kind="write")] == ["", "verify"]
    assert mgr.verify_problems() == []
    clock.advance(31)
    problems = mgr.verify_problems()
    assert [(p["plan_id"], p["block"], p["entity"]) for p in problems] == [("p", "o", RELAY)]
    assert problems[0]["shown"] == "off" and problems[0]["wanted"] == "True"
    failed = mgr.log.query(kind="write_failed")
    assert len(failed) == 1 and "does not follow" in failed[0]["text"]
    clock.advance(3600)  # reported once, no more writes
    assert writes(io) == [True, True] and len(mgr.log.query(kind="write_failed")) == 1
    changes: list[str] = []
    mgr.on_change = changes.append
    io.states[RELAY] = "on"  # the device follows now: the next write is checked again
    io.set(BSRC, "off")
    io.set(BSRC, "on")
    clock.advance(31)
    assert mgr.verify_problems() == [] and changes


def test_verify_issue_goes_when_the_plan_stops() -> None:
    mgr, io, clock = started(relay_plan(verify_s=10))
    io.shows[RELAY] = "ignores"
    io.states[RELAY] = "off"
    io.states[BSRC] = "on"
    mgr.start()
    clock.advance(25)
    assert mgr.verify_problems()
    mgr.set_enabled("p", False)
    assert mgr.verify_problems() == []


def test_verify_waits_for_an_unavailable_target_instead_of_raising() -> None:
    mgr, io, clock = started(relay_plan(verify_s=10))
    io.states[BSRC] = "on"
    mgr.start()
    io.down.add(RELAY)  # goes away right after the write
    clock.advance(11)  # mismatch: written again, but the target is unavailable: pending
    assert mgr.get("p").gates["o"].waiting
    clock.advance(600)
    assert mgr.verify_problems() == []
    io.back(RELAY)
    clock.advance(11)
    assert mgr.verify_problems() == []


def test_without_verify_s_nothing_is_checked() -> None:
    mgr, io, clock = started(relay_plan())
    io.states[BSRC] = "on"
    mgr.start()
    clock.advance(3600)
    assert io.checks == []


# -- the check itself --------------------------------------------------------------------------
@pytest.mark.parametrize(
    ("entity", "service", "ptype", "value", "state", "attrs", "result"),
    [
        ("switch.a", "", B, True, "on", {}, "ok"),
        ("switch.a", "", B, True, "off", {}, "mismatch"),
        ("switch.a", "", B, False, "unknown", {}, "mismatch"),
        ("switch.a", "", B, True, "unavailable", {}, "mismatch"),
        ("switch.a", "", B, True, None, {}, "mismatch"),
        ("climate.a", "", R, 21.0, "heat", {"temperature": 21.0}, "ok"),
        ("climate.a", "", R, 21.3, "heat", {"temperature": 21.5}, "ok"),
        ("climate.a", "", R, 21.0, "heat", {"temperature": 17.0}, "mismatch"),
        ("climate.a", "", R, 21.0, "heat", {}, "mismatch"),
        ("input_number.a", "", R, 12.0, "12.0", {}, "ok"),
        ("input_number.a", "", R, 12.0, "13.0", {}, "mismatch"),
        ("number.a", "", R, 0.3, "0.3", {"step": 0.1}, "ok"),
        ("number.a", "", R, 0.3, "0.6", {"step": 0.1}, "mismatch"),
        ("light.a", "", R, 50.0, "on", {"brightness": 128}, "ok"),
        ("light.a", "", R, 0.0, "off", {}, "ok"),
        ("light.a", "", R, 80.0, "off", {}, "mismatch"),
        ("cover.a", "", R, 40.0, "open", {"current_position": 42}, "ok"),
        ("cover.a", "", R, 40.0, "open", {"current_position": 70}, "mismatch"),
        ("cover.a", "", R, 40.0, "closing", {"current_position": 70}, "wait"),
        (
            "cover.a",
            "cover.set_cover_tilt_position",
            R,
            50.0,
            "open",
            {"current_tilt_position": 52},
            "ok",
        ),
        (
            "cover.a",
            "cover.set_cover_tilt_position",
            R,
            50.0,
            "open",
            {"current_tilt_position": 10},
            "mismatch",
        ),
        ("cover.a", "cover.move", R, 1.0, "open", {}, "skip"),
        ("cover.a", "", B, True, "opening", {}, "ok"),
        ("cover.a", "", B, True, "closed", {}, "mismatch"),
        ("cover.a", "", B, False, "opening", {}, "wait"),
        ("cover.a", "", B, False, "closed", {}, "ok"),
        ("sensor.a", "", R, 1.0, "1", {}, "skip"),
        ("input_number.a", "my.service", R, 1.0, "9", {}, "skip"),
        ("light.a", "", PortType.DATA, {"a": 1}, "on", {}, "skip"),
    ],
)
def test_written_check(
    entity: str,
    service: str,
    ptype: PortType,
    value: Value,
    state: str | None,
    attrs: dict[str, Any],
    result: str,
) -> None:
    assert written_check(entity, service, ptype, value, state, attrs)[0] == result


def test_written_check_clamps_to_the_limits_of_the_entity() -> None:
    # a thermostat that cannot go below 5 shows 5 for a wish of 3
    assert (
        written_check("climate.a", "", R, 3.0, "heat", {"temperature": 5.0}, (5.0, 30.0))[0] == "ok"
    )


# -- OUT_DATA --------------------------------------------------------------------------------------
def test_refused_out_data_call_is_not_remembered_as_sent() -> None:
    clock, io = FakeClock(), SafeIO()
    mgr = Manager(clock, io, policy=CodePolicy(code=True))
    plan = {
        "id": "p",
        "name": "Data",
        "enabled": True,
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {
                "id": "c",
                "type": "PY",
                "params": {
                    "code": "d = {'brightness_pct': round(x)}",
                    "ports": {
                        "in": [{"name": "x", "type": "REAL"}],
                        "out": [{"name": "d", "type": "DATA"}],
                    },
                },
            },
            {
                "id": "o",
                "type": "OUT_DATA",
                "params": {"entity_id": "light.yaac_test_l", "service": "light.turn_on"},
            },
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["c", "x"]},
            {"from": ["c", "d"], "to": ["o", "IN"]},
        ],
    }
    io.states[SRC] = "50"
    io.refuse["light.yaac_test_l"] = "offline"
    mgr.load([plan])
    mgr.start()
    block = mgr.get("p").runtime.blocks["o"]  # type: ignore[union-attr]
    assert mgr.log.query(kind="write_failed")
    assert block.sent is None
    del io.refuse["light.yaac_test_l"]
    clock.advance(RETRY_FIRST + 0.1)
    assert block.sent is not None and len(io.writes) == 1


def test_gate_leaves_no_timer_behind_after_retry_now() -> None:
    clock = FakeClock()
    up = [False]
    out: list[Value] = []

    def write(value: Value) -> bool | None:
        if not up[0]:
            return False
        out.append(value)
        return None

    g = OutputGate(clock, write, B)
    g.update(True)
    assert g.waiting and clock.pending == 1
    up[0] = True
    g.retry_now()
    assert out == [True] and not g.waiting and clock.pending == 0
    g.close()
