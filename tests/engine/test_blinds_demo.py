"""Blinds demo (engine/demo.py + the manager hooks): covers driven from a simulation, the live
plan held back, rate limit, restore on stop / disconnect / shutdown / timeout. FakeClock only."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.demo import (
    MIN_INTERVAL,
    SAFETY_TIMEOUT,
    DemoError,
    DemoRegistry,
    DemoTarget,
    DemoWrite,
)
from custom_components.yaac.engine.io import COVER_TILT
from custom_components.yaac.engine.manager import Manager

from .test_cover_block import BLIND, CoverIO

H = "input_number.yaac_test_h"
T = "input_number.yaac_test_t"


class OriginIO(CoverIO):
    """CoverIO that also keeps the origin of each write."""

    def write(self, entity_id: str, service: str, port_type: Any, value: Any, on_error: Any = None, origin: Any = None) -> None:  # fmt: skip
        self.origins.append(origin)
        super().write(entity_id, service, port_type, value)


def demo_plan(**tilt_params: Any) -> dict[str, Any]:
    """Two inputs drive the position and the slats of one cover (like BLINDS -> OUT_REAL)."""
    return {
        "id": "p",
        "name": "Blind",
        "blocks": [
            {"id": "h", "type": "IN_REAL", "params": {"entity_id": H}},
            {"id": "t", "type": "IN_REAL", "params": {"entity_id": T}},
            {"id": "pos", "type": "OUT_REAL", "params": {"entity_id": BLIND}},
            {
                "id": "tilt",
                "type": "OUT_REAL",
                "params": {"entity_id": BLIND, "cover": "tilt", **tilt_params},
            },
            {"id": "now", "type": "IN_REAL", "params": {"entity_id": BLIND}},
            {"id": "x", "type": "MUL", "params": {}},
        ],
        "wires": [
            {"from": ["h", "OUT"], "to": ["pos", "IN"]},
            {"from": ["t", "OUT"], "to": ["tilt", "IN"]},
            {"from": ["now", "OUT"], "to": ["x", "IN1"]},
        ],
    }


def rig(**kw: Any) -> tuple[Manager, OriginIO, FakeClock]:
    clock, io = FakeClock(1_000_000.0), OriginIO()
    mgr = Manager(clock, io, **kw)
    io.states.update(
        {H: "100", T: "50", BLIND: ("open", {"current_position": 100, "current_tilt_position": 50})}
    )
    mgr.start()
    mgr.save(demo_plan())
    mgr.set_enabled("p", True)
    io.writes.clear()
    return mgr, io, clock


def entries(mgr: Manager, kind: str) -> list[dict[str, Any]]:
    return [e for e in mgr.log.query() if e["kind"] == kind]


def test_start_records_position_and_tilt_and_holds_the_cover() -> None:
    mgr, _io, _clock = rig()
    ended: list[str] = []
    s = mgr.demo_start("p", ["pos", "tilt"], ended.append)
    assert s.saved == {BLIND: {"position": 100.0, "tilt": 50.0}}
    assert mgr.demo.holds(BLIND) and not mgr.demo.holds("cover.other")
    info = s.info()
    assert info["timeout"] == SAFETY_TIMEOUT and info["min_interval"] == MIN_INTERVAL
    assert info["targets"] == {BLIND: ["position", "tilt"]}


def test_live_plan_does_not_write_the_held_cover_and_does_not_see_it_move() -> None:
    mgr, io, _clock = rig()
    mgr.demo_start("p", ["pos", "tilt"])
    io.set(H, "20")  # the plan wants the blind down
    assert io.writes == []
    blocked = entries(mgr, "write_blocked")
    assert blocked and blocked[-1]["entity"] == BLIND and blocked[-1]["text"] == "demo"
    # a demo move of the cover is not seen by the plan's position input
    mgr.demo.sessions["demo1"].write(BLIND, "position", 40)
    assert mgr.value("p", "now", "OUT") == 100.0


def test_demo_writes_go_through_the_output_path_and_are_marked_demo() -> None:
    mgr, io, _clock = rig()
    s = mgr.demo_start("p", ["pos", "tilt"])
    assert s.write(BLIND, "tilt", 30.4) == "written"
    assert io.writes == [(BLIND, COVER_TILT, 30.0)]
    assert io.origins[-1] == {
        "plan_id": "p",
        "plan": "Blind (demo)",
        "block": "tilt",
        "trigger": "demo",
    }
    w = entries(mgr, "write")[-1]
    assert (w["trigger"], w["block"], w["entity"], w["old"], w["new"]) == (
        "demo",
        "tilt",
        BLIND,
        50.0,
        30.0,
    )
    assert s.write(BLIND, "position", 55) == "written"
    assert io.writes[-1] == (BLIND, "", 55.0)


def test_rate_limit_one_change_per_cover_and_kind_per_5_s_latest_value_wins() -> None:
    mgr, io, clock = rig()
    s = mgr.demo_start("p", ["pos", "tilt"])
    assert s.write(BLIND, "tilt", 10) == "written"
    clock.advance(1)
    assert s.write(BLIND, "tilt", 20) == "deferred"
    clock.advance(1)
    assert s.write(BLIND, "tilt", 30) == "deferred"
    assert s.write(BLIND, "position", 70) == "written"  # the position has its own interval
    assert [w[2] for w in io.writes if w[1] == COVER_TILT] == [10.0]
    clock.advance(MIN_INTERVAL - 2 - 1e-6)
    assert [w[2] for w in io.writes if w[1] == COVER_TILT] == [10.0]
    clock.advance(1e-3)  # 5 s after the first write: the latest value goes out, once
    assert [w[2] for w in io.writes if w[1] == COVER_TILT] == [10.0, 30.0]
    assert s.write(BLIND, "tilt", 30) == "unchanged"
    clock.advance(5)
    assert [w[2] for w in io.writes if w[1] == COVER_TILT] == [10.0, 30.0]
    assert s.write(BLIND, "tilt", 40) == "written"  # the interval is over
    assert s.writes == 4


def test_deferred_value_back_to_the_written_one_is_dropped() -> None:
    mgr, io, clock = rig()
    s = mgr.demo_start("p", ["pos", "tilt"])
    s.write(BLIND, "tilt", 10)
    clock.advance(1)
    assert s.write(BLIND, "tilt", 20) == "deferred"
    assert s.write(BLIND, "tilt", 10) == "deferred"  # pending is now the written value again
    clock.advance(10)
    assert [w[2] for w in io.writes if w[1] == COVER_TILT] == [10.0]


def test_bad_writes_are_refused() -> None:
    mgr, _io, _clock = rig()
    s = mgr.demo_start("p", ["pos"])  # only the position is part of the demo
    with pytest.raises(DemoError, match="not part"):
        s.write(BLIND, "tilt", 10)
    with pytest.raises(DemoError, match="not part"):
        s.write("cover.other", "position", 10)
    with pytest.raises(DemoError, match="number"):
        s.write(BLIND, "position", float("nan"))
    with pytest.raises(DemoError, match="number"):
        s.write(BLIND, "position", True)
    assert s.write(BLIND, "position", 250) == "written"  # clamped to 0..100


def test_stop_restores_position_and_tilt_and_frees_the_plan() -> None:
    mgr, io, clock = rig()
    ended: list[str] = []
    s = mgr.demo_start("p", ["pos", "tilt"], ended.append)
    s.write(BLIND, "position", 30)
    s.write(BLIND, "tilt", 80)
    io.set(H, "20")  # the plan wanted something else meanwhile (blocked)
    io.writes.clear()
    assert s.stop() and not s.stop()
    assert ended == ["stopped"] and not mgr.demo.holds(BLIND)
    # height, then slats (the restore), then what the plan wanted meanwhile (H8: not lost)
    assert io.writes == [(BLIND, "", 100.0), (BLIND, COVER_TILT, 50.0), (BLIND, "", 20.0)]
    restore = [e for e in entries(mgr, "write") if e["text"] == "restore"]
    assert [(e["new"], e["old"]) for e in restore] == [(100.0, 30.0), (50.0, 80.0)]
    assert any(e["text"].startswith("demo ended: stopped") for e in entries(mgr, "plan"))
    # free again: the plan's gates compare with the restored cover, its input follows the cover
    assert mgr.value("p", "now", "OUT") == 20.0
    io.writes.clear()
    io.set(H, "60")
    assert io.writes == [(BLIND, "", 60.0)]
    # pending writes are gone, the timers too
    clock.advance(60)
    assert io.writes == [(BLIND, "", 60.0)]


def test_safety_timeout_stops_and_restores() -> None:
    mgr, io, clock = rig()
    ended: list[str] = []
    s = mgr.demo_start("p", ["pos", "tilt"], ended.append)
    s.write(BLIND, "tilt", 10)
    clock.advance(SAFETY_TIMEOUT - 1)
    assert s.remaining == pytest.approx(1) and not ended
    clock.advance(1)
    assert ended == ["timeout"] and not mgr.demo.holds(BLIND)
    assert io.writes[-1] == (BLIND, COVER_TILT, 50.0)
    with pytest.raises(DemoError, match="ended"):
        s.write(BLIND, "tilt", 20)


def test_manager_stop_is_a_shutdown_restore() -> None:
    mgr, io, _clock = rig()
    ended: list[str] = []
    mgr.demo_start("p", ["pos", "tilt"], ended.append).write(BLIND, "position", 5)
    mgr.stop()
    assert ended == ["shutdown"]
    assert (BLIND, "", 100.0) in io.writes


def test_a_cover_can_be_held_by_one_demo_only() -> None:
    mgr, _io, _clock = rig()
    first = mgr.demo_start("p", ["pos"])
    with pytest.raises(DemoError, match="already"):
        mgr.demo_start("p", ["tilt"])
    first.stop()
    mgr.demo_start("p", ["tilt"])


def test_only_cover_outputs_of_the_plan_can_be_driven() -> None:
    mgr, _io, _clock = rig()
    with pytest.raises(DemoError, match="not an OUT_REAL"):
        mgr.demo_start("p", ["h"])
    with pytest.raises(DemoError, match="not an OUT_REAL"):
        mgr.demo_start("p", ["nope"])
    with pytest.raises(DemoError, match="no cover"):
        mgr.demo_start("p", [])
    other = {"id": "o", "type": "OUT_REAL", "params": {"entity_id": "input_number.yaac_test_o"}}
    mgr.save(
        {**demo_plan(), "blocks": [*demo_plan()["blocks"], other]}, rev=mgr.get("p").data["rev"]
    )
    with pytest.raises(DemoError, match="does not write a cover"):
        mgr.demo_start("p", ["o"])


def test_a_cover_block_is_driven_through_its_expanded_outputs() -> None:
    mgr, _io, _clock = rig()
    data = demo_plan()
    data["blocks"] = [b for b in data["blocks"] if b["id"] not in ("pos", "tilt")] + [
        {"id": "cv", "type": "COVER", "params": {"entity_id": BLIND}}
    ]
    data["wires"] = [w for w in data["wires"] if w["to"][0] not in ("pos", "tilt")] + [
        {"from": ["h", "OUT"], "to": ["cv", "POS"]},
        {"from": ["t", "OUT"], "to": ["cv", "TILT"]},
    ]
    mgr.save(data, rev=mgr.get("p").data["rev"])
    s = mgr.demo_start("p", ["cv/set_pos", "cv/set_tilt"])
    assert s.info()["targets"] == {BLIND: ["position", "tilt"]}
    with pytest.raises(DemoError, match="not an OUT_REAL"):
        mgr.demo_start("p", ["h/set_pos"])


def test_move_mode_cannot_be_driven() -> None:
    mgr, _io, _clock = rig()
    data = demo_plan()
    data["blocks"][3]["params"]["cover"] = "move"
    mgr.save(data, rev=mgr.get("p").data["rev"])
    with pytest.raises(DemoError, match="position or the slats"):
        mgr.demo_start("p", ["tilt"])


def test_dev_mode_refuses_real_covers() -> None:
    clock, io = FakeClock(), CoverIO()
    mgr = Manager(clock, io, dev_only_test_entities=True)
    data = demo_plan()
    data["blocks"][2]["params"]["entity_id"] = "cover.living_room"
    mgr.start()
    mgr.save({**data, "blocks": data["blocks"][:3], "wires": data["wires"][:1]})
    with pytest.raises(DemoError, match="write protection"):
        mgr.demo_start("p", ["pos"])


# -- the registry alone ---------------------------------------------------------------


class Host:
    def __init__(self) -> None:
        self.written: list[DemoWrite] = []
        self.released: list[tuple[str, dict[str, float | None]]] = []
        self.ended: list[str] = []

    def demo_read(self, entity: str, kind: str) -> float | None:
        return None if kind == "tilt" else 70.0

    def demo_write(self, write: DemoWrite) -> None:
        self.written.append(write)

    def demo_released(self, entity: str, restored: dict[str, float | None]) -> None:
        self.released.append((entity, restored))

    def demo_ended(self, session: Any, reason: str) -> None:
        self.ended.append(reason)


def test_registry_restores_only_what_it_could_read() -> None:
    clock, host = FakeClock(), Host()
    reg = DemoRegistry(clock, host, timeout=60, min_interval=2)
    s = reg.start([DemoTarget("cover.a", "p", "P", {"position": "o1", "tilt": "o2"})])
    s.write("cover.a", "position", 10)
    clock.advance(1)
    s.write("cover.a", "position", 20)  # deferred, flushed after 2 s
    clock.advance(1)
    assert [(w.value, w.restore) for w in host.written] == [(10.0, False), (20.0, False)]
    clock.advance(60)  # the timeout of 60 s
    assert host.ended == ["timeout"]
    assert [(w.kind, w.value, w.restore) for w in host.written[2:]] == [("position", 70.0, True)]
    assert host.released == [("cover.a", {"position": 70.0, "tilt": None})]
    assert not reg.holds("cover.a")


def test_registry_limits() -> None:
    reg = DemoRegistry(FakeClock(), Host())
    with pytest.raises(DemoError, match="at most"):
        reg.start([DemoTarget(f"cover.{i}", "p", "P", {"position": "o"}) for i in range(9)])
    assert not reg.holds("")
