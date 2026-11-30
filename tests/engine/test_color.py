"""COLOR: R/G/B channels to clamped channels, light data and a hex text (FakeClock)."""

from __future__ import annotations

from custom_components.yaac.blocks.color import channel
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, calc, plan

OUTS = ("RO", "GO", "BO", "RGB", "HEX")


def outputs(rig: Rig, bid: str = "c") -> dict[str, object]:
    return {p: rig.out(bid, p) for p in OUTS}


def test_channel_clamps_and_rounds_half_up() -> None:
    assert [channel(v) for v in (-5.0, 0.0, 0.5, 1.49, 127.5, 254.6, 255.0, 300.0)] == [
        0,
        0,
        1,
        1,
        128,
        255,
        255,
        255,
    ]
    assert channel(float("inf")) == 255
    assert channel(float("-inf")) == 0


def test_defaults_are_white() -> None:
    rig = Rig(plan([("c", "COLOR")], []))
    assert outputs(rig) == {
        "RO": 255.0,
        "GO": 255.0,
        "BO": 255.0,
        "RGB": {"rgb_color": [255, 255, 255]},
        "HEX": "#ffffff",
    }


def test_constants() -> None:
    params = {"R": 255.0, "G": 128.0, "B": 0.0}
    assert calc("COLOR", params, "HEX") == "#ff8000"
    assert calc("COLOR", params, "RGB") == {"rgb_color": [255, 128, 0]}
    assert calc("COLOR", params, "GO") == 128.0
    assert calc("COLOR", {"R": 1, "G": 2, "B": 3}, "HEX") == "#010203"


def test_constants_are_clamped_and_rounded() -> None:
    rig = Rig(plan([("c", "COLOR", {"R": -20.0, "G": 99.5, "B": 999.0})], []))
    assert outputs(rig) == {
        "RO": 0.0,
        "GO": 100.0,
        "BO": 255.0,
        "RGB": {"rgb_color": [0, 100, 255]},
        "HEX": "#0064ff",
    }
    assert isinstance(rig.out("c", "RO"), float)


def test_wired_inputs_follow_changes() -> None:
    rig = Rig(
        plan(
            [("r", "IN_REAL"), ("g", "IN_REAL"), ("c", "COLOR", {"B": 10.0})],
            ["r.OUT>c.R", "g.OUT>c.G"],
        )
    )
    rig.set(r=12.4, g=300.0)
    assert outputs(rig) == {
        "RO": 12.0,
        "GO": 255.0,
        "BO": 10.0,
        "RGB": {"rgb_color": [12, 255, 10]},
        "HEX": "#0cff0a",
    }
    rig.clock.advance(5)
    rig.set(r=-1.0)
    assert rig.out("c", "HEX") == "#00ff0a"
    assert rig.out("c", "RGB") == {"rgb_color": [0, 255, 10]}


def test_invalid_input_makes_all_outputs_invalid() -> None:
    rig = Rig(plan([("r", "IN_REAL"), ("c", "COLOR")], ["r.OUT>c.R"]))
    rig.set(r=50.0)
    assert rig.out("c", "HEX") == "#32ffff"
    rig.set(r=None)
    assert outputs(rig) == dict.fromkeys(OUTS)
    assert rig.rt.status["c"] == "invalid"
    rig.set(r=float("nan"))
    assert outputs(rig) == dict.fromkeys(OUTS)
    rig.set(r=0.0)
    assert rig.out("c", "HEX") == "#00ffff"


def test_outputs_feed_data_and_text_ports() -> None:
    rig = Rig(
        plan(
            [
                ("c", "COLOR", {"R": 0.0, "G": 0.0, "B": 255.0}),
                ("d", "OUT_DATA", {"service": "light.turn_on", "entity_id": "light.x"}),
                ("t", "REF_OUT_TEXT", {"name": "color_hex"}),
            ],
            ["c.RGB>d.IN", "c.HEX>t.IN"],
        )
    )
    assert rig.writes == [("d", {"rgb_color": [0, 0, 255]}), ("t", "#0000ff")]


def test_ports_and_catalog() -> None:
    p = plan([("c", "COLOR")], [])
    assert validate(p) == []
    from custom_components.yaac.blocks import get_block_class

    cls = get_block_class("COLOR")
    assert cls is not None
    assert cls.inputs == {"R": PortType.REAL, "G": PortType.REAL, "B": PortType.REAL}
    assert list(cls.outputs) == list(OUTS)
    entry = cls.catalog()
    assert entry["category"] == "io"
    assert entry["meta"]["R"] == {"min": 0, "max": 255}
    assert entry["input_defaults"] == {"R": 255.0, "G": 255.0, "B": 255.0}
