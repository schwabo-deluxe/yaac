"""Lossless block rename: rewrite a plan's block ids and everything that names them. HA-free.

``apply_renames`` works on the stored plan dict (not on ``Plan``), so nothing the model does not
know yet is lost. References handled: blocks, wires, ``sim.signals``, ``sim.scenarios`` keys and
``targets`` params (``[{plan, block}]`` of the central blocks, same plan only; other plans'
targets: ``retarget``). ``remap_key`` maps keys that start with a block id (retained states,
entity keys).
"""

from __future__ import annotations

import copy
import re
from typing import Any

from .composite import SEP
from .graph import ValidationError

#: block ids: letters, digits and underscore (the editor's rule)
BLOCK_ID_RE = re.compile(r"^[A-Za-z0-9_]+$")

#: scenario kinds whose ``key`` starts with a block id (``"block"`` or ``"block.port"``)
_SCENARIO_KEYED = ("input", "force", "release", "params", "signal", "answer")


def check_renames(data: dict[str, Any], renames: dict[str, str]) -> dict[str, str]:
    """The effective renames (no-ops dropped) or ValidationError: every old id exists, every new
    id is valid and the ids stay unique (a swap or a chain such as a->b, b->c is fine)."""
    errors: list[str] = []
    ids = [str(b.get("id")) for b in data.get("blocks", []) if isinstance(b, dict)]
    present = set(ids)
    clean: dict[str, str] = {}
    for old, new in renames.items():
        if not isinstance(old, str) or not isinstance(new, str):
            errors.append("renames: ids must be texts")
        elif old == new:
            continue
        elif old not in present:
            errors.append(f"{old}: no such block")
        elif not new:
            errors.append(f"{old}: new id is empty")
        elif not BLOCK_ID_RE.match(new):
            errors.append(f"{new}: only letters, digits and _ are allowed in a block id")
        else:
            clean[old] = new
    if not errors:
        final = [clean.get(i, i) for i in ids]
        for new in sorted({n for n in final if final.count(n) > 1}):
            errors.append(f"{new}: block id already used")
    if errors:
        raise ValidationError(errors)
    return clean


def remap_key(key: str, renames: dict[str, str]) -> str:
    """``key`` with a leading block id renamed: ``old`` or ``old/inner`` (block type instance
    inner blocks)."""
    head, sep, rest = key.partition(SEP)
    return renames[head] + sep + rest if head in renames else key


def _ref(value: Any, renames: dict[str, str]) -> Any:
    return renames.get(value, value) if isinstance(value, str) else value


def _scenario_key(key: Any, renames: dict[str, str]) -> Any:
    if not isinstance(key, str):
        return key
    head, dot, port = key.partition(".")
    return renames.get(head, head) + dot + port


def _targets(params: dict[str, Any], plan_id: str, renames: dict[str, str]) -> int:
    """Rename the ``{plan, block}`` links to ``plan_id`` in ``params`` in place; how many."""
    n = 0
    for val in params.values():
        if not isinstance(val, list):
            continue
        for t in val:
            if (
                isinstance(t, dict)
                and t.get("plan") == plan_id
                and isinstance(t.get("block"), str)
                and t["block"] in renames
            ):
                t["block"] = renames[t["block"]]
                n += 1
    return n


def apply_renames(data: dict[str, Any], renames: dict[str, str]) -> dict[str, Any]:
    """A copy of the plan dict ``data`` with the block ids renamed (``renames`` as returned by
    ``check_renames``), all simultaneously."""
    out = copy.deepcopy(data)
    plan_id = str(out.get("id", ""))
    for b in out.get("blocks", []):
        if isinstance(b, dict):
            b["id"] = _ref(b.get("id"), renames)
            if isinstance(b.get("params"), dict):
                _targets(b["params"], plan_id, renames)
    for w in out.get("wires", []):
        if isinstance(w, dict):
            for side in ("from", "to"):
                if isinstance(w.get(side), list) and w[side]:
                    w[side] = [_ref(w[side][0], renames), *w[side][1:]]
    sim = out.get("sim")
    if isinstance(sim, dict):
        if isinstance(sim.get("signals"), dict):
            sim["signals"] = {_ref(k, renames): v for k, v in sim["signals"].items()}
        for sc in sim.get("scenarios") or []:
            for o in (sc.get("overrides") or []) if isinstance(sc, dict) else []:
                if isinstance(o, dict) and o.get("kind") in _SCENARIO_KEYED:
                    o["key"] = _scenario_key(o.get("key"), renames)
    return out


def retarget(data: dict[str, Any], plan_id: str, renames: dict[str, str]) -> dict[str, Any] | None:
    """Plan dict ``data`` (another plan) with its central-block links to blocks of ``plan_id``
    renamed; None when it has none."""
    out = copy.deepcopy(data)
    n = 0
    for b in out.get("blocks", []):
        if isinstance(b, dict) and isinstance(b.get("params"), dict):
            n += _targets(b["params"], plan_id, renames)
    return out if n else None
