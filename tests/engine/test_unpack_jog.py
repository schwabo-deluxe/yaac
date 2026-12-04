"""UNPACK (a bundle taken apart) and CONFIRM_JOG (the confirmation jog of a wall-switch gesture):
FakeClock only, no HA."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import catalog, get_block_class
from custom_components.yaac.blocks.bundle import Unpack, unpack_keys
from custom_components.yaac.blocks.timer import ConfirmJog, parse_steps
from custom_components.yaac.engine.graph import validate
from custom_components.yaac.engine.types import PortType

from .helpers import Rig, plan

R, B, TX = PortType.REAL, PortType.BOOL, PortType.TEXT


# --- UNPACK --------------------------------------------------------------------------------


def test_unpack_keys_parse() -> None:
    assert unpack_keys("a, b:BOOL, c:text, d:INT") == [
        ("a", R),
        ("b", B),
        ("c", TX),
        ("d", PortType.INT),
    ]
    assert unpack_keys("a, a, 9x, e:NOPE, f") == [("a", R), ("f", R)]
    assert unpack_keys(5) == [] and unpack_keys("") == []
    assert len(unpack_keys(",".join(f"k{i}" for i in range(30)))) == 16


def test_unpack_ports_follow_the_keys() -> None:
    assert Unpack.output_ports({"keys": "a, b:BOOL"}) == {"a": R, "b": B}
    assert Unpack.output_ports({}) == {}
    entry = next(c for c in catalog() if c["type"] == "UNPACK")
    assert entry["inputs"] == {"IN": "DATA"} and entry["bundles"] == {"in": ["IN"]}


def test_unpack_check_params() -> None:
    assert Unpack.check_params({"keys": "a, b:BOOL"}) == []
    assert Unpack.check_params({"keys": "a, a"}) == ["keys: 'a' twice"]
    assert Unpack.check_params({"keys": "9a"}) != []
    assert Unpack.check_params({"keys": "a:FOO"}) != []
    assert Unpack.check_params({"keys": 3}) != []
    assert Unpack.check_params({"keys": ",".join(f"k{i}" for i in range(17))}) != []


def unpack_rig(keys: str, **extra: Any) -> Rig:
    return Rig(
        plan(
            [("a", "IN_REAL"), ("b", "IN_BOOL"), ("pk", "PACK", {"n_inputs": 2, "keys": "x, flag"}),
             ("un", "UNPACK", {"keys": keys}), *extra.get("blocks", [])],
            ["a.OUT>pk.IN1", "b.OUT>pk.IN2", "pk.OUT>un.IN"],
        )
    )  # fmt: skip


def test_unpack_takes_a_bundle_apart() -> None:
    rig = unpack_rig("x, flag:BOOL, nokey, flag2:TEXT")
    rig.set(a=4.5, b=True)
    assert rig.out("un", "x") == 4.5
    assert rig.out("un", "flag") is True
    assert rig.out("un", "nokey") is None  # missing key
    rig.set(a=-1.0, b=False)
    assert rig.out("un", "x") == -1.0 and rig.out("un", "flag") is False


def test_unpack_types_and_invalid() -> None:
    rig = unpack_rig("x:BOOL, flag")
    rig.set(a=2.0, b=True)
    assert rig.out("un", "x") is True and rig.out("un", "flag") == 1.0
    rig = unpack_rig("x")
    assert rig.out("un", "x") is None  # nothing set yet: null in the bundle


def test_bool_pulse_passes_pack_and_unpack() -> None:
    """A button press (true for one evaluation, then false) reaches the blocks behind UNPACK
    as an edge, also when the plan runs in event mode."""
    p = plan(
        [("b", "IN_BOOL"), ("pk", "PACK", {"keys": "btn"}), ("un", "UNPACK", {"keys": "btn:BOOL"}),
         ("r", "R_TRIG"), ("c", "TAPS", {"N": 2.0, "PT": 5.0, "edges": "rising"})],
        ["b.OUT>pk.IN1", "pk.OUT>un.IN", "un.btn>r.IN", "un.btn>c.IN"],
    )  # fmt: skip
    rig = Rig(p)
    seen: list[bool] = []
    rig.set(b=False)
    for _ in range(2):
        rig.set(b=True)
        seen.append(bool(rig.out("r", "Q")))
        rig.set(b=False)
        rig.clock.advance(1)
    assert seen == [True, True]
    assert rig.out("c", "CNT") in (0.0, 2.0)  # two presses counted, then the pulse restarts


def test_plan_check_wires_by_key_type() -> None:
    ok = plan(
        [("a", "IN_REAL"), ("pk", "PACK", {"keys": "x"}), ("un", "UNPACK", {"keys": "x"}),
         ("n", "NOT")],
        ["a.OUT>pk.IN1", "pk.OUT>un.IN"],
    )  # fmt: skip
    assert validate(ok) == []
    bad = plan(
        [("pk", "PACK", {"keys": "x"}), ("un", "UNPACK", {"keys": "x"}), ("n", "NOT")],
        ["pk.OUT>un.IN", "un.x>n.IN"],  # REAL into a BOOL input
    )  # fmt: skip
    assert validate(bad) != []
    typo = plan(
        [("pk", "PACK", {"keys": "x"}), ("un", "UNPACK", {"keys": "x"}), ("n", "ADD")],
        ["pk.OUT>un.IN", "un.nope>n.IN1"],
    )  # fmt: skip
    assert validate(typo) != []


# --- CONFIRM_JOG ---------------------------------------------------------------------------

STEPS = parse_steps(str(ConfirmJog.params["steps"]))
TOTAL = sum(s for _, s in STEPS)


def jog_rig(**params: Any) -> Rig:
    return Rig(
        plan(
            [
                ("t", "IN_BOOL"),
                ("p", "IN_REAL"),
                ("btn", "IN_BOOL"),
                ("j", "CONFIRM_JOG", params),
                ("o", "OUT_BOOL", {"entity_id": "input_boolean.yaac_test_jog"}),
            ],
            ["t.OUT>j.TRIG", "p.OUT>j.POS", "btn.OUT>j.BTN", "j.AUTO>o.IN"],
        )
    )


def play(rig: Rig, pulse_btn: bool = False) -> tuple[list[tuple[float, float]], list[float]]:
    """Start the jog and collect the MOVE value for every 0.1 s, and the times AUTO was true."""
    rig.set(t=False)
    rig.set(t=True)
    moves: list[tuple[float, float]] = []
    autos: list[float] = []
    t = 0.0
    for _ in range(int((TOTAL + 2) * 10)):
        moves.append((round(t, 1), float(rig.out("j", "MOVE") or 0.0)))  # type: ignore[arg-type]
        n = len(rig.writes)
        rig.clock.advance(0.1)
        autos += [round(t, 1) for _, v in rig.writes[n:] if v is True]  # AUTO is a pulse
        t += 0.1
        if t > 0.15:
            rig.set(t=False)
    return moves, autos


def move_at(moves: list[tuple[float, float]], at: float) -> float:
    return next(m for tt, m in moves if tt == round(at, 1))


def test_jog_plays_the_steps_then_pulses_auto() -> None:
    rig = jog_rig()
    rig.set(p=100.0)
    moves, autos = play(rig)
    assert move_at(moves, 0.5) == -1.0  # 2 s down
    assert move_at(moves, 2.2) == 1.0
    assert move_at(moves, TOTAL - 1.0) == 1.0  # the last 2 s up
    assert move_at(moves, TOTAL - 0.2) == 0.0  # stop
    assert move_at(moves, TOTAL + 1.0) == 0.0  # idle
    assert len(autos) == 1 and TOTAL - 0.2 <= autos[0] <= TOTAL + 0.3  # one pulse at the end


def test_jog_is_mirrored_for_a_cover_that_stands_down() -> None:
    rig = jog_rig()
    rig.set(p=0.0)
    moves, _ = play(rig)
    assert move_at(moves, 0.5) == 1.0 and move_at(moves, 2.2) == -1.0


def test_jog_stays_mirrored_for_hold_s_after_the_cover_went_up() -> None:
    rig = jog_rig(hold_s=10.0)
    rig.set(p=0.0)
    rig.clock.advance(1)
    rig.set(p=100.0)
    rig.clock.advance(5)  # 5 s ago it was down: still counts
    moves, _ = play(rig)
    assert move_at(moves, 0.5) == 1.0
    rig = jog_rig(hold_s=10.0)
    rig.set(p=0.0)
    rig.clock.advance(1)
    rig.set(p=100.0)
    rig.clock.advance(11)  # long enough ago
    moves, _ = play(rig)
    assert move_at(moves, 0.5) == -1.0


def test_button_goes_straight_to_auto_and_a_trigger_while_playing_is_ignored() -> None:
    rig = jog_rig()
    rig.set(p=100.0, btn=False)
    assert rig.out("j", "AUTO") is False
    rig.set(btn=True)
    assert rig.out("j", "AUTO") is True and rig.out("j", "MOVE") == 0.0
    rig.set(btn=False)
    rig.set(t=False)
    rig.set(t=True)
    rig.clock.advance(1)
    assert rig.out("j", "BUSY") is True
    rig.set(t=False)
    rig.set(t=True)  # ignored
    rig.clock.advance(TOTAL)
    assert rig.out("j", "BUSY") is False


def test_jog_without_position_and_params() -> None:
    rig = jog_rig(steps="1:1, 0:0.5", below=10.0)  # no POS at all: a normal jog
    rig.set(t=False)
    rig.set(t=True)
    assert rig.out("j", "MOVE") == 1.0
    assert ConfirmJog.check_params({}) == []
    assert ConfirmJog.check_params({"steps": "x"}) != []
    assert ConfirmJog.check_params({"below": 200}) != []
    assert ConfirmJog.check_params({"hold_s": -1}) != []
    cls = get_block_class("CONFIRM_JOG")
    assert cls is not None and set(cls.outputs) == {"MOVE", "BUSY", "AUTO"}


def test_jog_matches_the_old_four_block_wiring() -> None:
    """CONFIRM_JOG = SEQ with INV from TOF(LT(POS, below), hold_s), AUTO = OR(DONE, button)."""
    old = Rig(
        plan(
            [("t", "IN_BOOL"), ("p", "IN_REAL"), ("btn", "IN_BOOL"),
             ("lt", "LT", {"IN2": 5.0}), ("tof", "TOF", {"PT": 10.0}),
             ("seq", "SEQ", {"steps": ConfirmJog.params["steps"]}), ("or", "OR")],
            ["t.OUT>seq.TRIG", "p.OUT>lt.IN1", "lt.OUT>tof.IN", "tof.Q>seq.INV",
             "seq.DONE>or.IN1", "btn.OUT>or.IN2"],
        )
    )  # fmt: skip
    new = jog_rig()
    for rig in (old, new):
        rig.set(p=0.0, btn=False, t=False)
        rig.clock.advance(1)
        rig.set(p=100.0)
        rig.clock.advance(4)
        rig.set(t=True)
    for _ in range(int((TOTAL + 1) * 10)):
        for rig in (old, new):
            rig.clock.advance(0.1)
        assert old.out("seq", "OUT") == pytest.approx(float(new.out("j", "MOVE") or 0.0))  # type: ignore[arg-type]
        assert old.out("or", "OUT") == new.out("j", "AUTO")
