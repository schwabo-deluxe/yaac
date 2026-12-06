"""Built-in snippets: format, languages, validation, no entities, core behavior (FakeClock)."""

from __future__ import annotations

import copy
import math
from collections.abc import Iterator
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.builtin_snippets import is_builtin_id, load_builtin_snippets
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import STATE_KEY, Runtime

SNIPPETS = {s["id"]: s for s in load_builtin_snippets()}
BERLIN = ZoneInfo("Europe/Berlin")


def as_plan(snip: dict[str, Any]) -> Plan:
    return Plan.from_dict({"id": "p", "blocks": snip["blocks"], "wires": snip["wires"]})


def start(name: str, t0: float = 0.0) -> tuple[Runtime, FakeClock]:
    clock = FakeClock(t0)
    rt = Runtime(as_plan(SNIPPETS[f"builtin_{name}"]), clock)
    rt.start()
    return rt, clock


def test_builtins_present() -> None:
    assert set(SNIPPETS) == {
        f"builtin_{n}"
        for n in (
            "presence",
            "presence_sim",
            "window_setback",
            "manual_override",
            "manual_override_general",
            "light_manual_override",
            "blind_sun",
            "distance_shift",
            "ventilation",
            "window_detect",
            "window_detect_rh",
            "light_evening_dim",
            "light_wake_up",
            "light_motion_night",
            "light_sun_dim",
            "blind_auto",
            "blind_auto_blinds",
            "shelly_pro3em_modbus",
            "shelly_pro3em_rpc",
            "energy_surplus",
            "setpoint_learn",
            "shade_learn",
            "preheat_trv",
            "fbh_setpoint_shift",
            "fbh_wall_thermostat",
            "sg_ready_relays",
            "constant_light",
            "house_mode",
        )
    }
    assert all(s["builtin"] and is_builtin_id(s["id"]) for s in SNIPPETS.values())


@pytest.mark.parametrize("sid", sorted(SNIPPETS))
def test_snippet_valid_and_translated(sid: str) -> None:
    s = SNIPPETS[sid]
    assert validate(as_plan(s)) == []
    assert s["name"] and s["desc"]
    de = s["i18n"]["de"]
    assert de["name"] and de["desc"] and de["name"] != s["name"]
    commented = {b["id"] for b in s["blocks"] if b.get("comment")}
    assert set(de["comments"]) == commented, "German comment for every commented block"
    assert all(de["comments"][k] for k in commented)
    exposed = {b["id"] for b in s["blocks"] if b.get("expose")}
    assert set(de.get("expose", {})) == exposed, "German name for every exposed output"
    blocks = {b["id"]: b for b in s["blocks"]}

    def names(ps: dict[str, Any]) -> list[tuple[str, str]]:
        return [(q["name"], q["type"]) for side in ("in", "out") for q in ps[side]]

    for bid, prm in de.get("params", {}).items():
        assert set(prm) <= set(blocks[bid]["params"]), "translated params replace existing ones"
        if "ports" in prm:  # same ports, only the descriptions differ
            assert names(prm["ports"]) == names(blocks[bid]["params"]["ports"])
            assert all(q.get("desc") for side in ("in", "out") for q in prm["ports"][side])


@pytest.mark.parametrize("sid", sorted(SNIPPETS))
def test_snippet_has_note(sid: str) -> None:
    """A note explains how the template works and what to wire, in both languages."""
    note = next(b for b in SNIPPETS[sid]["blocks"] if b["type"] == "NOTE")
    assert "Wire:" in note["comment"] and len(note["comment"]) > 150
    assert "Verdrahten:" in SNIPPETS[sid]["i18n"]["de"]["comments"][note["id"]]
    others = [b for b in SNIPPETS[sid]["blocks"] if b is not note]
    assert note["y"] < min(b["y"] for b in others), "note above the blocks"


@pytest.mark.parametrize("sid", sorted(SNIPPETS))
def test_snippet_has_no_entities(sid: str) -> None:
    for b in SNIPPETS[sid]["blocks"]:
        if b["type"].startswith(("IN_", "OUT_")) or b["type"] == "FORECAST":
            assert b["params"].get("entity_id", "") == "", f"{sid}/{b['id']}"
        assert not b.get("hand")


@pytest.mark.parametrize("sid", ["window_detect", "window_detect_rh", "window_setback"])
def test_window_templates_expose_window_open(sid: str) -> None:
    k = next(b for b in SNIPPETS["builtin_" + sid]["blocks"] if b["id"] == "k")
    assert k["type"] == "B2R" and k["expose"] == {"OUT": {"name": "Window open", "unit": ""}}


def test_presence() -> None:
    rt, clock = start("presence")
    rt.set_input("p2", False)
    rt.set_input("p1", True)
    assert rt.get_output("sel") == 21
    rt.set_input("p1", False)
    clock.advance(1799)
    assert rt.get_output("sel") == 21
    clock.advance(2)
    assert rt.get_output("sel") == 18


