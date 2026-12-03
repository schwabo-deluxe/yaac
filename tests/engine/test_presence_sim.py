"""Template "Presence simulation": min on/off times over a week, holiday off = nothing, ambient
light around sunset for ~4 h, off once when the holiday ends, manual switching left alone, no
flicker on a restart (FakeClock, output gates like the manager)."""

from __future__ import annotations

import ast
import copy
from collections.abc import Callable, Iterator
from datetime import date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.yaac.builtin_snippets import load_builtin_snippets
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan
from custom_components.yaac.engine.io import OutputGate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.types import CodePolicy, PortType

SNIP = next(s for s in load_builtin_snippets() if s["id"] == "builtin_presence_sim")
BERLIN = ZoneInfo("Europe/Berlin")
LIGHTS = {"out_lamp": "act_lamp", "out_amb": "act_amb"}


@pytest.fixture(autouse=True)
def berlin() -> Iterator[None]:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    yield
    cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def at(*args: int) -> float:
    return datetime(*args, tzinfo=BERLIN).timestamp()  # type: ignore[misc,arg-type]


def sunset(day: date) -> float:
    s = cal.sun_events(day, cal.SITE.lat, cal.SITE.lon)[1]
    assert s is not None
    return s


class Home:
    """The template running like on Home Assistant: an output gate per light that starts at
    the light's state, lights that take what is written and report it back (``act``)."""

    def __init__(
        self,
        clock: FakeClock,
        holiday: bool,
        seed: int = 1,
        on: dict[str, bool] | None = None,
        states: dict[str, Any] | None = None,
        writes: dict[str, list[tuple[float, bool]]] | None = None,
    ) -> None:
        snip = copy.deepcopy(SNIP)
        for b in snip["blocks"]:
            if b["type"] == "CONST_DATA":
                b["params"]["value"]["seed"] = seed
        plan = Plan.from_dict({"id": "p", "blocks": snip["blocks"], "wires": snip["wires"]})
        self.clock = clock
        self.on = dict(on or dict.fromkeys(LIGHTS, False))
        self.writes = writes if writes is not None else {k: [] for k in LIGHTS}
        self.gates = {
            bid: OutputGate(clock, self._writer(bid), PortType.BOOL, current=self.on[bid])
            for bid in LIGHTS
        }
        self.rt = Runtime(
            plan, clock, lambda bid, v: self.gates[bid].update(v), policy=CodePolicy(code=True)
        )
        if states:
            self.rt.restore(states)
        self.rt.blocks["holiday"].value = holiday  # type: ignore[attr-defined]
        for out, act in LIGHTS.items():
            self.rt.blocks[act].value = self.on[out]  # type: ignore[attr-defined]
        self.rt.start()

    def _writer(self, bid: str) -> Callable[[Any], None]:
        return lambda value: self._write(bid, value)

    def _write(self, bid: str, value: Any) -> None:
        self.writes[bid].append((self.clock.now(), bool(value)))
        self.on[bid] = bool(value)
        self.rt.set_input(LIGHTS[bid], bool(value))

    def by_hand(self, bid: str, value: bool) -> None:
        self.on[bid] = value
        self.rt.set_input(LIGHTS[bid], value)

    def holiday(self, value: bool) -> None:
        self.rt.set_input("holiday", value)

    def run_until(self, t: float) -> None:
        while self.clock.now() < t:
            self.clock.advance(min(3600.0, t - self.clock.now()))

    def restart(self) -> Home:
        states = copy.deepcopy(self.rt.retained_states())
        self.rt.stop()
        holiday = self.rt.blocks["holiday"].value  # type: ignore[attr-defined]
        return Home(self.clock, holiday, on=self.on, states=states, writes=self.writes)


def phases(writes: list[tuple[float, bool]]) -> list[tuple[float, float]]:
    """(on, off) times; the values alternate, starting with on."""
    assert [v for _, v in writes] == [i % 2 == 0 for i in range(len(writes))]
    return [(writes[i][0], writes[i + 1][0]) for i in range(0, len(writes) - 1, 2)]


@pytest.mark.parametrize("seed", [1, 2, 3, 4])
def test_week_min_times_window_and_ambient(seed: int) -> None:
    t0 = at(2026, 11, 30, 12, 0)  # Monday
    clock = FakeClock(t0)
    home = Home(clock, holiday=True, seed=seed)
    home.run_until(t0 + 7 * 86400)
    lamp = phases(home.writes["out_lamp"])
    days = [date(2026, 11, 30) + timedelta(days=i) for i in range(7)]
    for on, off in lamp:
        assert 5 * 60 <= off - on <= 15 * 60 + 1  # strict minimum on time
        day = datetime.fromtimestamp(on, BERLIN).date()
        if datetime.fromtimestamp(on, BERLIN).hour < 12:
            day -= timedelta(days=1)
        assert on >= sunset(day) - 50 * 60 - 1  # window: sunset - 30 min - 20 min jitter at most
        assert on < at(day.year, day.month, day.day, 23, 50)  # 23:30 + 20 min at most
    for (_, off), (on, _) in zip(lamp, lamp[1:], strict=False):
        assert on - off >= 20 * 60  # strict minimum off time
    for day in days:  # switched every evening, several times
        n = sum(1 for on, _ in lamp if sunset(day) - 3600 < on < sunset(day) + 9 * 3600)
        assert n >= 3
    amb = phases(home.writes["out_amb"])
    assert len(amb) == 7  # once per evening
    for day, (on, off) in zip(days, amb, strict=True):
        assert abs(on - sunset(day)) <= 20 * 60 + 1  # sunset +- jitter
        assert 3.5 * 3600 <= off - on <= 4.5 * 3600 + 1


