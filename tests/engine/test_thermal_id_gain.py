"""THERMAL_ID: optional GAIN input (internal heat gain, K per kW) with FakeClock."""

from __future__ import annotations

import json
import random
from typing import Any

import pytest

from custom_components.yaac.engine import thermal as th
from custom_components.yaac.engine import thermal_id as ti

from .test_thermal_id_block import START, Q, Rig, site, synth  # noqa: F401

K_G = 3.0  # K per kW


def synth_gain(days: int, seed: int = 4) -> tuple[list[float], ...]:
    """Room with little valve heating and a PC of 0 / 400 W in random multi-hour blocks."""
    rnd = random.Random(seed)
    _, to, sun, _ = synth(days)
    n = days * 96
    u: list[float] = []
    gain: list[float] = []
    lvl, hold = 0.0, 0
    pc, phold = 0.0, 0
    for _ in range(n):
        if hold <= 0:
            lvl = rnd.choice([0, 0, 0, 0.1, 0.2])
            hold = int(rnd.uniform(1, 6) / 0.25)
        if phold <= 0:
            pc = rnd.choice([0.0, 400.0])
            phold = int(rnd.uniform(2, 10) / 0.25)
        hold -= 1
        phold -= 1
        u.append(lvl)
        gain.append(pc)
    b = th.Building(60.0, 6.0, 0.004, 1.5, 1.0, 2.3, K_G)
    sim = th.simulate(b, 20.0, to, sun, u, 0.25, u_f0=u[0], gain_kw=[g / 1000 for g in gain])
    temp = [v + rnd.gauss(0, 0.02) for v in sim]
    return temp, to, sun, u, gain


def feed_g(rig: Rig, data: tuple[list[float], ...], with_gain: bool) -> None:
    temp, to, sun, u, gain = data
    rig.to(rig.clock.now() + 0.5)
    rig.set(t=temp[0])
    for k in range(len(u)):
        rig.set(o=to[k], s=sun[k], v=u[k] * 100.0)
        if with_gain:
            rig.set(g=gain[k])
        rig.set(t=temp[k + 1] if k + 1 < len(temp) else temp[k])
        rig.to(START + (k + 1) * Q + 0.5)


@pytest.fixture(scope="module")
def runs() -> dict[str, Rig]:
    data = synth_gain(28)
    out = {}
    for name, wired in (("with", True), ("without", False)):
        r = Rig({"min_days": 27.0}, gain=wired)
        feed_g(r, data, wired)
        out[name] = r
    return out


def test_gain_fit_is_accepted_and_recovers_k_g(runs: dict[str, Rig]) -> None:
    r = runs["with"]
    assert r.out("OK") is True
    m = r.out("MODEL")
    assert isinstance(m, dict) and m["gain_used"] is True and m["ok"] is True
    assert m["k_g"] == pytest.approx(K_G, rel=0.15)
    assert r.status()["fit"]["gain_used"] is True


def test_without_gain_the_same_data_fit_worse(runs: dict[str, Rig]) -> None:
    w, wo = runs["with"].status()["fit"], runs["without"].status()["fit"]
    assert wo["gain_used"] is False
    assert wo["horizons"]["12"][0] > 3 * w["horizons"]["12"][0]
    assert runs["without"].out("MODEL")["k_g"] == 0.0  # type: ignore[index]


def test_retain_round_trip_with_gain(runs: dict[str, Rig]) -> None:
    src = runs["with"]
    state = json.loads(json.dumps(src.block.get_state()))
    r = Rig(state=state, start=src.clock.now(), gain=True)
    assert r.block.c_gain == src.block.c_gain
    assert r.out("MODEL") == src.out("MODEL")


def test_old_state_without_gain_column_restores_with_none(runs: dict[str, Rig]) -> None:
    src = runs["without"]
    state = json.loads(json.dumps(src.block.get_state()))
    for key in ("gain", "k_g", "gain_used"):
        state.pop(key, None)
    r = Rig(state=state, start=src.clock.now())
    assert len(r.block.c_gain) == len(r.block.c_t) == 28 * 96
    assert set(r.block.c_gain) == {None}
    m = r.out("MODEL")
    assert isinstance(m, dict) and m["k_g"] == 0.0 and m["gain_used"] is False
    assert r.out("OK") is True


def test_unwired_gain_column_is_empty_and_not_used() -> None:
    temp, to, sun, u = synth(8)
    r = Rig({"min_days": 7.0})
    feed_g(r, (temp, to, sun, u, [0.0] * len(u)), False)
    assert set(r.block.c_gain) == {None}
    assert r.status()["fit"]["gain_used"] is False


def test_constant_or_sparse_gain_is_not_fitted() -> None:
    temp, to, sun, u = synth(8)
    r = Rig({"min_days": 7.0}, gain=True)
    feed_g(r, (temp, to, sun, u, [150.0] * len(u)), True)  # constant: no variation
    assert r.status()["fit"]["gain_used"] is False


def test_unwired_fit_is_bit_identical_to_the_engine_without_gain_data() -> None:
    temp, to, sun, u = synth(14, noise=0.02)
    kw: dict[str, Any] = {"step_h": 0.25, "warm_h": ti.ROOM_WARM_H}
    a = ti.fit_room(ti.IdData(temp[:-1], to, sun, u, **kw))
    b = ti.fit_room(ti.IdData(temp[:-1], to, sun, u, gain=None, **kw))
    assert a.building == b.building and a.validation == b.validation
    assert a.building is not None and a.building.k_g == 0.0
    assert "k_g" not in a.building.to_dict()
