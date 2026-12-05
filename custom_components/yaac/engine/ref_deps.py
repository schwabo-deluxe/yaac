"""Plans that depend on another plan which does not run (pure, no Home Assistant).

A plan reads a reference (``REF_IN_*``) that another plan publishes (``REF_OUT_*``). When every
publisher of a name is disabled, stopped or failed, the readers get no value (their blocks turn
invalid and the room keeps its last setpoint). ``ref_problems`` finds these names for the repair
issues of the HA layer."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field

#: reasons a reference has no running publisher
NO_PUBLISHER = "no_publisher"
DISABLED = "disabled"
STOPPED = "stopped"
ERROR = "error"


@dataclass(frozen=True)
class PlanRefs:
    """What the dependency check needs to know about one plan."""

    id: str
    name: str
    enabled: bool
    #: ``running`` / ``fallback`` run; ``stopped`` / ``error`` do not
    status: str
    #: names of its value references read (``channels``: TEXT/DATA channels, which may have
    #: no sender at all, e.g. messages pushed by hand)
    reads: frozenset[str] = frozenset()
    reads_channels: frozenset[str] = frozenset()
    #: names it publishes
    publishes: frozenset[str] = frozenset()
    publishes_channels: frozenset[str] = frozenset()

    @property
    def reads_all(self) -> frozenset[str]:
        return self.reads | self.reads_channels

    @property
    def runs(self) -> bool:
        return self.enabled and self.status in ("running", "fallback")


@dataclass(frozen=True)
class RefProblem:
    """A reference that enabled plans read and no running plan publishes."""

    name: str
    reason: str
    #: (id, name) of the enabled plans that read it
    readers: tuple[tuple[str, str], ...]
    #: (id, name) of the plans that should publish it (empty: nobody does)
    publishers: tuple[tuple[str, str], ...] = field(default=())


def ref_problems(plans: Iterable[PlanRefs]) -> list[RefProblem]:
    """References read by an enabled plan whose publishers are all not running, sorted by name.
    A value reference nobody publishes counts, a channel nobody sends on does not."""
    plans = list(plans)
    problems: list[RefProblem] = []
    names = sorted({n for p in plans if p.enabled for n in p.reads | p.reads_channels})
    for name in names:
        readers = tuple((p.id, p.name) for p in plans if p.enabled and name in p.reads_all)
        channel = any(name in p.reads_channels for p in plans if p.enabled)
        pubs = [p for p in plans if name in p.publishes or name in p.publishes_channels]
        if any(p.runs for p in pubs):
            continue
        if not pubs:
            if channel and not any(name in p.reads for p in plans if p.enabled):
                continue
            reason = NO_PUBLISHER
        elif all(not p.enabled for p in pubs):
            reason = DISABLED
        elif any(p.enabled and p.status == "error" for p in pubs):
            reason = ERROR
        else:
            reason = STOPPED
        problems.append(RefProblem(name, reason, readers, tuple((p.id, p.name) for p in pubs)))
    return problems
