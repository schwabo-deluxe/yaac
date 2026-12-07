"""Manager level: a cover output does not write the position the cover already shows."""

from __future__ import annotations

from typing import Any

from .test_cover import BLIND, cover_plan
from .test_manager import setup


def test_manager_does_not_write_the_position_the_cover_already_shows() -> None:
    mgr, io, _clock, _ = setup()
    shown: dict[str, Any] = {"state": "closed", "attrs": {"current_position": 0}}
    io.raw_state = lambda entity: (shown["state"], shown["attrs"])  # type: ignore[attr-defined]
    io.states.update(
        {
            "input_number.yaac_test_h": "unavailable",
            "input_number.yaac_test_t": "50",
            "input_boolean.yaac_test_s": "on",
            BLIND: "0",
            f"{BLIND}#current_tilt_position": "50",
        }
    )
    mgr.start()
    mgr.save(cover_plan())
    mgr.set_enabled("c", True)
    io.set("input_number.yaac_test_h", "0")  # adopted
    io.set("input_number.yaac_test_h", "0.4")  # same integer position: not written
    assert io.writes == []
    io.set("input_number.yaac_test_h", "30")
    assert io.writes == [(BLIND, "", 30.0)]
