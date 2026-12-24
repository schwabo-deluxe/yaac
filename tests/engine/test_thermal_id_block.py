"""THERMAL_ID: sampling, weekly refit, step test, retain, defaults, garbage data (FakeClock)."""

from __future__ import annotations

import json
import math
import random
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import Value

from .helpers import plan

BERLIN = ZoneInfo("Europe/Berlin")
Q = 900.0
H = 3600.0
START = datetime(2026, 12, 1, 0, 0, tzinfo=BERLIN).timestamp()


@pytest.fixture(autouse=True)
def site() -> Any:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.8, 9.8)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def at(day: int, hour: float) -> float:
    return START + day * 24 * H + hour * H


class Rig:
    """Runtime with the inputs t, v, o, s, st, en and the block ``ti``."""

    def __init__(
        self,
        params: dict[str, Any] | None = None,
        state: Any = None,
        start: float = START,
        sun: bool = True,
        compute: Any = None,
        gain: bool = False,
        step: bool = False,
        window: bool = False,
    ) -> None:
        p = plan(
            [
                ("t", "IN_REAL"),
                ("v", "IN_REAL"),
                ("o", "IN_REAL"),
                ("s", "IN_REAL"),
                ("st", "IN_BOOL"),
                ("en", "IN_BOOL"),
                ("g", "IN_REAL"),
                ("w", "IN_BOOL"),
                ("ti", "THERMAL_ID", {"step_auto": False, **(params or {})}),
            ],
            [
                "t.OUT>ti.T_ROOM",
                "v.OUT>ti.VALVE",
                "o.OUT>ti.T_OUT",
                "st.OUT>ti.STEP",
                "en.OUT>ti.EN",
                *(["s.OUT>ti.SUN"] if sun else []),
                *(["g.OUT>ti.GAIN"] if gain else []),
                *(["w.OUT>ti.WINDOW"] if window else []),
            ],
        )
        assert validate(p) == []
        self.clock = FakeClock(start)
        self.rt = Runtime(p, self.clock, lambda bid, v: None, compute=compute)
        if state is not None:
            self.rt.restore({"ti": state})
        self.rt.start()
        self.set(st=step, en=True, t=20.0, v=0.0, o=3.0, s=0.0)

    def set(self, **values: Any) -> None:
        for bid, value in values.items():
            self.rt.set_input(bid, value)

    def out(self, port: str) -> Value:
        return self.rt.get_output("ti", port)

    @property
    def block(self) -> Any:
        return self.rt.blocks["ti"]

    def status(self) -> dict[str, Any]:
        st = self.out("STATUS")
        assert isinstance(st, dict)
        return st

    def to(self, when: float) -> None:
        assert when >= self.clock.now() - 1e-9, (when, self.clock.now())
        self.clock.advance(when - self.clock.now())


def feed(rig: Rig, temp: list[float], tout: list[float], sun: list[float], u: list[float]) -> None:
    """Quarter k: inputs at START + k*Q + 0.5 s; T is the value at the *end* of the quarter."""
    rig.to(rig.clock.now() + 0.5)
    rig.set(t=temp[0])
    for k in range(len(u)):
        rig.set(o=tout[k], s=sun[k], v=u[k] * 100.0)
        rig.set(t=temp[k + 1] if k + 1 < len(temp) else temp[k])
        rig.to(START + (k + 1) * Q + 0.5)


def synth(
    days: int,
    tau: float = 60.0,
    tau_floor: float = 2.3,
    noise: float = 0.0,
    seed: int = 1,
) -> tuple[list[float], list[float], list[float], list[float]]:
    rnd = random.Random(seed)
    n = days * 96
    b = th.Building(tau_h=tau, k_h=6.0, k_s=0.004, k_0=1.5, q_nom_w=1.0, tau_floor_h=tau_floor)
    to = [
        5 + 4 * math.sin(2 * math.pi * (k * 0.25 - 14) / 24) + 3 * math.sin(k * 0.25 / 19)
        for k in range(n)
    ]
    sun = [
        max(0.0, 400 * math.sin(2 * math.pi * (k * 0.25 - 6) / 24))
        * (0.3 + 0.7 * math.sin(k * 0.25 / 37) ** 2)
        for k in range(n)
    ]
    u: list[float] = []
    level, hold = 0.0, 0
    for _ in range(n):
        if hold <= 0:
            level = rnd.choice([0, 0, 0.3, 0.6, 1.0])
            hold = int(rnd.uniform(1, 6) / 0.25)
        hold -= 1
        u.append(level)
    sim = th.simulate(b, 20.0, to, sun, u, 0.25, u_f0=u[0])
    temp = [v + rnd.gauss(0, noise) for v in sim]
    return temp, to, sun, u


# ------------------------------------------------------------------ defaults, sampling


def test_defaults_before_the_first_accepted_fit() -> None:
    r = Rig({"tau_default": 70.0, "tau_floor_default": 2.0})
    assert r.out("TAU") == 70.0 and r.out("TAU_FLOOR") == 2.0
    assert r.out("OK") is False and r.out("RMSE") == 0.0
    assert r.out("STEP_ACTIVE") is False
    assert r.status()["source"] == "default" and r.status()["state"] == "idle"
    cur = Rig()
    assert cur.out("TAU_FLOOR") == 1.5  # the current default of the planner models


def test_valve_out_passes_the_valve_through() -> None:
    r = Rig()
    r.set(v=37.5)
    assert r.out("VALVE_OUT") == 37.5
    r.set(v=0.0)
    assert r.out("VALVE_OUT") == 0.0


def test_quarters_hold_start_temperature_and_mean_of_the_rest() -> None:
    r = Rig()
    r.to(START + Q - 0.5)
    r.set(t=21.0)  # T at the boundary
    r.to(START + Q + 0.5)
    r.set(v=0.0, o=0.0, s=0.0)
    r.to(START + Q + 450.0)
    r.set(v=100.0, o=10.0, s=400.0)  # second half of the quarter
    r.to(START + 2 * Q - 0.5)
    r.set(t=22.0)
    r.to(START + 2 * Q + 0.5)
    b = r.block
    assert len(b.c_t) == 2 and b.t0 == START
    assert b.c_t[1] == 21.0
    assert b.c_u[1] == pytest.approx(50.0, abs=0.5)
    assert b.c_out[1] == pytest.approx(5.0, abs=0.1)
    assert b.c_sun[1] == pytest.approx(200.0, abs=2.0)
    r.to(START + 3 * Q + 0.5)
    assert b.c_t[2] == 22.0


def test_gaps_are_not_filled_and_en_off_pauses() -> None:
    r = Rig()
    r.to(START + 4 * Q + 0.5)
    r.set(en=False)
    r.to(START + 8 * Q + 0.5)
    r.set(en=True)
    r.to(START + 12 * Q + 0.5)
    b = r.block
    assert len(b.c_t) == 12
    assert all(v is not None for v in b.c_t[5:8]) is False  # paused quarters are None
    assert b.c_u[5] is None and b.c_u[1] is not None and b.c_u[10] is not None


def test_ring_buffer_keeps_buffer_days() -> None:
    r = Rig({"buffer_days": 7.0, "min_days": 90.0})
    r.to(START + 8 * 24 * H)
    b = r.block
    assert len(b.c_t) == 7 * 96
    assert b.t0 == pytest.approx(START + 24 * H, abs=Q)


# ------------------------------------------------------------------ weekly refit


@pytest.fixture(scope="module")
def fitted() -> dict[str, Any]:
    """28 days at 15 min through the block (tau 60 h, floor lag 2.3 h, 0.02 K noise)."""
    temp, to, sun, u = synth(28, noise=0.02)
    r = Rig({"min_days": 27.0})
    feed(r, temp, to, sun, u)
    return {"rig": r, "state": json.loads(json.dumps(r.block.get_state()))}


