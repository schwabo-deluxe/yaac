"""Python code block PY and the TEXT/DATA port types (FakeClock)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks import catalog
from custom_components.yaac.blocks import code as code_mod
from custom_components.yaac.blocks.code import (
    DEFAULT_LIMITS,
    MAX_LIMITS,
    PY,
    SOFT_LIMITS,
    compile_code,
    limits,
)
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import (
    CODE_DISABLED,
    Plan,
    ValidationError,
    migrate,
    validate,
)
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.net import encode
from custom_components.yaac.engine.replay import replay
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.sim import MAX_BLOCK_ERRORS, SimSession
from custom_components.yaac.engine.sim_live import LiveSim
from custom_components.yaac.engine.types import (
    MAX_VALUE_BYTES,
    CodePolicy,
    PortType,
    coerce,
    compatible,
    default_for,
)

from .test_manager import DST, SRC, FakeIO

ON = CodePolicy(code=True)
IMPORTS = CodePolicy(code=True, imports=True)


def py(
    code: str,
    ins: list[Any] | None = None,
    outs: list[Any] | None = None,
    **params: Any,
) -> dict[str, Any]:
    """Params of a PY block; ports given as "name" (REAL) or "name:TYPE" or dicts."""

    def port(p: Any) -> dict[str, Any]:
        if isinstance(p, dict):
            return p
        name, _, ptype = p.partition(":")
        return {"name": name, "type": ptype or "REAL"}

    return {
        "code": code,
        "ports": {"in": [port(p) for p in ins or []], "out": [port(p) for p in outs or []]},
        **params,
    }


def code_plan(params: dict[str, Any], wires: list[Any] | None = None, **extra: Any) -> Plan:
    """A PY block ``c`` fed by IN_REAL ``i`` (port x unless given) into OUT_REAL ``o``."""
    blocks = [
        {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
        {"id": "c", "type": "PY", "params": params},
        {"id": "o", "type": "OUT_REAL", "params": {"entity_id": DST}},
    ]
    if wires is None:
        wires = [
            {"from": ["i", "OUT"], "to": ["c", "x"]},
            {"from": ["c", "y"], "to": ["o", "IN"]},
        ]
    return Plan.from_dict({"id": "p", "name": "P", "blocks": blocks, "wires": wires, **extra})


class Rig:
    def __init__(self, p: Plan, policy: CodePolicy = ON, start: bool = True) -> None:
        self.clock = FakeClock(1000.0)
        self.writes: list[Any] = []
        self.errors: list[tuple[str, str]] = []
        self.states: dict[str, Any] = {}
        self.rt = Runtime(
            p,
            self.clock,
            lambda bid, v: self.writes.append(v),
            on_state=lambda bid, st: self.states.__setitem__(bid, st),
            on_block_error=lambda bid, text: self.errors.append((bid, text)),
            policy=policy,
        )
        if start:
            self.rt.start()

    def feed(self, value: Any) -> None:
        self.rt.set_input("i", value)

    def out(self, port: str = "y", bid: str = "c") -> Any:
        return self.rt.get_output(bid, port)

    @property
    def status(self) -> str:
        return self.rt.status["c"]


def run(code: str, value: Any = 2.0, **kw: Any) -> Rig:
    rig = Rig(code_plan(py(code, ["x"], ["y"], **kw)))
    rig.feed(value)
    return rig


# -- types ------------------------------------------------------------------------
def test_text_and_data_coerce_and_cap() -> None:
    assert coerce(PortType.TEXT, "abc") == "abc"
    assert coerce(PortType.TEXT, 2.5) == "2.5"
    assert coerce(PortType.TEXT, float("nan")) is None
    assert coerce(PortType.TEXT, {"a": 1}) == '{"a": 1}'
    with pytest.raises(TypeError):
        coerce(PortType.TEXT, object())
    with pytest.raises(ValueError, match="16 KB"):
        coerce(PortType.TEXT, "ä" * MAX_VALUE_BYTES)
    nested = {"a": [1, 2.5, None, True, {"b": "x"}]}
    copy = coerce(PortType.DATA, nested)
    assert copy == nested and copy is not nested
    assert copy["a"] is not nested["a"]  # deep copy: code cannot change the wire's value
    assert coerce(PortType.DATA, (1, 2)) == [1, 2]
    for bad in ({1, 2}, {"x": float("nan")}, object()):
        with pytest.raises(TypeError, match="JSON-like"):
            coerce(PortType.DATA, bad)
    with pytest.raises(ValueError, match="16 KB"):
        coerce(PortType.DATA, ["x" * 1000] * 20)
    with pytest.raises(TypeError):
        coerce(PortType.REAL, {"a": 1})
    assert default_for(PortType.TEXT) == "" and default_for(PortType.DATA) == {}
    assert compatible(PortType.TEXT, PortType.TEXT)
    assert compatible(PortType.DATA, PortType.DATA)
    assert not compatible(PortType.TEXT, PortType.DATA)
    assert not compatible(PortType.REAL, PortType.TEXT)
    assert not compatible(PortType.DATA, PortType.REAL)


def test_wire_type_checks_for_text_and_data() -> None:
    p = Plan.from_dict(
        {
            "id": "p",
            "blocks": [
                {
                    "id": "a",
                    "type": "PY",
                    "params": py("t = 'x'\nd = {}", [], ["t:TEXT", "d:DATA"]),
                },
                {"id": "b", "type": "PY", "params": py("", ["t:TEXT", "d:DATA", "r"], [])},
            ],
            "wires": [
                {"from": ["a", "t"], "to": ["b", "t"]},
                {"from": ["a", "d"], "to": ["b", "d"]},
                {"from": ["a", "t"], "to": ["b", "r"]},
            ],
        }
    )
    errors = validate(p)
    assert errors == ["wire a.t -> b.r: type mismatch TEXT -> REAL"]


# -- ports and params ---------------------------------------------------------------
def test_ports_from_params() -> None:
    params = py("", ["a:BOOL", "n:INT", "t:TEXT"], ["d:DATA", "y"])
    assert PY.input_ports(params) == {
        "a": PortType.BOOL,
        "n": PortType.INT,
        "t": PortType.TEXT,
    }
    assert PY.output_ports(params) == {"d": PortType.DATA, "y": PortType.REAL}
    assert PY.input_ports({"ports": "junk"}) == {}
    assert PY.output_ports({"ports": {"out": ["junk", {"name": 3}, {"name": "ok"}]}}) == {
        "ok": PortType.REAL
    }


@pytest.mark.parametrize(
    ("params", "error"),
    [
        (py("y = ", ["x"], ["y"]), "line 1: invalid syntax"),
        (py("y = 1\nif x:\ny = 2", ["x"], ["y"]), "line 3: expected an indented block"),
        (py("", ["state"], []), "port name 'state' must be a Python name"),
        (py("", ["_x"], []), "port name '_x' must be a Python name"),
        (py("", ["for"], []), "port name 'for' must be a Python name"),
        (py("", ["a"], ["a"]), "port name 'a' is used twice"),
        (py("", ["a:STRING"], []), "port 'a': unknown type 'STRING'"),
        (py("", [{"name": "a", "invalid": "x"}], []), "port 'a': invalid must be one of"),
        (py("", [{"name": "a", "invalid": "default", "default": "x"}], []), "bad default 'x'"),
        (py("", [{"name": "a", "desc": 5}], []), "port 'a': desc must be a text"),
        (py("", [{"name": "a", "bundle": 1}], []), "port 'a': bundle must be true or false"),
        (py("", [{"name": "a", "type": "REAL", "bundle": True}], []), "true only on DATA"),
        (py("", limits={"ports": 0}), "limit 'ports' must be at least 1"),
        (py("", limits={"chars": -5}), "limit 'chars' must be at least 1"),
        (py("", limits={"ports": 2.5}), "limit 'ports' must be an integer"),
        (py("", limits={"loops": 0}), "limit 'loops' must be 1..10000000"),
        (py("", limits={"time_ms": 5000}), "limit 'time_ms' must be 1..1000"),
        (py("", limits={"nope": 1}), "unknown limit 'nope'"),
        (py("", limits={"loops": 1.5}), "limit 'loops' must be an integer"),
        (py("", limits={"time_ms": 300}), "'off_ms' must not be below 'time_ms'"),
        (py("", limits="x"), "limits must be an object"),
        ({"code": 5, "ports": {}, "limits": {}}, "code must be a text"),
        ({"code": "", "ports": [], "limits": {}}, "ports must be an object"),
        ({"code": "", "ports": {"in": "x"}, "limits": {}}, "ports.in must be a list"),
        ({"code": "", "ports": {"in": [1]}, "limits": {}}, "ports.in: bad entry 1"),
        ({"code": "a\0", "ports": {}, "limits": {}}, "null bytes"),
    ],
)
def test_param_errors(params: dict[str, Any], error: str) -> None:
    full = {**PY.params, **params}
    assert any(error in e for e in PY.check_params(full)), PY.check_params(full)


def test_bundle_ports() -> None:
    """``bundle`` marks DATA ports that carry named values (editor colour only): it is accepted
    on DATA ports and does not change the port type; the catalog lists the bundle outputs."""
    params = py(
        "y = x",
        [{"name": "x", "type": "DATA", "bundle": True}],
        [{"name": "y", "type": "DATA", "bundle": False}],
    )
    assert PY.check_params({**PY.params, **params}) == []
    assert PY.input_ports({**PY.params, **params}) == {"x": PortType.DATA}
    cat = {e["type"]: e for e in catalog()}
    assert cat["PACK"]["bundles"] == {"out": ["OUT"]}
    assert cat["BLIND_CFG"]["bundles"] == {"out": ["OUT"]}
    assert cat["FACADE"]["bundles"] == {"out": ["OUT", "FACADE"]}
    for e in cat.values():
        for side, names in e.get("bundles", {}).items():
            ports = e["inputs"] if side == "in" else e["outputs"]
            assert all(ports[n] == "DATA" for n in names), e["type"]
    assert "bundles" not in cat["SEL_DATA"]


def test_limits_override_and_hard_maxima() -> None:
    assert limits({}) == DEFAULT_LIMITS
    assert DEFAULT_LIMITS["ports"] == 4 and DEFAULT_LIMITS["chars"] == 4000
    assert limits({"limits": {"loops": 10**9, "time_ms": 0, "chars": True}}) == {
        **DEFAULT_LIMITS,
        "loops": MAX_LIMITS["loops"],
        "time_ms": 1,
    }
    # the runtime limits keep their maxima (they protect Home Assistant's event loop)
    assert MAX_LIMITS == {"time_ms": 1000, "strikes": 100, "off_ms": 5000, "loops": 10_000_000}
    for k, top in MAX_LIMITS.items():
        assert limits({"limits": {k: top * 10}})[k] == top
        bad = {**PY.params, **py("", limits={k: top + 1})}
        assert f"limit {k!r} must be 1..{top}" in PY.check_params(bad)
    params = py("x" * 5000, [f"i{n}" for n in range(10)], limits={"chars": 6000, "ports": 10})
    assert PY.check_params({**PY.params, **params}) == []


def test_soft_limits_have_no_maximum_and_are_not_checked_by_the_engine() -> None:
    assert SOFT_LIMITS == {"chars", "ports"} and SOFT_LIMITS.isdisjoint(MAX_LIMITS)
    # no clamping to the old maxima (50 000 characters, 32 ports)
    assert limits({"limits": {"chars": 10**7, "ports": 1000}}) == {
        **DEFAULT_LIMITS,
        "chars": 10**7,
        "ports": 1000,
    }
    assert limits({"limits": {"ports": 0}})["ports"] == 1
    # above the old maxima as overrides: accepted
    big = py("y = 1", [], ["y"], limits={"chars": 200_000, "ports": 100})
    assert PY.check_params({**PY.params, **big}) == []
    # more ports and longer code than the (default) limits: accepted, the editor enforces them
    params = py("y = 1\n" + "#" * 100_000, [f"i{n}" for n in range(40)], ["y"])
    assert PY.check_params({**PY.params, **params}) == []
    assert PY.check_code({**PY.params, **params}, ON) == []


def test_default_params_are_valid() -> None:
    assert PY.check_params(dict(PY.params)) == []
    assert PY.check_code(dict(PY.params), ON) == []
    cat = PY.catalog()
    assert cat["category"] == "code" and cat["code"]["limits"] == DEFAULT_LIMITS
    assert cat["code"]["types"] == ["BOOL", "REAL", "INT", "TEXT", "DATA"]


# -- refused constructs ------------------------------------------------------------
@pytest.mark.parametrize(
    ("code", "error"),
    [
        ("import os", "line 1: import is not allowed"),
        ("y = 1\nfrom os import path", "line 2: import is not allowed"),
        ("__import__('os')", "line 1: name '__import__' is not allowed"),
        ("y = ().__class__", "line 1: attribute '__class__' is not allowed"),
        ("y = x.__dict__", "attribute '__dict__' is not allowed"),
        ("def g():\n    yield 1\ny = g().gi_frame", "line 3: attribute 'gi_frame' is not allowed"),
        ("y = '{0.real}'.format(x)", "str.format is not allowed, use an f-string"),
        ("global __builtins__", "name '__builtins__' is not allowed"),
        ("_yaac_tick = 1", "name '_yaac_tick' is reserved"),
        ("def _yaac_check(): pass", "name '_yaac_check' is reserved"),
        ("def f(_yaac_x): pass", "name '_yaac_x' is reserved"),
        ("y = x._yaac", "attribute '_yaac' is reserved"),
        ("class __X__: pass", "name '__X__' is not allowed"),
        ("match x:\n    case float(__class__=c): pass", "line 2: attribute '__class__'"),
    ],
)
def test_refused_constructs(code: str, error: str) -> None:
    params = {**PY.params, **py(code, ["x"], ["y"])}
    errors = PY.check_code(params, ON)
    assert any(error in e for e in errors), errors


def test_imports_option_allows_import_and_dunders() -> None:
    for code in ("import math as m\ny = m.pi", "y = ().__class__.__name__", "y = x.__abs__()"):
        params = {**PY.params, **py(code, ["x"], ["y"])}
        assert PY.check_code(params, IMPORTS) == []
    assert compile_code("_yaac_tick = 1", True)[1] == ["line 1: name '_yaac_tick' is reserved"]
    rig = Rig(code_plan(py("import math as m\ny = m.floor(x)", ["x"], ["y"])), IMPORTS)
    rig.feed(2.7)
    assert rig.out() == 2.0


def test_full_language_without_imports() -> None:
    code = """
