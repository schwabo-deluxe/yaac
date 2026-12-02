"""scripts/thermal_identify.py: heat input per room from the duty LTS, the mean valve level LTS
or the single valves' state history (synthetic raw data, no HA)."""

from __future__ import annotations

import importlib.util
import json
import math
import sys
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "thermal_identify.py"
T0 = 1_780_000_000 - 1_780_000_000 % 3600
H = 3600.0


@pytest.fixture(scope="module")
def ti() -> ModuleType:
    spec = importlib.util.spec_from_file_location("thermal_identify", SCRIPT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _raw(n: int, valve: list[float | None], duty: list[float | None]) -> dict[str, Any]:
    room = {
        "temp": "sensor.t",
        "duty": "sensor.duty",
        "valve": "sensor.ventil_mittel_x",
        "valves": ["number.ch1", "number.ch2"],
    }
    stats = {
        "sensor.t": [[T0 + k * H, 21.0] for k in range(n)],
        "sensor.duty": [[T0 + k * H, v] for k, v in enumerate(duty)],
        "sensor.ventil_mittel_x": [[T0 + k * H, v] for k, v in enumerate(valve)],
    }
    hist = {
        "number.ch1": [[T0, 0.0], [T0 + 0.5 * H, 100.0]],  # half of hour 0, then on
        "number.ch2": [[T0, 0.0]],
    }
    return {
        "start": T0,
        "end": T0 + n * H,
        "stats": stats,
        "history": hist,
        "rooms": {"x": room},
    }


def test_room_table_has_a_valve_mean_per_room(ti: ModuleType) -> None:
    for name, r in ti.ROOMS.items():
        assert r["valve"] == f"sensor.ventil_mittel_{name}"


def test_kitchen_is_in_the_room_table(ti: ModuleType) -> None:
    k = ti.ROOMS["kueche"]
    assert k["temp"] == "sensor.kuche_wandthermostat_temperatur"
    assert k["valve"] == "sensor.ventil_mittel_kueche"
    assert k["valves"] == ["number.kuche_fussbodenheizungsaktor_level_ch1"]
    assert "duty" not in k and "window" not in k


def test_kitchen_fetch_and_series_without_duty_or_window(
    ti: ModuleType, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The kitchen has no duty and no window sensor: fetch asks only for what exists, the valve
    LTS gives the heat input and no hour is excluded; duty mode gives no heat input."""
    sent: list[list[dict[str, Any]]] = []

    def fake_ws(cmds: list[dict[str, Any]]) -> list[dict[str, Any]]:
        sent.append(cmds)
        return [{}] + ([{}] if len(cmds) > 1 else [])

    monkeypatch.setattr(ti, "ws", fake_ws)
    rooms = {"kueche": ti.ROOMS["kueche"]}
    ti.fetch(rooms, 1.0, history=True)
    ids = sent[-1][0]["statistic_ids"]
    assert "sensor.kuche_wandthermostat_temperatur" in ids
    assert "sensor.ventil_mittel_kueche" in ids
    assert sent[-1][1]["entity_ids"] == ["number.kuche_fussbodenheizungsaktor_level_ch1"]
    n = 3
    raw = {
        "start": T0,
        "end": T0 + n * H,
        "stats": {
            "sensor.kuche_wandthermostat_temperatur": [[T0 + k * H, 19.0] for k in range(n)],
            "sensor.ventil_mittel_kueche": [[T0 + k * H, 40.0] for k in range(n)],
        },
        "history": {},
        "rooms": rooms,
    }
    s = ti.room_series(raw, "kueche", "valves")
    assert s["temp"] == [19.0] * n
    assert s["u"] == pytest.approx([0.4] * n)
    assert not any(s["exclude"])
    u = ti.room_series(raw, "kueche", "duty")["u"]
    assert all(v is None or math.isnan(v) for v in u)


def test_valves_reads_the_mean_valve_lts_in_percent(ti: ModuleType) -> None:
    raw = _raw(4, [0.0, 50.0, None, 100.0], [10.0, 10.0, 10.0, 10.0])
    u = ti.room_series(raw, "x", "valves")["u"]
    assert u[0] == 0.0 and u[1] == 0.5 and u[3] == 1.0
    assert u[2] is not None and 0.5 <= u[2] <= 1.0  # short gap filled
    assert ti.room_series(raw, "x", "duty")["u"] == [0.1] * 4


def test_valves_history_keeps_the_state_history_path(ti: ModuleType) -> None:
    raw = _raw(3, [None] * 3, [None] * 3)
    u = ti.room_series(raw, "x", "valves_history")["u"]
    # channel 1: 50 % in hour 0, then 100 %; channel 2: 0 % -> mean of both
    assert u[0] == pytest.approx(0.25)
    assert u[1] == pytest.approx(0.5)


def test_room_without_valve_sensor_has_no_heat_input(ti: ModuleType) -> None:
    raw = _raw(2, [None, None], [None, None])
    del raw["rooms"]["x"]["valve"]
    u = ti.room_series(raw, "x", "valves")["u"]
    assert all(v is None or math.isnan(v) for v in u)


def test_fetch_asks_for_the_valve_lts_and_history_only_on_request(
    ti: ModuleType, monkeypatch: pytest.MonkeyPatch
) -> None:
    sent: list[list[dict[str, Any]]] = []

    def fake_ws(cmds: list[dict[str, Any]]) -> list[dict[str, Any]]:
        sent.append(cmds)
        return [{}] + ([{}] if len(cmds) > 1 else [])

    monkeypatch.setattr(ti, "ws", fake_ws)
    rooms = {"x": _raw(1, [None], [None])["rooms"]["x"]}
    ti.fetch(rooms, 1.0, history=False)
    assert len(sent[-1]) == 1
    assert "sensor.ventil_mittel_x" in sent[-1][0]["statistic_ids"]
    ti.fetch(rooms, 1.0, history=True)
    assert sent[-1][1]["entity_ids"] == ["number.ch1", "number.ch2"]


def test_offline_load_adds_new_room_keys(
    ti: ModuleType, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """A raw.json from before the valve LTS: the room table supplies the new key, the run
    completes (no fit for lack of data) and writes the result file."""
    raw = _raw(6, [None] * 6, [20.0] * 6)
    del raw["rooms"]["x"]["valve"]
    raw["stats"]["sensor.ventil_mittel_x"] = []
    path = tmp_path / "raw.json"
    path.write_text(json.dumps(raw), encoding="utf-8")
    monkeypatch.setattr(ti, "ROOMS", {"x": {"valve": "sensor.ventil_mittel_x", "temp": "t"}})
    argv = ["thermal_identify", "--load", str(path), "--heat", "valves", "--out", str(tmp_path)]
    monkeypatch.setattr(sys, "argv", argv)
    ti.main()
    out = json.loads((tmp_path / "fit_valves.json").read_text(encoding="utf-8"))
    assert out["heat"] == "valves" and "x" in out["fits"]