def test_refit_recovers_tau_and_floor_lag(fitted: dict[str, Any]) -> None:
    r: Rig = fitted["rig"]
    assert r.out("OK") is True
    tau, tf = r.out("TAU"), r.out("TAU_FLOOR")
    assert isinstance(tau, float) and isinstance(tf, float)
    assert abs(tau - 60.0) <= 0.1 * 60.0
    assert abs(tf - 2.3) <= 0.2 * 2.3
    rmse = r.out("RMSE")
    assert isinstance(rmse, float) and 0.0 < rmse <= 0.5
    st = r.status()
    assert st["source"] == "fit" and st["ok"] is True and st["fit"]["accepted"] is True
    assert st["days"] > 27 and st["last_fit"] is not None and st["next_fit"] > st["last_fit"]
    for r_, p_, _n in st["fit"]["horizons"].values():
        assert p_ > r_


def test_retain_round_trip(fitted: dict[str, Any]) -> None:
    src: Rig = fitted["rig"]
    r = Rig(state=fitted["state"], start=src.clock.now())
    assert r.out("TAU") == src.out("TAU") and r.out("TAU_FLOOR") == src.out("TAU_FLOOR")
    assert r.out("OK") is True and r.out("RMSE") == src.out("RMSE")
    assert r.block.c_t == src.block.c_t and r.block.t0 == src.block.t0
    assert r.block.c_u == src.block.c_u
    assert r.status()["source"] == "fit"
    assert len(r.block.c_t) == 28 * 96


def test_retain_state_is_cached_and_json(fitted: dict[str, Any]) -> None:
    b = fitted["rig"].block
    assert b.get_state() is b.get_state()  # unchanged: the same object, cheap to compare
    json.dumps(b.get_state())


def test_bad_state_is_ignored() -> None:
    r = Rig(state={"t0": "x", "t": [1], "out": [], "sun": [], "u": [], "tau": "abc"})
    assert r.out("TAU") == 60.0 and r.block.t0 is None
    Rig(state="junk")


def test_only_accepted_fits_change_tau() -> None:
    temp, to, sun, u = synth(8, noise=0.02)
    r = Rig({"min_days": 7.0, "refit_days": 1.0, "buffer_days": 8.0})
    feed(r, temp, to, sun, u)
    assert r.status()["last_fit"] is not None and r.out("OK") is True
    # garbage afterwards: day by day it replaces the good data in the buffer
    rnd = random.Random(9)
    history = []
    for _ in range(10):
        for _ in range(96):
            r.set(
                t=rnd.uniform(15, 25),
                o=rnd.uniform(-5, 15),
                s=rnd.uniform(0, 600),
                v=rnd.uniform(0, 100),
            )
            r.to(r.clock.now() + Q)
        history.append((r.out("OK"), r.out("TAU"), r.out("TAU_FLOOR")))
    assert history[-1][0] is False
    first_bad = next(i for i, h in enumerate(history) if not h[0])
    # from the first rejected fit on, the outputs stay at the last accepted values
    assert len({h[1:] for h in history[first_bad:]}) == 1
    assert history[first_bad][1] != 60.0 or history[first_bad][2] != 1.5  # not the defaults
    assert r.status()["source"] == "fit" and r.status()["fit"]["accepted"] is False


def test_garbage_data_is_not_accepted_and_keeps_defaults() -> None:
    rnd = random.Random(4)
    r = Rig({"min_days": 7.0})
    r.to(START + 0.5)
    for _ in range(8 * 96):
        r.set(
            t=rnd.uniform(15, 25),
            o=rnd.uniform(-5, 15),
            s=rnd.uniform(0, 600),
            v=rnd.uniform(0, 100),
        )
        r.to(r.clock.now() + Q)
    assert r.status()["last_fit"] is not None  # a fit was tried
    assert r.out("OK") is False
    assert r.out("TAU") == 60.0 and r.out("TAU_FLOOR") == 1.5 and r.status()["source"] == "default"


def test_no_fit_before_min_days() -> None:
    temp, to, sun, u = synth(3)
    r = Rig({"min_days": 7.0})
    feed(r, temp, to, sun, u)
    assert r.status()["last_fit"] is None and r.out("OK") is False


def test_fit_runs_offloaded_without_blocking_and_only_one_at_a_time() -> None:
    jobs: list[tuple[Any, Any]] = []
    temp, to, sun, u = synth(8, noise=0.02)
    r = Rig({"min_days": 7.0}, compute=lambda bid, fn, done: jobs.append((fn, done)))
    feed(r, temp, to, sun, u)
    assert len(jobs) == 1  # the later quarters did not start another one
    assert r.status()["fitting"] is True and r.out("OK") is False
    fn, done = jobs[0]
    done(fn())  # the executor finished
    assert r.status()["fitting"] is False and r.out("OK") is True


def test_without_sun_input_the_sun_gain_is_not_fitted() -> None:
    temp, to, sun, u = synth(8, noise=0.0)
    r = Rig({"min_days": 7.0}, sun=False)
    feed(r, temp, to, sun, u)
    # the data contain sun, the block does not see it: no crash, a fit was tried
    assert r.status()["last_fit"] is not None
    assert set(r.block.c_sun) == {0.0}


# ------------------------------------------------------------------ step test


class Room:
    """Closed loop: the room model answers the valve the block applies."""

    def __init__(self, rig: Rig, tau: float = 60.0, tau_floor: float = 2.5, k_h: float = 12.0):
        self.rig = rig
        self.b = th.Building(tau, k_h, 0.0, 17.0, 1.0, tau_floor)
        self.t = 20.0  # equilibrium at 3 °C outside, valve closed
        self.uf = 0.0
        self.k = 0
        self.log: list[tuple[float, float, bool]] = []

    def run(self, until: float, cmd: float = 0.0, o: float | Any = 3.0) -> None:
        """Quarter by quarter up to ``until``: the valve command ``cmd`` (the plan)."""
        r = self.rig
        while r.clock.now() < until - 1.0:
            now = r.clock.now()
            r.set(v=cmd, o=o(now) if callable(o) else o, s=0.0)
            applied = r.out("VALVE_OUT")
            assert isinstance(applied, float)
            self.log.append((now, applied, bool(r.out("STEP_ACTIVE"))))
            self.t, self.uf = th.building_step(
                self.b, self.t, self.uf, o(now) if callable(o) else o, 0.0, applied / 100.0, 0.25
            )
            r.set(t=self.t)
            r.to(math.floor(now / Q) * Q + Q + 0.5)


def new_room(params: dict[str, Any] | None = None, tau_floor: float = 2.5) -> tuple[Rig, Room]:
    r = Rig(params, start=at(0, 19.0), sun=False)  # 3 h of history for the trend check
    r.set(t=20.0)
    room = Room(r, tau_floor=tau_floor)
    room.run(at(0, 22.0))
    return r, room