class Acc:
    def __init__(self, k):
        self.k = k
    def add(self, v):
        return v * self.k

def total(vals):
    s = 0
    for v in vals:
        s += v
    return s

sq = lambda v: v * v
n = 0
while n < 3:
    n += 1
try:
    1 / 0
except ZeroDivisionError:
    n += 10
finally:
    n += 100
y = Acc(2).add(total([sq(i) for i in range(3)])) + n + sum(i for i in range(2) if i)
y += round(math.sqrt(16)) + len(f"{x:.1f}")
"""
    rig = run(code, 2.0)
    assert rig.status == "ok", rig.rt.errors
    assert rig.out() == 2 * 5 + 113 + 1 + 4 + 3


def test_unsafe_builtins_are_missing() -> None:
    for name in ("open", "eval", "exec", "getattr", "globals", "vars", "compile", "input"):
        rig = run(f"y = {name}")
        assert rig.status == "error"
        assert rig.rt.errors["c"] == f"line 1: NameError: name '{name}' is not defined"


def test_check_without_policy_reports_structure_only() -> None:
    p = code_plan(py("import os\ny = x", ["x"], ["y"]))
    assert validate(p) == []  # structure only
    assert validate(p, CodePolicy(code=True)) == [
        "block 'c': line 1: import is not allowed (needs the import option)"
    ]
    assert validate(p, CodePolicy()) == [CODE_DISABLED]
    assert validate(p, IMPORTS) == []


# -- execution ------------------------------------------------------------------
def test_runtime_refuses_code_by_default() -> None:
    with pytest.raises(ValidationError) as err:
        Runtime(code_plan(py("y = x", ["x"], ["y"])), FakeClock())
    assert err.value.errors == [CODE_DISABLED]


def test_inputs_outputs_and_unassigned_output_keeps_value() -> None:
    code = "if x > 0:\n    y = x * 2\n"
    rig = Rig(code_plan(py(code, ["x"], ["y"])))
    rig.feed(3)
    assert rig.out() == 6.0 and rig.writes[-1] == 6.0
    rig.feed(-1)
    assert rig.out() == 6.0  # not assigned: keeps its last value
    rig2 = Rig(code_plan(py("if x > 0:\n    y = 1", ["x"], ["y"])))
    rig2.feed(-1)
    assert rig2.out() is None and rig2.status == "invalid"  # never assigned


def test_output_types_are_coerced_or_fail_with_a_clear_error() -> None:
    p = code_plan(
        py(
            "b = x\nn = x\nt = x\nd = {'v': [x]}\ny = 'no'",
            ["x"],
            ["b:BOOL", "n:INT", "t:TEXT", "d:DATA", "y"],
        ),
        wires=[{"from": ["i", "OUT"], "to": ["c", "x"]}],
    )
    rig = Rig(p)
    rig.feed(2.0)
    assert rig.status == "error"
    assert "output 'y'" in rig.rt.errors["c"]
    rig.rt.set_params(
        "c",
        py(
            "b = x\nn = x\nt = x\nd = {'v': [x]}\ny = 1",
            ["x"],
            ["b:BOOL", "n:INT", "t:TEXT", "d:DATA", "y"],
        ),
    )
    assert rig.status == "ok"
    assert (rig.out("b"), rig.out("n"), rig.out("t"), rig.out("d"), rig.out("y")) == (
        True,
        2,
        "2.0",
        {"v": [2.0]},
        1.0,
    )


def test_runtime_error_keeps_plan_running_and_logs_once() -> None:
    rig = run("y = 1 / (x - 2)", 2.0)
    assert rig.status == "error" and rig.out() is None
    # the message text differs between Python versions ("float division by zero" before 3.14)
    assert rig.rt.errors["c"].startswith("line 1: ZeroDivisionError:")
    assert [(b, e.split(":")[1].strip()) for b, e in rig.errors] == [("c", "ZeroDivisionError")]
    rig.feed(2.0)
    rig.feed(2.0 + 0)
    assert len(rig.errors) == 1  # reported once per change, not on every execution
    rig.feed(3.0)
    assert rig.status == "ok" and rig.out() == 1.0 and "c" not in rig.rt.errors
    assert rig.writes[-1] == 1.0  # the plan kept running


def test_state_dt_now_wake() -> None:
    code = """
