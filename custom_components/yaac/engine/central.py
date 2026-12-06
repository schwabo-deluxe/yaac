"""The central bus: central blocks (``CENTRAL_*``) hold states (lock, protection, ...) and send
momentary commands (all down, back to automatic, ...) to target blocks in any plan. The target
plans are not changed: a list of ``{plan, block}`` in the central block says who is addressed.

The bus keeps the states (snapshot semantics: a target that starts later gets the current state at
once), executes commands once (never replays them), merges several centrals on one target (lock and
protection OR-ed, momentary: the last command wins) and releases the states of a central whose plan
stops (protection is held ``PROTECT_HOLD_S`` longer). Pure: delivery goes through a callback of the
manager. Must not import homeassistant."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from .calendar import wall
from .clock import Clock, Timer

#: states of a central block that count as protection (kept after the central stops)
PROTECT_STATES = ("wind", "frost", "rain")
#: seconds a protection state is held after its central block stopped
PROTECT_HOLD_S = 300.0
#: all boolean states of the shading domain
SHADE_STATES = ("lock", "wind", "frost", "rain", "shade_off")

Key = tuple[str, str]  # (plan id, block id)


@dataclass
class CentralSource:
    """What a central block publishes."""

    states: dict[str, bool]
    targets: list[Key]
    #: how long a command's manual position lasts: ``rules`` (like a local one) or ``day_end``
    hand_until: str = "rules"
    #: name shown in the target's tooltip
    name: str = ""
    #: a stopped central: states released, protection held until this time
    hold_until: float = 0.0


@dataclass
class _Cmd:
    id: int
    kind: str
    value: float | None
    until: str
    source: Key


@dataclass
class CentralBus:
    """``deliver(target, value)`` is called when what a target gets changed (``value`` is the
    dict of ``merged``, or None when nothing addresses the target any more)."""

    clock: Clock
    deliver: Callable[[Key, dict[str, Any] | None], None]
    sources: dict[Key, CentralSource] = field(default_factory=dict)
    #: last command per target (kept until the target runs it; a started target never gets one)
    cmds: dict[Key, _Cmd] = field(default_factory=dict)
    _seq: int = 0
    _timers: dict[Key, Timer] = field(default_factory=dict)
    _sent: dict[Key, dict[str, Any] | None] = field(default_factory=dict)

    def __post_init__(self) -> None:
        # command ids grow across restarts too (wall clock: the loop clock restarts at a reboot)
        self._seq = int(wall(self.clock) * 1000)

    # -- queries ----------------------------------------------------------------------
    def addressed(self, target: Key) -> bool:
        return any(target in src.targets for src in self.sources.values())

    def centrals_of(self, target: Key) -> list[Key]:
        return [k for k, src in self.sources.items() if target in src.targets]

    def merged(self, target: Key, with_cmd: bool = True) -> dict[str, Any] | None:
        """What ``target`` gets: states OR-ed over its centrals, the last command, the centrals
        (name, states); None when no central addresses it."""
        now = self.clock.now()
        srcs = [(k, s) for k, s in self.sources.items() if target in s.targets]
        if not srcs:
            return None
        out: dict[str, Any] = dict.fromkeys(SHADE_STATES, False)
        items: list[dict[str, Any]] = []
        for k, s in srcs:
            held = now < s.hold_until
            states = {n: bool(v) for n, v in s.states.items()}
            if held:  # a stopped central: only protection stays for a while
                states = {n: v for n, v in states.items() if n in PROTECT_STATES}
            for n in SHADE_STATES:
                out[n] = out[n] or states.get(n, False)
            items.append(
                {
                    "plan": k[0],
                    "block": k[1],
                    "name": s.name,
                    "stopped": s.hold_until > 0,
                    **{n: states.get(n, False) for n in SHADE_STATES},
                }
            )
        cmd = self.cmds.get(target)
        out["cmd"] = (
            {"id": cmd.id, "kind": cmd.kind, "value": cmd.value, "until": cmd.until}
            if cmd is not None and with_cmd
            else None
        )
        #: the id of the last command: a target that starts now has "seen" it (no replay)
        out["seen"] = cmd.id if cmd is not None and not with_cmd else 0
        out["sources"] = items
        return out

    # -- updates ----------------------------------------------------------------------
    def update(
        self,
        key: Key,
        states: dict[str, bool],
        targets: list[Key],
        hand_until: str = "rules",
        name: str = "",
        cmds: list[tuple[str, float | None]] | None = None,
    ) -> dict[Key, bool]:
        """A central block executed: take its states, targets and new commands, deliver what
        changed. Returns the targets of the new commands: ``{target: addressed}`` (for the
        feedback; a target that is not running does not run the command)."""
        old = self.sources.get(key)
        before = set(old.targets) if old else set()
        timer = self._timers.pop(key, None)
        if timer is not None:
            timer.cancel()
        self.sources[key] = CentralSource(dict(states), list(targets), hand_until, name)
        affected = before | set(targets)
        for kind, value in cmds or []:
            self._seq = max(self._seq + 1, int(wall(self.clock) * 1000))
            cmd = _Cmd(self._seq, kind, value, hand_until, key)
            for t in targets:
                self.cmds[t] = cmd
        self._push(affected)
        return dict.fromkeys(targets, True) if cmds else {}

    def release(self, key: Key) -> None:
        """The central block stopped (plan stopped, disabled, failed) or was removed: its states
        end now, protection is held ``PROTECT_HOLD_S`` more (the source stays in the list with a
        hold time). Does nothing for an unknown central."""
        src = self.sources.get(key)
        if src is None:
            return
        affected = set(src.targets)
        if any(src.states.get(n) for n in PROTECT_STATES):
            src.hold_until = self.clock.now() + PROTECT_HOLD_S
            self._timers[key] = self.clock.call_later(PROTECT_HOLD_S, lambda: self._expire(key))
        else:
            del self.sources[key]
        self._push(affected)

    def forget(self, key: Key) -> None:
        """Drop a central block without a hold (the block was removed from its plan)."""
        src = self.sources.pop(key, None)
        timer = self._timers.pop(key, None)
        if timer is not None:
            timer.cancel()
        if src is not None:
            self._push(set(src.targets))

    def _expire(self, key: Key) -> None:
        self._timers.pop(key, None)
        src = self.sources.get(key)
        if src is None or src.hold_until <= 0:
            return
        del self.sources[key]
        self._push(set(src.targets))

    def _push(self, targets: set[Key]) -> None:
        for t in sorted(targets):
            value = self.merged(t)
            if t in self._sent and self._sent[t] == value:
                continue
            self._sent[t] = value
            self.deliver(t, value)
            if value is None:  # nobody addresses it any more: forget its command and state
                self.cmds.pop(t, None)
                self._sent.pop(t, None)

    def snapshot(self, target: Key) -> dict[str, Any] | None:
        """The state for a target that starts now: no command (they are never replayed)."""
        return self.merged(target, with_cmd=False)