def test_step_waits_for_the_night_window_then_heats_holds_and_returns() -> None:
    r, room = new_room({"step_start": "01:00"})
    room.run(at(0, 22.5))
    r.set(st=True)  # request in the evening
    room.run(at(1, 0.75))
    assert r.status()["state"] == "wait" and r.out("STEP_ACTIVE") is False
    assert r.out("VALVE_OUT") == 0.0
    room.run(at(1, 1.25))
    assert r.status()["state"] == "heat" and r.out("STEP_ACTIVE") is True
    t0 = r.status()["step"]["t0"]
    assert t0 == pytest.approx(at(1, 1.0), abs=1.0)  # the first quiet quarter of the window
    r.set(v=20.0)  # the plan's command is overridden while forced
    assert r.out("VALVE_OUT") == 100.0
    room.run(at(1, 2.75), cmd=20.0)
    assert r.out("VALVE_OUT") == 100.0
    room.run(at(1, 3.25), cmd=20.0)
    assert r.status()["state"] == "cool" and r.out("VALVE_OUT") == 0.0
    assert r.out("STEP_ACTIVE") is True
    # the peak of a room with tau 60 h hardly falls: it ends at the longest wait (4 h)
    room.run(at(1, 7.25), cmd=20.0)
    st = r.status()
    assert st["state"] == "idle" and r.out("STEP_ACTIVE") is False and r.out("VALVE_OUT") == 20.0
    assert st["step"]["result"] == "done" and st["step"]["why"] == "max_wait"
    assert 0.1 < st["step"]["rise_k"] < 1.0
    # the response was fitted (true floor lag 2.5 h)
    # ... but a rise of 0.3 K does not identify it: no seed, no partial validity
    fit = st["step"]["fit"]
    assert fit["ok"] is False and fit["reason"] == "rise_small"
    assert st["seed_floor"] is None and abs(fit["tau_floor_h"] - 2.5) <= 0.4
    assert r.out("OK_FLOOR") is False and r.status()["floor_ok"] is False
    assert st["step"]["fit"]["tau_h"] is None
    # the forced valve was recorded, not the plan's command
    forced = [u for _, u, active in room.log if active]
    assert set(forced) == {0.0, 100.0}
    i = int((at(1, 1.5) - r.block.t0) / Q)
    assert r.block.c_u[i] == 100.0 and r.block.c_u[int((at(1, 4.0) - r.block.t0) / Q)] == 0.0
    # no accepted fit without data: the defaults stay
    assert r.out("OK") is False and r.out("TAU_FLOOR") == 1.5


def test_step_ends_when_the_peak_passed() -> None:
    r, room = new_room({"peak_drop_k": 0.02, "step_wait_h": 10.0, "step_valve": 50.0})
    room.b = th.Building(20.0, 12.0, 0.0, 17.0, 1.0, 1.0)
    r.set(st=True)
    room.run(at(1, 1.25))
    assert r.status()["state"] == "heat"
    t0 = r.status()["step"]["t0"]
    assert r.out("VALVE_OUT") == 50.0
    room.run(t0 + 12 * H)
    st = r.status()["step"]
    assert st["result"] == "done" and st["why"] == "peak"
    assert (st["t"] - t0) / H < 10.0 + 2.0


def test_step_waits_for_a_quiet_outdoor_temperature() -> None:
    r, room = new_room({"step_window_h": 6.0})

    def outdoor(now: float) -> float:
        # jumps every quarter until 03:00, constant afterwards
        k = int((now - at(1, 0.0)) / Q)
        return 3.0 + (3.0 * (k % 2) if now < at(1, 3.0) else 0.0)

    r.set(st=True)
    room.run(at(1, 3.0), o=outdoor)
    assert r.status()["state"] == "wait" and r.out("STEP_ACTIVE") is False
    room.run(at(1, 4.25), o=outdoor)
    assert r.status()["state"] == "heat"
    assert r.status()["step"]["t0"] == pytest.approx(at(1, 4.0), abs=1.0)


def test_step_waits_for_a_quiet_room() -> None:
    r, room = new_room({"step_start": "01:00", "step_window_h": 6.0})
    r.set(st=True)
    room.run(at(1, 0.75))
    room.t += 1.0  # a disturbance (sun, stove): the room warms by 1 K
    room.run(at(1, 1.5))
    assert r.status()["state"] == "wait"
    room.run(at(1, 3.0))
    assert r.status()["state"] == "wait"  # quiet again after 1 h, but the 3 h trend sees the jump
    assert r.status()["step"]["blocked"] == "trend"
    room.run(at(1, 5.0))
    assert r.status()["state"] == "heat"
    assert r.status()["step"]["t0"] == pytest.approx(at(1, 4.0), abs=1.0)


def test_request_without_a_quiet_start_times_out() -> None:
    r, room = new_room({"step_request_d": 1.0, "quiet_k": 0.05})
    r.set(st=True)
    room.run(at(0, 23.0))
    assert r.status()["state"] == "wait"
    rnd = random.Random(2)  # the room never gets quiet: noise above quiet_k
    while r.clock.now() < at(2, 0.0):
        room.t = 20.0 + rnd.uniform(-0.4, 0.4)
        room.run(r.clock.now() + Q)
    assert r.status()["state"] == "idle" and r.status()["step"]["result"] == "timeout"
    assert r.out("STEP_ACTIVE") is False


def test_step_aborts_when_the_room_rises_too_much() -> None:
    r, room = new_room({"step_max_rise_k": 0.1})
    r.set(st=True)
    room.run(at(1, 1.25))
    assert r.out("STEP_ACTIVE") is True
    room.run(at(1, 7.25), cmd=35.0)
    assert r.out("STEP_ACTIVE") is False
    assert r.out("VALVE_OUT") == 35.0  # back to pass-through
    st = r.status()
    assert st["state"] == "idle" and st["step"]["result"] == "aborted"
    assert st["step"]["reason"] == "overshoot"
    assert st["seed_floor"] is None  # no fit from an aborted test


def test_step_aborts_when_too_cold() -> None:
    r, room = new_room({"step_min_c": 25.0})
    r.set(st=True)
    room.run(at(1, 1.5))
    assert r.status()["step"]["reason"] == "too_cold" and r.out("STEP_ACTIVE") is False


def test_step_aborts_when_disabled() -> None:
    r, room = new_room()
    r.set(st=True)
    room.run(at(1, 1.5))
    assert r.out("STEP_ACTIVE") is True
    r.set(en=False)
    assert r.out("STEP_ACTIVE") is False and r.status()["step"]["reason"] == "disabled"
    r.set(v=12.0)
    assert r.out("VALVE_OUT") == 12.0 and r.status()["state"] == "idle"


def test_step_aborts_without_room_temperature() -> None:
    r, room = new_room()
    r.set(st=True)
    room.run(at(1, 1.5))
    assert r.out("STEP_ACTIVE") is True
    r.rt.set_input("t", None)  # the sensor is gone
    r.to(r.clock.now() + 3000.0)
    assert r.out("STEP_ACTIVE") is False and r.status()["step"]["reason"] == "no_data"


def test_step_request_raised_while_disabled_waits_for_enable() -> None:
    r, room = new_room()
    r.set(en=False)
    r.set(st=True)
    room.run(at(0, 23.0))
    assert r.status()["state"] == "idle"
    r.set(en=True)  # the request is level based: it starts once enabled
    room.run(at(0, 23.5))
    assert r.status()["state"] == "wait"


def test_wait_survives_a_restart_but_a_running_test_does_not() -> None:
    r, room = new_room()
    r.set(st=True)
    room.run(at(0, 23.0))
    state = json.loads(json.dumps(r.block.get_state()))
    r2 = Rig(state=state, start=r.clock.now(), sun=False)
    assert r2.status()["state"] == "wait"
    room.run(at(1, 1.5))
    assert r.out("STEP_ACTIVE") is True
    state = json.loads(json.dumps(r.block.get_state()))
    r3 = Rig(state=state, start=r.clock.now(), sun=False)
    assert r3.status()["state"] == "idle" and r3.out("STEP_ACTIVE") is False
    assert r3.status()["step"]["reason"] == "restart"


def test_check_params() -> None:
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert ThermalId.check_params({}) == []
    assert ThermalId.check_params({"step_start": "25:00"})
    assert ThermalId.check_params({"step_h": 0.0})
    assert ThermalId.check_params({"buffer_days": "x"})
    assert ThermalId.check_params({"step_valve": 120})