state["n"] = state.get("n", 0) + 1
state.setdefault("seen", []).append(x)
y = state["n"]
if state["n"] < 3:
    wake(10)
"""
    p = code_plan(py(code + "dts.append(dt)" if False else code, ["x"], ["y"]))
    rig = Rig(p)
    rig.feed(1)
    n0 = rig.out()
    rig.clock.advance(10)
    assert rig.out() == n0 + 1  # woke itself
    rig.clock.advance(100)
    assert rig.out() == 3  # no more wake-ups after the third run
    assert rig.states["c"]["state"]["seen"][-1] == 1.0
    rig2 = run("y = dt + now / 1000", 1)
    assert rig2.out() == 1.0  # first run: dt 0, now = fake epoch 1000
    rig2.clock.advance(5)
    rig2.feed(2)
    assert rig2.out() == pytest.approx(5 + 1.005)


def test_wake_has_a_minimum() -> None:
    rig = run("wake(0)\ny = x")
    assert rig.rt.timers() == {} and rig.clock.pending == 1
    due = rig.rt._due["c"]
    assert due == pytest.approx(rig.clock.now() + code_mod.MIN_WAKE)


def test_state_survives_restart_with_outputs_and_last_inputs() -> None:
    code = "state['sum'] = state.get('sum', 0) + x\ny = state['sum']"
    params = py(code, [{"name": "x", "invalid": "last"}], ["y"])
    rig = Rig(code_plan(params))
    rig.feed(2)
    rig.feed(3)
    assert rig.out() == 5.0
    rig.rt.flush()
    saved = dict(rig.states)
    rig.rt.stop()
    again = Rig(code_plan(params), start=False)
    again.rt.restore(saved)
    again.rt.start()  # x is unavailable now: "last" passes 3 again
    assert again.out() == 8.0
    blk = again.rt.blocks["c"]
    assert isinstance(blk, PY) and blk.get_state()["last"] == {"x": 3.0}


def test_set_state_ignores_bad_values() -> None:
    blk = PY("c", py("", ["x"], ["y:DATA"]))
    blk.set_state("junk")
    blk.set_state({"state": 5, "last": {"x": "nan?", "zz": 1}, "out": {"y": {"a": 1}}})
    assert blk.state == {} and blk._last == {} and blk._out == {"y": {"a": 1}}
    blk.set_state({"last": "junk", "out": {"y": {1, 2}}})
    assert blk._out == {"y": {"a": 1}}


def test_state_must_stay_json_and_small() -> None:
    rig = run("state = 5\ny = 1")
    assert rig.rt.errors["c"] == "state must stay a dict"
    rig = run("state['f'] = {1, 2}\ny = 1")
    assert rig.rt.errors["c"].startswith("state: DATA must be JSON-like")
    rig = run("state['big'] = 'x' * 20000\ny = 1")
    assert rig.rt.errors["c"] == "state: DATA value larger than 16 KB"


# -- invalid input modes --------------------------------------------------------
def _mode_rig(mode: str, **extra: Any) -> Rig:
    params = py("y = -1 if x is None else x", [{"name": "x", "invalid": mode, **extra}], ["y"])
    return Rig(code_plan(params))


def test_invalid_skip_is_the_default() -> None:
    rig = _mode_rig("skip")
    rig.feed(4)
    assert rig.out() == 4.0
    rig.feed(None)
    assert rig.out() is None and rig.status == "invalid"
    rig2 = Rig(code_plan(py("y = 1", ["x"], ["y"])))
    rig2.feed(None)
    assert rig2.out() is None


def test_invalid_none_passes_none() -> None:
    rig = _mode_rig("none")
    rig.feed(None)
    assert rig.out() == -1.0 and rig.status == "ok"


def test_invalid_last_passes_the_last_valid_value() -> None:
    rig = _mode_rig("last")
    rig.feed(None)
    assert rig.out() == -1.0  # never valid: None
    rig.feed(7)
    rig.feed(None)
    assert rig.out() == 7.0


def test_invalid_default_passes_the_configured_value() -> None:
    rig = _mode_rig("default", default=21.5)
    rig.feed(None)
    assert rig.out() == 21.5
    rig2 = _mode_rig("default")
    rig2.feed(None)
    assert rig2.out() == 0.0  # no default: the type's neutral value


# -- limits -----------------------------------------------------------------------
def test_loop_limit_stops_an_endless_loop() -> None:
    rig = run("while True:\n    pass\ny = 1")
    assert rig.status == "error"
    assert rig.rt.errors["c"] == "line 1: loop limit: more than 100000 loop iterations and calls"
    rig = run("n = 0\nfor i in range(50):\n    n += 1\ny = n", limits={"loops": 10})
    assert rig.rt.errors["c"].startswith("line 2: loop limit: more than 10 ")


@pytest.mark.parametrize(
    "code",
    [
        "try:\n    while True: pass\nexcept:\n    pass\ny = 1",
        "try:\n    while True: pass\nexcept Exception:\n    y = 2",
        "def f():\n    try:\n        while True: pass\n    finally:\n        return 3\ny = f()",
        "def f(n): return f(n + 1)\ny = f(0)",
        "y = sum(1 for _ in iter(int, 1))",
        "f = lambda: f()\ny = f()",
        "class C:\n    def __enter__(self): return self\n    def __exit__(self, *a): return True\n"
        "with C():\n    while True: pass\ny = 1",
    ],
)
def test_limit_cannot_be_swallowed(code: str) -> None:
    rig = run(code, limits={"loops": 500})
    assert rig.status == "error", rig.out()
    assert "loop limit" in rig.rt.errors["c"] or "RecursionError" in rig.rt.errors["c"]


def test_time_limit_strikes_and_switch_off(monkeypatch: pytest.MonkeyPatch) -> None:
    t = [0.0]
    cost = [0.0]

    def perf() -> float:
        t[0] += cost[0]  # each reading: the time since the last one
        return t[0]

    monkeypatch.setattr(code_mod, "PERF", perf)
    rig = run("y = x", 1)
    cost[0] = 0.025  # 25 ms: a strike
    rig.feed(2)
    rig.feed(3)
    assert rig.status == "ok" and rig.out() == 3.0
    cost[0] = 0.001  # a fast run resets the strikes
    rig.feed(4)
    cost[0] = 0.025
    rig.feed(5)
    rig.feed(6)
    assert rig.status == "ok"
    rig.feed(7)  # third strike in a row
    assert rig.status == "error" and rig.out() is None
    assert rig.rt.errors["c"].startswith("switched off: 3 executions in a row took more than 20 ms")
    cost[0] = 0.0
    rig.feed(8)
    assert rig.status == "error"  # stays off until the plan restarts
    assert len(rig.errors) == 1

    rig2 = run("y = x", 1)
    cost[0] = 0.25  # one run over 200 ms
    rig2.feed(2)
    assert rig2.rt.errors["c"].startswith("switched off: one execution took 250 ms")


def test_time_limit_interrupts_a_long_loop(monkeypatch: pytest.MonkeyPatch) -> None:
    t = [0.0]

    def perf() -> float:
        t[0] += 0.001  # every reading 1 ms later
        return t[0]

    monkeypatch.setattr(code_mod, "PERF", perf)
    rig = run("for i in range(90000):\n    pass\ny = 1", limits={"off_ms": 50})
    assert rig.rt.errors["c"].startswith("switched off: line 1: time limit: ran longer than 50 ms")


def test_tune_changes_code_live_and_ports_need_restart() -> None:
    rig = run("y = x + 1", 1)
    blk = rig.rt.blocks["c"]
    blk.state["k"] = 1
    rig.rt.set_params("c", py("y = x + state['k'] * 10", ["x"], ["y"]))
    assert rig.out() == 11.0
    with pytest.raises(Exception, match="restart"):
        rig.rt.set_params("c", py("y = x", ["x"], ["y", "z"]))


def test_disabled_policy_on_a_direct_block() -> None:
    blk = PY("c", py("y = 1", [], ["y"]))
    with pytest.raises(code_mod.CodeError, match="disabled"):
        blk.execute({}, 0.0)
    blk.policy = ON
    blk.p["code"] = "import os"
    with pytest.raises(code_mod.CodeError, match="import is not allowed"):
        blk.execute({}, 0.0)
    assert blk.error() == "line 1: import is not allowed (needs the import option)"


def test_log_and_print(caplog: pytest.LogCaptureFixture) -> None:
    caplog.set_level("INFO", logger=code_mod.__name__)
    run("for i in range(20):\n    log('n', i)\nprint('done')\ny = 1")
    lines = [r.getMessage() for r in caplog.records if r.name == code_mod.__name__]
    assert lines[0] == "PY c: n 0" and len(lines) == code_mod.MAX_LOG_LINES


# -- manager, block types, replay ------------------------------------------------
def _mgr(policy: CodePolicy | None = None, start: bool = True) -> tuple[Manager, FakeIO, FakeClock]:
    clock, io = FakeClock(), FakeIO()
    mgr = Manager(clock, io, policy=policy)
    if start:
        mgr.start()
    return mgr, io, clock


def rev(mgr: Manager) -> int:
    return int(mgr.get("p").data["rev"])


def test_old_block_with_more_ports_than_the_default_still_loads_and_runs() -> None:
    """Plans from before the default went down to 4 ports (or over the old maxima) keep
    working: store load, validation on save and run, with 60 ports and 100 000 characters."""
    ins = ["x", *(f"i{n}" for n in range(59))]
    outs = ["y", *(f"o{n}" for n in range(59))]
    code = "y = x * 2\n" + "\n".join(f"o{n} = i{n}" for n in range(59)) + "\n"
    code += "#" * (100_000 - len(code))
    assert len(code) == 100_000
    data = code_plan(py(code, ins, outs)).to_dict()
    mgr, io, _ = _mgr(ON, start=False)
    mgr.load([{**data, "enabled": True}])
    mgr.start()
    io.set(SRC, "3")
    assert mgr.get("p").status == "running", mgr.get("p").error
    assert io.writes[-1] == (DST, "", 6.0)
    mgr.save({**data, "enabled": True, "name": "Q"}, rev(mgr))  # validated again on save
    assert mgr.get("p").status == "running"


def test_manager_saves_but_does_not_enable_code_when_off() -> None:
    mgr, io, _ = _mgr()
    data = code_plan(py("y = x * 2", ["x"], ["y"])).to_dict()
    mgr.save(data)  # storable while code is off
    with pytest.raises(ValidationError) as err:
        mgr.set_enabled("p", True)
    assert err.value.errors == [CODE_DISABLED]
    assert mgr.get("p").plan.enabled is False  # type: ignore[union-attr]
    # stored enabled (code was on before): the start fails with the clear error
    mgr2, _, _ = _mgr(start=False)
    mgr2.load([{**data, "enabled": True}])
    mgr2.start()
    assert mgr2.get("p").status == "error" and CODE_DISABLED in str(mgr2.get("p").error)


def test_manager_runs_code_when_allowed_and_import_needs_its_option() -> None:
    mgr, io, _ = _mgr(ON)
    io.states[SRC] = "4"
    data = code_plan(py("y = x * 2", ["x"], ["y"])).to_dict()
    mgr.save(data)
    mgr.set_enabled("p", True)
    assert io.writes[-1] == (DST, "", 8.0)
    snap = mgr.snapshot("p")
    assert snap["values"]["c.y"] == 8.0 and snap["errors"] == {}
    with pytest.raises(ValidationError, match="import is not allowed"):
        mgr.save(code_plan(py("import os\ny = x", ["x"], ["y"])).to_dict(), rev(mgr))
    io.set(SRC, "2")  # still runs
    assert io.writes[-1] == (DST, "", 4.0)
    mgr.save({**data, "enabled": True, "blocks": [
        *data["blocks"][:1],
        {"id": "c", "type": "PY", "params": py("y = 1 / 0", ["x"], ["y"])},
        *data["blocks"][2:],
    ]}, rev(mgr))  # fmt: skip
    snap = mgr.snapshot("p")
    assert snap["blocks"]["c"] == "error" and "ZeroDivisionError" in snap["errors"]["c"]
    assert mgr.get("p").status == "running"


def test_hand_and_force_on_text_and_data_outputs() -> None:
    mgr, io, _ = _mgr(ON)
    blocks = [{"id": "c", "type": "PY", "params": py("t = 'a'\nd = [1]", [], ["t:TEXT", "d:DATA"])}]
    mgr.save({"id": "p", "blocks": blocks, "wires": []})
    mgr.set_enabled("p", True)
    mgr.force("p", "c", "d", {"k": [1, 2]})
    assert mgr.value("p", "c", "d") == {"k": [1, 2]}
    mgr.set_hand("p", "c", "t", on=True, value="manual")
    assert mgr.value("p", "c", "t") == "manual"
    with pytest.raises(ValidationError, match="bad value"):
        mgr.set_hand("p", "c", "d", on=True, value={1, 2})
    with pytest.raises(Exception, match="bad value"):
        mgr.force("p", "c", "d", {"x": float("nan")})
    with pytest.raises(ValidationError, match="no manual control in Home Assistant"):
        mgr.set_hand("p", "c", "t", ha=True)
    bad = {"id": "q", "blocks": [{**blocks[0], "expose": {"t": {"name": "T"}}}], "wires": []}
    with pytest.raises(ValidationError, match="cannot expose 't' \\(TEXT output\\)"):
        mgr.save(bad)


def test_two_instances_in_a_block_type_keep_separate_state() -> None:
    counter = {
        "id": "cnt",
        "name": "Counter",
        "inputs": ["x"],
        "outputs": ["y"],
        "blocks": [
            {"id": "x", "type": "AREA_IN_REAL", "params": {"name": "x"}},
            {
                "id": "c",
                "type": "PY",
                "params": py("state['n'] = state.get('n', 0) + 1\ny = state['n']", ["x"], ["y"]),
            },
            {"id": "y", "type": "AREA_OUT_REAL", "params": {"name": "y"}},
        ],
        "wires": [
            {"from": ["x", "OUT"], "to": ["c", "x"]},
            {"from": ["c", "y"], "to": ["y", "IN"]},
        ],
    }
    mgr, io, _ = _mgr(ON)
    mgr.save_type(counter)
    io.states[SRC] = "1"
    mgr.save(
        {
            "id": "p",
            "blocks": [
                {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
                {"id": "a", "type": "USER:cnt"},
                {"id": "b", "type": "USER:cnt", "params": {"x": 5}},
            ],
            "wires": [{"from": ["i", "OUT"], "to": ["a", "x"]}],
        }
    )
    mgr.set_enabled("p", True)
    io.set(SRC, "2")
    io.set(SRC, "3")
    assert mgr.value("p", "a", "y") == 3.0  # ran three times
    assert mgr.value("p", "b", "y") == 1.0  # constant input: ran once
    st = mgr.retained["p"]
    assert st["a/c"]["state"] == {"n": 3} and st["b/c"]["state"] == {"n": 1}


def test_code_block_disabled_inside_a_block_type() -> None:
    mgr, _, _ = _mgr()
    mgr.save_type(
        {
            "id": "t",
            "name": "T",
            "inputs": [],
            "outputs": ["y"],
            "blocks": [
                {"id": "c", "type": "PY", "params": py("y = 1", [], ["y"])},
                {"id": "y", "type": "AREA_OUT_REAL", "params": {"name": "y"}},
            ],
            "wires": [{"from": ["c", "y"], "to": ["y", "IN"]}],
        }
    )
    mgr.save({"id": "p", "blocks": [{"id": "a", "type": "USER:t"}], "wires": []})
    with pytest.raises(ValidationError):
        mgr.set_enabled("p", True)


def test_replay_is_deterministic_and_needs_the_policy() -> None:
    code = (
        "vals = state.setdefault('v', [])\nvals.append(x)\ndel vals[:-3]\n"
        "y = sum(vals) / len(vals) + now % 7"
    )
    p = code_plan(py(code, ["x"], ["y"]))
    samples = [(float(t), float(t % 13)) for t in range(0, 3600, 60)]
    with pytest.raises(ValidationError):
        replay(p, {"i": samples}, 0, 3600)
    a = replay(p, {"i": samples}, 0, 3600, ON)
    b = replay(p, {"i": samples}, 0, 3600, ON)
    assert a.error is None and a.series["c.y"] == b.series["c.y"]
    assert len(a.series["c.y"]) > 30
    q = Plan.from_dict(
        {"id": "q", "blocks": [{"id": "c", "type": "PY", "params": py("t = 'x'", [], ["t:TEXT"])}]}
    )
    assert replay(q, {}, 0, 60, ON).series["c.t"] == [(0, "x")]  # TEXT/DATA recorded for the canvas


def test_validate_hand_entries_of_text_and_data_outputs() -> None:
    params = py("t = 'a'\nd = [1]", [], ["t:TEXT", "d:DATA"])
    block = {"id": "c", "type": "PY", "params": params}
    hand = {"t": {"on": True, "value": "x", "ha": True}, "d": {"on": True, "value": ["x" * 20000]}}
    p = Plan.from_dict({"id": "p", "blocks": [{**block, "hand": hand}], "wires": []})
    assert validate(p) == [
        "block 'c': no manual control in Home Assistant for 't' (TEXT output)",
        "block 'c': bad hand value for 'd'",
    ]


def test_python_example_plan_runs() -> None:
    raw = json.loads(
        (Path(__file__).parents[2] / "examples" / "python_block.json").read_text(encoding="utf-8")
    )
    rig = Rig(Plan.from_dict(raw["plan"]))
    for v in (10.0, 20.0, 30.0, 40.0, 50.0, 60.0):
        rig.rt.set_input("in", v)
    assert rig.rt.get_output("mean", "mean") == 40.0  # mean of the last 5
    assert rig.rt.get_output("mean", "info") == "mean of 5 values: 40.0"
    assert rig.writes[-1] == 40.0


def test_notifications_example_routes_messages() -> None:
    raw = json.loads(
        (Path(__file__).parents[2] / "examples" / "notifications.json").read_text(encoding="utf-8")
    )
    sent: list[tuple[str, Any]] = []
    clock = FakeClock(1000.0)
    rt = Runtime(
        Plan.from_dict(raw["plan"]),
        clock,
        lambda bid, v: v is not None and sent.append((bid, v)),  # invalid = nothing to write
        policy=ON,
    )
    rt.start()
    assert sent == []  # nothing before the first message
    rt.set_input("in_a_text", "Hello A")
    rt.set_input("in_all_data", {"title": "Bathroom", "message": "Window open for 1 h?"})
    rt.set_input("in_all_data", {})  # no message: nothing sent
    rt.set_input("in_b_text", "  ")
    assert sent == [
        ("phone_a", {"message": "Hello A"}),
        ("phone_a", {"title": "Bathroom", "message": "Window open for 1 h?"}),
        ("phone_b", {"title": "Bathroom", "message": "Window open for 1 h?"}),
    ]
    assert rt.status["route"] == "ok", rt.errors


def test_led_udp_example_sends_colours() -> None:
    """The Python block computes the packets, NET_UDP sends them (only on change)."""
    raw = json.loads(
        (Path(__file__).parents[2] / "examples" / "python_led_udp.json").read_text(encoding="utf-8")
    )
    p = Plan.from_dict(migrate(raw["plan"]))
    assert validate(p, ON) == []  # no imports needed
    rig = Rig(p, ON)
    sent = rig.writes  # what reaches NET_UDP (None: nothing to send)
    rig.rt.set_input("sw", True)
    sent[:] = [v for v in sent if v is not None]
    assert rig.rt.status["rainbow"] == "ok", rig.rt.errors
    data = encode(sent[0], "hex")[0]
    assert data[:2] == bytes([2, 255]) and len(data) == 2 + 3 * 30  # WLED DRGB
    assert max(data[2:]) == 102  # full colour scaled to 40 %
    assert len(rig.rt.get_output("rainbow", "colors")) == 16
    rig.clock.advance(120 / 36)  # woke itself: next step
    assert len(sent) == 2 and sent[1] != sent[0]
    rig.rt.set_input("sw", False)
    assert encode(sent[-1], "hex")[0] == bytes([2, 1] + [0] * 90)  # black once
    assert rig.rt.get_output("rainbow", "info") == "off"
    rig.clock.advance(600)
    assert len([v for v in sent if v is not None]) == 3  # nothing more to send while off

    blk = next(b for b in raw["plan"]["blocks"] if b["id"] == "rainbow")
    blk["params"].update(fmt="json", leds=3)
    rig = Rig(Plan.from_dict(migrate(raw["plan"])), ON)
    rig.rt.set_input("sw", True)
    msg = json.loads(encode(rig.writes[-1], "hex")[0])  # a dict is JSON whatever the encoding
    assert msg["on"] is True and msg["brightness"] == 40 and len(msg["colors"]) == 3


def test_code_as_list_of_lines_is_joined() -> None:
    """Readable JSON files store code as a list of lines; the stored plan holds one text."""
    data = {
        "id": "p",
        "blocks": [
            {"id": "c", "type": "PY", "params": {"code": ["# head", "y = x", ""]}},
            {"id": "k", "type": "CONST", "params": {"value": 1}},
        ],
        "wires": [],
    }
    out = migrate(data)
    assert out["blocks"][0]["params"]["code"] == "# head\ny = x\n"
    assert out["blocks"][1] == data["blocks"][1]
    assert data["blocks"][0]["params"]["code"] == ["# head", "y = x", ""]  # input untouched


def test_replay_sandbox_socket_is_a_dummy_and_other_imports_refused(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import socket

    def boom(*args: Any) -> None:
        raise AssertionError("a backtest must not open a real socket")

    monkeypatch.setattr(socket, "socket", boom)
    code = (
        "import json, socket\n"
        "with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:\n"
        "    n = s.sendto(json.dumps({'x': 1}).encode(), ('10.0.0.1', 4003))\n"
    )
    q = Plan.from_dict(
        {"id": "q", "blocks": [{"id": "c", "type": "PY", "params": py(code, [], ["n:INT"])}]}
    )
    r = replay(q, {}, 0, 60, IMPORTS)
    assert r.error is None and r.status["c"] == "ok"
    assert r.series["c.n"] == [(0, 8)]  # "sent" by the dummy
    for bad in ("import urllib.request", "import subprocess", "open('x', 'w')"):
        b = Plan.from_dict(
            {"id": "b", "blocks": [{"id": "c", "type": "PY", "params": py(bad, [], [])}]}
        )
        assert replay(b, {}, 0, 60, IMPORTS).status["c"] == "error", bad


def test_block_errors_show_in_the_simulation_and_the_backtest() -> None:
    p = code_plan(py("y = 1 / x", ["x"], ["y"]))
    samples = [(0.0, 1.0), (60.0, 0.0), (120.0, 2.0), (180.0, 0.0)]
    res = replay(p, {"i": samples}, 0, 3600, ON)
    assert res.error is None  # a block error does not stop the plan, like live
    errs = res.block_errors
    assert [(e["t"], e["block"]) for e in errs] == [(60.0, "c"), (180.0, "c")]
    assert "ZeroDivisionError" in errs[0]["text"]
    assert res.as_dict()["block_errors"] == errs

    sim = SimSession(p, {"i": [(0, 0.0)]}, 0, 3600, ON, keys=[])
    live = LiveSim(sim)
    info = live.info()
    # the same text as the live block error and event log
    assert info["block_errors"] == 1 and info["last_block_error"] == {
        "t": 0,
        "block": "c",
        "text": sim.rt.errors["c"],
    }
    for _ in range(MAX_BLOCK_ERRORS + 5):  # turning to error again and again: kept bounded
        sim.set_input("i", 1.0)
        sim.set_input("i", 0.0)
    assert len(sim.result.block_errors) == MAX_BLOCK_ERRORS
    assert live.info()["block_errors"] == MAX_BLOCK_ERRORS + 6
