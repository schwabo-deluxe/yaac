"""SG Ready contacts and switching rules (HA-free), shared by ``SG_READY`` and the planners.

States and contacts ``SG1:SG2``: 1 lock = 1:0, 2 normal = 0:0, 3 boost = 0:1, 4 force = 1:1
(``swap`` exchanges the two contacts).

Rules: the wanted state is ``EN`` false -> 2; ``LOCK`` (when allowed) -> 1; ``FORCE`` -> 4 (3
without ``use_force``); ``BOOST`` -> 3; else 2. A change waits until the time in the current state
reaches its hold time (``boost_hold_min`` for 3/4, ``hold_min`` for 1/2); 3 <-> 4 is one state for
the hold (changes at once, the time keeps running). Entering 1 is immediate. A lock ends at once
when its single (``lock_max_min``) or daily (``lock_day_max_min``) budget is used up; after a
lock, ``lock_pause_min`` of other states pass before the next one.

Safety (``step`` keywords): ``ext`` = an external (utility) lock runs: the state is 1 at once,
whatever the holds and budgets, and its time counts into the single and daily lock budget (the
pause follows it; an own lock may only continue it within the budget, without an own request the
lock ends together with the external one). ``veto`` = a hard veto (room / tank too cold, stale
data): no own lock, a running own lock ends at once. ``no_start`` = an own lock may not start now
(compressor minimum run time). ``limit`` (§14a dimming) and ``EN`` false end boost / force at
once, without ``boost_hold_min``; neither ever produces a lock. ``no_boost`` (a veto against
heating more: stale or invalid data, tank / room too warm) acts like ``limit``. ``no_force``
turns FORCE into BOOST (compressor minimum off time).

Boost / force budget: boost and force together last at most ``boost_max_min`` (state 3/4 in a
row) and force alone ``force_max_min`` (0 = no limit). When a budget is used up the state ends
at once (force falls back to boost, boost to normal) and stays refused (``boost_spent`` /
``force_spent``) until the request is gone (BOOST and FORCE false / FORCE false) once.

Supported states (``states``, setting ``sg_states``): a state the heat pump does not support is
never wanted: no own lock without 1, FORCE gives BOOST without 4, BOOST (and FORCE) give NORMAL
without 3, and an external lock without 1 acts like §14a dimming (boost / force end at once).
``lock_is_evu`` (state 1 shares the utility terminal) always counts 1 as supported.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

from .thermal import BOOST, FORCE, LOCK, NORMAL

CONTACTS: dict[int, tuple[bool, bool]] = {
    LOCK: (True, False),
    NORMAL: (False, False),
    BOOST: (False, True),
    FORCE: (True, True),
}
EPS = 1e-6
ALL_STATES: frozenset[int] = frozenset((LOCK, NORMAL, BOOST, FORCE))


def parse_states(v: Any) -> frozenset[int]:
    """Supported states of a ``sg_states`` text such as ``"1-2-3"`` (normal is always
    supported); anything else = all four."""
    if not isinstance(v, str):
        return ALL_STATES
    out = {int(ch) for ch in v if ch in "1234"}
    return frozenset(out | {NORMAL}) if out else ALL_STATES


def contacts(state: int, swap: bool = False) -> tuple[bool, bool]:
    """(SG1, SG2) of a state."""
    a, b = CONTACTS.get(state, CONTACTS[NORMAL])
    return (b, a) if swap else (a, b)


def decode(sg1: bool, sg2: bool, swap: bool = False) -> int:
    """SG state 1-4 of the two contacts."""
    if swap:
        sg1, sg2 = sg2, sg1
    for state, pair in CONTACTS.items():
        if pair == (bool(sg1), bool(sg2)):
            return state
    return NORMAL  # unreachable


@dataclass(frozen=True)
class SgRules:
    hold_min: float = 10.0
    boost_hold_min: float = 20.0
    lock_max_min: float = 120.0
    lock_pause_min: float = 120.0
    lock_day_max_min: float = 360.0
    use_force: bool = True
    #: longest boost + force in a row / longest force in a row (min); 0 = no limit
    boost_max_min: float = 240.0
    force_max_min: float = 60.0
    #: states the heat pump supports (``sg_states``); a state outside is never set
    states: frozenset[int] = ALL_STATES

    @classmethod
    def from_cfg(cls, c: Mapping[str, Any]) -> SgRules:
        return cls(
            float(c.get("hold_min", 10.0)),
            float(c.get("boost_hold_min", 20.0)),
            float(c.get("lock_max_min", 120.0)),
            float(c.get("lock_pause_min", 120.0)),
            float(c.get("lock_day_max_min", 360.0)),
            bool(c.get("use_force", True)),
            float(c.get("boost_max_min", 240.0)),
            float(c.get("force_max_min", 60.0)),
            parse_states(c.get("sg_states")) | ({LOCK} if c.get("lock_is_evu") is True else set()),
        )

    def hold_s(self, state: int) -> float:
        return 60.0 * (self.boost_hold_min if state in (BOOST, FORCE) else self.hold_min)


def _group(state: int) -> int:
    return BOOST if state in (BOOST, FORCE) else state


class SgMachine:
    """State of the rules; plain attributes (retain)."""

    def __init__(self) -> None:
        self.state = NORMAL
        #: seconds in the current state (group 3/4 counts as one); long ago at the start
        self.t_state = 1e9
        #: seconds of the running lock, seconds of lock today, pause left after a lock (s)
        self.lock_s = 0.0
        self.day_lock_s = 0.0
        self.pause_s = 0.0
        #: the running lock is an external (utility) one
        self.ext = False
        #: seconds in force in a row; boost / force budget used up (refused until the request ends)
        self.t_force = 0.0
        self.boost_spent = False
        self.force_spent = False

    def new_day(self) -> None:
        self.day_lock_s = 0.0

    def lock_allowed(self, r: SgRules) -> bool:
        if self.state == LOCK:
            return self.lock_s < r.lock_max_min * 60 - EPS and (
                self.day_lock_s < r.lock_day_max_min * 60 - EPS
            )
        return (
            self.pause_s <= EPS
            and r.lock_max_min > 0
            and self.day_lock_s < r.lock_day_max_min * 60 - EPS
        )

    def wanted(
        self,
        r: SgRules,
        lock: bool,
        boost: bool,
        force: bool,
        en: bool,
        *,
        limit: bool = False,
        no_force: bool = False,
    ) -> int:
        if not en:
            return NORMAL
        if lock and LOCK in r.states and self.lock_allowed(r):
            return LOCK
        if limit:
            return NORMAL  # §14a dimming: no boost / force (and never a lock because of it)
        if force and r.use_force and not no_force and not self.force_spent and FORCE in r.states:
            return FORCE
        if (force or boost) and not self.boost_spent and BOOST in r.states:
            return BOOST
        return NORMAL

    def _set(self, state: int, r: SgRules) -> None:
        if self.state == LOCK and state != LOCK:
            self.pause_s = r.lock_pause_min * 60
            self.lock_s = 0.0
        if _group(state) != _group(self.state):
            self.t_state = 0.0
        if state != FORCE:
            self.t_force = 0.0
        self.state = state

    def step(
        self,
        r: SgRules,
        dt_s: float,
        lock: bool,
        boost: bool,
        force: bool,
        en: bool,
        *,
        ext: bool = False,
        veto: bool = False,
        no_start: bool = False,
        limit: bool = False,
        no_force: bool = False,
        no_boost: bool = False,
    ) -> float | None:
        """Account ``dt_s`` seconds in the current state, then apply the rules; returns the
        seconds until the next deadline (hold, lock budget or pause end), None = none."""
        dt_s = max(dt_s, 0.0)
        if ext and LOCK not in r.states:
            ext, limit = False, True  # the contacts cannot show a lock: like §14a dimming
        limit = limit or no_boost
        self.t_state = min(self.t_state + dt_s, 1e9)
        if self.state == FORCE:
            self.t_force = min(self.t_force + dt_s, 1e9)
        self._budgets(r, boost, force)
        if self.state == LOCK:
            self.lock_s += dt_s
            self.day_lock_s += dt_s
        else:
            self.pause_s = max(self.pause_s - dt_s, 0.0)
        if ext:
            if self.state != LOCK:
                self._set(LOCK, r)
            self.ext = True
            return None
        # an own lock: never under a veto, not started while the compressor must run on
        own = lock and not veto and (self.state == LOCK or not no_start)
        want = self.wanted(r, own, boost, force, en, limit=limit, no_force=no_force)
        if self.ext:
            self.ext = False
            if want != LOCK:  # the external lock ended and no own lock follows: at once
                self._set(want, r)
        if self.state == LOCK and (not en or veto or not self.lock_allowed(r)):
            self._set(want, r)  # released (EN false, veto) or budget used up: at once
        elif (
            self.state in (BOOST, FORCE)
            and want == NORMAL
            and (not en or limit or self.boost_spent)
        ):
            self._set(want, r)  # EN false / §14a dimming / budget used up: end at once
        elif want != self.state:
            if (
                (want == LOCK and self.state == NORMAL)  # an (economic) lock starts at once,
                or _group(want) == _group(self.state)  # after boost/force when its hold ended
                or self.t_state >= r.hold_s(self.state) - EPS
            ):
                self._set(want, r)
        return self._deadline(r, own, boost, force, en, limit, no_force)

    def _budgets(self, r: SgRules, boost: bool, force: bool) -> None:
        """Latch a used-up boost / force budget; the request ending releases it."""
        if self.state in (BOOST, FORCE) and r.boost_max_min > 0:
            if self.t_state >= r.boost_max_min * 60 - EPS:
                self.boost_spent = True
        f_max = r.force_max_min * 60
        if self.state == FORCE and f_max > 0 and self.t_force >= f_max - EPS:
            self.force_spent = True
        if not (boost or force):
            self.boost_spent = False
        if not force:
            self.force_spent = False

    def _deadline(
        self, r: SgRules, lock: bool, boost: bool, force: bool, en: bool, limit: bool, nf: bool
    ) -> float | None:
        out: list[float] = []
        want = self.wanted(r, lock, boost, force, en, limit=limit, no_force=nf)
        if want != self.state:
            out.append(r.hold_s(self.state) - self.t_state)
        if self.state in (BOOST, FORCE) and r.boost_max_min > 0:
            out.append(r.boost_max_min * 60 - self.t_state)
        if self.state == FORCE and r.force_max_min > 0:
            out.append(r.force_max_min * 60 - self.t_force)
        if self.state == LOCK:
            out.append(r.lock_max_min * 60 - self.lock_s)
            out.append(r.lock_day_max_min * 60 - self.day_lock_s)
        elif lock and en and self.pause_s > EPS:
            out.append(self.pause_s)
        left = [max(x, 0.0) for x in out]
        return min(left) if left else None

    def lock_left_min(self, r: SgRules) -> float:
        """Minutes of lock still allowed today."""
        return max(r.lock_day_max_min * 60 - self.day_lock_s, 0.0) / 60.0
