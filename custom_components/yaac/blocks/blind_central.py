"""The central layer of the ``BLINDS`` block: what a central block (``CENTRAL_SHADE``) asks of a
blind, put around the state machine of ``blind_core`` without changing it for blinds that no central
addresses. Priority: central lock > protection (wind) > central momentary command > local hand >
central state (sun protection off) > automatic. Protection is wind, frost and rain (rain only
for blinds with ``rain_retract``); like the wind each of them ends a manual position of a blind
unless its ``central_protect_hand`` is false.

Input ``_central`` (the central bus): ``{lock, wind, frost, rain, shade_off, cmd, seen,
sources}``; ``cmd`` = ``{id, kind, value, until}`` is a momentary command (up, down, pos, auto,
shade_now). Must not import homeassistant."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from ..engine.calendar import local

#: seconds after a central command in which the move is the command itself, not a manual move
SETTLE_S = 15.0
#: a position at or below / above this counts as down / up for the feedback
DOWN_BELOW = 5.0
UP_ABOVE = 95.0

#: kinds of commands that move the blind and keep it there like a manual position
MOVES = {"up": 100.0, "down": 0.0}


def parse(raw: Any) -> dict[str, Any] | None:
    """The bus value as a dict with all keys, None when no central addresses the block."""
    if not isinstance(raw, dict) or "sources" not in raw:  # (an unset DATA input is {})
        return None
    cmd = raw.get("cmd")
    return {
        "lock": raw.get("lock") is True,
        "wind": raw.get("wind") is True,
        "frost": raw.get("frost") is True,
        "rain": raw.get("rain") is True,
        "shade_off": raw.get("shade_off") is True,
        "cmd": cmd if isinstance(cmd, dict) and isinstance(cmd.get("id"), int) else None,
        "seen": raw["seen"] if isinstance(raw.get("seen"), int) else 0,
        "sources": raw.get("sources") if isinstance(raw.get("sources"), list) else [],
    }


#: what a block that was addressed before sees when no central addresses it any more
NEUTRAL: dict[str, Any] = {
    "lock": False, "wind": False, "frost": False, "rain": False, "shade_off": False,
    "cmd": None, "seen": 0, "sources": [],
}  # fmt: skip


def end_of_day(now: float) -> float:
    """The next local midnight (epoch seconds)."""
    d = local(now)
    return (d + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0).timestamp()


def _fresh(value: float, last: float | None) -> float:
    """``value``, shifted a little when the output wrote it last (so it is sent again)."""
    if last is not None and abs(last - value) < 0.2:
        return value + (-0.4 if value >= 100 else 0.4)
    return value


def command_position(cmd: dict[str, Any]) -> float | None:
    kind = cmd.get("kind")
    if kind in MOVES:
        return MOVES[str(kind)]
    v = cmd.get("value")
    if kind == "pos" and isinstance(v, int | float) and not isinstance(v, bool):
        return max(0.0, min(100.0, float(v)))
    return None


def before(
    cen: dict[str, Any],
    s: dict[str, Any],
    cst: dict[str, Any],
    c: dict[str, Any],
    spec: dict[str, Any],
    now: float,
    cmd: dict[str, Any] | None,
) -> None:
    """Before ``blind_step`` of one blind: settings from the central states, the end of a lock,
    protection over a hand position, a momentary move command. ``cmd`` is the new command of
    this execution (or None). ``s`` = state of the blind, ``cst`` = its central state."""
    c["central_shade_off"] = cen["shade_off"]
    c["central_wind"] = cen["wind"]
    c["central_frost"] = bool(cen.get("frost"))
    # (central rain only drives blinds that retract for rain)
    c["central_rain"] = bool(cen.get("rain")) and bool(c.get("rain_retract"))
    over = spec.get("central_protect_hand", True) is not False
    prot = cen["wind"] or c["central_frost"] or c["central_rain"]
    c["central_hold"] = False
    if "target" not in s:  # the first run builds the state: nothing to change yet
        cst["lock_prev"] = cen["lock"]
        return
    if cen["lock"]:
        # nothing moves, so a position that differs from the (suppressed) command is no manual move
        s["settle_until"] = max(s.get("settle_until", 0.0), now + SETTLE_S)
    if cst.get("lock_prev") and not cen["lock"] and s["target"] is not None and not s["hand"]:
        last = s["cmd"] if s["cmd"] is not None else s.get("sent")
        s["cmd"], s["t_cmd"] = _fresh(float(s["target"]), last), now  # drive to the target again
    if prot and over and (s["hand"] or cst.get("hand_c")):
        # protection ranks above a manual position (per blind): it ends, the wind guard drives up
        s["hand"], s["hand_until"] = False, 0.0
        cst["hand_c"], cst["c_pos"] = False, None
    pos = command_position(cmd) if cmd is not None else None
    # protection (central or the local wind guard) ranks above a command
    protected = (prot and over) or bool(s.get("wind"))
    if cmd is not None and pos is not None and not cen["lock"] and not protected:
        s["hand"], s["closed"], s["tilted"] = True, False, False
        s["privacy_hand"], s["wd_groups"], s["wd_up"] = False, [], None
        rel = float(c.get("t_release_min", 60.0)) * 60.0
        s["hand_until"] = end_of_day(now) if cmd.get("until") == "day_end" else now + rel
        s["cmd"], s["t_cmd"], s["settle_until"] = pos, now, now + SETTLE_S
        cst["hand_c"], cst["c_pos"], cst["until"] = True, pos, cmd.get("until")
        cst["c_emit"] = _fresh(pos, cst.get("c_emit"))
    cst["lock_prev"] = cen["lock"]
    # "until the end of the day": the position stays over switch points and absence
    c["central_hold"] = bool(
        cst.get("hand_c")
        and cst.get("until") == "day_end"
        and s.get("hand")
        and now < s.get("hand_until", 0.0)
    )


def c_rain_shown(cen: dict[str, Any], out: dict[str, Any]) -> bool:
    """The central rain protection is what holds the blind (it retracts for rain)."""
    return bool(cen.get("rain") and out.get("rain"))


def after(
    cen: dict[str, Any],
    s: dict[str, Any],
    cst: dict[str, Any],
    out: dict[str, Any],
    tx: dict[str, str],
    now: float = 0.0,
    pos_now: float | None = None,
) -> None:
    """After ``blind_step``: the position of a central command while the blind is in hand, the
    lock (no output), the reason text. Changes ``out`` in place."""
    if (
        cst.get("hand_c")
        and pos_now is not None
        and cst.get("c_pos") is not None
        and now >= s.get("settle_until", 0.0)
        and now - s.get("t_cmd", 0.0) > 120
        and abs(pos_now - cst["c_pos"]) > 5
    ):
        cst["hand_c"], cst["c_pos"] = False, None  # moved by hand since: a local manual position
    if cst.get("hand_c"):
        if not s["hand"]:
            cst["hand_c"], cst["c_pos"] = False, None
        elif out["pos"] is None and cst.get("c_pos") is not None:
            out["pos"] = cst["c_emit"]
    if cen["lock"]:
        out["pos"], out["tilt"] = None, None
        out["why"] = tx["why_central_lock"]
    elif cen["wind"] and s["wind"]:
        out["why"] = tx["why_central_wind"]
    elif c_rain_shown(cen, out):
        out["why"] = tx["why_central_rain"]
    elif cen.get("frost") and out.get("frost"):
        out["why"] = tx["why_central_frost"]
    elif cst.get("hand_c") and s["hand"]:
        out["why"] = tx["why_central_hand"]
    elif cen["shade_off"] and not (
        s["shade"]
        or s["hand"]
        or s["wind"]
        or s["privacy"]
        or s["closed"]
        or s["tilted"]
        or s["privacy_hand"]
    ):
        out["why"] = tx["why_central_shade_off"]


def feedback(
    cen: dict[str, Any] | None,
    results: list[tuple[str, dict[str, Any], Any]],
    csts: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    """The report to the central blocks: positions, manual / protected / locked, reason."""
    outs = [o for _, o, _ in results]
    # the position the blind reports, else the one commanded last
    pos = [p if p is not None else o["pos"] for _, o, p in results]
    pos = [p for p in pos if p is not None]
    return {
        "pos": round(sum(pos) / len(pos), 1) if pos else None,
        "up": bool(pos) and all(p >= UP_ABOVE for p in pos) and len(pos) == len(results),
        "down": bool(pos) and all(p <= DOWN_BELOW for p in pos) and len(pos) == len(results),
        "hand": any(o["hand"] for o in outs),
        "protect": any(o.get("protect", o["wind"]) for o in outs),
        "lock": bool(cen and cen["lock"]),
        "shade": any(o["shade"] for o in outs),
        "central_hand": any(c.get("hand_c") for c in csts.values()),
        "why": outs[0]["why"] if outs and len({o["why"] for o in outs}) == 1 else "",
    }


def status_counts(items: list[dict[str, Any]]) -> dict[str, Any]:
    """Counters of the target reports (the ``items`` of the feedback to a central block): each
    item has ``state`` (ok / off / missing / error) and, when it runs, the keys of ``feedback``."""
    names: dict[str, list[str]] = {k: [] for k in ("hand", "protect", "lock", "offline", "fault")}
    c = {"on": 0, "up": 0, "down": 0, "hand": 0, "protect": 0, "lock": 0, "offline": 0, "fault": 0}
    for it in items:
        label = str(it.get("name") or it.get("block") or "")
        state = it.get("state")
        if state == "off":
            c["offline"] += 1
            names["offline"].append(label)
            continue
        if state in ("missing", "error"):
            c["fault"] += 1
            names["fault"].append(label)
            continue
        c["on"] += 1
        for key in ("up", "down", "hand", "protect", "lock"):
            if it.get(key):
                c[key] += 1
                if key in names:
                    names[key].append(label)
    return {**c, "names": names}