def test_constant_light() -> None:
    rt, clock = start("constant_light")

    def run(seconds: int) -> None:
        """Time passes; the lamp reports the written brightness back every 5 s."""
        for _ in range(seconds // 5):
            clock.advance(5)
            rt.set_input("act", rt.get_output("ho"))

    rt.set_input("pres", False)
    rt.set_input("lux", 100.0)
    rt.set_input("act", 0.0)
    assert rt.get_output("pid") == 0.0 and rt.get_output("ho") == 0.0  # nobody there: off
    rt.set_input("pres", True)
    run(30)
    first = rt.get_output("ho")
    assert 0.0 < first < 100.0  # too dark: the dimmer opens
    run(60)
    assert rt.get_output("ho") > first  # the I part keeps raising it
    assert rt.get_output("ho", "HAND") is False  # its own writes are no hand change
    bright = rt.get_output("ho")
    rt.set_input("lux", 500.0)  # daylight: the dimmer closes
    run(60)
    assert rt.get_output("ho") < bright
    rt.set_input("lux", 200.0)
    run(30)
    # dimmed by hand: the control pauses and holds the hand value
    rt.set_input("act", 90.0)
    clock.advance(31)
    assert rt.get_output("ho", "HAND") is True and rt.get_output("ho") == 90.0
    rt.set_input("lux", 500.0)
    clock.advance(600)
    assert rt.get_output("ho") == 90.0
    # leaving the room ends the pause and switches the light off
    rt.set_input("pres", False)
    clock.advance(10)
    assert rt.get_output("ho", "HAND") is False and rt.get_output("ho") == 0.0


def test_fbh_setpoint_shift() -> None:
    rt, clock = start("fbh_setpoint_shift")
    rt.set_input("sp", 21.0)
    rt.set_input("temp", 20.5)  # 0.5 K too cold: P part 15 % → 3 min of 20 on
    assert rt.get_output("pwm", "Q") is True
    assert rt.get_output("sel") == 23.0
    clock.advance(170)
    assert rt.get_output("sel") == 23.0
    clock.advance(20)
    assert rt.get_output("sel") == 19.0
    clock.advance(1010)
    assert rt.get_output("sel") == 23.0  # next cycle (the I part has grown a little)
    assert rt.get_output("pwm", "DUTY") > 15.0
    rt.set_input("temp", 22.0)  # too warm: demand 0, the started pulse lasts MIN_ON
    assert rt.get_output("sel") == 23.0
    clock.advance(170)
    assert rt.get_output("sel") == 23.0
    clock.advance(20)
    assert rt.get_output("sel") == 19.0
    clock.advance(3 * 1200)
    assert rt.get_output("sel") == 19.0
    rt.set_input("temp", 18.0)  # far too cold: 100 % → stays high
    clock.advance(1200)
    assert rt.get_output("sel") == 23.0
    clock.advance(1100)
    assert rt.get_output("sel") == 23.0


def _wall_start() -> tuple[Runtime, FakeClock]:
    rt, clock = start("fbh_wall_thermostat")
    rt.set_input("ofs", 0.0)
    rt.set_input("win", False)
    rt.set_input("temp", 20.5)
    rt.set_input("act", 21.0)  # the thermostat's setpoint at the first start = base
    clock.advance(61)
    return rt, clock


def test_fbh_wall_thermostat() -> None:
    rt, clock = _wall_start()
    assert rt.get_output("init", "Q1") is True
    assert rt.get_output("lim") == 21.0
    assert rt.get_output("pid") > 0  # 0.5 K too cold → duty for the Shelly
    assert rt.get_output("clk", "HOUR") is not None  # heartbeat source
    # offset change (schedule −2 K): the effective setpoint is mirrored to the thermostat
    rt.set_input("ofs", -2.0)
    assert rt.get_output("lim") == 19.0
    clock.advance(30)  # the thermostat confirms our write later: no manual change
    rt.set_input("act", 19.0)
    clock.advance(600)
    assert rt.get_output("lim") == 19.0
    assert rt.get_output("base") == 21.0
    # user turns the wall thermostat up to 22: becomes the base, offsets paused, no write back
    rt.set_input("act", 22.0)
    clock.advance(119)
    assert rt.get_output("lim") == 19.0
    clock.advance(2)
    assert rt.get_output("base") == 22.0
    assert rt.get_output("lim") == 22.0  # = act: nothing to write, no fight
    clock.advance(3600)
    assert rt.get_output("lim") == 22.0
    # next offset change (schedule back to 0) applies on top of the new base
    rt.set_input("ofs", 0.0)
    assert rt.get_output("lim") == 22.0
    rt.set_input("win", True)  # window open: −5 K
    assert rt.get_output("lim") == 17.0
    rt.set_input("act", 17.0)
    rt.set_input("win", False)
    assert rt.get_output("lim") == 22.0
    rt.set_input("act", 22.0)
    clock.advance(600)
    assert rt.get_output("base") == 22.0
    # user lowers while no offset is active: plain new base
    rt.set_input("act", 20.0)
    clock.advance(121)
    assert rt.get_output("lim") == 20.0
    rt.set_input("ofs", -1.0)
    assert rt.get_output("lim") == 19.0


def test_fbh_wall_thermostat_heartbeat_stops_without_valid_pid() -> None:
    """Room temperature lost: duty held, heartbeat stops (Shelly fallback); valid again: resumes."""
    beats: list[Any] = []
    duties: list[Any] = []

    def on_out(bid: str, v: Any) -> None:
        if v is not None:  # None = nothing new
            (beats if bid == "hb" else duties if bid == "duty" else []).append(v)

    clock = FakeClock(0.0)
    rt = Runtime(as_plan(SNIPPETS["builtin_fbh_wall_thermostat"]), clock, on_out)
    rt.start()
    rt.set_input("ofs", 0.0)
    rt.set_input("win", False)
    rt.set_input("temp", 20.5)
    rt.set_input("act", 21.0)
    clock.advance(61)
    clock.advance(300)
    assert len(beats) >= 4 and duties  # normal operation: heartbeat every minute
    last_duty = rt.get_output("pid")
    for name in ("temp", "act"):
        rt.set_input(name, None)
    clock.advance(10)
    n_beats, n_duties = len(beats), len(duties)
    clock.advance(6 * 3600)
    assert len(beats) == n_beats  # no heartbeat while the PID is invalid
    assert len(duties) == n_duties  # duty held, nothing written
    assert last_duty > 0 and duties[-1] == pytest.approx(last_duty, abs=1)  # duty held
    rt.set_input("temp", 20.5)
    rt.set_input("act", 21.0)
    clock.advance(300)
    assert len(beats) > n_beats + 3  # heartbeat resumes
    # temperature alone lost (thermostat setpoint still known): also no heartbeat
    n_beats = len(beats)
    rt.set_input("temp", None)
    clock.advance(1800)
    assert len(beats) <= n_beats + 1


def test_fbh_wall_thermostat_frozen_sensor_stops_heartbeat() -> None:
    """A room sensor that stops reporting (empty battery, last value stays): after stale_min the
    PID is invalid, the duty is held and the heartbeat stops (Shelly fallback); plausible
    reports keep everything running; a new report resumes the heartbeat."""
    beats: list[Any] = []

    def on_out(bid: str, v: Any) -> None:
        if v is not None and bid == "hb":
            beats.append(v)

    clock = FakeClock(0.0)
    rt = Runtime(as_plan(SNIPPETS["builtin_fbh_wall_thermostat"]), clock, on_out)
    rt.start()
    rt.set_input("ofs", 0.0)
    rt.set_input("win", False)
    rt.set_input("act", 21.0)
    rt.set_input("temp", 19.0)
    clock.advance(61)
    # plausible reports every 30 min keep the heartbeat running for hours
    for _ in range(8):
        clock.advance(1800)
        rt.set_input("temp", 19.0 + 0.1 * (_ % 2))
    n = len(beats)
    clock.advance(600)
    assert len(beats) >= n + 9
    # the sensor falls silent: PID 90 % would run on, but the heartbeat stops after stale_min
    clock.advance(90 * 60 + 120)
    n = len(beats)
    clock.advance(6 * 3600)
    assert len(beats) == n
    assert rt.get_output("pid") is None
    rt.set_input("temp", 19.5)
    clock.advance(300)
    assert len(beats) > n + 3


def test_fbh_wall_thermostat_restart_keeps_base() -> None:
    """The base is retained: after a restart the offset is not added twice."""
    rt, clock = _wall_start()
    rt.set_input("ofs", -2.0)
    rt.set_input("act", 19.0)
    clock.advance(600)
    states = copy.deepcopy(rt.retained_states())
    rt.stop()
    rt2 = Runtime(as_plan(SNIPPETS["builtin_fbh_wall_thermostat"]), clock)
    rt2.restore(states)
    for bid, v in (("ofs", -2.0), ("win", False), ("temp", 20.5), ("act", 19.0)):
        rt2.blocks[bid].value = v  # type: ignore[attr-defined]
    rt2.start()
    assert rt2.get_output("lim") == 19.0
    clock.advance(600)
    assert rt2.get_output("base") == 21.0
    assert rt2.get_output("lim") == 19.0


def test_fbh_snippets_pid_track_and_out_max() -> None:
    """FBH snippets: OUT_MAX 90; with a PWM the delivered duty feeds PID.TRACK (delayed)."""
    for key in ("fbh_setpoint_shift", "fbh_wall_thermostat"):
        pid = next(b for b in SNIPPETS[f"builtin_{key}"]["blocks"] if b["type"] == "PID")
        assert pid["params"]["OUT_MAX"] == 90
    wires = SNIPPETS["builtin_fbh_setpoint_shift"]["wires"]
    track = [w for w in wires if w["to"] == ["pid", "TRACK"]]
    assert track == [{"from": ["pwm", "TRACK"], "to": ["pid", "TRACK"], "delay": True}]
    wall = SNIPPETS["builtin_fbh_wall_thermostat"]["wires"]
    assert not [w for w in wall if w["to"] == ["pid", "TRACK"]]  # the Shelly quantizes itself


def test_window_setback() -> None:
    rt, clock = start("window_setback")
    rt.set_input("act", 21.0)
    rt.set_input("win", False)
    assert rt.get_output("sel") == 21
    rt.set_input("win", True)
    clock.advance(10)
    rt.set_input("win", False)  # short airing
    clock.advance(200)
    assert rt.get_output("sel") == 21
    rt.set_input("win", True)
    clock.advance(31)
    assert rt.get_output("sel") == 7
    rt.set_input("act", 10.0)  # thermostat now reports the (clamped) setback
    rt.set_input("win", False)
    clock.advance(119)
    assert rt.get_output("sel") == 7
    clock.advance(2)
    assert rt.get_output("sel") == 21  # setpoint from before the setback, not the 10
    rt.set_input("act", 21.0)
    rt.set_input("act", 22.5)  # user turns it up later: no write back
    assert rt.get_output("sel") == 21
    rt.set_input("win", True)
    clock.advance(31)
    rt.set_input("act", 10.0)
    rt.set_input("win", False)
    clock.advance(121)
    assert rt.get_output("sel") == 22.5


def test_manual_override() -> None:
    rt, clock = start("manual_override")
    rt.set_input("auto", 21.0)
    rt.set_input("act", 21.0)
    assert rt.get_output("ho") == 21.0
    rt.set_input("act", 23.0)  # user turns the thermostat up
    clock.advance(600)
    assert rt.get_output("ho") == 21.0  # not yet stable
    clock.advance(301)
    assert rt.get_output("ho") == 23.0  # pause: keep the manual value
    clock.advance(300)
    rt.set_input("act", 24.0)  # still turned by hand: the pause follows once it stays
    assert rt.get_output("ho") == 23.0
    clock.advance(901)
    assert rt.get_output("ho") == 24.0
    clock.advance(4 * 3600)
    assert rt.get_output("ho") == 21.0  # pause over, automatic again
    rt.set_input("act", 21.0)
    rt.set_input("act", 25.0)
    clock.advance(901)
    rt.set_input("auto", 20.0)  # automatic changed (for a few seconds): the pause ends early
    clock.advance(6)
    assert rt.get_output("ho") == 20.0


def test_blind_sun() -> None:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    try:
        noon = datetime(2026, 6, 21, 13, 0, tzinfo=BERLIN).timestamp()
        rt, clock = start("blind_sun", noon)
        rt.set_input("rad", 600.0)
        clock.advance(599)
        assert rt.get_output("all") is False
        clock.advance(2)
        assert rt.get_output("all") is True
        rt.set_input("rad", 100.0)  # cloud
        clock.advance(1100)
        assert rt.get_output("all") is True
        clock.advance(120)
        assert rt.get_output("all") is False
        evening = datetime(2026, 6, 21, 20, 30, tzinfo=BERLIN).timestamp()
        rt.set_input("rad", 600.0)
        clock.advance(evening - clock.now())  # sun in the west-northwest: outside 90..270
        assert rt.get_output("sun", "AZ") > 270
        assert rt.get_output("all") is False
    finally:
        cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def test_distance_shift() -> None:
    rt, clock = start("distance_shift")
    rt.set_input("d1", 2.0)
    rt.set_input("d2", 300.0)
    assert rt.get_output("curve") == 0.0  # nearest person counts
    assert rt.get_output("sel") == 21.0
    rt.set_input("d1", 5.0)
    assert rt.get_output("curve") == 0.0  # below 10 km: no setback
    rt.set_input("d1", 10.0)
    assert rt.get_output("curve") == pytest.approx(-0.5)  # step at 10 km
    rt.set_input("d1", 25.0)
    assert rt.get_output("curve") == pytest.approx(-0.5 - 2.5 * 15 / 140)  # -0.77 K
    clock.advance(1800)
    assert rt.get_output("sel") == pytest.approx(21 - 0.5 - 2.5 * 15 / 140, abs=0.01)
    rt.set_input("d1", 200.0)
    assert rt.get_output("curve") == pytest.approx(-3.0)  # held beyond 150 km
    clock.advance(1800)
    assert rt.get_output("sel") == pytest.approx(20.23 - 1.0, abs=0.01)  # 1 K per 30 min
    clock.advance(3 * 1800)
    assert rt.get_output("sel") == pytest.approx(18.0, abs=0.01)
    assert rt.get_output("ton", "Q") is False  # 200 km is not farther than 200 km


def test_distance_shift_invalid_holds() -> None:
    """An unavailable distance sensor makes the chain invalid: no setback jump, ramp pauses."""
    rt, clock = start("distance_shift")
    rt.set_input("d1", 2.0)
    rt.set_input("d2", 3.0)
    assert rt.get_output("sel") == 21.0
    rt.set_input("d1", None)
    assert rt.get_output("near") is None
    assert rt.get_output("sel") is None  # OUT_REAL holds its last value (fallback empty)
    clock.advance(3600)
    rt.set_input("d2", 400.0)
    rt.set_input("d1", 400.0)  # back, both far away: ramps from 21 °C, no jump
    assert rt.get_output("sel") == pytest.approx(21.0, abs=0.01)
    clock.advance(1800)
    assert rt.get_output("sel") == pytest.approx(20.0, abs=0.01)


def test_distance_shift_holiday() -> None:
    rt, clock = start("distance_shift")
    rt.set_input("d1", 300.0)
    rt.set_input("d2", 250.0)
    clock.advance(23 * 3600)
    assert rt.get_output("ton", "Q") is False  # not after 23 h
    assert rt.get_output("sel") == pytest.approx(18.0, abs=0.01)
    clock.advance(3600)
    assert rt.get_output("ton", "Q") is True  # holiday after 24 h > 200 km
    assert rt.get_output("hol") == 1.0
    assert rt.get_output("sel") == 16.0
    rt.set_input("d2", 180.0)  # someone within 200 km: off at once
    assert rt.get_output("ton", "Q") is False
    assert rt.get_output("sel") == pytest.approx(18.0, abs=0.01)
    rt.set_input("d2", 20.0)  # the distance shift brings the room back slowly
    clock.advance(1800)
    assert rt.get_output("sel") == pytest.approx(19.0, abs=0.01)
    # a break in the 24 h starts them again
    rt.set_input("d2", 300.0)
    clock.advance(12 * 3600)
    rt.set_input("d1", 150.0)
    rt.set_input("d1", 300.0)
    clock.advance(23 * 3600)
    assert rt.get_output("ton", "Q") is False


def test_distance_shift_holiday_survives_restart() -> None:
    """The 24 h timer is retained: a restart continues where it stopped. Like the manager, the
    entity values are set before the start (a timer run with an invalid input pauses it)."""
    rt, clock = start("distance_shift")
    rt.set_input("d1", 300.0)
    rt.set_input("d2", 300.0)
    clock.advance(20 * 3600)
    states = copy.deepcopy(rt.retained_states())
    rt.stop()
    rt2 = Runtime(as_plan(SNIPPETS["builtin_distance_shift"]), clock)
    rt2.restore(states)
    for bid in ("d1", "d2"):  # as the manager does: entity values before the start
        rt2.blocks[bid].value = 300.0  # type: ignore[attr-defined]
    rt2.start()
    assert rt2.get_output("sel") == pytest.approx(18.0, abs=0.01)  # ramp kept, no jump
    clock.advance(3 * 3600)
    assert rt2.get_output("ton", "Q") is False
    clock.advance(3600)
    assert rt2.get_output("ton", "Q") is True
    assert rt2.get_output("sel") == 16.0


def test_ventilation() -> None:
    rt, _ = start("ventilation")
    rt.set_input("ti", 18.0)
    rt.set_input("hi", 70.0)  # dew point ~12.5 °C
    rt.set_input("to", 5.0)
    rt.set_input("ho", 80.0)  # dew point ~1.9 °C
    assert rt.get_output("hyst", "Q") is True
    rt.set_input("to", 20.0)
    rt.set_input("ho", 60.0)  # dew point ~12 °C: difference < 1 K
    assert rt.get_output("hyst", "Q") is False


def test_window_detect() -> None:
    rt, clock = start("window_detect")
    rt.set_input("t", 21.0)
    assert rt.get_output("sel") == 21
    for _ in range(12):  # heating drift 0.5 K/h: no detection
        clock.advance(300)
        rt.set_input("t", rt.get_output("t") + 0.05)
    assert rt.get_output("sel") == 21
    t0 = rt.get_output("t")
    for i in range(1, 7):  # window open: -0.2 K/min
        clock.advance(60)
        rt.set_input("t", t0 - 0.2 * i)
    assert rt.get_output("sel") == 7
    clock.advance(600)  # closed again, temperature recovers
    rt.set_input("t", t0)
    clock.advance(1100)
    assert rt.get_output("sel") == 7  # held by TOF
    clock.advance(1800)
    assert rt.get_output("sel") == 21


def _airing(rt: Runtime, clock: FakeClock, rh_step: float) -> None:
    """Six minutes of open window: -0.2 K/min, humidity -rh_step %/min."""
    t0, h0 = rt.get_output("t"), rt.get_output("h")
    for i in range(1, 7):
        clock.advance(60)
        rt.set_input("t", t0 - 0.2 * i)
        rt.set_input("h", h0 - rh_step * i)


def test_window_detect_rh() -> None:
    rt, clock = start("window_detect_rh")
    rt.set_input("t", 21.0)
    rt.set_input("h", 50.0)
    clock.advance(3600)
    _airing(rt, clock, 0.0)  # temperature falls, humidity steady: no window
    assert rt.get_output("sel") == 21
    clock.advance(3 * 3600)
    rt.set_input("t", 21.0)
    clock.advance(3600)
    _airing(rt, clock, 1.0)  # both fall: window open
    assert rt.get_output("sel") == 7
    rt.set_input("h", 50.0)  # humidity back, temperature still low: keep
    clock.advance(120)
    assert rt.get_output("sel") == 7
    rt.set_input("t", 21.0)
    clock.advance(1200 + 1800)
    assert rt.get_output("sel") == 21


@pytest.fixture
def berlin() -> Iterator[None]:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def at(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()  # type: ignore[misc]


def test_light_evening_dim(berlin: None) -> None:
    rt, clock = start("light_evening_dim", at(2026, 11, 30, 16, 0))
    assert rt.get_output("ramp") == 0
    clock.advance(at(2026, 11, 30, 17, 0, 1) - clock.now())
    assert rt.get_output("ramp") == 80  # on at once
    clock.advance(at(2026, 11, 30, 21, 50) - clock.now())
    assert rt.get_output("ramp") == pytest.approx(40, abs=1.5)  # 1 % per 30 s
    clock.advance(20 * 60 + 60)
    assert rt.get_output("ramp") == 0
    assert rt.get_output("ramp", "BUSY") is False


def test_light_wake_up(berlin: None) -> None:
    rt, clock = start("light_wake_up", at(2026, 11, 30, 6, 0))  # Monday
    assert rt.get_output("ramp") == 0
    clock.advance(at(2026, 11, 30, 6, 45) - clock.now())
    assert rt.get_output("ramp") == pytest.approx(50, abs=1.5)
    clock.advance(20 * 60)
    assert rt.get_output("ramp") == 100
    clock.advance(at(2026, 11, 30, 7, 30, 1) - clock.now())
    assert rt.get_output("ramp") == 0  # off at once
    clock.advance(at(2026, 12, 5, 6, 45) - clock.now())  # Saturday
    assert rt.get_output("ramp") == 0


def test_light_motion_night(berlin: None) -> None:
    rt, clock = start("light_motion_night", at(2026, 6, 21, 13, 0))
    rt.set_input("mot", False)
    assert rt.get_output("ramp") == 0
    rt.set_input("mot", True)
    assert rt.get_output("ramp") == 100  # day: full brightness at once
    rt.set_input("mot", False)
    clock.advance(119)
    assert rt.get_output("ramp") == 100
    clock.advance(2 + 15)
    assert 0 < rt.get_output("ramp") < 100  # fading out
    clock.advance(20)
    assert rt.get_output("ramp") == 0
    clock.advance(at(2026, 6, 21, 23, 30) - clock.now())
    rt.set_input("mot", True)
    assert rt.get_output("ramp") == 15  # night: dimmed


def test_manual_override_general() -> None:
    rt, clock = start("manual_override_general")
    rt.set_input("auto", 20.0)
    rt.set_input("act", 20.0)
    assert rt.get_output("ho") == 20
    rt.set_input("act", 20.8)  # within the tolerance
    clock.advance(300)
    assert rt.get_output("ho") == 20
    rt.set_input("act", 25.0)  # changed by hand
    clock.advance(119)
    assert rt.get_output("ho") == 20
    clock.advance(2)
    assert rt.get_output("ho") == 25  # pause: keep the manual value
    rt.set_input("auto", 22.0)  # automatic value changes → pause ends
    clock.advance(6)
    assert rt.get_output("ho") == 22
    rt.set_input("act", 22.0)
    rt.set_input("act", 30.0)
    clock.advance(121)
    assert rt.get_output("ho") == 30
    clock.advance(2 * 3600)
    assert rt.get_output("ho") == 22  # at most 2 h


def follow(rt: Runtime, clock: FakeClock, until: float, lag: float = 1.0) -> None:
    """Let the light report what was written (``lag`` s later) until ``until``."""
    while clock.now() < until:
        clock.advance(lag)
        rt.set_input("act", round(float(rt.get_output("ramp")), 1))
        clock.advance(min(29.0, until - clock.now()))


def test_light_manual_override(berlin: None) -> None:
    rt, clock = start("light_manual_override", at(2026, 11, 30, 16, 0))
    rt.set_input("act", 0.0)
    follow(rt, clock, at(2026, 11, 30, 19, 0))
    assert rt.get_output("ramp") == 80
    assert rt.get_output("hold", "Q1") is False  # own changes are no manual change
    rt.set_input("act", 30.0)  # dimmed by hand
    clock.advance(4)
    assert rt.get_output("hold", "Q1") is True
    assert rt.get_output("ramp") == 30  # stays as set
    clock.advance(at(2026, 11, 30, 21, 29) - clock.now())
    assert rt.get_output("ramp") == 30
    follow(rt, clock, at(2026, 11, 30, 21, 40))  # switch point 21:30 → fades from 30
    assert rt.get_output("hold", "Q1") is False
    assert rt.get_output("ramp") == pytest.approx(10, abs=1.5)
    follow(rt, clock, at(2026, 11, 30, 22, 0))
    assert rt.get_output("ramp") == 0
    rt.set_input("act", 60.0)  # switched on by hand late in the evening
    clock.advance(4)
    assert rt.get_output("ramp") == 60
    clock.advance(4 * 3600)  # forgotten: after 4 h it fades out
    follow(rt, clock, clock.now() + 35 * 60)
    assert rt.get_output("ramp") == 0


def test_light_manual_override_fading_is_no_manual_change(berlin: None) -> None:
    rt, clock = start("light_manual_override", at(2026, 11, 30, 21, 0))
    rt.set_input("act", 80.0)
    follow(rt, clock, at(2026, 11, 30, 22, 20), lag=2.0)
    assert rt.get_output("hold", "Q1") is False
    assert rt.get_output("ramp") == 0


def test_light_sun_dim(berlin: None) -> None:
    """Evening: ramp from the brightness at sunset to 5 % at 22:00; manual change stops it;
    morning: 30 % with the color within 15 min after sunrise."""
    from custom_components.yaac.engine.types import CodePolicy

    snip = SNIPPETS["builtin_light_sun_dim"]
    writes: list[Any] = []
    t0 = at(2026, 11, 29, 18, 0)  # after sunset
    clock = FakeClock(t0)
    rt = Runtime(
        as_plan(snip),
        clock,
        lambda bid, v: writes.append(v) if v is not None else None,  # None = nothing new
        policy=CodePolicy(code=True),
    )
    rt.start()

    def follow() -> None:  # the light reports what we wrote
        if writes:
            rt.set_input("bri", float(writes[-1]["brightness_pct"]))

    rt.set_input("bri", 85.0)
    assert writes[-1] == {"brightness_pct": 85}
    for _ in range(120):  # two hours, a step per minute at most
        clock.advance(60)
        follow()
    assert 44 <= writes[-1]["brightness_pct"] <= 46  # half way: 85 → 5 over 4 h
    n = len(writes)
    rt.set_input("bri", 70.0)  # turned up by hand
    clock.advance(600)
    assert len(writes) == n  # ramp stopped
    rt.set_input("bri", 0.0)  # off
    rt.set_input("bri", 70.0)  # on again: new ramp from 70
    for _ in range(130):
        clock.advance(60)
        follow()
    assert writes[-1]["brightness_pct"] == 5  # reached at 22:00
    clock.advance(at(2026, 11, 30, 6, 0) - clock.now())
    rise = rt.get_output("sun", "RISE")  # hour of sunrise
    assert 7 < rise < 8
    clock.advance(at(2026, 11, 30, 7, 0) + (rise - 7) * 3600 + 30 - clock.now())
    rt.set_input("bri", 10.0)
    for _ in range(15):
        clock.advance(60)
        follow()
    assert writes[-1]["brightness_pct"] == 30 and writes[-1]["color_temp_kelvin"] == 2700


# slats closed only at 0 % (0 % = 80°, 100 % = 0° = horizontal); the template default closes
# both ways (100 % = -80°, most open = tilt_max 50 %)
ONE_WAY = {"slat_deg_open": 0, "tilt_max": 100, "tilt_heat": 60, "tilt_shade": 50}


#: the sun range of the first template version (now derived from the facade: 90..270 at 180)
LEGACY_AZ = {"az_from": 120, "az_to": 240}
WIN_KEYS = ("win_x", "win_w", "win_bottom", "win_top")


def blind_runtime(
    clock: FakeClock,
    writes: dict[str, list[Any]],
    states: dict[str, Any] | None = None,
    balcony: dict[str, Any] | None = None,
    scale: dict[str, Any] | None = ONE_WAY,
    override: dict[str, Any] | None = None,
    gust: str = "forecast",
    wired: tuple[str, ...] = (),
    **params: Any,
) -> Runtime:
    """The blind template started (with retained ``states``, the slat ``scale`` (None =
    template default), the settings ``params`` (in the Blind settings block cfg; win_* = a
    window of the facade block, ``window`` = the blind's input) and the ``balcony`` params of
    the facade block); OUT writes go to ``writes``. ``gust``: "forecast" (as shipped),
    "station" (an IN_REAL on a gust sensor, the forecast's VALID wire gone), "station_valid" (an
    IN_REAL with stale_min 10, its VALID on wind_ok) or "none" (gust and wind_ok not wired).
    ``wired``: IN_BOOL blocks to add, "close" (→ blind close) and/or "dark" (→ env dark)."""
    from custom_components.yaac.engine.types import CodePolicy

    snip = copy.deepcopy(SNIPPETS["builtin_blind_auto"])
    blocks = {b["id"]: b for b in snip["blocks"]}
    if gust not in ("forecast", "station_valid"):
        snip["wires"] = [w for w in snip["wires"] if w["from"] != ["gust", "VALID"]]
    if gust == "station":
        blocks["gust"].update(type="IN_REAL", params={"entity_id": "sensor.gust"})
    elif gust == "station_valid":
        blocks["gust"].update(type="IN_REAL", params={"entity_id": "sensor.gust", "stale_min": 10})
    elif gust == "none":
        snip["wires"] = [w for w in snip["wires"] if w["from"][0] != "gust"]
    for name in wired:
        snip["blocks"].append(
            {"id": name, "type": "IN_BOOL", "x": 0, "y": 1200, "params": {"entity_id": ""}}
        )
        dst = ["blind", "close"] if name == "close" else ["env", "IN11"]
        snip["wires"].append({"from": [name, "OUT"], "to": dst})
    win = {k: params.pop(k) for k in WIN_KEYS if k in params}
    if "window" in params:
        blocks["blind"]["params"]["window"] = params.pop("window")
    if override is not None:
        blocks["blind"]["params"]["override"] = override
    blocks["cfg"]["params"] = {"kind": "blind", **LEGACY_AZ, **(scale or {}), **params}
    fac = dict(balcony) if balcony is not None else {}
    if win:
        fac["windows"] = [{k: win.get(k, 0) for k in WIN_KEYS}]
    blocks["facade"]["params"] = fac
    rt = Runtime(
        as_plan(snip),
        clock,
        lambda bid, v: writes.setdefault(bid, []).append(v) if v is not None else None,
        policy=CodePolicy(code=True),
    )
    if states:
        rt.restore(states)
    rt.start()
    return rt


def test_blind_auto(berlin: None) -> None:
    """One blind: shading with slats, manual position until the release, door, wind guard,
    privacy with a push message, nobody home (for 5 min) releases."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes)
    for bid, v in (
        ("tmax", [30.0]),
        ("rad", [700.0]),
        ("troom", 22.0),
        ("door", False),
        ("pres", False),
        ("home", 1.0),
        ("gust", [10.0]),
        ("now", 100.0),
    ):
        rt.set_input(bid, v)

    def pos() -> float | None:
        return writes.get("out_pos", [None])[-1]

    def run(minutes: int, follow: bool = True) -> None:
        for _ in range(minutes):
            clock.advance(60)
            if follow and pos() is not None and rt.get_output("now") != round(pos()):  # type: ignore[arg-type]
                rt.set_input("now", float(round(pos())))  # type: ignore[arg-type]

    run(9)
    assert pos() is None  # plan start moves nothing, 10 min until shading
    assert rt.get_output("blind", "pos") is None  # nothing commanded yet: invalid
    run(3)
    assert rt.get_output("blind", "shade") is True and pos() == 0
    # high summer sun: horizontal slats block it, so they open fully; first lowering: -0.4
    # (the same angle when rounded) so the same angle is sent again after the next lowering
    assert writes["out_tilt"][-1] == 99.6
    # moved by hand: the automation leaves it alone until the release (60 min)
    rt.set_input("now", 40.0)
    run(3, follow=False)
    assert rt.get_output("blind", "hand") is True
    # manual: pos and tilt are invalid, so a restart writes nothing
    assert rt.get_output("blind", "pos") is None and rt.get_output("blind", "tilt") is None
    run(50, follow=False)
    assert pos() == 0 and rt.get_output("blind", "hand") is True
    run(10)
    assert rt.get_output("blind", "hand") is False and pos() == 0.4  # released: same target again
    # door: up and no lowering while open and 5 min after
    rt.set_input("door", True)
    run(1)
    assert pos() == 100
    rt.set_input("door", False)
    run(4)
    assert pos() == 100
    run(2)
    assert pos() == 0
    # wind guard: presence in the room (held 30 min) -> limit 55 km/h, 45 does nothing
    rt.set_input("pres", True)
    rt.set_input("pres", False)
    rt.set_input("gust", [45.0])
    run(29)
    assert rt.get_output("blind", "wind") is False and pos() == 0
    # 30 min without presence (asleep in another room) -> limit 40: up with a push message;
    # ends 20 min below 30
    run(2)
    assert pos() == 100 and rt.get_output("blind", "wind") is True
    assert "45 km/h" in writes["push"][-1]["message"]
    rt.set_input("gust", [20.0])
    run(19)
    assert rt.get_output("blind", "wind") is True
    run(2)
    assert rt.get_output("blind", "wind") is False and pos() == 0
    rt.set_input("gust", [58.0])
    run(1)
    assert (
        rt.get_output("blind", "wind") is True
        and pos() == 100
        and "58 km/h" in writes["push"][-1]["message"]
    )
    rt.set_input("gust", [10.0])
    run(21)
    assert rt.get_output("blind", "wind") is False and pos() == 0
    # privacy: the sun protection ends while someone is in the room -> stays down, push
    rt.set_input("pres", True)
    rt.set_input("pres", False)
    rt.set_input("tmax", [18.0])
    run(32)
    assert rt.get_output("blind", "shade") is False and rt.get_output("blind", "privacy") is True
    assert pos() == 0 and writes["push"][-1]["message"].startswith("The sun is gone")
    run(30)  # 60 min without presence: release, up
    assert rt.get_output("blind", "privacy") is False and pos() == 100
    # manual while somebody is home, then everybody leaves: released at once
    rt.set_input("now", 30.0)
    run(3, follow=False)
    assert rt.get_output("blind", "hand") is True
    # zone.home drops to 0 for a moment (HA restart): nothing happens
    rt.set_input("home", 0.0)
    run(2, follow=False)
    rt.set_input("home", 1.0)
    run(1, follow=False)
    assert rt.get_output("blind", "hand") is True
    rt.set_input("home", 0.0)
    run(4, follow=False)
    assert rt.get_output("blind", "hand") is True  # 4 of t_away_min 5
    run(1)
    assert rt.get_output("blind", "hand") is False and pos() == 99.6


def test_blind_auto_wind_data_fails(berlin: None) -> None:
    """No wind data: the gust forecast cannot be fetched (VALID false, its value held) for
    t_wind_fail_min (30 min) -> up with a push message and the reason; ends t_wind_min (20 min)
    after the data is back."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    rt.set_input("gust", None)  # fetch failed: the forecast holds 10 km/h, VALID false
    run_blind(rt, clock, writes, 29)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 0
    run_blind(rt, clock, writes, 2)
    assert rt.get_output("blind", "wind") is True and writes["out_pos"][-1] == 100
    assert writes["push"][-1]["message"] == "No wind data for 30 min, the blind moves up."
    assert rt.get_output("blind", "why") == "Wind guard: no wind data for 31 min, up"
    rt.set_input("gust", [10.0])
    run_blind(rt, clock, writes, 19)
    assert rt.get_output("blind", "wind") is True
    assert rt.get_output("blind", "why") == "Wind guard: gusts 10 km/h (limit 40), up"
    run_blind(rt, clock, writes, 2)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 0


def test_blind_auto_weather_station_unavailable(berlin: None) -> None:
    """A weather station on gust (IN_REAL): no value for less than t_wind_fail_min at the start
    does nothing; unavailable (None) for 30 min -> up; t_wind_fail_min 0 = off; a gust input
    that is not wired never counts as failed."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes, gust="station")
    for bid, v in BLIND_INPUTS:
        if bid != "gust":
            rt.set_input(bid, v)
    run_blind(rt, clock, writes, 20)  # no gust value yet
    rt.set_input("gust", 12.0)
    run_blind(rt, clock, writes, 20)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 0
    rt.set_input("gust", None)  # station unavailable
    run_blind(rt, clock, writes, 31)
    assert rt.get_output("blind", "wind") is True and writes["out_pos"][-1] == 100
    assert rt.get_output("blind", "why") == "Wind guard: no wind data for 31 min, up"

    for kind, params in (("station", {"t_wind_fail_min": 0}), ("none", {})):
        writes = {}
        clock = FakeClock(at(2026, 7, 15, 12, 0))
        rt = blind_runtime(clock, writes, gust=kind, **params)
        for bid, v in BLIND_INPUTS:
            if bid != "gust":
                rt.set_input(bid, v)
        run_blind(rt, clock, writes, 90)
        assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 0, kind


def test_blind_auto_weather_station_stops_reporting(berlin: None) -> None:
    """A weather station that stays available but stops reporting: its IN_REAL (stale_min 10)
    turns VALID false, wired to wind_ok; after t_wind_fail_min more -> up. A new report ends
    it t_wind_min later."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes, gust="station_valid")
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, 12.0 if bid == "gust" else v)
    for _ in range(4):  # the station reports every 5 min
        run_blind(rt, clock, writes, 5)
        rt.set_input("gust", 12.0)
    assert rt.get_output("gust", "VALID") is True
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    run_blind(rt, clock, writes, 11)  # no report for 11 min: stale
    assert rt.get_output("gust", "VALID") is False and rt.get_output("gust") == 12.0
    run_blind(rt, clock, writes, 29)
    assert rt.get_output("blind", "wind") is False
    run_blind(rt, clock, writes, 2)
    assert rt.get_output("blind", "wind") is True and writes["out_pos"][-1] == 100
    rt.set_input("gust", 12.0)
    assert rt.get_output("gust", "VALID") is True
    run_blind(rt, clock, writes, 21)
    assert rt.get_output("blind", "wind") is False


def test_blind_auto_button_back_to_automatic(berlin: None) -> None:
    """auto (rising edge, e.g. a dashboard button): the manual position ends at once and the
    blind is sent to the automatic target again; holding it true does nothing more; the
    re-sent position is not taken for a manual move."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    rt.set_input("now", 40.0)  # moved by hand
    clock.advance(180)
    assert rt.get_output("blind", "hand") is True
    n = len(writes["out_pos"])
    rt.set_input("auto", True)
    assert rt.get_output("blind", "hand") is False
    assert writes["out_pos"][n:] == [0.4]  # the same target again, at once (+0.4: sent again)
    clock.advance(60)
    rt.set_input("auto", True)  # still pressed: no new edge
    assert writes["out_pos"][n:] == [0.4]
    run_blind(rt, clock, writes, 5)  # the blind follows: no manual move
    assert rt.get_output("blind", "hand") is False and rt.get_output("blind", "pos") == 0.4
    # moved again, released by the next press (falling edge first)
    rt.set_input("auto", False)
    rt.set_input("now", 60.0)
    clock.advance(180)
    assert rt.get_output("blind", "hand") is True
    rt.set_input("auto", True)
    assert rt.get_output("blind", "hand") is False and writes["out_pos"][-1] == 0


def test_blind_auto_end_position_ends_manual(berlin: None) -> None:
    """auto_on_end: a manual move all the way up (100 %) ends the manual position and the blind
    goes back to the automatic target; off (default): it stays manual."""
    for on in (False, True):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(at(2026, 7, 15, 12, 0))
        rt = blind_runtime(clock, writes, **({"auto_on_end": True} if on else {}))
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        run_blind(rt, clock, writes, 12)
        assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
        rt.set_input("now", 40.0)  # manual, not at the end: manual either way
        clock.advance(180)
        assert rt.get_output("blind", "hand") is True, on
        n = len(writes["out_pos"])
        rt.set_input("now", 100.0)  # all the way up
        clock.advance(60)
        if on:
            assert rt.get_output("blind", "hand") is False
            assert writes["out_pos"][n:] == [0.4]  # back to the shading position
            run_blind(rt, clock, writes, 5)
            assert rt.get_output("blind", "hand") is False
        else:
            run_blind(rt, clock, writes, 30)
            assert rt.get_output("blind", "hand") is True and writes["out_pos"][n:] == []


def test_blind_auto_wind_note() -> None:
    """The template warns in large type that it needs wind data, in both languages, and the
    gust forecast fails when the weather entity stops reporting."""
    snip = SNIPPETS["builtin_blind_auto"]
    blocks = {b["id"]: b for b in snip["blocks"]}
    note = blocks["wind_note"]
    assert note["type"] == "NOTE" and note["params"]["font_size"] >= 18
    assert note["comment"].startswith("WIND DATA REQUIRED")
    assert snip["i18n"]["de"]["comments"]["wind_note"].startswith("WINDDATEN NÖTIG")
    assert blocks["gust"]["params"]["max_age_min"] == 180


def test_blind_auto_restart_moves_nothing(berlin: None) -> None:
    """A plan restart (save) restores the state: before the first switch point and in manual
    mode the template outputs nothing, so the blind is not driven to an old command; a state
    of the first version (cmd = position at creation, never commanded) is fixed too."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    inputs = (("tmax", [30.0]), ("rad", [700.0]), ("troom", 22.0), ("door", False),
              ("pres", False), ("home", 1.0), ("gust", [10.0]))  # fmt: skip

    def restart(rt: Runtime, now: float, state: dict[str, Any] | None = None) -> Runtime:
        states = copy.deepcopy(rt.retained_states())
        if state is not None:
            states["blind"][STATE_KEY]["state"].update(state)
        rt.stop()
        rt2 = blind_runtime(clock, writes, states)
        for bid, v in (*inputs, ("now", now)):
            rt2.set_input(bid, v)
        return rt2

    rt = blind_runtime(clock, writes)
    for bid, v in (*inputs, ("now", 0.0)):  # created while the blind is down
        rt.set_input(bid, v)
    clock.advance(120)
    assert rt.get_output("blind", "pos") is None
    rt = restart(rt, 100.0)  # moved up by hand, then the plan restarts
    clock.advance(60)
    assert "out_pos" not in writes and "out_tilt" not in writes
    assert rt.get_output("blind", "pos") is None
    # the first version kept cmd = 0 (position at creation): taken as never commanded
    rt = restart(rt, 100.0, {"cmd": 0.0})
    clock.advance(60)
    assert "out_pos" not in writes and "out_tilt" not in writes
    assert rt.get_output("blind", "hand") is False
    # shading: down, then up by hand (manual) and a restart: still nothing written
    clock.advance(10 * 60)
    assert writes["out_pos"] == [0.0]
    rt.set_input("now", 0.0)
    clock.advance(60)
    rt.set_input("now", 100.0)
    clock.advance(3 * 60)
    assert rt.get_output("blind", "hand") is True
    rt = restart(rt, 100.0)
    clock.advance(60)
    assert writes["out_pos"] == [0.0] and rt.get_output("blind", "hand") is True