# ------------------------------------------------------------------ failed fit job: back-off


def test_failed_job_is_retried_only_after_the_retry_time() -> None:
    from custom_components.yaac.blocks import energy_thermal_id as eti

    jobs: list[tuple[Any, Any]] = []

    def hook(bid: str, fn: Any, done: Any) -> None:
        jobs.append((fn, done))

    temp, to, sun, u = synth(8, noise=0.02)
    r = Rig({"min_days": 7.0}, compute=hook)
    feed(r, temp, to, sun, u)
    assert len(jobs) == 1
    jobs.pop()[1](None)  # the job failed
    st = r.status()
    assert st["failed"] is True and st["fitting"] is False and st["retry_at"] is not None
    retry_at = st["retry_at"]
    r.to(retry_at - 900)  # quarters pass, still no new job
    r.set(t=20.0)
    r.to(retry_at - 1)
    assert len(jobs) == 0
    saved = json.loads(json.dumps(r.block.get_state()))
    restarted = Rig({"min_days": 7.0}, state=saved, compute=hook)
    assert restarted.status()["retry_at"] == retry_at and len(jobs) == 0
    r.to(retry_at + 1)
    r.set(t=20.1)
    r.to(retry_at + eti.STEP_S + 1)
    assert len(jobs) == 1
    fn, done = jobs.pop()
    done(fn())  # success clears the back-off
    assert r.status()["failed"] is False and r.status()["retry_at"] is None


def test_exception_in_the_fit_gives_the_same_back_off(monkeypatch: pytest.MonkeyPatch) -> None:
    from custom_components.yaac.blocks import energy_thermal_id as eti

    calls: list[int] = []

    def boom(*a: Any, **k: Any) -> Any:
        calls.append(1)
        raise RuntimeError("boom")

    monkeypatch.setattr(eti.ti, "fit_room", boom)
    temp, to, sun, u = synth(8, noise=0.02)
    r = Rig({"min_days": 7.0})  # no compute hook: the job runs at once
    feed(r, temp, to, sun, u)
    # about 1 day of data after min_days: one attempt per 6 h, not one per quarter
    assert 1 <= len(calls) <= 5
    st = r.status()
    assert st["failed"] is True and st["retry_at"] is not None


# ------------------------------------------------------------------ automatic first-night request


def test_auto_request_on_activation_runs_in_the_first_night_only_once() -> None:
    r, room = new_room({"step_auto": True})
    room.run(at(0, 22.5))
    st = r.status()
    assert st["state"] == "wait" and st["step"]["auto"] is True
    room.run(at(1, 1.25))
    assert r.status()["state"] == "heat"
    room.run(at(1, 12.0))
    assert r.status()["state"] == "idle"
    room.run(at(3, 0.0))
    assert r.status()["state"] == "idle"  # not again
    assert r.block.auto_done is True


def test_auto_request_is_not_repeated_after_a_restart() -> None:
    r, room = new_room({"step_auto": True})
    room.run(at(1, 12.0))
    state = json.loads(json.dumps(r.block.get_state()))
    r2 = Rig({"step_auto": True}, state=state, start=r.clock.now(), sun=False)
    r2.to(r2.clock.now() + 2 * Q)
    assert r2.status()["state"] == "idle"
    assert r2.block.auto_done is True


def test_auto_request_again_after_en_off_on() -> None:
    r, room = new_room({"step_auto": True})
    room.run(at(1, 12.0))
    assert r.status()["state"] == "idle"
    r.set(en=False)
    room.run(at(1, 13.0))
    r.set(en=True)
    assert r.status()["state"] == "wait" and r.status()["step"]["auto"] is True


def test_auto_request_times_out_after_the_first_night() -> None:
    r, room = new_room({"step_auto": True, "quiet_k": 0.05})
    rnd = random.Random(2)
    while r.clock.now() < at(1, 5.0):
        room.t = 20.0 + rnd.uniform(-0.4, 0.4)
        room.run(r.clock.now() + Q)
    st = r.status()
    assert st["state"] == "idle" and st["step"]["result"] == "timeout" and st["step"]["auto"]


def test_manual_request_keeps_the_request_days() -> None:
    r, room = new_room({"step_auto": False, "quiet_k": 0.05})
    r.set(st=True)
    rnd = random.Random(2)
    while r.clock.now() < at(1, 5.0):
        room.t = 20.0 + rnd.uniform(-0.4, 0.4)
        room.run(r.clock.now() + Q)
    assert r.status()["state"] == "wait" and "auto" not in r.status()["step"]


def test_legacy_state_without_flag_makes_no_second_request() -> None:
    r, room = new_room({"step_auto": True})
    room.run(at(0, 23.0))
    state = json.loads(json.dumps(r.block.get_state()))
    del state["auto_done"], state["auto_until"]
    state["step"] = ["idle", 0.0]
    state["step_info"] = {"result": "done", "t": 1.0}
    r2 = Rig({"step_auto": True}, state=state, start=r.clock.now(), sun=False)
    r2.to(r2.clock.now() + 2 * Q)
    assert r2.status()["state"] == "idle" and r2.block.auto_done is True


# --- step request kept across restarts ------------------------------------------------------


def _roundtrip(r: Rig) -> Any:
    return json.loads(json.dumps(r.block.get_state()))


def test_step_true_at_startup_is_pending() -> None:
    r = Rig(start=at(0, 22.0), sun=False)
    r.set(t=20.0, st=True)  # an input boolean that is on when the plan starts
    r.to(at(0, 22.5))
    assert r.status()["state"] == "wait"
    # a restart with STEP still on keeps the request
    r2 = Rig(state=_roundtrip(r), start=r.clock.now(), sun=False, step=True)
    assert r2.status()["state"] == "wait"
    assert r2.block.step_want == pytest.approx(r.block.step_want)


def test_restart_aborted_test_is_retried_next_night() -> None:
    r, room = new_room({"step_start": "01:00"})
    r.set(st=True)
    room.run(at(1, 1.5))
    assert r.out("STEP_ACTIVE") is True
    r2 = Rig(
        {"step_start": "01:00"}, state=_roundtrip(r), start=r.clock.now() + 60, sun=False, step=True
    )
    assert r2.status()["state"] == "wait" and r2.out("STEP_ACTIVE") is False
    room2 = Room(r2, tau_floor=2.5)
    # after a restart the 3 h trend history is incomplete: the next night's window is used
    room2.run(at(2, 9.0))
    assert r2.status()["step"]["result"] == "done"


def test_completed_test_does_not_repeat_until_new_edge() -> None:
    r, room = new_room({"step_start": "01:00"})
    r.set(st=True)
    room.run(at(1, 8.0))
    assert r.status()["step"]["result"] == "done"
    room.run(at(3, 2.0))  # STEP is still true: no second test
    assert r.status()["state"] == "idle" and r.status()["step"]["result"] == "done"
    r2 = Rig(
        {"step_start": "01:00"}, state=_roundtrip(r), start=r.clock.now(), sun=False, step=True
    )
    assert r2.status()["state"] == "idle"  # not even after a restart
    r.set(st=False)
    room.run(r.clock.now() + Q)
    r.set(st=True)
    assert r.status()["state"] == "wait"


def test_request_expires_after_step_request_d_across_restart() -> None:
    r = Rig({"step_request_d": 1.0}, start=at(0, 22.0), sun=False)
    r.set(t=20.0, st=True)
    r.to(at(0, 22.5))
    r2 = Rig({"step_request_d": 1.0}, state=_roundtrip(r), start=at(2, 12.0), sun=False, step=True)
    r2.to(at(2, 12.5))
    assert r2.status()["state"] == "idle" and r2.status()["step"]["result"] == "timeout"
    r2.to(at(5, 0.0))
    assert r2.status()["state"] == "idle"  # no new request while STEP stays true


