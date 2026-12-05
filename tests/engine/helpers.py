from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import Value


def plan(
    blocks: list[tuple[str, str] | tuple[str, str, dict[str, Any]]],
    wires: list[Any],
    **extra: Any,
) -> Plan:
    """blocks: (id, type[, params]); wires: "a.OUT>b.IN1" (suffix "~" = delayed).

    A param ``neg`` is moved to the block's ``neg`` field; ``extra`` goes to the plan.
    """
    bl = []
    for b in blocks:
        params = dict(b[2]) if len(b) > 2 else {}  # type: ignore[misc]
        neg = params.pop("neg", [])
        bl.append({"id": b[0], "type": b[1], "params": params, "neg": neg})
    wl = []
    for w in wires:
        delay = w.endswith("~")
        src, dst = w.rstrip("~").split(">")
        wl.append({"from": src.split("."), "to": dst.split("."), "delay": delay})
    return Plan.from_dict({"id": "t", "name": "t", "blocks": bl, "wires": wl, **extra})


class Rig:
    """Runtime + FakeClock + recorded OUT writes."""

    def __init__(self, p: Plan, start: float = 0.0, restore: dict[str, Any] | None = None) -> None:
        """``start``: the clock's start; ``restore``: retained states (``retained_states()`` of
        an earlier run) handed to the blocks before the start, as after a restart."""
        self.clock = FakeClock(start)
        self.writes: list[tuple[str, Value]] = []
        self.rt = Runtime(p, self.clock, lambda bid, v: self.writes.append((bid, v)))
        if restore:
            self.rt.restore(restore)
        self.rt.start()

    def set(self, **values: Any) -> None:
        for bid, value in values.items():
            self.rt.set_input(bid, value)

    def out(self, bid: str, port: str = "OUT") -> Value:
        return self.rt.get_output(bid, port)


def calc(block_type: str, params: dict[str, Any] | None = None, port: str = "OUT") -> Value:
    """Run a single block with constants only and return one output."""
    rig = Rig(plan([("b", block_type, params or {})], []))
    return rig.out("b", port)
