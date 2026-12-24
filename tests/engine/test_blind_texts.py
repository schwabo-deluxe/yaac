"""Texts of the BLINDS block."""

from __future__ import annotations

import re

import pytest

from custom_components.yaac.blocks.blind_texts import TEXTS

#: measured values that move all the time: in a reason text each step would be a new state
MEASURED = {"elev", "az", "sun", "t_max", "t_room", "lit"}


@pytest.mark.parametrize("lang", sorted(TEXTS))
def test_waiting_reasons_hold_no_measured_value(lang: str) -> None:
    for key in ("low", "away", "dull", "cool", "glass"):
        names = set(re.findall(r"{(\w+)}", TEXTS[lang][f"why_{key}"]))
        assert names and not names & MEASURED, key