def test_old_retain_format_without_request_fields() -> None:
    r = Rig(start=at(0, 22.0), sun=False)
    r.set(t=20.0, st=True)
    r.to(at(0, 22.5))
    state = _roundtrip(r)
    del state["step_want"], state["step_done"]
    state["step"] = ["idle", 0.0]
    r2 = Rig(state=state, start=at(1, 12.0), sun=False, step=True)
    assert r2.status()["state"] == "wait"
    assert r2.block.step_want == pytest.approx(at(1, 12.0), abs=2.0)


# ------------------------------------------------------------------ partial validity (OK_FLOOR)


def _big_step() -> tuple[Rig, Room]:
    r, room = new_room({"step_start": "01:00", "step_h": 5.0, "step_max_rise_k": 3.0})
    room.run(at(0, 22.5))
    r.set(st=True)
    room.run(at(1, 14.0))
    return r, room


def test_identified_step_gives_ok_floor_but_not_ok() -> None:
    r, _ = _big_step()
    st = r.status()
    fit = st["step"]["fit"]
    assert fit["ok"] is True, fit
    assert (
        fit["lo"] - 1e-3 <= fit["tau_floor_h"] <= fit["hi"] + 1e-3 and fit["hi"] / fit["lo"] <= 2.0
    )
    assert abs(fit["tau_floor_h"] - 2.5) <= 0.5
    assert r.out("OK_FLOOR") is True and r.out("OK") is False
    assert r.out("TAU_FLOOR") == pytest.approx(fit["tau_floor_h"])
    assert r.out("TAU") == 60.0
    m = r.out("MODEL")
    assert isinstance(m, dict) and m["floor_ok"] is True and m["ok"] is False
    assert m["tau_floor"] == pytest.approx(fit["tau_floor_h"], abs=1e-3)
    assert r.status()["seed_floor"] == pytest.approx(fit["tau_floor_h"])


def test_ok_floor_survives_restart_and_a_later_step_request() -> None:
    r, _ = _big_step()
    tf = r.out("TAU_FLOOR")
    state = _roundtrip(r)
    r2 = Rig(state=state, start=at(1, 14.0), sun=False)
    assert r2.out("OK_FLOOR") is True and r2.out("TAU_FLOOR") == tf and r2.out("OK") is False
    # derived from the retained step fit when the field is missing (older state)
    del state["floor_step"]
    r3 = Rig(state=state, start=at(1, 14.0), sun=False)
    assert r3.out("OK_FLOOR") is True and r3.out("TAU_FLOOR") == tf
    # the step info is replaced by a new request: the floor lag stays
    state = _roundtrip(r2)
    assert state["floor_step"]["tau_floor_h"] == tf


def test_old_state_without_identified_fit_is_not_floor_ok() -> None:
    r, _ = _big_step()
    state = _roundtrip(r)
    del state["floor_step"]
    state["step_info"]["fit"] = {"tau_floor_h": 8.98, "tau_h": None, "rmse": 0.031, "n": 17}
    state["seed_floor"] = 8.98
    r2 = Rig(state=state, start=at(1, 14.0), sun=False)
    assert r2.out("OK_FLOOR") is False and r2.out("TAU_FLOOR") == 1.5
    assert r2.block.seed_floor is None  # beyond the grid / not identified: ignored
    # an old seed inside the grid without a verified step fit is not trusted either
    state["seed_floor"] = 2.0
    assert Rig(state=state, start=at(1, 14.0), sun=False).block.seed_floor is None


def test_eval_h_param() -> None:
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert ThermalId.params["eval_h"] == "6,12"
    assert ThermalId.check_params({}) == []
    assert ThermalId.check_params({"eval_h": "24"}) == []
    assert ThermalId.check_params({"eval_h": " 6 , 12 "}) == []
    for bad in ("", "x", "0.5", "49", "6,x", None):
        assert ThermalId.check_params({"eval_h": bad}), bad
    r = Rig({"eval_h": "3,9"})
    assert r.block._horizons() == (3.0, 9.0)


# ------------------------------------------------------------------ WINDOW (schedule input)


def new_win(
    params: dict[str, Any] | None = None, w: bool | None = False, o: Any = 3.0
) -> tuple[Rig, Room]:
    r = Rig(params, start=at(0, 5.0), sun=False, window=True)
    r.set(t=20.0, w=w)
    room = Room(r, tau_floor=2.5)
    room.run(at(0, 8.0), o=o)  # three hours of history
    return r, room


def _alt_out(now: float) -> float:
    """Outdoor temperature jumping by 4 K every quarter: never quiet."""
    return 3.0 + 4.0 * (math.floor(now / Q) % 2)


def test_window_unwired_is_unchanged() -> None:
    # the other tests run without WINDOW; here the input exists but is not wired
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert "WINDOW" in ThermalId.inputs
    r = Rig({"step_start": "01:00"}, start=at(0, 22.0), sun=False)
    r.set(t=20.0, st=True)
    Room(r).run(at(1, 0.5))
    assert r.status()["state"] == "wait"  # waits for the night window as before
    assert "WINDOW" not in r.block.wired_inputs


def test_window_alone_never_requests_a_test() -> None:
    r, room = new_win({"step_auto": False})
    r.set(w=True)
    room.run(at(0, 20.0))
    assert r.status()["state"] == "idle"
    assert r.status()["step"] == {"plan_h": 2.0, "at_max": False}  # nothing was requested
    assert not [1 for _, _, a in room.log if a]


def test_window_gives_the_allowed_time_for_a_step_request() -> None:
    r, room = new_win({"step_start": "01:00", "step_window_h": 1.0})
    r.set(st=True)  # a pulse outside the window is kept
    room.run(at(0, 8.5))
    r.set(st=False)
    room.run(at(0, 12.0))
    assert r.status()["state"] == "wait"  # the allowed time replaces step_start / step_window_h
    r.set(w=True)  # 12:00
    room.run(at(0, 12.4))
    st = r.status()
    assert st["state"] == "heat" and st["step"]["t0"] == pytest.approx(at(0, 12.25), abs=2.0)
    room.run(at(0, 20.0))
    assert r.status()["step"]["result"] == "done"


def test_window_waits_for_quiet_conditions_while_true() -> None:
    r, room = new_win(o=_alt_out)
    r.set(st=True, w=True)
    room.run(at(0, 14.0), o=_alt_out)
    assert r.status()["state"] == "wait"
    room.run(at(0, 17.0), o=3.0)
    assert r.status()["state"] in ("heat", "cool")


def test_window_closing_cancels_a_request_that_saw_the_window() -> None:
    r, room = new_win(o=_alt_out)
    r.set(st=True, w=True)
    room.run(at(0, 10.0), o=_alt_out)
    assert r.status()["state"] == "wait"
    r.set(w=False)
    room.run(at(0, 10.5), o=3.0)
    st = r.status()
    assert st["state"] == "idle"
    assert st["step"]["result"] == "timeout" and st["step"]["reason"] == "window"
    room.run(at(0, 14.0), o=3.0)  # nothing starts later, also not in a later event
    r.set(w=True)
    room.run(at(0, 18.0), o=3.0)
    assert r.status()["state"] == "idle" and not [1 for _, _, a in room.log if a]
    r.set(st=False)  # a new STEP on-phase requests again
    room.run(at(0, 19.0))
    r.set(st=True)
    room.run(at(0, 20.0))
    assert r.status()["state"] in ("heat", "cool")


