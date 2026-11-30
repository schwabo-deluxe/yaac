"""RGBWW: R/G/B, cold/warm white and brightness to clamped channels, light data and a hex text
(FakeClock)."""

from __future__ import annotations

from custom_components.yaac.blocks.color import channel
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, calc, plan

OUTS = ("RO", "GO", "BO", "CWO", "WWO", "BRIO", "LIGHT", "HEX")


def outputs(rig: Rig, bid: str = "c") -> dict[str, object]:
    return {p: rig.out(bid, p) for p in OUTS}


def test_brightness_channel_clamps_to_100() -> None:
    assert [channel(v, 100.0) for v in (-1.0, 0.0, 49.5, 99.4, 100.0, 250.0)] == [
        0,
        0,
        50,
        99,
        100,
        100,
    ]
    assert channel(float("inf"), 100.0) == 100


def test_defaults_are_rgb_white_full_brightness() -> None:
    rig = Rig(plan([("c", "RGBWW")], []))
    assert outputs(rig) == {
        "RO": 255.0,
        "GO": 255.0,
        "BO": 255.0,
        "CWO": 0.0,
        "WWO": 0.0,
        "BRIO": 100.0,
        "LIGHT": {"rgbww_color": [255, 255, 255, 0, 0], "brightness_pct": 100},
        "HEX": "#ffffff",
    }


def test_constants() -> None:
    params = {"R": 255.0, "G": 128.0, "B": 0.0, "CW": 10.0, "WW": 200.0, "BRI": 40.0}
    assert calc("RGBWW", params, "LIGHT") == {
        "rgbww_color": [255, 128, 0, 10, 200],
        "brightness_pct": 40,
    }
    assert calc("RGBWW", params, "HEX") == "#ff8000"
    assert calc("RGBWW", params, "WWO") == 200.0
    assert calc("RGBWW", params, "BRIO") == 40.0


def test_constants_are_clamped_and_rounded() -> None:
    params = {"R": -20.0, "G": 99.5, "B": 999.0, "CW": 300.0, "WW": -1.0, "BRI": 150.0}
    rig = Rig(plan([("c", "RGBWW", params)], []))
    assert outputs(rig) == {
        "RO": 0.0,
        "GO": 100.0,
        "BO": 255.0,
        "CWO": 255.0,
        "WWO": 0.0,
        "BRIO": 100.0,
        "LIGHT": {"rgbww_color": [0, 100, 255, 255, 0], "brightness_pct": 100},
        "HEX": "#0064ff",
    }
    assert isinstance(rig.out("c", "BRIO"), float)
    assert calc("RGBWW", {"BRI": -5.0}, "BRIO") == 0.0
    assert calc("RGBWW", {"BRI": 12.5}, "LIGHT") == {
        "rgbww_color": [255, 255, 255, 0, 0],
        "brightness_pct": 13,
    }


def test_wired_inputs_follow_changes() -> None:
    rig = Rig(
        plan(
            [("w", "IN_REAL"), ("b", "IN_REAL"), ("c", "RGBWW", {"R": 0.0, "G": 0.0, "B": 0.0})],
            ["w.OUT>c.WW", "b.OUT>c.BRI"],
        )
    )
    rig.set(w=180.4, b=55.0)
    assert rig.out("c", "LIGHT") == {"rgbww_color": [0, 0, 0, 0, 180], "brightness_pct": 55}
    assert rig.out("c", "HEX") == "#000000"
    rig.clock.advance(5)
    rig.set(w=999.0, b=0.4)
    assert rig.out("c", "WWO") == 255.0
    assert rig.out("c", "BRIO") == 0.0
    assert rig.out("c", "LIGHT") == {"rgbww_color": [0, 0, 0, 0, 255], "brightness_pct": 0}


def test_invalid_input_makes_all_outputs_invalid() -> None:
    rig = Rig(
        plan([("cw", "IN_REAL"), ("b", "IN_REAL"), ("c", "RGBWW")], ["cw.OUT>c.CW", "b.OUT>c.BRI"])
    )
    rig.set(cw=50.0, b=80.0)
    assert rig.out("c", "CWO") == 50.0
    rig.set(cw=None)
    assert outputs(rig) == dict.fromkeys(OUTS)
    assert rig.rt.status["c"] == "invalid"
    rig.set(cw=1.0, b=float("nan"))
    assert outputs(rig) == dict.fromkeys(OUTS)
    rig.set(b=20.0)
    assert rig.out("c", "LIGHT") == {"rgbww_color": [255, 255, 255, 1, 0], "brightness_pct": 20}


def test_outputs_feed_data_and_text_ports() -> None:
    rig = Rig(
        plan(
            [
                ("c", "RGBWW", {"R": 0.0, "G": 0.0, "B": 255.0, "CW": 20.0, "BRI": 60.0}),
                ("d", "OUT_DATA", {"service": "light.turn_on", "entity_id": "light.x"}),
                ("t", "REF_OUT_TEXT", {"name": "color_hex"}),
            ],
            ["c.LIGHT>d.IN", "c.HEX>t.IN"],
        )
    )
    assert rig.writes == [
        ("d", {"rgbww_color": [0, 0, 255, 20, 0], "brightness_pct": 60}),
        ("t", "#0000ff"),
    ]


def test_ports_and_catalog() -> None:
    p = plan([("c", "RGBWW")], [])
    assert validate(p) == []
    from custom_components.yaac.blocks import get_block_class

    cls = get_block_class("RGBWW")
    assert cls is not None
    assert cls.inputs == dict.fromkeys(("R", "G", "B", "CW", "WW", "BRI"), PortType.REAL)
    assert list(cls.outputs) == list(OUTS)
    assert cls.outputs["LIGHT"] == PortType.DATA
    assert cls.outputs["HEX"] == PortType.TEXT
    entry = cls.catalog()
    assert entry["category"] == "io"
    assert entry["symbol"] == "RGBWW"
    assert entry["meta"]["CW"] == {"min": 0, "max": 255}
    assert entry["meta"]["BRI"] == {"min": 0, "max": 100, "unit": "%"}
    assert entry["input_defaults"] == {
        "R": 255.0,
        "G": 255.0,
        "B": 255.0,
        "CW": 0.0,
        "WW": 0.0,
        "BRI": 100.0,
    }