BLIND_INPUTS = (("tmax", [30.0]), ("rad", [700.0]), ("troom", 22.0), ("door", False),
                ("pres", False), ("home", 1.0), ("gust", [10.0]), ("now", 100.0))  # fmt: skip


def blind_blocks_sun(tilt: float, rt: Runtime, ratio: float = 0.9, deg_pct: float = 0.8) -> bool:
    """Whether slats at ``tilt`` % (0 % = 80°, ``deg_pct`` ° per %: 0.8 = 0° at 100 % (one
    way), 1.6 = 0° at 50 % (template default)) block direct sun on a south facade: a ray of
    profile angle p passes the gap between two slats (width 1, spacing ``ratio``) unless
    ratio · cos p ≤ sin(angle + p)."""
    elev, az = rt.get_output("sun", "ELEV"), rt.get_output("sun", "AZ")
    p = math.atan(math.tan(math.radians(elev)) / math.cos(math.radians(az - 180)))
    return ratio * math.cos(p) <= math.sin(math.radians(80 - deg_pct * tilt) + p) + 1e-9


def test_blind_auto_slats_follow_sun(berlin: None) -> None:
    """Winter day: while shading the slats stay at the cut-off angle (+ 5° margin), direct
    sun never gets through; they open towards noon and close again in the afternoon, at most
    every 10 min and only in steps of 10 % (motor noise)."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 8, 30))
    rt = blind_runtime(clock, writes, elev_min=5)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    sent: list[tuple[float, float]] = []
    while clock.now() < at(2026, 12, 2, 16, 30):
        clock.advance(60)
        p = writes.get("out_pos", [None])[-1]
        if p is not None and rt.get_output("now") != round(p):
            rt.set_input("now", float(round(p)))
        t = writes.get("out_tilt", [])
        if len(t) > len(sent):
            sent.append((clock.now(), t[-1]))
            if len(sent) == 1:  # right after lowering: the cut-off + 5°, not more closed
                assert not blind_blocks_sun(t[-1] + 7, rt)
        if rt.get_output("blind", "tilt") is not None:
            assert blind_blocks_sun(sent[-1][1], rt), (clock.now(), sent[-1])
    assert rt.get_output("blind", "shade") is False and writes["out_pos"] == [0.0, 100.0]
    tilts = [v for _, v in sent]
    top = max(tilts)  # winter noon (elevation 20°): the cut-off + 5° is 46 %, in steps of 10
    assert 35 <= top <= 47 and tilts[0] <= top - 10 and tilts[-1] <= top - 10
    assert 3 <= len(sent) <= 8
    assert all(b - a >= 600 for (a, _), (b, _) in zip(sent, sent[1:], strict=False))


def test_blind_auto_slats_light_shading_and_rate(berlin: None) -> None:
    """Light shading (radiation between sun_light_min and sun_min): down too, the slats
    tilt_light more open; a change waits for t_tilt_min; tilt_track off: fixed tilt_shade."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 11, 30))
    rt = blind_runtime(clock, writes, sun_light_min=100)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("rad", [80.0])  # below sun_light_min: no shading
    clock.advance(15 * 60)
    assert rt.get_output("blind", "shade") is False and "out_pos" not in writes
    rt.set_input("rad", [180.0])  # light shading
    clock.advance(11 * 60)
    rt.set_input("now", 0.0)
    clock.advance(2 * 60)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"] == [0.0]
    light = writes["out_tilt"][-1]
    assert blind_blocks_sun(light - 25, rt) and not blind_blocks_sun(light, rt)
    # full sun: closed to the cut-off, but only t_tilt_min after the last slat command
    rt.set_input("rad", [700.0])
    clock.advance(8 * 60)
    assert writes["out_tilt"][-1] == light  # 9 min after the slat command
    clock.advance(2 * 60)
    full = writes["out_tilt"][-1]
    assert full == pytest.approx(light - 25) and blind_blocks_sun(full, rt)
    assert 40 <= full <= 55  # winter noon: about half open
    # fixed slats when tilt_track is off
    writes2: dict[str, list[Any]] = {}
    rt2 = blind_runtime(clock, writes2, tilt_track=False)
    for bid, v in BLIND_INPUTS:
        rt2.set_input(bid, v)
    clock.advance(11 * 60)
    rt2.set_input("now", 0.0)
    clock.advance(2 * 60)
    assert writes2["out_pos"] == [0.0] and writes2["out_tilt"] == [50.4]


