"""Structural plan checks across blocks (warnings, not errors): wiring that works on paper but
trips over its own writes. Pure functions over the wires; no homeassistant imports.

Every text starts with the block id (``"<id>: ..."``), like the other plan warnings, so the
editor can jump to the block.
"""

from __future__ import annotations

from typing import Any

from .graph import BlockSpec, Plan

#: blocks that shift or replace the value between HAND_OVERRIDE.OUT and the writer
OFFSET_TYPES = frozenset({"ADD", "SUB", "SEL", "RAMP", "ROOM_RAISE", "LIMIT"})

#: value-preserving blocks the echo check follows (anything else breaks the OUT/echo relation)
ECHO_PASS_TYPES = frozenset({
    "SEL", "LIMIT", "MIN", "MAX", "ROUND", "ADD", "SUB", "OUT_REAL", "JUMP_OUT", "JUMP_IN",
})  # fmt: skip


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float | str):
        return None
    try:
        return float(v)
    except ValueError:
        return None


def _const(spec: BlockSpec, port: str, default: float, wired: set[tuple[str, str]]) -> float:
    """A constant input (``params[port]``); ``default`` when unset, 0 when wired (unknown)."""
    if (spec.id, port) in wired:
        return 0.0
    v = _num(spec.params.get(port))
    return default if v is None else v


def _paths(start: str, port: str, by_src: dict[str, list[tuple[str, str, str]]]) -> list[list[str]]:
    """Every block-id path from ``start`` (its output ``port``) to a block without consumers."""
    out: list[list[str]] = []

    def walk(bid: str, path: list[str], first: bool) -> None:
        nxt = [d for p, d, _ in by_src.get(bid, []) if not first or p == port]
        nxt = [d for d in nxt if d not in path]
        if not nxt:
            if len(path) > 1:
                out.append(path)
            return
        for d in nxt:
            walk(d, [*path, d], False)

    walk(start, [start], True)
    return out


def control_warnings(plan: Plan, authored: Plan | None = None) -> list[str]:
    """Checks 1 to 4 on ``plan`` (the expanded plan), check 5 on ``authored`` (it still has the
    jump marks)."""
    blocks = {b.id: b for b in plan.blocks}
    by_src: dict[str, list[tuple[str, str, str]]] = {}
    feed: dict[tuple[str, str], tuple[str, str]] = {}
    for w in plan.wires:
        by_src.setdefault(w.src, []).append((w.src_port, w.dst, w.dst_port))
        feed[(w.dst, w.dst_port)] = (w.src, w.src_port)
    wired = set(feed)
    out: list[str] = []

    def entity_of(bid: str, prefix: str) -> str:
        b = blocks.get(bid)
        if b is None or not b.type.startswith(prefix):
            return ""
        return str(b.params.get("entity_id", "") or "")

    for ho in (b for b in plan.blocks if b.type == "HAND_OVERRIDE"):
        paths = _paths(ho.id, "OUT", by_src)
        writers: dict[str, list[str]] = {}  # OUT block id -> one path to it
        for p in paths:
            if blocks[p[-1]].type == "OUT_REAL":
                writers.setdefault(p[-1], p)
        # 1: echo tolerance
        tol = _num(ho.params["tol"]) if "tol" in ho.params else 0.3
        worst = 0.0
        act_src = feed.get((ho.id, "ACT"))
        act_ent = entity_of(act_src[0], "IN_") if act_src else ""
        for p in paths:
            last = blocks[p[-1]]
            if last.type != "OUT_REAL":
                continue
            # only writers of the entity ACT reads can echo back
            if act_ent and str(last.params.get("entity_id", "") or "") != act_ent:
                continue
            # only value-preserving blocks: PID, MUL, B2R, comparisons ... make the echo
            # unrelated to the OUT value, so such paths cannot be judged here
            if any(blocks[bid].type not in ECHO_PASS_TYPES for bid in p[1:]):
                continue
            # Worst echo = |value written - HAND_OVERRIDE.OUT|:
            #  - ROUND: nearest -> step/2, up/down -> step, plus HYST (the output may hold the
            #    previous step while the input is HYST beyond the switching point);
            #  - OUT deadband d: the written value may stay up to d from the (rounded) target.
            #    A ROUND with step >= d in front makes this 0: rounded values differ by at
            #    least step, so the deadband never holds one back. Otherwise it adds to the
            #    rounding error (held value within d of the rounded target).
            err = 0.0
            min_step = 0.0
            for bid in p[1:]:
                b = blocks[bid]
                if b.type == "ROUND":
                    step = _const(b, "STEP", 1.0, wired)
                    if step > 0:
                        half = (
                            step
                            if str(b.params.get("MODE", "nearest")) in ("up", "down")
                            else step / 2
                        )
                        err += half + max(_const(b, "HYST", 0.0, wired), 0.0)
                        min_step = max(min_step, step)
                elif b.type == "OUT_REAL":
                    d = max(_const(b, "deadband", 0.0, wired), 0.0)
                    if d > min_step:
                        err += d
            worst = max(worst, err)
        if tol is not None and worst > 0 and worst > tol + 1e-9:
            out.append(
                f"{ho.id}: the rounding or deadband behind OUT can move the value by up to "
                f"{worst:g}, which is above tol {tol:g}: the echo can start a manual pause "
                "by itself. Raise tol above it or use a finer step"
            )
        # 2: offset behind the block without FREEZE
        if (ho.id, "FREEZE") not in wired and not ho.params.get("FREEZE"):
            for bid in dict.fromkeys(
                b for p in paths for b in p[1:-1] if blocks[b].type in OFFSET_TYPES
            ):
                if any(bid in p and blocks[p[-1]].type == "OUT_REAL" for p in paths):
                    out.append(
                        f"{ho.id}: {blocks[bid].type} {bid} changes the value behind OUT and "
                        "FREEZE is not wired: the change can look like a manual one"
                    )
                    break
        # 3: ACT reads another entity than the one written
        src = feed.get((ho.id, "ACT"))
        act = entity_of(src[0], "IN_") if src else ""
        written = {str(blocks[w].params.get("entity_id", "") or "") for w in writers} - {""}
        if act and written and act not in written:
            out.append(
                f"{ho.id}: ACT reads {act} but the output behind OUT writes "
                f"{', '.join(sorted(written))}: the manual change is compared with another value"
            )
    # 4: learner SP
    for sl in (b for b in plan.blocks if b.type == "SETPOINT_LEARN"):
        a, sp = feed.get((sl.id, "ACT")), feed.get((sl.id, "SP"))
        act = entity_of(a[0], "IN_") if a else ""
        if not act or sp is None:
            continue
        for o in plan.blocks:
            if o.type != "OUT_REAL" or str(o.params.get("entity_id", "") or "") != act:
                continue
            src = feed.get((o.id, "IN"))
            if src is not None and src != sp:
                out.append(
                    f"{sl.id}: SP should be the value at the input of {o.id} (the value written "
                    f"to {act}), not another source: own writes would count as manual changes"
                )
                break
    # 5: IN block whose only consumers are jump marks
    base = authored if authored is not None else plan
    consumers: dict[str, list[str]] = {}
    for w in base.wires:
        consumers.setdefault(w.src, []).append(w.dst)
    types = {b.id: b.type for b in base.blocks}
    for b in base.blocks:
        dst = consumers.get(b.id)
        if (
            b.type.startswith("IN_")
            and dst
            and all(types.get(d, "").startswith("JUMP_OUT_") for d in dst)
        ):
            out.append(
                f"{b.id}: only jump marks read this input: use an IN block with the same "
                "entity on each sheet instead of relaying it"
            )
    return out
