"""LOAD_SWITCH: delays, minimum times, hysteresis, FORCE/EN, chains, feedback (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.blocks.energy import LoadSwitch
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import Runtime

from .helpers import Rig, plan

FAST = {"on_delay_s": 10, "off_delay_s": 10, "min_on_s": 60, "min_off_s": 60, "hyst_w": 100}


def one(params: dict[str, Any] | None = None, **consts: Any) -> Rig:
    """One load; budget, P_ACT, EN and FORCE wired to IN blocks."""
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("act", "IN_REAL"),
            ("en", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("l", "LOAD_SWITCH", {**FAST, **(params or {}), **consts}),
        ],
        ["bud.OUT>l.BUDGET", "act.OUT>l.P_ACT", "en.OUT>l.EN", "force.OUT>l.FORCE"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(act=0.0, en=True, force=False)
    return r


def q(r: Rig, bid: str = "l") -> Any:
    return r.out(bid, "Q")


def test_on_only_after_the_on_delay_of_continuous_cover() -> None:
    r = one(P=1000)
    r.set(bud=1200.0)
    assert q(r) is False
    r.clock.advance(6)
    r.set(bud=900.0)  # a dip resets the delay
    r.clock.advance(1)
    r.set(bud=1200.0)
    r.clock.advance(9)
    assert q(r) is False
    r.clock.advance(1.01)  # woken by the block at the end of the delay
    assert q(r) is True
    assert r.out("l", "P_ON") == 1000
    assert r.out("l", "REST") == 200


def test_time_before_the_cover_does_not_count() -> None:
    r = one(P=1000)
    r.set(bud=0.0)
    r.clock.advance(3600)
    r.set(bud=1500.0)  # a long dt since the last execution must not switch at once
    assert q(r) is False
    r.clock.advance(10.01)
    assert q(r) is True


def test_off_after_off_delay_and_min_on() -> None:
    r = one(P=1000)
    r.set(bud=1500.0)
    r.clock.advance(10.01)
    assert q(r) is True
    r.set(bud=800.0)  # short by 200 > hyst 100
    r.clock.advance(15)
    assert q(r) is True  # off delay done, but min_on (60 s) not yet
    r.clock.advance(46)
    assert q(r) is False
    assert r.out("l", "P_ON") == 0
    assert r.out("l", "REST") == 800


def test_hysteresis_band_keeps_it_on() -> None:
    r = one(P=1000, min_on_s=0)
    r.set(bud=1500.0)
    r.clock.advance(10.01)
    r.set(bud=950.0)  # short by 50 < hyst 100
    r.clock.advance(100)
    assert q(r) is True
    r.set(bud=890.0)
    r.clock.advance(10.01)
    assert q(r) is False


def test_min_off_blocks_a_restart_also_for_force() -> None:
    r = one(P=1000, min_on_s=0, off_delay_s=0)
    r.set(bud=1500.0)
    r.clock.advance(10.01)
    r.set(bud=0.0)
    assert q(r) is False
    r.set(force=True)
    assert q(r) is False
    r.clock.advance(59)
    assert q(r) is False
    r.clock.advance(1.01)
    assert q(r) is True  # force skips the on delay, not the minimum off time


def test_force_skips_the_on_delay_and_prevents_shedding() -> None:
    r = one(P=1000)
    r.set(bud=0.0, force=True)
    assert q(r) is True
    r.clock.advance(1000)
    assert q(r) is True
    assert r.out("l", "REST") == -1000


def test_en_false_switches_off_at_once_inside_min_on() -> None:
    r = one(P=1000)
    r.set(bud=1500.0)
    r.clock.advance(10.01)
    assert q(r) is True
    r.set(en=False)
    assert q(r) is False
    r.set(en=None)  # invalid EN counts as false
    assert q(r) is False
    r.set(en=True)
    r.clock.advance(59)
    assert q(r) is False  # min off after the EN switch-off
    r.clock.advance(11)
    assert q(r) is True


def test_measured_power_for_rest_and_p_on() -> None:
    r = one(P=2000, measured=True)
    r.set(bud=2500.0)
    r.clock.advance(10.01)
    assert q(r) is True
    r.set(act=0.0)  # the load idles (e.g. thermostat of the device)
    assert r.out("l", "P_ON") == 0
    assert r.out("l", "REST") == 2500
    r.set(bud=100.0)  # 0 W measured: no shortfall, it stays on
    r.clock.advance(200)
    assert q(r) is True
    r.set(act=1800.0)
    assert r.out("l", "P_ON") == 1800
    assert r.out("l", "REST") == 100 - 1800
    r2 = one(P=2000)  # nominal: P_ACT is ignored
    r2.set(bud=2500.0, act=1500.0)
    r2.clock.advance(10.01)
    assert r2.out("l", "P_ON") == 2000


def test_invalid_budget_sheds_after_the_delays_and_never_switches_on() -> None:
    r = one(P=1000)
    r.set(bud=None)
    r.clock.advance(100)
    assert q(r) is False
    assert r.out("l", "REST") is None
    r.set(bud=1500.0)
    r.clock.advance(70)
    assert q(r) is True
    r.set(bud=None)
    r.clock.advance(5)
    assert q(r) is True
    assert r.out("l", "REST") is None
    assert r.out("l", "P_ON") == 1000
    r.clock.advance(60)
    assert q(r) is False


def test_retain_keeps_state_and_minimum_time() -> None:
    r = one(P=1000)
    r.set(bud=1500.0)
    r.clock.advance(10.01)
    r.clock.advance(20)
    r.set(bud=1510.0)  # an execution brings the time in state up to date
    b = r.rt.blocks["l"]
    state = b.get_state()
    assert state["q"] is True and 19 < state["t_state"] < 21
    fresh = LoadSwitch("l", {**FAST, "P": 1000})
    fresh.set_state(state)
    assert fresh.q is True and fresh.t_state == state["t_state"]


def test_no_wake_pending_when_idle() -> None:
    r = one(P=1000)
    r.set(bud=0.0)
    r.clock.advance(1)
    assert "l" not in r.rt._timers
    r.set(bud=1500.0)
    assert "l" in r.rt._timers
    r.clock.advance(10.01)
    assert q(r) is True
    assert "l" not in r.rt._timers


def chain(n: int = 2, **powers: float) -> Rig:
    """``n`` loads chained BUDGET -> REST, timings from one CFG block."""
    blocks: list[Any] = [("bud", "IN_REAL"), ("cfg", "CFG", {"kind": "load", **FAST})]
    wires = []
    src = "bud.OUT"
    for i in range(1, n + 1):
        bid = f"l{i}"
        blocks.append((bid, "LOAD_SWITCH", {"P": powers.get(bid, 1000.0)}))
        blocks.append((f"en{i}", "IN_BOOL"))
        wires += [f"{src}>{bid}.BUDGET", f"cfg.OUT>{bid}.CFG", f"en{i}.OUT>{bid}.EN"]
        src = f"{bid}.REST"
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(**{f"en{i}": True for i in range(1, n + 1)})
    return r


def test_chain_enough_for_both() -> None:
    r = chain(l1=1000, l2=500)
    r.set(bud=1600.0)
    r.clock.advance(10.01)
    assert (q(r, "l1"), q(r, "l2")) == (True, True)
    assert r.out("l2", "REST") == 100


def test_chain_enough_for_one_lower_sheds_higher_stays() -> None:
    r = chain(l1=1000, l2=500)
    r.set(bud=1600.0)
    r.clock.advance(70)
    r.set(bud=1200.0)  # the budget (incl. both loads) drops: l2 sees 200 of 500
    r.clock.advance(70)
    assert (q(r, "l1"), q(r, "l2")) == (True, False)


def test_chain_higher_enabled_later_preempts() -> None:
    r = chain(l1=1000, l2=1000)
    r.set(en1=False)
    r.set(bud=1100.0)
    r.clock.advance(10.01)
    assert (q(r, "l1"), q(r, "l2")) == (False, True)
    r.clock.advance(100)
    r.set(en1=True)
    # l1 waits for its on delay and keeps its power from l2 meanwhile
    assert q(r, "l1") is False
    assert r.out("l1", "REST") == 100
    r.clock.advance(10.01)
    assert q(r, "l1") is True
    assert r.out("l1", "REST") == 100
    assert q(r, "l2") is False  # the lower one shed after its off delay (same length here)


def test_pending_higher_load_keeps_its_power_from_lower_ones() -> None:
    """A budget that ramps up (moving average) must not let the lower loads switch on first and
    be pushed out again when the higher one is ready."""
    r = chain(3, l1=2000, l2=1500, l3=800)
    for b in (0.0, 800.0, 1500.0, 2000.0, 2500.0, 3000.0):
        r.set(bud=b)
        r.clock.advance(3)
    r.clock.advance(60)
    assert (q(r, "l1"), q(r, "l2"), q(r, "l3")) == (True, False, True)
    r.clock.advance(600)
    assert (q(r, "l1"), q(r, "l2"), q(r, "l3")) == (True, False, True)


def test_cfg_kind_and_own_value() -> None:
    r = chain(1)
    assert r.rt.blocks["l1"].cfg({"CFG": r.out("cfg")})["on_delay_s"] == 10
    b = LoadSwitch("x", {"on_delay_s": 3})
    assert b.cfg({"CFG": {"on_delay_s": 50, "min_on_s": 7}}) == {
        "on_delay_s": 3.0,
        "off_delay_s": 60.0,
        "min_on_s": 7.0,
        "min_off_s": 300.0,
        "hyst_w": 100.0,
        "measured": False,
        "invalid_inputs": "safe",
    }


def feedback_plan() -> Plan:
    """Three loads, the meter simulated: GRID = house - pv + sum(P_ON) through a PT1 (2 s),
    the P_ON sum wired back to ALREADY with a delayed wire, as the template does."""
    blocks = [
        {"id": "pv", "type": "IN_REAL"},
        {"id": "house", "type": "IN_REAL"},
        {"id": "net", "type": "SUB", "params": {}},
        {"id": "grid_sum", "type": "ADD", "params": {}},
        {"id": "meter", "type": "PT1", "params": {"T": 2}},
        {"id": "bal", "type": "POWER_BALANCE", "params": {"avg_s": 30, "stale_s": 0}},
        {"id": "cfg", "type": "CFG", "params": {"kind": "load", **FAST}},
        {"id": "a", "type": "LOAD_SWITCH", "params": {"P": 2000}},
        {"id": "b", "type": "LOAD_SWITCH", "params": {"P": 1500}},
        {"id": "c", "type": "LOAD_SWITCH", "params": {"P": 800}},
        {"id": "sum", "type": "ADD", "params": {"n_inputs": 3}},
    ]
    w = [
        (("house", "OUT"), ("net", "IN1")),
        (("pv", "OUT"), ("net", "IN2")),
        (("net", "OUT"), ("grid_sum", "IN1")),
        (("grid_sum", "OUT"), ("meter", "IN")),
        (("meter", "OUT"), ("bal", "GRID")),
        (("bal", "BUDGET"), ("a", "BUDGET")),
        (("a", "REST"), ("b", "BUDGET")),
        (("b", "REST"), ("c", "BUDGET")),
        (("a", "P_ON"), ("sum", "IN1")),
        (("b", "P_ON"), ("sum", "IN2")),
        (("c", "P_ON"), ("sum", "IN3")),
    ]
    wires = [{"from": list(f), "to": list(t)} for f, t in w]
    for x in ("a", "b", "c"):
        wires.append({"from": ["cfg", "OUT"], "to": [x, "CFG"]})
    wires.append({"from": ["sum", "OUT"], "to": ["bal", "ALREADY"], "delay": True})
    # the simulated physics: the loads raise the grid power (also a loop, also delayed)
    wires.append({"from": ["sum", "OUT"], "to": ["grid_sum", "IN2"], "delay": True})
    return Plan.from_dict({"id": "fb", "blocks": blocks, "wires": wires})


def test_three_load_chain_with_delayed_feedback_settles() -> None:
    p = feedback_plan()
    assert validate(p) == []
    clock = FakeClock()
    rt = Runtime(p, clock)
    rt.start()
    rt.set_input("house", 500.0)
    rt.set_input("pv", 500.0)
    clock.advance(120)
    switches: dict[str, list[float]] = {"a": [], "b": [], "c": []}
    last = {k: False for k in switches}

    def step(seconds: float) -> None:
        end = clock.now() + seconds
        while clock.now() < end:
            clock.advance(1)
            for k in switches:
                v = rt.get_output(k, "Q")
                if v != last[k]:
                    switches[k].append(clock.now())
                    last[k] = bool(v)

    rt.set_input("pv", 500.0 + 3000.0)  # 3000 W surplus: a (2000) and c (800) fit, b (1500) not
    step(600)
    assert (last["a"], last["b"], last["c"]) == (True, False, True)
    assert all(len(v) <= 1 for v in switches.values()), switches  # no cycling
    rt.set_input("pv", 500.0 + 4500.0)  # 4500 W: a + b fit; c (800) not any more after b
    step(600)
    assert last["a"] and last["b"]
    rt.set_input("pv", 500.0 + 1000.0)  # 1000 W: a and b shed, the small c fits and runs
    step(600)
    assert (last["a"], last["b"], last["c"]) == (False, False, True)
    assert len(switches["a"]) == 2 and len(switches["b"]) == 2  # on once, off once
    for times in switches.values():
        assert all(t2 - t1 >= 60 - 1e-6 for t1, t2 in zip(times, times[1:], strict=False))


def test_measured_without_wired_p_act_uses_the_nominal_power() -> None:
    """``measured`` with an unwired P_ACT (-1 = not measured) must still shed on a lack of
    budget and count the nominal power."""
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("l", "LOAD_SWITCH", {**FAST, "P": 1000.0, "measured": True}),
        ],
        ["bud.OUT>l.BUDGET"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(bud=1600.0)
    r.clock.advance(10.01)
    assert q(r) is True
    assert r.out("l", "P_ON") == 1000
    r.set(bud=0.0)
    r.clock.advance(3600)
    assert q(r) is False
    assert r.out("l", "REST") == 0


def limited(**params: Any) -> Rig:
    p = plan(
        [
            ("bud", "IN_REAL"),
            ("force", "IN_BOOL"),
            ("lim", "IN_BOOL"),
            ("l", "LOAD_SWITCH", {**FAST, **params}),
        ],
        ["bud.OUT>l.BUDGET", "force.OUT>l.FORCE", "lim.OUT>l.LIMIT"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(bud=0.0, force=False, lim=False)
    return r


def test_force_respects_the_14a_limit() -> None:
    r = limited(P=6000.0)
    r.set(force=True)
    assert q(r) is True
    r.set(lim=True)  # 6 kW above LIMIT_W 4200: off at once, inside min_on
    assert q(r) is False
    assert r.out("l", "REST") == 0
    r.clock.advance(600)
    assert q(r) is False  # FORCE does not restart it while limited
    r.set(bud=6500.0)  # PV covers it: the normal budget rule applies
    r.clock.advance(10.01)
    assert q(r) is True
    r.set(lim=False, bud=0.0)
    r.clock.advance(600)
    assert q(r) is True  # forced again without the limit


def test_force_below_the_limit_stays_on() -> None:
    r = limited(P=2000.0)
    r.set(force=True, lim=True)
    assert q(r) is True
    r.clock.advance(600)
    assert q(r) is True


def test_limit_sheds_a_normal_load_above_the_cap_at_once() -> None:
    r = limited(P=3000.0, LIMIT_W=2000.0)
    r.set(bud=3500.0)
    r.clock.advance(10.01)
    assert q(r) is True
    r.set(bud=2500.0, lim=True)  # in the hysteresis band, but above max(BUDGET, LIMIT_W)
    assert q(r) is False