def test_window_false_does_not_stop_a_running_test() -> None:
    r, room = new_win()
    r.set(st=True, w=True)
    room.run(at(0, 9.0))
    assert r.status()["state"] == "heat"
    r.set(w=False)
    room.run(at(0, 9.75))
    assert r.status()["state"] == "heat" and r.out("STEP_ACTIVE") is True
    room.run(at(0, 20.0))
    assert r.status()["step"]["result"] == "done"
    assert r.block.step_last is not None


def test_calendar_on_step_and_window_gives_one_test_per_event() -> None:
    r, room = new_win()
    r.set(st=True, w=True)  # the event starts
    room.run(at(0, 20.0))
    assert r.status()["step"]["result"] == "done"
    n = len([1 for _, _, a in room.log if a])
    room.run(at(1, 6.0))  # still the same event: no second test
    assert len([1 for _, _, a in room.log if a]) == n and r.status()["state"] == "idle"
    r.set(st=False, w=False)
    room.run(at(1, 8.0))
    r.set(st=True, w=True)  # the next event
    room.run(at(1, 9.0))
    assert r.status()["state"] in ("heat", "wait")


def _auto(extra: dict[str, Any] | None = None, **kw: Any) -> tuple[Rig, Room]:
    return new_win({"step_auto": True, **(extra or {})}, **kw)


def test_auto_request_when_window_opens_and_floor_lag_unknown() -> None:
    r, room = _auto()
    room.run(at(0, 9.0))
    assert r.status()["state"] == "idle"
    r.set(w=True)
    room.run(at(0, 9.6))
    st = r.status()
    assert st["state"] == "heat" and st["step"]["t0"] > at(0, 9.0)
    room.run(at(0, 20.0))
    assert r.status()["step"]["result"] == "done"
    assert r.block.step_last is not None


def test_auto_request_waits_for_quiet_and_is_cancelled_when_the_window_closes() -> None:
    r, room = _auto(o=_alt_out)
    r.set(w=True)
    room.run(at(0, 10.0), o=_alt_out)
    assert r.status()["state"] == "wait" and r.status()["step"]["auto"] is True
    # step_request_d does not apply: it waits as long as the window is open
    room.run(at(5, 10.0), o=_alt_out)
    assert r.status()["state"] == "wait"
    r.set(w=False)
    room.run(at(5, 11.0), o=3.0)
    assert r.status()["step"]["reason"] == "window" and r.status()["state"] == "idle"


def test_auto_respects_step_auto_days_and_identification() -> None:
    r, room = _auto({"step_auto_days": 3.0})
    r.block.step_last = at(-1, 0.0)  # 1.5 days ago
    r.set(w=True)
    room.run(at(0, 12.0))
    assert r.status()["state"] == "idle"
    r.set(w=False)
    room.run(at(2, 0.0))
    r.set(w=True)  # more than 3 days after the last test start
    room.run(at(2, 2.0))
    assert r.status()["state"] != "idle"
    # identified floor lag: no more automatic tests
    r2, room2 = _auto()
    r2.block.floor_step = {"ok": True, "tau_floor_h": 2.0}
    r2.set(w=True)
    room2.run(at(1, 12.0))
    assert r2.status()["state"] == "idle" and "result" not in r2.status()["step"]
    # step_auto false: window alone requests nothing
    r3, room3 = new_win({"step_auto": False})
    r3.set(w=True)
    room3.run(at(1, 12.0))
    assert r3.status()["state"] == "idle"


def test_step_auto_days_is_validated() -> None:
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert ThermalId.params["step_auto_days"] == 7.0
    assert ThermalId.check_params({"step_auto_days": 0.5}) != []
    assert ThermalId.check_params({"step_auto_days": 91}) != []
    assert ThermalId.check_params({"step_auto_days": 7}) == []


def test_window_unwired_auto_is_unchanged() -> None:
    r = Rig({"step_auto": True, "step_start": "01:00"}, start=at(0, 22.0), sun=False)
    r.set(t=20.0)
    Room(r).run(at(1, 0.5))
    assert r.status()["state"] == "wait" and r.status()["step"]["auto"] is True
    assert "WINDOW" not in r.block.wired_inputs


def test_window_unknown_is_no_window_and_no_edge() -> None:
    r, room = _auto(w=None, o=_alt_out)
    room.run(at(0, 12.0))
    assert r.status()["state"] == "idle"  # unknown: nothing starts, no edge
    r.set(w=True)  # unknown -> true is the opening edge
    room.run(at(0, 10.5), o=_alt_out)
    assert r.status()["state"] == "wait"
    r.set(w=None)  # calendar unavailable: the request is kept, nothing starts
    room.run(at(0, 14.0), o=3.0)
    assert r.status()["state"] == "wait"
    r.set(w=True)  # unknown -> true is no new edge
    room.run(at(0, 16.0), o=3.0)
    assert r.status()["state"] in ("heat", "cool", "idle")
    assert r.block.win_last is True


def test_window_restart_keeps_request_and_last_test() -> None:
    p: dict[str, Any] = {"step_auto": True}
    r, room = new_win(p, o=_alt_out)
    r.set(w=True)
    room.run(at(0, 10.0), o=_alt_out)
    assert r.status()["state"] == "wait"
    r2 = Rig(p, state=_roundtrip(r), start=r.clock.now(), sun=False, window=True)
    r2.set(t=20.0, w=True)
    Room(r2).run(r.clock.now() + 4 * H, o=3.0)  # the restart left a gap: 3 h trend history
    assert r2.status()["state"] in ("heat", "cool")
    # a finished test is not repeated in the same window after a restart
    r3, room3 = new_win(p)
    r3.set(w=True)
    room3.run(at(0, 20.0))
    assert r3.status()["step"]["result"] == "done"
    r4 = Rig(p, state=_roundtrip(r3), start=r3.clock.now(), sun=False, window=True)
    r4.set(t=20.0, w=True)
    Room(r4).run(at(1, 6.0))
    assert r4.status()["state"] == "idle" and r4.block.step_last == r3.block.step_last
    # a restart-aborted test does not count as the last test
    r5, room5 = new_win(p)
    r5.set(w=True)
    room5.run(at(0, 9.0))
    assert r5.status()["state"] == "heat"
    r6 = Rig(p, state=_roundtrip(r5), start=r5.clock.now() + 60, sun=False, window=True)
    assert r6.block.step_last is None and r6.status()["step"]["reason"] == "restart"


def test_old_state_loads_and_derives_the_last_test_start() -> None:
    r, room = new_win({"step_auto": False})
    r.set(st=True, w=True)
    room.run(at(0, 20.0))
    state = _roundtrip(r)
    t0 = r.status()["step"]["t0"]
    state["win_done"], state["win_last"] = True, True  # fields of 52b48fb
    del state["step_last"]
    r2 = Rig(state=state, start=at(0, 21.0), sun=False, window=True)
    assert r2.block.step_last == t0 and r2.block.win_last is True
    state2 = dict(state)
    state2.pop("win_last")
    r3 = Rig(state=state2, start=at(0, 21.0), sun=False, window=True)
    assert r3.block.win_last is None


# ------------------------------------------------------------------ refit of an older step result


def _old_format_state() -> tuple[Any, float]:
    r = Rig(
        {"step_start": "01:00", "step_h": 5.0, "step_max_rise_k": 3.0},
        start=at(-1, 0.0),
        sun=False,
    )
    r.set(t=20.0)
    room = Room(r, tau_floor=2.5)
    room.run(at(0, 22.5))
    r.set(st=True)
    room.run(at(1, 14.0))
    assert r.status()["step"]["result"] == "done"
    state = _roundtrip(r)
    del state["step_info"]["fit"]["ok"]
    state["floor_step"] = None
    return state, r.clock.now()