# a window of 1 m glass, 0.2 m right of the balcony's left wall, from the floor to 2.2 m
WINDOW = {"win_x": 0.2, "win_w": 1.0, "win_bottom": 0.0, "win_top": 2.2}


def blind_lit(
    when: float,
    balcony: dict[str, Any],
    rel_az: float = 0.0,
    blind: dict[str, Any] | None = None,
    window: bool = True,
    **params: Any,
) -> Runtime:
    """The blind template at ``when`` with the sun ``rel_az`` degrees off the facade normal
    (< 0 = from the left, seen from inside), the ``balcony`` geometry (its windows, else
    ``WINDOW`` as window 1 unless ``window`` is False) and ``blind`` params of the PY block."""
    clock = FakeClock(when)
    rt = blind_runtime(clock, {})
    clock.advance(60)
    az = rt.get_output("sun", "AZ")
    rt.stop()
    clock = FakeClock(when)
    if window and "windows" not in balcony:
        params = {**WINDOW, **params}
    rt = blind_runtime(clock, {}, None, balcony, facade_az=az - rel_az, **(blind or {}), **params)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    clock.advance(60)
    return rt


def test_blind_auto_geometry_sunlit_share(berlin: None) -> None:
    """Sunlit share of the glass (output lit): a deep balcony ceiling keeps the high summer
    sun off the glass but not the low winter sun; a side wall shades only from its side, a
    low wall (railing) only the lower part of the glass; no geometry = 1 while the sun is on
    the facade."""
    summer, winter = at(2026, 7, 15, 13, 15), at(2026, 12, 2, 12, 15)
    ceiling = {"ovh_depth": 2.0, "ovh_height": 2.45}
    assert blind_lit(summer, ceiling).get_output("blind", "lit") == 0.0
    rt = blind_lit(winter, {"ovh_depth": 1.0, "ovh_height": 2.45})
    te = math.tan(math.radians(rt.get_output("sun", "ELEV")))
    assert rt.get_output("blind", "lit") == pytest.approx((2.45 - te) / 2.2, abs=0.006)
    assert rt.get_output("blind", "lit") > 0.9
    # full-height wall on the left, 1.5 m deep: sun from the left (-60°) shaded, from the right not
    wall = {"wall_l_depth": 1.5, "wall_l_height": 0}
    assert blind_lit(winter, wall, -60).get_output("blind", "lit") == 0.0
    assert blind_lit(winter, wall, 60).get_output("blind", "lit") == 1.0
    # the right wall at 1.4 m (0.2 m right of the glass) shades from the right only
    right = {"wall_r_x": 1.4, "wall_r_depth": 1.5}
    assert blind_lit(winter, right, 60).get_output("blind", "lit") == 0.0
    assert blind_lit(winter, right, -60).get_output("blind", "lit") == 1.0
    # 1 m railing on the left: the shadow top falls by d * tan(elev) / sin 60° with the
    # distance d from the wall (0.2..1.2 m, 0.7 m on average); the glass above stays lit
    rt = blind_lit(winter, {"wall_l_depth": 1.5, "wall_l_height": 1.0}, -60)
    te = math.tan(math.radians(rt.get_output("sun", "ELEV")))
    lit = rt.get_output("blind", "lit")
    expect = (2.2 - (1.0 - 0.7 * te / math.sin(math.radians(60)))) / 2.2
    assert lit == pytest.approx(expect, abs=0.006) and 0.5 < lit < 0.8
    # zero geometry (the template's constant) or no window height: 1, as without geometry
    assert blind_lit(summer, {"ovh_depth": 0}).get_output("blind", "lit") == 1.0
    assert blind_lit(summer, ceiling, window=False).get_output("blind", "lit") == 1.0
    # facade_az from the balcony constant wins over the input: sun far off = not on the facade
    rt = blind_lit(summer, {**ceiling, "facade_az": 0.0})
    assert rt.get_output("blind", "lit") == 0.0


