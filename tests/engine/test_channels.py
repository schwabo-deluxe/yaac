"""Message channels (REF_OUT/REF_IN TEXT and DATA): routing of several messages at once and
the receive modes of REF_IN_TEXT/DATA (latest, fifo, pipeline, first, last_pending)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.refs import RefInChannel, RefInData
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.sim import SimSession

from .test_manager import FakeIO
from .test_net import CODE

A = "input_boolean.yaac_test_a"
B = "input_boolean.yaac_test_b"
C = "input_boolean.yaac_test_c"

#: logs every message it gets (also one equal to the one before)
LOG = 'state["log"] = state.get("log", []) + [m]\nd = {"log": state["log"]}'


def log_block(port_type: str = "DATA", sheet: str | None = None) -> dict[str, Any]:
    ports = {"in": [{"name": "m", "type": port_type}], "out": [{"name": "d", "type": "DATA"}]}
    block: dict[str, Any] = {"id": "log", "type": "PY", "params": {"code": LOG, "ports": ports}}
    if sheet:
        block["sheet"] = sheet
    return block


def receiver(pid: str = "n", mode: str = "latest", **params: Any) -> dict[str, Any]:
    """REF_IN_DATA ``push`` -> PY log."""
    return {
        "id": pid, "name": pid, "enabled": True, "rev": 1,
        "blocks": [
            {"id": "ri", "type": "REF_IN_DATA", "params": {"name": "push", "mode": mode, **params}},
            log_block(),
        ],
        "wires": [{"from": ["ri", "OUT"], "to": ["log", "m"]}],
    }  # fmt: skip


def burst(pid: str, entity: str, msgs: list[str], name: str = "push") -> dict[str, Any]:
    """One IN_BOOL; when it turns on, every REF_OUT_DATA sends its message in the same wave."""
    blocks: list[dict[str, Any]] = [
        {"id": "i", "type": "IN_BOOL", "params": {"entity_id": entity}},
        {"id": "k", "type": "B2R"},
    ]
    wires = [{"from": ["i", "OUT"], "to": ["k", "IN"]}]
    for n, msg in enumerate(msgs):
        blocks += [
            {"id": f"s{n}", "type": "SEL_DATA", "params": {"IN0": {"m": "off"}, "IN1": {"m": msg}}},
            {"id": f"o{n}", "type": "REF_OUT_DATA", "params": {"name": name}},
        ]
        wires += [
            {"from": ["k", "OUT"], "to": [f"s{n}", "K"]},
            {"from": [f"s{n}", "OUT"], "to": [f"o{n}", "IN"]},
        ]
    return {"id": pid, "name": pid, "enabled": True, "rev": 1, "blocks": blocks, "wires": wires}


def setup(*plans: dict[str, Any]) -> tuple[Manager, FakeIO, FakeClock]:
    clock, io = FakeClock(), FakeIO()
    io.states.update({A: "off", B: "off", C: "off"})
    mgr = Manager(clock, io, policy=CODE)
    mgr.load(list(plans))
    mgr.start()
    return mgr, io, clock


def log(mgr: Manager, pid: str = "n") -> list[str]:
    """Messages the PY block behind the receiver got (its state: kept while its input is
    invalid, e.g. after a sheet is switched on again)."""
    rt = mgr.get(pid).runtime
    assert rt is not None
    return [m["m"] for m in rt.blocks["log"].state.get("log", [])]  # type: ignore[attr-defined]


def receiver_block(mgr: Manager, pid: str = "n") -> RefInChannel:
    rt = mgr.get(pid).runtime
    assert rt is not None
    block = rt.blocks["ri"]
    assert isinstance(block, RefInChannel)
    return block


# -- routing ----------------------------------------------------------------------------------
def test_two_senders_in_one_wave_both_arrive() -> None:
    """Bug: only the name was queued, so the receivers got the last message twice."""
    own = receiver("own", "fifo")
    own["blocks"] += burst("x", A, ["a", "b"])["blocks"]
    own["wires"] += burst("x", A, ["a", "b"])["wires"]
    mgr, io, clock = setup(own, receiver("n", "fifo"), receiver("l", "latest"))
    io.set(A, "on")
    clock.advance(0)
    assert log(mgr, "n") == ["a", "b"]
    assert log(mgr, "own") == ["a", "b"]  # receiver in the sending plan itself
    assert log(mgr, "l") == ["b"]  # latest: of several at once only the last


def test_cascade_keeps_every_message() -> None:
    """A receiver that sends on while the delivery runs: each message keeps its own value."""
    relay = receiver("r", "fifo")
    relay["blocks"][0]["params"]["name"] = "in"
    relay["blocks"].append({"id": "ro", "type": "REF_OUT_DATA", "params": {"name": "push"}})
    relay["wires"].append({"from": ["ri", "OUT"], "to": ["ro", "IN"]})
    mgr, io, clock = setup(burst("x", A, ["a", "b"], "in"), relay, receiver("n", "fifo"))
    io.set(A, "on")
    clock.advance(0)
    assert log(mgr, "r") == ["a", "b"]
    assert log(mgr, "n") == ["a", "b"]


def test_identical_messages_are_events() -> None:
    mgr, io, clock = setup(
        burst("x", A, ["x", "x"]), burst("y", B, ["x"]), receiver("n", "fifo"), receiver("l")
    )
    io.set(A, "on")
    clock.advance(0)
    assert log(mgr, "n") == ["x", "x"]  # the same message twice in a row arrives twice
    assert log(mgr, "l") == ["x"]
    # latest: the same message from another sender later is a new event too
    io.set(B, "on")
    assert log(mgr, "l") == ["x", "x"]


def test_relay_output_forwards_identical_messages() -> None:
    relay = receiver("r", "fifo")
    relay["blocks"][0]["params"]["name"] = "in"
    relay["blocks"].append({"id": "ro", "type": "REF_OUT_DATA", "params": {"name": "push"}})
    relay["wires"].append({"from": ["ri", "OUT"], "to": ["ro", "IN"]})
    mgr, io, clock = setup(burst("x", A, ["x", "x"], "in"), relay, receiver("n", "fifo"))
    io.set(A, "on")
    clock.advance(0)
    assert log(mgr, "n") == ["x", "x"]


def test_latest_stays_synchronous() -> None:
    mgr, io, _ = setup(burst("x", A, ["a"]), burst("y", B, ["b"]), receiver())
    io.set(A, "on")
    assert log(mgr) == ["a"]  # delivered right away, no clock step needed
    io.set(B, "on")
    assert log(mgr) == ["a", "b"]


# -- receive modes ----------------------------------------------------------------------------
def test_fifo_delivers_each_in_its_own_wave() -> None:
    mgr, io, clock = setup(burst("x", A, ["a", "b", "c"]), receiver("n", "fifo", gap_s=99))
    io.set(A, "on")
    assert log(mgr) == ["a"]  # the first at once, the others one after the other
    clock.advance(0)
    assert log(mgr) == ["a", "b", "c"]  # gap_s does not apply to fifo
    assert mgr.get("n").runtime.trigger == "ref:push"  # type: ignore[union-attr]


def test_pipeline_waits_gap_between_messages() -> None:
    mgr, io, clock = setup(
        burst("x", A, ["a", "b", "c"]), burst("y", B, ["d"]), receiver("n", "pipeline", gap_s=5)
    )
    io.set(A, "on")
    assert log(mgr) == ["a"]
    rt = mgr.get("n").runtime
    assert rt is not None and "ri" in rt.timers()  # the next message waits (online timer)
    clock.advance(4.9)
    assert log(mgr) == ["a"]
    clock.advance(0.1)
    assert log(mgr) == ["a", "b"]
    assert rt.trigger == "ref:push"  # the event log cause stays the channel
    io.set(B, "on")  # arrives while busy: queued behind c
    clock.advance(5)
    assert log(mgr) == ["a", "b", "c"]
    clock.advance(5)
    assert log(mgr) == ["a", "b", "c", "d"]
    clock.advance(20)
    assert log(mgr) == ["a", "b", "c", "d"]
    assert receiver_block(mgr).dropped == 0


def test_first_drops_messages_while_busy() -> None:
    mgr, io, clock = setup(
        burst("x", A, ["a", "b"]),
        burst("y", B, ["c"]),
        burst("z", C, ["d"]),
        receiver("n", "first", gap_s=10),
    )
    io.set(A, "on")
    clock.advance(5)
    io.set(B, "on")  # busy until 10: dropped
    clock.advance(20)
    assert log(mgr) == ["a"]
    io.set(C, "on")  # free again: delivered at once
    assert log(mgr) == ["a", "d"]
    assert receiver_block(mgr).dropped == 2


def test_last_pending_keeps_the_newest_waiting_message() -> None:
    mgr, io, clock = setup(
        burst("x", A, ["a", "b", "c"]),
        burst("y", B, ["d"]),
        receiver("n", "last_pending", gap_s=10),
    )
    io.set(A, "on")
    assert log(mgr) == ["a"]  # a at once, c waits (b dropped)
    clock.advance(3)
    io.set(B, "on")  # d replaces c
    clock.advance(6.9)
    assert log(mgr) == ["a"]
    clock.advance(0.1)
    assert log(mgr) == ["a", "d"]
    clock.advance(30)
    assert log(mgr) == ["a", "d"]
    assert receiver_block(mgr).dropped == 2


def test_queue_overflow_drops_the_oldest_and_shows_an_error() -> None:
    mgr, io, clock = setup(burst("x", A, ["a", "b", "c", "d"]), receiver("n", "fifo", max_queue=2))
    io.set(A, "on")
    rt = mgr.get("n").runtime
    assert rt is not None
    assert rt.status["ri"] == "error" and "queue full" in rt.errors["ri"]
    clock.advance(0)
    assert log(mgr) == ["c", "d"]
    assert receiver_block(mgr).dropped == 2
    assert rt.status["ri"] == "ok" and "ri" not in rt.errors  # queue empty again
    events = [e for e in mgr.log.entries if e.get("kind") == "block_error"]
    assert len(events) == 1 and events[0]["trigger"] == "ref:push"


def test_plan_stop_drops_waiting_messages() -> None:
    mgr, io, clock = setup(
        burst("x", A, ["a", "b", "c"]), burst("y", B, ["d"]), receiver("n", "pipeline", gap_s=5)
    )
    io.set(A, "on")
    assert log(mgr) == ["a"]
    mgr.set_enabled("n", False)
    clock.advance(1)
    mgr.set_enabled("n", True)
    clock.advance(30)
    assert not receiver_block(mgr).queue
    assert log(mgr) == ["a"]  # (PY state is retained) nothing that waited was delivered
    io.set(B, "on")
    assert log(mgr) == ["a", "d"]  # a new message is received again


def test_sheet_off_drops_waiting_and_arriving_messages() -> None:
    plan = receiver("n", "pipeline", gap_s=5)
    plan["sheets"] = [{"id": "s1", "name": "Main"}, {"id": "s2", "name": "Inbox"}]
    plan["blocks"][0]["sheet"] = "s2"
    plan["blocks"][1]["sheet"] = "s1"
    mgr, io, clock = setup(burst("x", A, ["a", "b", "c"]), burst("y", B, ["d"]), plan)
    io.set(A, "on")
    assert log(mgr) == ["a"]
    mgr.set_sheets(
        "n", [{"id": "s1", "name": "Main"}, {"id": "s2", "name": "Inbox", "enabled": False}], 1
    )
    clock.advance(30)
    io.set(B, "on")  # arrives while the sheet is off: dropped
    clock.advance(30)
    mgr.set_sheets("n", [{"id": "s1", "name": "Main"}, {"id": "s2", "name": "Inbox"}], 2)
    clock.advance(30)
    assert log(mgr) == ["a"]
    assert not receiver_block(mgr).queue


def test_params_are_checked() -> None:
    def plan(**params: Any) -> Plan:
        return Plan.from_dict(
            {
                "id": "p",
                "blocks": [{"id": "r", "type": "REF_IN_TEXT", "params": {"name": "x", **params}}],
                "wires": [],
            }
        )

    check(plan(mode="pipeline", gap_s=2.5, max_queue=5))
    for bad in ({"mode": "lifo"}, {"gap_s": -1}, {"max_queue": 0}, {"max_queue": 2.5}):
        with pytest.raises(ValidationError):
            check(plan(**bad))


def test_unknown_mode_counts_as_latest() -> None:
    block = RefInData("r", {"name": "x", "mode": "bogus"})
    assert block.mode() == "latest" and not block.takes_every()


# -- simulation -------------------------------------------------------------------------------
def sim_series(mode: str, msgs: list[tuple[float, str]], **params: Any) -> list[tuple[float, Any]]:
    sim = SimSession(
        receiver("n", mode, **params),
        {"ri": [(t, {"m": m}) for t, m in msgs]},
        0,
        60,
        policy=CODE,
    )
    sim.run_until(60)
    res = sim.close()
    return [(t, [m["m"] for m in v["log"]]) for t, v in res.series["log.d"] if v]


def live_series(mode: str, msgs: list[tuple[float, str]], **params: Any) -> list[tuple[float, Any]]:
    """The same messages, each from its own sender plan, recorded at every clock step."""
    plans = [burst(f"s{n}", f"input_boolean.yaac_test_{n}", [m]) for n, (_, m) in enumerate(msgs)]
    clock, io = FakeClock(), FakeIO()
    io.states.update({f"input_boolean.yaac_test_{n}": "off" for n in range(len(msgs))})
    mgr = Manager(clock, io, policy=CODE)
    mgr.load([*plans, receiver("n", mode, **params)])
    mgr.start()
    out: list[tuple[float, Any]] = []

    def note() -> None:
        cur = log(mgr)
        if out and out[-1][0] == clock.now():
            out.pop()  # the simulation records the value at the end of a moment
        if cur and (not out or out[-1][1] != cur):
            out.append((clock.now(), cur))

    for n, (t, _) in enumerate(msgs):
        while clock.now() < t:
            clock.advance(min(0.5, t - clock.now()))
            note()
        io.set(f"input_boolean.yaac_test_{n}", "on")
        note()
    while clock.now() < 60:
        clock.advance(0.5)
        note()
    return out


@pytest.mark.parametrize(
    ("mode", "params"),
    [("fifo", {}), ("pipeline", {"gap_s": 5}), ("first", {"gap_s": 5}),
     ("last_pending", {"gap_s": 5}), ("latest", {})],
)  # fmt: skip
def test_simulation_receives_like_live(mode: str, params: dict[str, Any]) -> None:
    msgs = [(10.0, "a"), (10.0, "a"), (12.0, "b"), (13.0, "c"), (30.0, "d")]
    assert sim_series(mode, msgs, **params) == live_series(mode, msgs, **params)


def test_simulation_pipeline() -> None:
    got = sim_series("pipeline", [(10, "a"), (10, "a"), (12, "b")], gap_s=5)
    assert got == [(10, ["a"]), (15, ["a", "a"]), (20, ["a", "a", "b"])]