def test_old_step_result_is_refitted_once_after_start() -> None:
    state, now = _old_format_state()
    assert "ok" not in state["step_info"]["fit"]
    r = Rig(state=state, start=now, sun=False)
    fit = r.status()["step"]["fit"]
    assert "ok" in fit  # evaluated with the current rules
    assert r.status()["step"]["result"] == "done" and r.status()["step"]["t0"] == pytest.approx(
        state["step_info"]["t0"]
    )
    # the next restart does not evaluate it again
    r2 = Rig(state=_roundtrip(r), start=now, sun=False)
    assert r2.block._pending_step is None
    assert r2.status()["step"]["fit"] == fit


def test_old_step_result_pending_job_is_built_from_t0_and_t() -> None:
    state, now = _old_format_state()
    jobs: list[Any] = []
    r = Rig(state=state, start=now, sun=False, compute=lambda bid, fn, done: jobs.append(fn))
    assert len(jobs) == 1 and r.status()["fitting"] is True
    r.block._pending_step = None  # consumed by the job; rebuild to look at it
    r.block._restore_step_refit()
    ps = r.block._pending_step
    assert ps is not None
    si = state["step_info"]
    n = round((si["t"] - r.block.t0) / Q) - round((si["t0"] - 16 * H - r.block.t0) / Q)
    assert len(ps["cols"][0]) == n and ps["start"] == 15 * 4


def test_old_step_result_not_covered_by_the_buffer_is_left_alone() -> None:
    state, now = _old_format_state()
    state["step_info"]["t0"] -= 40 * 86400.0
    r = Rig(state=state, start=now, sun=False)
    assert "ok" not in r.status()["step"]["fit"]
    assert r.block._pending_step is None


# ------------------------------------------------------------------ longer heating after a small rise

SMALL = {"step_valve": 20.0, "step_max_rise_k": 3.0}


def _run_test(r: Rig, room: Room, day: int) -> dict[str, Any]:
    """One STEP request in the evening of ``day``; returns the finished step status."""
    r.set(st=False)
    room.run(at(day, 20.0))
    r.set(st=True)
    room.run(at(day, 22.5))
    room.run(at(day + 1, 14.0))
    st = r.status()["step"]
    assert st["result"] == "done"
    return st


def test_small_rise_extends_the_next_test_by_an_hour_up_to_the_maximum() -> None:
    r, room = new_room(SMALL)
    assert r.status()["step"]["plan_h"] == 2.0 and r.status()["step"]["at_max"] is False
    plans = []
    for day in range(5):
        st = _run_test(r, room, day)
        plans.append((st["test_h"], st["heat_h"], st["fit"]["reason"]))
    assert [p[0] for p in plans] == [2.0, 3.0, 4.0, 5.0, 5.0]
    assert [p[1] for p in plans] == [2.0, 3.0, 4.0, 5.0, 5.0]
    assert all(p[2] == "rise_small" for p in plans)
    s = r.status()["step"]
    assert s["plan_h"] == 5.0 and s["at_max"] is True
    assert r.block.step_add == 3.0


def test_running_test_shows_its_planned_hours_and_step_h_max_is_the_cap() -> None:
    r, room = new_room({**SMALL, "step_h_max": 3.0})
    _run_test(r, room, 0)
    _run_test(r, room, 1)
    assert r.status()["step"]["plan_h"] == 3.0
    _run_test(r, room, 2)
    assert r.status()["step"]["at_max"] is True and r.status()["step"]["plan_h"] == 3.0
    r.set(st=False)
    room.run(at(3, 20.0))
    r.set(st=True)
    room.run(at(4, 1.5))
    assert r.status()["state"] == "heat" and r.status()["step"]["plan_h"] == 3.0
    assert r.status()["step"]["result"] == "running"


def test_other_reasons_and_aborts_keep_the_duration() -> None:
    r, _ = new_room(SMALL)
    b = r.block
    b.step_add = 1.0
    for reason in ("edge", "unbounded", "wide"):
        b._count_step({"t0": 100.0 + len(reason)}, {"ok": False, "reason": reason})
    b._count_step({"t0": 7.0}, None)
    assert b.step_add == 1.0
    for reason in ("too_cold", "no_data", "disabled"):
        b._abort(1000.0, reason)
    assert b.step_add == 1.0


def test_overshoot_takes_an_hour_back_never_below_step_h() -> None:
    r, _ = new_room(SMALL)
    b = r.block
    b.step_add = 2.0
    b._abort(1000.0, "overshoot")
    assert b.step_add == 1.0 and b._planned_h() == 3.0
    b._abort(1001.0, "overshoot")
    b._abort(1002.0, "overshoot")
    assert b.step_add == 0.0 and b._planned_h() == 2.0


def test_identified_step_resets_to_step_h() -> None:
    r, _ = new_room(SMALL)
    b = r.block
    b.step_add, b.step_at_max = 3.0, True
    b._count_step({"t0": 500.0}, {"ok": True})
    assert b.step_add == 0.0 and b.step_at_max is False
    assert r.status()["step"]["plan_h"] == 2.0


def test_changing_step_h_or_step_valve_resets_the_extension() -> None:
    for key, val in (("step_h", 1.5), ("step_valve", 80.0)):
        r, room = new_room(SMALL)
        _run_test(r, room, 0)
        assert r.block.step_add == 1.0
        r.block.p[key] = val
        room.run(r.clock.now() + 2 * Q)
        assert r.block.step_add == 0.0 and r.block.step_at_max is False


def test_extension_is_retained_and_counted_once_per_test() -> None:
    r, room = new_room(SMALL)
    _run_test(r, room, 0)
    state = _roundtrip(r)
    assert state["step_ext"][0] == 1.0
    r2 = Rig(SMALL, state=state, start=r.clock.now(), sun=False)
    assert r2.block.step_add == 1.0 and r2.status()["step"]["plan_h"] == 3.0
    t0 = r2.block.step_info["t0"]
    r2.block._count_step({"t0": t0}, {"ok": False, "reason": "rise_small"})  # same test again
    assert r2.block.step_add == 1.0
    r3 = Rig(SMALL, state=_roundtrip(r2), start=r.clock.now(), sun=False)
    assert r3.block.step_add == 1.0


def test_test_at_another_valve_level_adds_nothing() -> None:
    r, _ = new_room(SMALL)
    r.block._count_step({"t0": 5.0, "valve": 100.0}, {"ok": False, "reason": "rise_small"})
    assert r.block.step_add == 0.0


def test_older_state_derives_the_extension_once() -> None:
    r, room = new_room(SMALL)
    _run_test(r, room, 0)
    # state with a fit that already carries ok, from before the extension existed
    s1 = _roundtrip(r)
    del s1["step_ext"]
    r1 = Rig(SMALL, state=s1, start=r.clock.now(), sun=False)
    assert r1.block.step_add == 1.0
    assert Rig(SMALL, state=_roundtrip(r1), start=r.clock.now(), sun=False).block.step_add == 1.0
    # state with a fit without ok: the refit path evaluates it and counts it once (the buffer
    # must cover the test: 16 h before it)
    r = Rig(SMALL, start=at(-1, 0.0), sun=False)
    r.set(t=20.0)
    room = Room(r)
    room.run(at(0, 20.0))
    _run_test(r, room, 0)
    s2 = _roundtrip(r)
    del s2["step_ext"]
    del s2["step_info"]["fit"]["ok"]
    r2 = Rig(SMALL, state=s2, start=r.clock.now(), sun=False)
    assert r2.block.step_info["fit"]["reason"] == "rise_small"
    assert r2.block.step_add == 1.0 and r2.status()["step"]["plan_h"] == 3.0
    assert Rig(SMALL, state=_roundtrip(r2), start=r.clock.now(), sun=False).block.step_add == 1.0