def test_blind_auto_window_number(berlin: None) -> None:
    """Input window: the glass comes from that entry of the facade block's windows list (1 =
    first); 0, out of range or no windows = no glass geometry (lit 1 while the sun is on the
    facade)."""
    winter = at(2026, 12, 2, 12, 15)
    railing = {"wall_l_depth": 1.5, "wall_l_height": 1.0}
    other = {"name": "door", "win_x": 1.5, "win_w": 0.8, "win_bottom": 0.0, "win_top": 2.0}
    wins = {**railing, "windows": [other, {"name": "window", **WINDOW}]}
    single = blind_lit(winter, railing, -60).get_output("blind", "lit")  # WINDOW as window 1
    assert 0.5 < single < 0.8
    assert blind_lit(winter, wins, -60, {"window": 2}).get_output("blind", "lit") == single
    first = blind_lit(winter, wins, -60, {"window": 1}).get_output("blind", "lit")
    assert first > single  # farther from the wall: a lower shadow
    for n in (0, 3):
        assert blind_lit(winter, wins, -60, {"window": n}).get_output("blind", "lit") == 1.0
    assert blind_lit(winter, railing, -60, {"window": 1}, False).get_output("blind", "lit") == 1.0


def run_blind(rt: Runtime, clock: FakeClock, writes: dict[str, list[Any]], minutes: int) -> None:
    for _ in range(minutes):
        clock.advance(60)
        p = writes.get("out_pos", [None])[-1]
        if p is not None and rt.get_output("now") != round(p):
            rt.set_input("now", float(round(p)))


