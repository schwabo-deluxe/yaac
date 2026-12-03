"""Simulation scenarios (``plan.sim.scenarios``): named lists of hand changes. HA-free.

A scenario is ``{"name": str, "overrides": [{"dt", "kind", "key", "value"}, ...]}``: at ``dt``
seconds after the start of a simulation or backtest, ``kind`` is applied to ``key``:

- ``input``: the value of input block ``key`` (until its series changes again)
- ``force``: output ``key`` (``"block.port"``) held at ``value``; ``release``: ``key``
  (``"block"`` or ``"block.port"``) released
- ``params``: block ``key`` gets the params ``value`` (an object)
- ``signal``: input block ``key`` follows the synthetic signal ``value`` (``null``: its series)
- ``answer``: question block ``key`` (ASK) gets the answer ``value`` (``yes``, ``no``,
  ``alt`` or a button label) to its open question

A simulation records the hand changes in this shape (``SimSession.scenario``), so a session can
be saved as a scenario and run again. Entries of blocks that are gone are skipped, not errors.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

KINDS = ("input", "force", "release", "params", "signal", "answer")
#: most scenarios per plan and hand changes per scenario
MAX_SCENARIOS = 50
MAX_OVERRIDES = 1000


def plan_scenarios(sim: Mapping[str, Any] | None) -> list[dict[str, Any]]:
    """``sim.scenarios`` of a plan; empty when missing or malformed."""
    raw = (sim or {}).get("scenarios")
    if not isinstance(raw, list):
        return []
    return [s for s in raw if isinstance(s, dict) and isinstance(s.get("name"), str)]


def scenario_overrides(sim: Mapping[str, Any] | None, name: str) -> list[dict[str, Any]] | None:
    """The hand changes of the scenario ``name`` (``None``: no such scenario)."""
    for s in plan_scenarios(sim):
        if s["name"] == name:
            overrides = s.get("overrides")
            return list(overrides) if isinstance(overrides, list) else []
    return None


def check_scenarios(sim: Mapping[str, Any] | None) -> list[str]:
    """Errors of ``sim.scenarios`` (the shape; values and block ids are checked when a
    scenario runs: a block that is gone is skipped)."""
    raw = (sim or {}).get("scenarios")
    if raw is None:
        return []
    if not isinstance(raw, list):
        return ["sim.scenarios must be a list"]
    if len(raw) > MAX_SCENARIOS:
        return [f"sim.scenarios: at most {MAX_SCENARIOS} scenarios"]
    errors: list[str] = []
    names: set[str] = set()
    for i, s in enumerate(raw):
        where = f"scenario {i + 1}"
        if not isinstance(s, dict):
            errors.append(f"{where} must be an object")
            continue
        name = s.get("name")
        if not isinstance(name, str) or not name.strip():
            errors.append(f"{where}: name missing")
            continue
        where = f"scenario {name!r}"
        if name in names:
            errors.append(f"{where}: name used twice")
        names.add(name)
        overrides = s.get("overrides", [])
        if not isinstance(overrides, list):
            errors.append(f"{where}: overrides must be a list")
            continue
        if len(overrides) > MAX_OVERRIDES:
            errors.append(f"{where}: at most {MAX_OVERRIDES} overrides")
            continue
        for j, o in enumerate(overrides):
            problem = _override_problem(o)
            if problem:
                errors.append(f"{where}: override {j + 1}: {problem}")
    return errors


def _override_problem(o: Any) -> str:
    if not isinstance(o, dict):
        return "must be an object"
    dt = o.get("dt")
    if isinstance(dt, bool) or not isinstance(dt, int | float) or not dt >= 0:
        return "dt must be a number >= 0"
    if o.get("kind") not in KINDS:
        return f"kind must be one of {', '.join(KINDS)}"
    if not isinstance(o.get("key"), str) or not o["key"]:
        return "key missing"
    if o["kind"] == "params" and not isinstance(o.get("value"), dict):
        return "params need an object as value"
    if o["kind"] == "signal" and not isinstance(o.get("value"), dict | None):
        return "a signal must be an object or null"
    return ""
