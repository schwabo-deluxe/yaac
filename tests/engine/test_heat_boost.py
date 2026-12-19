"""HEAT_BOOST: setpoint-step valve boost sized from the room model (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

MIN = 60.0
# rate = 60 * tau / k_h = 60 * 60 / 17 = 211.8 min/K
MODEL = {"ok": True, "tau": 60.0, "k_h": 17.0, "tau_floor": 2.8, "k_0": 2.0, "k_s": 0.01}


def rig(params: dict[str, Any] | None = None, model: Any = MODEL, **start: Any) -> Rig:
    blocks: list[Any] = [
        ("u", "IN_REAL"),
        ("sp", "IN_REAL"),
        ("t", "IN_REAL"),
        ("win", "IN_BOOL"),
        ("en", "IN_BOOL"),
        ("b", "HEAT_BOOST", params or {}),
    ]
    wires = [
        "u.OUT>b.IN",
        "sp.OUT>b.SP",
        "t.OUT>b.T_ROOM",
        "win.OUT>b.INHIBIT",
        "en.OUT>b.EN",
    ]
    if model is not None:
        blocks.append(("m", "CONST_DATA", {"value": model}))
        wires.append("m.OUT>b.MODEL")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"en": True, "win": False, "u": 10.0, "sp": 20.0, "t": 20.0, **start})
    return r


def o(r: Rig, port: str) -> Any:
    return r.out("b", port)


def minutes_active(r: Rig, minutes: int) -> int:
    n = 0
    for _ in range(minutes):
        r.clock.advance(MIN)
        n += o(r, "ACTIVE") is True
    return n


def test_no_step_no_boost() -> None:
    r = rig()
    assert o(r, "OUT") == 10.0 and o(r, "ACTIVE") is False and o(r, "HOLD") is False


def test_step_starts_boost_formula_and_clamp() -> None:
    # 0.5 * 211.8 * 1 K / (1 - 0.1) = 117.6 min -> clamped to max_min 90
    r = rig()
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is True and o(r, "OUT") == 100.0 and o(r, "HOLD") is True
    assert o(r, "Y") == 90.0


def test_duration_formula_unclamped() -> None:
    r = rig({"max_min": 300.0})
    r.set(sp=21.0)
    assert abs(o(r, "Y") - 117.6) < 0.2
    on = minutes_active(r, 200)
    assert 117 <= on <= 119
    assert o(r, "ACTIVE") is False and o(r, "OUT") == 10.0


def test_clamp_run_length() -> None:
    r = rig()
    r.set(sp=21.0)
    on = minutes_active(r, 200)
    assert 89 <= on <= 91


def test_hold_stays_after_boost_then_ends() -> None:
    r = rig()
    r.set(sp=21.0)
    minutes_active(r, 95)
    assert o(r, "ACTIVE") is False and o(r, "HOLD") is True  # floor still gives heat off
    r.clock.advance(3 * 3600)  # settle = 2 * 2.8 h
    r.clock.advance(3 * 3600)
    assert o(r, "HOLD") is False


def test_small_step_ignored() -> None:
    r = rig()
    r.set(sp=20.1)  # below step_k 0.2
    assert o(r, "ACTIVE") is False


def test_room_close_to_setpoint_no_boost() -> None:
    r = rig(t=20.8)
    r.set(sp=21.0)  # deficit 0.2 K < min_delta_k 0.3
    assert o(r, "ACTIVE") is False


def test_boost_below_min_min_not_started() -> None:
    r = rig({"share": 0.05})  # 0.05 * 211.8 * 1 / 0.9 = 11.8 min -> ok; deficit smaller
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is True
    r2 = rig({"share": 0.02})  # 4.7 min < min_min 10
    r2.set(sp=21.0)
    assert o(r2, "ACTIVE") is False


def test_inhibit_aborts_and_suppresses() -> None:
    r = rig()
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is True
    r.set(win=True)
    assert o(r, "ACTIVE") is False and o(r, "OUT") == 10.0
    r.set(win=False)
    r.clock.advance(60)
    assert o(r, "ACTIVE") is False  # inhibit_after_s 900
    r.set(sp=22.0)
    assert o(r, "ACTIVE") is False  # still suppressed
    r.clock.advance(900)
    r.set(sp=23.0)
    assert o(r, "ACTIVE") is True


def test_setpoint_back_from_window_is_no_step() -> None:
    r = rig()
    r.set(win=True, sp=15.0, t=19.0)
    r.clock.advance(600)
    r.set(win=False, sp=20.0)
    r.clock.advance(1000)
    assert o(r, "ACTIVE") is False


def test_disabled_en_false() -> None:
    r = rig()
    r.set(en=False)
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is False and o(r, "OUT") == 10.0


def test_no_model_no_boost_by_default() -> None:
    r = rig(model=None)
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is False and o(r, "OUT") == 10.0
    bad = dict(MODEL, ok=False)
    r2 = rig(model=bad)
    r2.set(sp=21.0)
    assert o(r2, "ACTIVE") is False


def test_no_model_fallback_rate() -> None:
    r = rig({"min_per_k": 120.0, "max_min": 300.0}, model=None)
    r.set(sp=21.0)  # 0.5 * 120 / 0.9 = 66.7 min
    assert abs(o(r, "Y") - 66.7) < 0.2
    assert o(r, "ACTIVE") is True


def test_boost_ends_when_room_reached() -> None:
    r = rig()
    r.set(sp=21.0)
    minutes_active(r, 10)
    r.set(t=20.95)
    r.clock.advance(MIN)
    assert o(r, "ACTIVE") is False and o(r, "HOLD") is False


def test_out_follows_higher_pid_output() -> None:
    r = rig({"level": 60.0})
    r.set(sp=21.0, u=80.0)
    assert o(r, "OUT") == 80.0  # max(IN, level)


def test_second_rise_extends_budget() -> None:
    r = rig({"max_min": 300.0})
    r.set(sp=21.0)
    y1 = o(r, "Y")
    minutes_active(r, 30)
    r.set(sp=22.0)
    assert o(r, "Y") > y1 + 50


def test_retain_across_restart() -> None:
    r = rig()
    r.set(sp=21.0)
    minutes_active(r, 20)
    state = r.rt.blocks["b"].get_state()
    assert state["active"] is True and state["given"] > 0
    r2 = rig(sp=21.0)
    r2.rt.blocks["b"].set_state(state)
    assert r2.rt.blocks["b"].active is True
    assert r2.rt.blocks["b"].sp_ref == state["sp_ref"]
    r2.rt.blocks["b"].set_state("garbage")  # ignored
    assert r2.rt.blocks["b"].active is True


def test_pid_hold_freezes_integrator() -> None:
    p = plan(
        [
            ("sp", "IN_REAL"),
            ("pv", "IN_REAL"),
            ("h", "IN_BOOL"),
            ("c", "PID", {"KP": 10, "TI": 100, "cycle_s": 1}),
        ],
        ["sp.OUT>c.SP", "pv.OUT>c.PV", "h.OUT>c.HOLD"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(sp=21.0, pv=20.0, h=False)
    r.clock.advance(100)
    i_free = r.rt.blocks["c"].i
    assert i_free > 0
    r.set(h=True)
    r.clock.advance(100)
    assert r.rt.blocks["c"].i == i_free  # frozen
    assert r.out("c") == 10.0 + i_free  # P still works
    r.set(h=False)
    r.clock.advance(100)
    assert r.rt.blocks["c"].i > i_free


def test_unset_inputs_at_startup_do_not_suppress() -> None:
    p = plan(
        [
            ("u", "IN_REAL"),
            ("sp", "IN_REAL"),
            ("t", "IN_REAL"),
            ("m", "CONST_DATA", {"value": MODEL}),
            ("b", "HEAT_BOOST", {}),
        ],
        ["u.OUT>b.IN", "sp.OUT>b.SP", "t.OUT>b.T_ROOM", "m.OUT>b.MODEL"],
    )
    r = Rig(p)
    r.set(u=10.0, sp=20.0, t=20.0)
    r.set(sp=21.0)
    assert o(r, "ACTIVE") is True