def test_blind_auto_geometry_shading_and_heat_mode(berlin: None) -> None:
    """The balcony ceiling keeps the summer sun off the glass: no shading (lit < sunlit_min);
    heat mode (t_heat_min) shades anyway with the slats at tilt_heat; with direct sun on the
    glass the slats keep following the sun; the low winter sun shades as before."""
    summer = at(2026, 7, 15, 13, 15)
    ceiling = {"ovh_depth": 2.0, "ovh_height": 2.45}
    for heat, tilt in ((0, None), (28, 60.4)):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(summer)
        rt = blind_runtime(clock, writes, None, ceiling, t_heat_min=heat, **WINDOW)
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        run_blind(rt, clock, writes, 15)
        assert rt.get_output("blind", "lit") == 0.0
        assert rt.get_output("blind", "shade") is bool(heat)
        assert writes.get("out_pos") == ([0.0] if heat else None)
        assert writes.get("out_tilt", [None])[-1] == tilt
    # hot, but a shallow ceiling: direct sun on most of the glass, the slats follow the sun
    # (high summer sun: horizontal slats block it, fully open)
    writes = {}
    clock = FakeClock(summer)
    shallow = {"ovh_depth": 0.3, "ovh_height": 2.45}
    rt = blind_runtime(clock, writes, None, shallow, t_heat_min=28, **WINDOW)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    run_blind(rt, clock, writes, 15)
    assert rt.get_output("blind", "lit") > 0.5 and writes["out_tilt"][-1] == 99.6
    # winter: the low sun reaches the glass below the ceiling, shading as before
    writes = {}
    clock = FakeClock(at(2026, 12, 2, 12, 0))
    rt = blind_runtime(clock, writes, None, ceiling, **WINDOW)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    run_blind(rt, clock, writes, 15)
    assert rt.get_output("blind", "lit") > 0.5
    assert writes["out_pos"] == [0.0] and 30 <= writes["out_tilt"][-1] <= 55


def test_blind_auto_winter_mode(berlin: None) -> None:
    """Winter mode (template slat scale: 0 % and 100 % closed, 50 % horizontal = tilt_max):
    while the heating is on (and t_heating_min after it) the shading slats open by heat_gain
    of the way to tilt_max (solar heat gain), never past it; heat_gain 0 = unchanged."""

    def shaded(heating: float, **params: Any) -> tuple[Runtime, FakeClock, dict[str, list[Any]]]:
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(at(2026, 12, 2, 11, 30))
        rt = blind_runtime(clock, writes, None, None, None, **params)
        for bid, v in (*BLIND_INPUTS, ("heating", heating)):
            rt.set_input(bid, v)
        run_blind(rt, clock, writes, 13)
        assert writes["out_pos"] == [0.0]
        return rt, clock, writes

    rt, _, writes = shaded(0.0)
    base = writes["out_tilt"][-1]
    assert 20 <= base <= 28 and blind_blocks_sun(base, rt, deg_pct=1.6)  # winter noon cut-off
    rt, clock, writes = shaded(100.0)
    warm = writes["out_tilt"][-1]
    assert warm == pytest.approx(base + (50 - base) * 0.5, abs=1) and warm < 50  # rounded
    assert not blind_blocks_sun(warm, rt, deg_pct=1.6)  # the sun gets in on purpose
    assert shaded(100.0, heat_gain=0)[2]["out_tilt"][-1] == base
    assert shaded(100.0, heat_gain=1)[2]["out_tilt"][-1] == 49.6  # horizontal (-0.4 after lowering)
    # heating off: still counts for t_heating_min (30 min), then the slats close to the cut-off
    rt.set_input("heating", 0.0)
    run_blind(rt, clock, writes, 25)
    assert writes["out_tilt"][-1] == warm
    run_blind(rt, clock, writes, 15)
    assert writes["out_tilt"][-1] < warm - 8 and blind_blocks_sun(
        writes["out_tilt"][-1], rt, deg_pct=1.6
    )


def test_blind_auto_two_way_slat_scale(berlin: None) -> None:
    """Template slat scale (0 % = 80°, 50 % = horizontal, 100 % = -80°): the slats never
    open past tilt_max 50 %: high summer sun and heat mode without direct sun stay at most
    horizontal, tilt_heat 30 % is the same angle as 60 % on a one-way scale."""
    summer = at(2026, 7, 15, 13, 15)
    for balcony, heat, tilt in (
        (None, 0, 49.6),
        ({"ovh_depth": 2.0, "ovh_height": 2.45}, 28, 30.4),
    ):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(summer)
        rt = blind_runtime(clock, writes, None, balcony, None, t_heat_min=heat, **WINDOW)
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        run_blind(rt, clock, writes, 15)
        assert writes["out_pos"] == [0.0] and writes["out_tilt"] == [tilt]


def test_blind_auto_slats_once_the_position_is_reached(berlin: None) -> None:
    """The slats follow 2 s after the blind reports the commanded position, not 90 s after the
    command; without a position report they still follow after 90 s."""
    for report in (True, False):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(at(2026, 12, 2, 11, 30))
        rt = blind_runtime(clock, writes, elev_min=5)
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        while not writes.get("out_pos"):
            clock.advance(60)
        assert writes["out_pos"] == [0.0] and not writes.get("out_tilt")
        clock.advance(25)  # the blind is down after 25 s
        if report:
            rt.set_input("now", 0.0)
        clock.advance(1)
        assert not writes.get("out_tilt")
        clock.advance(2)
        assert bool(writes.get("out_tilt")) is report
        clock.advance(62)
        assert writes.get("out_tilt")


def test_blind_auto_close(berlin: None) -> None:
    """close (rising edge, e.g. an arrival in the dark): down with the slats closed, not a
    manual position; holding it true does nothing more; a level at the start is no edge; ends
    when everybody has left (then up), by a manual move, by auto (at night without an up move);
    ignored during the wind
    guard and while nobody is home."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 19, 0))  # dark, no shading
    rt = blind_runtime(clock, writes, wired=("close",))
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("auto", False)
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 5)
    assert not writes.get("out_pos")  # the plan start moves nothing
    rt.set_input("close", True)
    assert writes["out_pos"] == [0.0]  # at once
    assert rt.get_output("blind", "privacy") is True and rt.get_output("blind", "hand") is False
    assert rt.get_output("blind", "why").startswith("Closed (input close)")
    run_blind(rt, clock, writes, 3)  # the blind follows; slats closed once it is down
    assert round(writes["out_tilt"][-1]) == 0
    clock.advance(60)
    rt.set_input("close", True)  # still true: no new edge
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 30)
    assert writes["out_pos"] == [0.0] and rt.get_output("blind", "hand") is False
    # everybody leaves (t_away_min 5): open again
    rt.set_input("home", 0.0)
    run_blind(rt, clock, writes, 6)
    assert writes["out_pos"][-1] == 100 and rt.get_output("blind", "privacy") is False
    # nobody home: an edge does nothing
    rt.set_input("close", True)
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 2)
    assert writes["out_pos"][-1] == 100
    rt.set_input("home", 1.0)
    # closed again, then moved by hand: manual mode as usual, close ends
    rt.set_input("close", True)
    rt.set_input("close", False)
    assert writes["out_pos"][-1] == 0.0
    run_blind(rt, clock, writes, 3)
    tilt = writes["out_tilt"][-1]
    assert round(tilt) == 0 and tilt != writes["out_tilt"][0]  # a different value: sent again
    rt.set_input("now", 50.0)
    clock.advance(180)
    assert rt.get_output("blind", "hand") is True and rt.get_output("blind", "privacy") is False
    # auto at night: manual mode ends, not closed again, and not driven up (night)
    n = len(writes["out_pos"])
    rt.set_input("auto", True)
    assert rt.get_output("blind", "hand") is False and writes["out_pos"][n:] == []
    assert rt.get_output("blind", "why").startswith("Released at night")
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 2)
    # closed (sent again: +0.4), then the auto button at night: close ends, stays down
    rt.set_input("close", True)
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 3)
    assert writes["out_pos"][n:] == [0.4]
    rt.set_input("auto", True)
    assert writes["out_pos"][n:] == [0.4] and rt.get_output("blind", "privacy") is False
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 2)
    # wind guard: an edge is ignored; held at night: up, then back down
    rt.set_input("gust", [50.0])
    run_blind(rt, clock, writes, 1)
    assert rt.get_output("blind", "wind") is True
    rt.set_input("close", True)
    rt.set_input("close", False)
    assert writes["out_pos"][-1] == 100
    rt.set_input("gust", [10.0])
    run_blind(rt, clock, writes, 25)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 0
    rt.set_input("home", 0.0)  # everybody leaves: the night hold ends, up
    run_blind(rt, clock, writes, 6)
    assert writes["out_pos"][-1] == 100
    rt.set_input("home", 1.0)
    # a wind guard while closed ends close (up, stays up)
    rt.set_input("close", True)
    rt.set_input("close", False)
    assert writes["out_pos"][-1] == 0.0
    rt.set_input("gust", [50.0])
    run_blind(rt, clock, writes, 1)
    assert writes["out_pos"][-1] == 100
    rt.set_input("gust", [10.0])
    run_blind(rt, clock, writes, 25)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 100

    # a restart with close true: no edge, nothing moves
    writes = {}
    rt2 = blind_runtime(clock, writes, wired=("close",))
    for bid, v in BLIND_INPUTS:
        rt2.set_input(bid, v)
    rt2.set_input("close", True)
    run_blind(rt2, clock, writes, 5)
    assert not writes.get("out_pos")


def test_blind_auto_close_ends_at_the_next_switch_point(berlin: None) -> None:
    """Closed before the shading starts: the switch point ends close, the blind shades (slats
    follow the sun) and the shading's end opens it."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes, wired=("close",))
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 1)
    rt.set_input("close", True)
    run_blind(rt, clock, writes, 3)
    assert writes["out_pos"] == [0.0] and round(writes["out_tilt"][-1]) == 0
    run_blind(rt, clock, writes, 10)  # shading on (t_on_min 10)
    assert rt.get_output("blind", "shade") is True and rt.get_output("blind", "privacy") is False
    assert writes["out_tilt"][-1] > 50  # high summer sun: slats open
    rt.set_input("tmax", [18.0])
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "shade") is False and writes["out_pos"][-1] == 100