def test_extended_duration_applies_to_automatic_requests_too() -> None:
    r = Rig({**SMALL, "step_auto": True}, start=at(0, 19.0), sun=False)
    r.set(t=20.0)
    r.block.step_add = 2.0
    room = Room(r)
    room.run(at(0, 22.0))
    room.run(at(1, 3.0))
    assert r.status()["state"] == "heat" and r.status()["step"]["plan_h"] == 4.0
    room.run(at(1, 3.75))
    assert r.status()["state"] == "heat"
    room.run(at(1, 4.5))
    assert r.status()["state"] == "cool"


def test_step_h_max_is_validated() -> None:
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert ThermalId.params["step_h_max"] == 5.0
    assert ThermalId.check_params({"step_h_max": 0.1}) != []
    assert ThermalId.check_params({"step_h_max": 13}) != []
    assert ThermalId.check_params({"step_h": 3.0, "step_h_max": 2.0}) != []
    assert ThermalId.check_params({"step_h": 3.0, "step_h_max": 3.0}) == []
    assert ThermalId.check_params({"step_h": 8.0}) == []  # an older plan with a long step_h


# ------------------------------------------------------------------ trend check, blocked reason


def _drive(r: Rig, until: float, temp: Any, out: Any = 3.0) -> None:
    """Quarter by quarter: room temperature ``temp(now)``, outdoor ``out`` (value or function)."""
    while r.clock.now() < until - 1.0:
        now = r.clock.now()
        r.set(t=temp(now), o=out(now) if callable(out) else out, v=0.0, s=0.0)
        r.to(math.floor(now / Q) * Q + Q + 0.5)


# the live series: a room that cooled steadily before the start at 22:00
LIVE = [(18.88, 22.3), (19.33, 22.1), (19.85, 22.0), (21.07, 21.9), (21.48, 21.8), (22.0, 21.7)]


def _live(now: float) -> float:
    h = (now - at(0, 0.0)) / H
    return [v for t, v in LIVE if t <= h][-1] if h >= LIVE[0][0] else LIVE[0][1]


def test_trend_blocks_a_room_that_is_still_cooling_steadily() -> None:
    r = Rig({"step_start": "22:00", "step_window_h": 3.0}, start=at(0, 17.0), sun=False)
    r.set(st=True)
    _drive(r, at(0, 22.0) + 60.0, _live)
    # the 1 h check alone lets it through: 21.9 ... 21.7 is within +-0.3 K
    ts = [v for v in r.block.c_t[-4:] if v is not None]
    assert max([*ts, 21.7]) - min([*ts, 21.7]) <= 0.6
    assert r.status()["state"] == "wait"
    assert r.status()["step"]["blocked"] == "trend"
    _drive(r, at(0, 22.75), lambda now: 21.7)
    assert r.status()["state"] == "wait" and r.status()["step"]["blocked"] == "trend"
    # constant values: the slope fades and the test starts later, not at 22:00
    _drive(r, at(1, 1.5), lambda now: 21.7)
    assert r.status()["state"] == "heat" and r.status()["step"]["t0"] > at(0, 22.5)


def test_single_sensor_step_in_three_hours_passes_the_trend_check() -> None:
    for step_at in (0.5, 1.0, 1.5, 2.0, 2.5):
        r = Rig({"step_start": "03:00", "step_window_h": 1.0}, start=at(0, 0.0), sun=False)
        r.set(st=True)
        t_step = at(0, step_at)
        _drive(r, at(0, 3.0) + 60.0, lambda now, ts=t_step: 20.0 if now < ts else 20.1)
        assert r.status()["state"] == "heat", step_at


def test_trend_params_and_slope_limit() -> None:
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert ThermalId.check_params({}) == []
    for key, bad in (("trend_h", 0.5), ("trend_h", 13), ("trend_k_h", 0.005), ("trend_k_h", 1.5)):
        assert ThermalId.check_params({key: bad}), (key, bad)
    # 0.3 K over 3 h = 0.1 K/h: blocked at the default 0.05, passes with 0.12
    for k, state in ((0.05, "wait"), (0.12, "heat")):
        r = Rig(
            {"step_start": "03:00", "step_window_h": 1.0, "trend_k_h": k},
            start=at(0, 0.0),
            sun=False,
        )
        r.set(st=True)
        _drive(r, at(0, 3.0) + 60.0, lambda now: 20.3 - 0.1 * (now - at(0, 0.0)) / H)
        assert r.status()["state"] == state, k
    # a shorter span ignores the older cooling
    r = Rig(
        {"step_start": "03:00", "step_window_h": 1.0, "trend_h": 1.0}, start=at(0, 0.0), sun=False
    )
    r.set(st=True)
    _drive(
        r,
        at(0, 3.0) + 60.0,
        lambda now: 20.3 - 0.1 * (now - at(0, 0.0)) / H if now < at(0, 2.0) else 20.1,
    )
    assert r.status()["state"] == "heat"


def test_missing_history_is_not_quiet_for_the_trend() -> None:
    r = Rig({"step_start": "03:00", "step_window_h": 3.0}, start=at(0, 1.5), sun=False)
    r.set(st=True)
    _drive(r, at(0, 3.0) + 60.0, lambda now: 20.0)  # only 1.5 h of samples
    assert r.status()["state"] == "wait" and r.status()["step"]["blocked"] == "no_data"
    _drive(r, at(0, 4.6), lambda now: 20.0)
    assert r.status()["state"] == "heat"  # 3 h of samples are there at 04:30


def test_blocked_reason_window_unquiet_outdoor_and_kept_at_timeout() -> None:
    r = Rig(
        {"step_start": "03:00", "step_window_h": 20.0, "step_request_d": 0.9},
        start=at(0, 0.0),
        sun=False,
    )
    r.set(st=True)
    _drive(r, at(0, 2.0), lambda now: 20.0)
    assert r.status()["step"]["blocked"] == "window"
    # outdoor jumps while the room is quiet
    _drive(r, at(0, 5.0), lambda now: 20.0, _alt_out)
    assert r.status()["state"] == "wait" and r.status()["step"]["blocked"] == "outdoor"
    # the room moves more than quiet_k within the hour
    _drive(r, at(0, 5.5), lambda now: 20.0 + 1.0 * (math.floor(now / Q) % 2))
    assert r.status()["step"]["blocked"] == "unquiet"
    # the request expires after 0.9 d (inside the window) and keeps the last reason
    _drive(r, at(0, 22.0), lambda now: 20.0 + 1.0 * (math.floor(now / Q) % 2))
    st = r.status()["step"]
    assert st["result"] == "timeout" and st["blocked"] == "unquiet"


def test_window_cancel_keeps_the_last_blocked_reason() -> None:
    r, room = new_win({"step_auto": False}, w=True, o=_alt_out)
    r.set(st=True)
    room.run(at(0, 8.5), o=_alt_out)
    assert r.status()["step"]["blocked"] == "outdoor"
    r.set(w=False)
    room.run(at(0, 9.0), o=_alt_out)
    st = r.status()["step"]
    assert st["result"] == "timeout" and st["reason"] == "window" and st["blocked"] == "outdoor"
    # a running test has no blocked reason
    r2, room2 = new_win(w=True)
    r2.set(st=True)
    room2.run(at(0, 9.0))
    assert r2.status()["state"] == "heat" and "blocked" not in r2.status()["step"]


def test_empty_step_setpoint_is_not_invalid() -> None:
    """SP_STEP only has a value during a radiator step test: its None must not mark the block."""
    from custom_components.yaac.blocks.energy_thermal_id import ThermalId

    assert "SP_STEP" in ThermalId.status_ignore
    assert ThermalId.status_ignore <= set(ThermalId.outputs)