def test_seed_repeats_and_differs() -> None:
    def run(seed: int) -> dict[str, list[tuple[float, bool]]]:
        clock = FakeClock(at(2026, 11, 30, 12, 0))
        home = Home(clock, holiday=True, seed=seed)
        home.run_until(at(2026, 12, 2, 12, 0))
        return home.writes

    assert run(7) == run(7)
    assert run(7) != run(8)


def test_seed_zero_is_random() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=True, seed=0)
    home.run_until(at(2026, 12, 1, 12, 0))
    assert len(home.writes["out_amb"]) == 2
    assert all(5 * 60 <= b - a for a, b in phases(home.writes["out_lamp"]))


def test_nothing_while_holiday_off() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=False, on={"out_lamp": True, "out_amb": False})
    home.run_until(at(2026, 12, 3, 12, 0))
    home.by_hand("out_amb", True)
    home.by_hand("out_lamp", False)
    home.run_until(at(2026, 12, 7, 12, 0))
    assert home.writes == {"out_lamp": [], "out_amb": []}


def test_holiday_end_switches_off_once_only_own_lights() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=True)
    home.run_until(at(2026, 11, 30, 19, 0))
    assert home.on["out_amb"] is True
    if home.on["out_lamp"]:  # wait for an off phase of the lamp
        home.run_until(home.writes["out_lamp"][-1][0] + 15 * 60 + 1)
    assert home.on["out_lamp"] is False
    home.by_hand("out_lamp", True)  # someone switches the lamp on by hand
    n_lamp = len(home.writes["out_lamp"])
    home.holiday(False)
    assert home.writes["out_amb"][-1] == (clock.now(), False)  # off once
    assert home.on == {"out_lamp": True, "out_amb": False}  # the lamp is left alone
    home.by_hand("out_amb", True)  # on by hand later: not switched off again
    home.run_until(at(2026, 12, 2, 12, 0))
    assert len(home.writes["out_lamp"]) == n_lamp
    assert home.writes["out_amb"][-1][1] is False and home.on["out_amb"] is True


def test_lamp_on_by_hand_is_never_switched_off() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=True, on={"out_lamp": True, "out_amb": False})
    home.run_until(at(2026, 12, 1, 12, 0))
    assert home.writes["out_lamp"] == []  # always on by hand: never taken over
    assert len(home.writes["out_amb"]) == 2


def test_switched_off_by_hand_lets_go() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=True)
    home.run_until(at(2026, 11, 30, 19, 0))
    assert home.on["out_amb"] is True
    home.by_hand("out_amb", False)
    clock.advance(60)
    home.holiday(False)  # nothing to switch off: the simulation let it go
    home.run_until(at(2026, 11, 30, 23, 59))
    assert len(home.writes["out_amb"]) == 1


def test_ambient_starts_late_while_half_the_time_is_left() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=False)
    home.run_until(sunset(date(2026, 11, 30)) + 80 * 60)
    home.holiday(True)  # switched on later that evening: on until the planned end
    assert home.writes["out_amb"] == [(clock.now(), True)]
    home.run_until(at(2026, 12, 1, 3, 0))
    (on, off), = phases(home.writes["out_amb"])  # fmt: skip
    assert off - sunset(date(2026, 11, 30)) <= 4.5 * 3600 + 20 * 60 + 1
    home2 = Home(FakeClock(at(2026, 11, 30, 12, 0)), holiday=False)
    home2.run_until(sunset(date(2026, 11, 30)) + 3 * 3600)
    home2.holiday(True)  # too late: not that evening
    home2.run_until(at(2026, 12, 1, 12, 0))
    assert home2.writes["out_amb"] == []


def test_restart_does_not_flicker() -> None:
    clock = FakeClock(at(2026, 11, 30, 12, 0))
    home = Home(clock, holiday=True)
    home.run_until(at(2026, 11, 30, 19, 0))
    while not home.on["out_lamp"]:  # a moment with both lights on
        clock.advance(60)
    lamp_off_at = home.writes["out_lamp"][-1][0]
    n = {k: len(v) for k, v in home.writes.items()}
    home = home.restart()
    clock.advance(1)
    assert {k: len(v) for k, v in home.writes.items()} == n  # nothing written
    home.run_until(lamp_off_at + 15 * 60 + 1)  # the planned off time is kept
    assert home.on["out_lamp"] is False
    off = home.writes["out_lamp"][-1][0]
    assert 5 * 60 <= off - lamp_off_at <= 15 * 60 + 1
    home.by_hand("out_lamp", True)  # in the off phase: switched on by hand
    n = {k: len(v) for k, v in home.writes.items()}
    home = home.restart()
    clock.advance(1)
    assert {k: len(v) for k, v in home.writes.items()} == n  # still nothing written
    assert home.on["out_lamp"] is True
    home.holiday(False)  # ends: only the ambient light (the simulation's) goes off
    assert home.on == {"out_lamp": True, "out_amb": False}


def test_german_code_is_the_same_program() -> None:
    blocks = {b["id"]: b for b in SNIP["blocks"]}
    for bid, prm in SNIP["i18n"]["de"]["params"].items():
        en = ast.dump(ast.parse(blocks[bid]["params"]["code"]))
        assert ast.dump(ast.parse(prm["code"])) == en