def test_blind_auto_privacy_only_when_dark(berlin: None) -> None:
    """Privacy hold (shading ends while someone is in the room) only while env dark is on
    (people can look in); dark off (daylight): the blind opens as usual."""
    for dark in (False, True):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(at(2026, 7, 15, 12, 0))
        rt = blind_runtime(clock, writes, wired=("dark",))
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        rt.set_input("dark", dark)
        run_blind(rt, clock, writes, 12)
        assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
        rt.set_input("pres", True)
        rt.set_input("pres", False)
        rt.set_input("tmax", [18.0])
        run_blind(rt, clock, writes, 32)
        assert rt.get_output("blind", "shade") is False
        assert rt.get_output("blind", "privacy") is dark, dark
        assert writes["out_pos"][-1] == (0 if dark else 100), dark


def test_blind_auto_night_release_stays(berlin: None) -> None:
    """At night (sun below the horizon) the end of a manual position never drives the blind up:
    60 min without presence and auto leave it where it is (no command, reason "Released at
    night"); the next morning nothing moves either; auto by day sends it up. Nobody home: up."""
    for end in ("timeout", "away", "auto"):
        writes: dict[str, list[Any]] = {}
        clock = FakeClock(at(2026, 7, 15, 12, 0))
        rt = blind_runtime(clock, writes)
        for bid, v in BLIND_INPUTS:
            rt.set_input(bid, v)
        rt.set_input("auto", False)
        run_blind(rt, clock, writes, 12)
        assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
        rt.set_input("tmax", [18.0])
        run_blind(rt, clock, writes, 32)
        assert rt.get_output("blind", "shade") is False and writes["out_pos"][-1] == 100
        clock.advance(at(2026, 7, 15, 22, 30) - clock.now())  # night
        rt.set_input("now", 0.0)  # lowered by hand
        clock.advance(180)
        assert rt.get_output("blind", "hand") is True, end
        n = len(writes["out_pos"])
        if end == "timeout":
            clock.advance(60 * 60)
        elif end == "away":
            rt.set_input("home", 0.0)
            clock.advance(6 * 60)
            rt.set_input("home", 1.0)
        else:
            rt.set_input("auto", True)
            rt.set_input("auto", False)
            clock.advance(60)
        assert rt.get_output("blind", "hand") is False, end
        if end == "away":  # everybody has left: up also at night
            assert writes["out_pos"][n:] == [99.6]
            continue
        assert writes["out_pos"][n:] == [], end  # stays down
        assert rt.get_output("blind", "pos") is None
        assert rt.get_output("blind", "why").startswith("Released at night"), end
        rt.set_input("auto", True)  # auto at night: still no up move
        rt.set_input("auto", False)
        clock.advance(at(2026, 7, 16, 10, 0) - clock.now())  # next morning, no shading
        assert writes["out_pos"][n:] == [] and rt.get_output("blind", "hand") is False, end
        rt.set_input("auto", True)  # auto by day: back to the automatic target (up)
        assert writes["out_pos"][n:] == [99.6], end  # (100 was written before: +-0.4)


def test_blind_auto_night_release_down_still_runs(berlin: None) -> None:
    """At night a release that drives the blind down (privacy) still runs; moved up by hand at
    night and released: stays up."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 19, 0))
    rt = blind_runtime(clock, writes, wired=("close",))
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("close", False)
    run_blind(rt, clock, writes, 2)
    rt.set_input("close", True)  # closed at night
    run_blind(rt, clock, writes, 3)
    assert writes["out_pos"] == [0.0]
    rt.set_input("now", 100.0)  # up by hand
    clock.advance(180)
    assert rt.get_output("blind", "hand") is True
    clock.advance(60 * 60)  # released: the automation's target is up, it is up: stays
    assert rt.get_output("blind", "hand") is False and writes["out_pos"][-1] == 100


def test_blind_auto_privacy_back_down_after_the_door(berlin: None) -> None:
    """Privacy hold: the door sends the blind up; t_door_min after the door it goes down to the
    shading position again (privacy still on)."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blind_runtime(clock, writes)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    rt.set_input("pres", True)
    rt.set_input("pres", False)
    rt.set_input("tmax", [18.0])
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "privacy") is True and writes["out_pos"][-1] == 0
    rt.set_input("door", True)
    run_blind(rt, clock, writes, 1)
    assert writes["out_pos"][-1] == 100
    rt.set_input("door", False)
    run_blind(rt, clock, writes, 6)
    assert rt.get_output("blind", "privacy") is True and writes["out_pos"][-1] == 0


def test_blind_auto_night_release_then_wind(berlin: None) -> None:
    """Released at night (stays down): the wind guard still drives the blind up."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 19, 0))
    rt = blind_runtime(clock, writes, wired=("close",))
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("close", False)
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 2)
    rt.set_input("close", True)
    run_blind(rt, clock, writes, 3)
    rt.set_input("now", 30.0)  # by hand
    clock.advance(180)
    rt.set_input("auto", True)
    assert writes["out_pos"] == [0.0] and rt.get_output("blind", "hand") is False
    rt.set_input("gust", [50.0])
    clock.advance(60)
    assert rt.get_output("blind", "wind") is True and round(writes["out_pos"][-1]) == 100
    # wind guard over: back to where it was held (30 %), still held
    rt.set_input("gust", [10.0])
    run_blind(rt, clock, writes, 25)
    assert rt.get_output("blind", "wind") is False and writes["out_pos"][-1] == 30
    assert rt.get_output("blind", "why").startswith("Released at night")


def night_blind(when: float, **params: Any) -> tuple[Runtime, FakeClock, dict[str, list[Any]]]:
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(when)
    rt = blind_runtime(clock, writes, **params)
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("auto", False)
    return rt, clock, writes


def test_blind_auto_night_privacy_end_stays(berlin: None) -> None:
    """Privacy hold after the shading; the room empty for t_release_min ends it at night: the
    blind stays down (no up move) the night, the next morning and across a shading; it goes up
    when everybody has left."""
    rt, clock, writes = night_blind(at(2026, 7, 15, 12, 0))
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    rt.set_input("pres", True)  # someone in the room
    rt.set_input("tmax", [18.0])
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "privacy") is True and writes["out_pos"][-1] == 0
    clock.advance(at(2026, 7, 15, 22, 30) - clock.now())  # night
    rt.set_input("pres", False)
    n = len(writes["out_pos"])
    clock.advance(61 * 60)  # the room empty for t_release_min
    assert rt.get_output("blind", "privacy") is False
    assert writes["out_pos"][n:] == [] and rt.get_output("blind", "pos") is None
    assert rt.get_output("blind", "why").startswith("Released at night")
    clock.advance(at(2026, 7, 16, 11, 0) - clock.now())  # next morning
    assert writes["out_pos"][n:] == []
    rt.set_input("tmax", [30.0])  # shading: down (it is down: sent again), slats
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][n:] == [0.4]
    rt.set_input("tmax", [18.0])  # shading over: stays down
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "shade") is False and writes["out_pos"][n:] == [0.4]
    assert rt.get_output("blind", "why").startswith("Released at night")
    rt.set_input("home", 0.0)  # everybody leaves: up
    run_blind(rt, clock, writes, 6)
    assert writes["out_pos"][-1] == 100


def test_blind_auto_night_privacy_end_by_day_goes_up(berlin: None) -> None:
    """The room empty before night (sun above elev_night): privacy ends as before, up."""
    rt, clock, writes = night_blind(at(2026, 7, 15, 12, 0))
    run_blind(rt, clock, writes, 12)
    rt.set_input("pres", True)
    rt.set_input("pres", False)
    rt.set_input("tmax", [18.0])
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "privacy") is True
    run_blind(rt, clock, writes, 30)
    assert rt.get_output("blind", "privacy") is False and writes["out_pos"][-1] == 100


def test_blind_auto_twilight_angle(berlin: None) -> None:
    """Night = sun below elev_night: lowered by hand before sunset, released 60 min later with
    the sun just below the horizon: stays down with the default 0°, goes up with −10°."""
    for elev_night, stays in ((0.0, True), (-10.0, False)):
        rt, clock, writes = night_blind(at(2026, 7, 15, 20, 0), elev_night=elev_night)
        run_blind(rt, clock, writes, 2)
        rt.set_input("auto", True)  # the automation's target: up
        rt.set_input("auto", False)
        run_blind(rt, clock, writes, 2)
        assert writes["out_pos"] == [100.0]
        clock.advance(at(2026, 7, 15, 21, 0) - clock.now())
        rt.set_input("now", 0.0)  # lowered by hand, sun still up
        clock.advance(180)
        assert rt.get_output("blind", "hand") is True
        clock.advance(60 * 60)  # released
        elev = rt.get_output("sun", "ELEV")
        assert -10 < elev < 0, elev
        assert rt.get_output("blind", "hand") is False
        assert writes["out_pos"] == ([100.0] if stays else [100.0, 99.6]), elev_night


def test_blind_auto_night_hand_released_by_day_stays(berlin: None) -> None:
    """Lowered by hand at night, released after sunrise (presence until then): stays down."""
    rt, clock, writes = night_blind(at(2026, 7, 16, 3, 0))
    run_blind(rt, clock, writes, 2)
    rt.set_input("auto", True)
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 2)
    n = len(writes["out_pos"])
    assert n == 1  # up (sent again at night: the blind is up)
    rt.set_input("now", 0.0)  # lowered by hand at night
    clock.advance(180)
    assert rt.get_output("blind", "hand") is True
    rt.set_input("pres", True)
    clock.advance(at(2026, 7, 16, 7, 0) - clock.now())  # day
    rt.set_input("pres", False)
    clock.advance(61 * 60)
    assert rt.get_output("sun", "ELEV") > 10
    assert rt.get_output("blind", "hand") is False and writes["out_pos"][n:] == []
    assert rt.get_output("blind", "why").startswith("Released at night")


def test_blind_auto_night_hold_door(berlin: None) -> None:
    """Released at night: the door sends the blind up, t_door_min after it back down."""
    rt, clock, writes = night_blind(at(2026, 7, 15, 22, 0))
    run_blind(rt, clock, writes, 2)
    rt.set_input("auto", True)  # the automation's target: up
    rt.set_input("auto", False)
    run_blind(rt, clock, writes, 2)
    rt.set_input("now", 0.0)
    clock.advance(180)
    rt.set_input("auto", True)
    rt.set_input("auto", False)
    assert rt.get_output("blind", "why").startswith("Released at night")
    rt.set_input("door", True)
    run_blind(rt, clock, writes, 1)
    assert round(writes["out_pos"][-1]) == 100
    rt.set_input("door", False)
    run_blind(rt, clock, writes, 6)
    assert writes["out_pos"][-1] == 0 and rt.get_output("blind", "why").startswith(
        "Released at night"
    )


def test_setpoint_learn(berlin: None) -> None:
    """Five days raised by hand at about 3 °C → question; YES raises what is written by 0.5 K
    at 3 °C and colder, not at 15 °C."""
    rt, clock = start("setpoint_learn", at(2026, 12, 1, 8, 0))
    rt.set_input("auto", 21.0)
    rt.set_input("act", 21.0)
    rt.set_input("yes", False)
    rt.set_input("no", False)
    rt.set_input("at", 3.0)
    assert rt.get_output("add") == 21.0
    for day in range(5):
        clock.advance(at(2026, 12, 1 + day, 18, 0) - clock.now())
        rt.set_input("act", 21.5)  # by hand
        clock.advance(700)
        rt.set_input("act", 21.0)  # written back
    assert rt.get_output("learn", "ASK_UP") is True
    assert (
        rt.get_output("learn", "QUESTION")
        == "Room: setpoint permanently +0.5 K at about 3 °C outside and colder?"
    )
    rt.set_input("yes", True)
    rt.set_input("yes", False)
    assert rt.get_output("learn", "OFS") == 0.5
    assert rt.get_output("add") == 21.5
    rt.set_input("at", -10.0)
    assert rt.get_output("learn", "OFS") == 0.5
    rt.set_input("at", 15.0)
    assert rt.get_output("learn", "OFS") == 0.0
    rt.set_input("at", 3.0)
    # the thermostat follows our write: no new count
    rt.set_input("act", 21.5)
    clock.advance(3600)
    assert rt.get_output("learn", "TODAY") == 0.0 and rt.get_output("learn", "UP_DAYS") == 0.0


def test_shade_learn(berlin: None) -> None:
    """Three corrections at one sun position → question; YES moves that field by 5 %, and the
    sum for BLINDS tilt_ofs is today's correction plus the learned offset there only."""
    rt, clock = start("shade_learn", at(2026, 6, 15, 12, 0))
    for name, value in (("elev", 35.0), ("az", 170.0), ("korr", 0.0)):
        rt.set_input(name, value)
    rt.set_input("en", True)
    for name in ("yes", "no", "snz1", "snz2", "snz3"):
        rt.set_input(name, False)
    for n in range(1, 4):
        rt.set_input("korr", 5.0 * n)
        clock.advance(700 + 2 * 3600)
    assert rt.get_output("learn", "ASK_UP") is True
    assert rt.get_output("learn", "QUESTION") == (
        "Room: shading at sun elevation 30–40°, azimuth 160–180° permanently +5 %?"
    )
    rt.set_input("yes", True)
    rt.set_input("yes", False)
    assert rt.get_output("learn", "OFS") == 5.0
    assert rt.get_output("sum") == 20.0  # today 15 + learned 5
    rt.set_input("az", 250.0)  # another sun position: nothing learned there
    assert rt.get_output("learn", "OFS") == 0.0
    assert rt.get_output("sum") == 15.0


def test_preheat_trv(berlin: None) -> None:
    """Monday 04:00: the setback holds; PREHEAT starts 74 min (fallback 20 min/K x 3 K, margin)
    before 06:30 and bypasses the ramp (the full comfort setpoint at once); the duty of the
    thermostat reaches THERMAL_ID in %; the step test forces the setpoint."""
    rt, clock = start("preheat_trv", at(2026, 12, 7, 4, 0))
    for name, value in (("troom", 18.0), ("tout", 5.0), ("comf", 21.0), ("setb", 17.0)):
        rt.set_input(name, value)
    for name, value in (("home", True), ("win", False), ("run", False), ("app", False)):
        rt.set_input(name, value)
    rt.set_input("dist", 20.0)
    assert rt.get_output("sel2") == 17.0 and rt.get_output("pre", "PRE") is False
    clock.advance(at(2026, 12, 7, 5, 10) - clock.now())
    assert rt.get_output("pre", "PRE") is False and rt.get_output("sel2") == 17.0
    clock.advance(10 * 60)  # 05:20, started at 05:16
    assert rt.get_output("pre", "PRE") is True and rt.get_output("pre", "OK") is False
    assert rt.get_output("sel2") == 21.0  # no ramp: 0.1 K/min would only give 17.4 K
    clock.advance(at(2026, 12, 7, 6, 31) - clock.now())
    assert rt.get_output("pre", "PRE") is False and rt.get_output("pre", "Q") is True
    assert rt.get_output("sel2") == 21.0
    # the duty: heat is 100 % at THERMAL_ID.VALVE
    rt.set_input("run", True)
    assert rt.get_output("sc", "OUT") == 100.0
    # the step test: the setpoint is forced, PREHEAT is locked
    tid = rt.blocks["tid"]
    tid.step_mode, tid.step_t0 = "heat", clock.now()
    tid.step_T0 = tid.step_peak = 18.0
    rt.set_input("troom", 18.1)
    assert rt.get_output("tid", "SP_STEP") == 30.0 and rt.get_output("sel2") == 30.0
    assert rt.get_output("pre", "WHY") == "Paused: step test"


def blinds_snippet_runtime(clock: FakeClock, writes: dict[str, list[Any]]) -> Runtime:
    """The BLINDS variant of blind_auto: PACK env/facade/cfg -> BLINDS -> UNPACK + CONFIRM_JOG."""
    snip = copy.deepcopy(SNIPPETS["builtin_blind_auto_blinds"])
    blocks = {b["id"]: b for b in snip["blocks"]}
    blocks["cfg"]["params"] = {"kind": "blind", **LEGACY_AZ}
    blocks["facade"]["params"] = {}
    rt = Runtime(
        as_plan(snip),
        clock,
        lambda bid, v: writes.setdefault(bid, []).append(v) if v is not None else None,
    )
    rt.start()
    return rt


def test_blind_auto_blinds_shades_and_confirms_the_gesture(berlin: None) -> None:  # noqa: F811
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = blinds_snippet_runtime(clock, writes)
    for bid, v in (
        ("tmax", [30.0]),
        ("rad", [700.0]),
        ("troom", 22.0),
        ("door", False),
        ("pres", False),
        ("home", 1.0),
        ("gust", [10.0]),
        ("now", 100.0),
        ("auto", False),
        ("gesture", False),
    ):
        rt.set_input(bid, v)
    for _ in range(14):
        clock.advance(60)
    assert rt.get_output("blinds", "shade") is True
    assert writes["out_pos"][-1] == 0
    assert "out_tilt" in writes
    assert rt.get_output("blinds", "why")
    # the gesture plays the confirmation jog on the cover (down first), then back to automatic
    rt.set_input("gesture", True)
    clock.advance(1)
    assert writes["out_move"][-1] == -1
    for _ in range(20):
        clock.advance(1)
    assert rt.get_output("jog", "BUSY") is False


def test_blind_auto_blinds_default_row_matches_the_wires() -> None:
    """The names in env/UNPACK follow the blind name of the table; the door flag is set."""
    blocks = {b["id"]: b for b in SNIPPETS["builtin_blind_auto_blinds"]["blocks"]}
    (row,) = blocks["blinds"]["params"]["blinds"]
    assert row["door"] is True and row["name"] == "blind"
    assert f"pos_{row['name']}" in blocks["env"]["params"]["keys"]
    assert blocks["un"]["params"]["keys"] == f"pos_{row['name']}, tilt_{row['name']}"


# --- sg_ready_relays (failsafe review 2026-12-05, H4 / H5) ---------------------------------


def _sg_relays() -> tuple[Runtime, FakeClock]:
    """The template with a constant boost request on ``sg`` (a planner is wired there)."""
    snip = copy.deepcopy(SNIPPETS["builtin_sg_ready_relays"])
    next(b for b in snip["blocks"] if b["id"] == "sg")["params"]["BOOST"] = True
    clock = FakeClock(0.0)
    rt = Runtime(as_plan(snip), clock)
    rt.start()
    for bid, v in (
        ("box", False),
        ("evu", False),
        ("run", False),
        ("t_room", 21.0),
        ("t_dhw", 50.0),
    ):
        rt.set_input(bid, v)
    return rt, clock


def test_sg_ready_relays_outputs_fall_back_to_off_and_the_note_names_the_device_measures() -> None:
    blocks = {b["id"]: b for b in SNIPPETS["builtin_sg_ready_relays"]["blocks"]}
    for bid in ("sg1", "sg2"):
        assert blocks[bid]["type"] == "OUT_BOOL" and blocks[bid]["params"]["fallback"] is False
    note = blocks["note"]["comment"]
    de = SNIPPETS["builtin_sg_ready_relays"]["i18n"]["de"]["comments"]["note"]
    for text in (note, de):
        assert "auto_off" in text and "initial_state" in text and "on_stop" in text
    assert (
        blocks["t_room"]["params"]["stale_min"] > 0 and blocks["t_dhw"]["params"]["stale_min"] > 0
    )


def test_sg_ready_relays_boost_and_the_safe_directions() -> None:
    rt, clock = _sg_relays()
    assert rt.get_output("sg", "STATE") == 3
    assert (rt.get_output("sg", "SG1"), rt.get_output("sg", "SG2")) == (False, True)
    # the control box contact is unavailable: §14a dimming, boost ends at once
    rt.set_input("box", None)
    assert rt.get_output("sg", "STATE") == 2 and "limit_invalid" in rt.get_output("sg", "WHY")
    assert (rt.get_output("sg", "SG1"), rt.get_output("sg", "SG2")) == (False, False)
    rt.set_input("box", False)
    clock.advance(11 * 60)  # hold_min of the normal state
    assert rt.get_output("sg", "STATE") == 3
    # the utility contact is unavailable: boost ends, no lock is assumed
    rt.set_input("evu", None)
    assert rt.get_output("sg", "STATE") == 2 and "ext_lock_invalid" in rt.get_output("sg", "WHY")
    rt.set_input("evu", False)
    clock.advance(11 * 60)
    assert rt.get_output("sg", "STATE") == 3
    # a temperature sensor stops reporting: VALID false after 90 min -> DATA_OK false
    for _ in range(8):
        clock.advance(11 * 60)
        rt.set_input("t_room", 21.0)  # t_dhw keeps silent
    assert rt.get_output("sg", "STATE") == 2 and "veto_data" in rt.get_output("sg", "WHY")
    rt.set_input("t_dhw", 50.1)
    clock.advance(11 * 60)
    assert rt.get_output("sg", "STATE") == 3
    # too warm a room ends the boost
    rt.set_input("t_room", 26.5)
    assert rt.get_output("sg", "STATE") == 2 and "veto_room_max" in rt.get_output("sg", "WHY")
