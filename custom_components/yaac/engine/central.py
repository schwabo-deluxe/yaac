"""The central bus: central blocks (``CENTRAL_*``) hold states (lock, protection, ...) and send
momentary commands (all down, back to automatic, ...) to target blocks in any plan. The target
plans are not changed: a list of ``{plan, block}`` in the central block says who is addressed.

The bus keeps the states (snapshot semantics: a target that starts later gets the current state at
once), executes commands once (never replays them), merges several centrals on one target (lock and
protection OR-ed, momentary: the last command wins) and releases the states of a central whose plan
stops (protection is held ``PROTECT_HOLD_S`` longer). Pure: delivery goes through a callback of the
manager. Must not import homeassistant.

The bus is domain-aware: every central block belongs to a domain (``shading``, ``heating``,
``light``, ``house``, ``lamp``) whose rules class (``RULES``) defines the state fields, the merge
rule and what a release does. ``shading`` is the original behaviour. ``house`` carries one
retained state dict (the house mode) to a target list: the last state stays (flagged ``stale``)
when its source stops, a target without any house state sees ``house_view(None)`` (present).
``lamp`` delivers the claims of several sources to one ``LAMP`` block."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from .calendar import wall
from .clock import Clock, Timer

#: seconds a protection state is held after its central block stopped
PROTECT_HOLD_S = 300.0

Key = tuple[str, str]  # (plan id, block id)

DOMAINS = ("shading", "heating", "light", "house", "lamp")
DEFAULT_DOMAIN = "shading"
#: what a release does with a source: drop it at once, hold its protection states, or keep its
#: last state flagged stale
DROP, HOLD, STALE = "drop", "hold", "stale"


@dataclass
class CentralSource:
    """What a central block publishes."""

    states: dict[str, Any]
    targets: list[Key]
    #: how long a command's manual position lasts: ``rules`` (like a local one) or ``day_end``
    hand_until: str = "rules"
    #: name shown in the target's tooltip
    name: str = ""
    #: a stopped central: states released, protection held until this time
    hold_until: float = 0.0
    domain: str = DEFAULT_DOMAIN
    #: the source stopped (or was only preloaded from retain): its last state stays, flagged
    stale: bool = False


# -- the rules of the domains ---------------------------------------------------------
class DomainRules:
    """What a domain does: ``merge`` several sources on one target, ``on_release`` of a stopped
    source. ``commands``: the domain has momentary commands (edges, never replayed)."""

    domain = ""
    commands = True
    #: a source of the domain keeps its retained state (preloaded before the plans start)
    retained = False
    #: the boolean state fields (None: whatever the sources publish)
    states: tuple[str, ...] | None = None
    #: states that stay on for ``PROTECT_HOLD_S`` after the source stopped
    protect: tuple[str, ...] = ()

    @classmethod
    def on_release(cls, src: CentralSource) -> str:
        return HOLD if any(src.states.get(n) for n in cls.protect) else DROP

    @classmethod
    def merge(cls, srcs: list[tuple[Key, CentralSource]], now: float) -> dict[str, Any]:
        """The value for a target (without ``cmd`` / ``seen``): states OR-ed over the sources and
        the list of sources (name, states)."""
        names = cls.states
        if names is None:
            names = tuple(sorted({n for _, s in srcs for n in s.states}))
        out: dict[str, Any] = dict.fromkeys(names, False)
        items: list[dict[str, Any]] = []
        for k, s in srcs:
            held = now < s.hold_until
            states = {n: bool(v) for n, v in s.states.items()}
            if held:  # a stopped central: only protection stays for a while
                states = {n: v for n, v in states.items() if n in cls.protect}
            for n in names:
                out[n] = out[n] or states.get(n, False)
            items.append(
                {
                    "plan": k[0],
                    "block": k[1],
                    "name": s.name,
                    "stopped": s.hold_until > 0,
                    **{n: states.get(n, False) for n in names},
                }
            )
        out["sources"] = items
        return out


class ShadeRules(DomainRules):
    """Blinds: lock, protection and sun protection off are OR-ed; protection is held after a
    stop."""

    domain = "shading"
    #: all boolean states of the shading domain
    states = ("lock", "wind", "frost", "rain", "shade_off")
    #: states that count as protection (kept after the central stops)
    protect = ("wind", "frost", "rain")


#: the forces of a heating central block, weakest first (the strongest of several wins)
FORCE_RANK = {"": 0, "comfort": 1, "eco": 2, "protect": 3}


#: the forces of a heating central block, weakest first (the strongest of several wins)
FORCE_RANK = {"": 0, "comfort": 1, "eco": 2, "protect": 3}


class HeatRules(DomainRules):
    """Heating (``CENTRAL_HEAT``): a source publishes ``{ofs: K, force: "" | comfort | eco |
    protect}``. Several sources on one target: the offsets add up (the target limits the sum to its
    ``max_ofs_k``), the strongest force wins (``protect`` > ``eco`` > ``comfort``), the last command
    wins. A stopped source ends at once (no hold)."""

    domain = "heating"

    @classmethod
    def merge(cls, srcs: list[tuple[Key, CentralSource]], now: float) -> dict[str, Any]:
        ofs = 0.0
        force = ""
        items: list[dict[str, Any]] = []
        for k, s in srcs:
            raw = s.states.get("ofs")
            o = float(raw) if isinstance(raw, int | float) and not isinstance(raw, bool) else 0.0
            f = s.states.get("force")
            f = f if isinstance(f, str) and f in FORCE_RANK else ""
            ofs += o
            if FORCE_RANK[f] > FORCE_RANK[force]:
                force = f
            items.append(
                {
                    "plan": k[0],
                    "block": k[1],
                    "name": s.name,
                    "stopped": s.hold_until > 0,
                    "ofs": o,
                    "force": f,
                }
            )
        return {"ofs": round(ofs, 6), "force": force, "sources": items}


class LightRules(DomainRules):
    """Light (filled by the light central block): boolean states OR-ed, no hold."""

    domain = "light"


class LampRules(DomainRules):
    """Lamp claims (``LAMP`` blocks are the targets, scene managers the sources). A source
    publishes ``{claims: [claim, ...], lock, off, on}``; a claim is ``{source, scene, prio, kind,
    level: {bri, ct | hs | rgb | rgbww}, up_s, down_s, ts, room_empty}``. Several sources on one
    target: the claim lists are concatenated (each claim gets ``src`` = ``plan/block`` of its
    source, so claims of different sources never collide), ``lock`` / ``off`` / ``on`` are OR-ed.
    The target arbitrates. A stopped source ends at once, no commands."""

    domain = "lamp"
    commands = False
    states = ("lock", "off", "on")

    @classmethod
    def merge(cls, srcs: list[tuple[Key, CentralSource]], now: float) -> dict[str, Any]:
        out: dict[str, Any] = dict.fromkeys(cls.states, False)
        claims: list[dict[str, Any]] = []
        items: list[dict[str, Any]] = []
        for k, s in sorted(srcs, key=lambda ks: ks[0]):
            for n in cls.states:
                out[n] = out[n] or s.states.get(n) is True
            raw = s.states.get("claims")
            n_claims = 0
            for c in raw if isinstance(raw, list) else []:
                if isinstance(c, dict):
                    claims.append({**c, "src": f"{k[0]}/{k[1]}"})
                    n_claims += 1
            items.append({"plan": k[0], "block": k[1], "name": s.name, "claims": n_claims})
        out["claims"] = claims
        out["sources"] = items
        return out


class HouseRules(DomainRules):
    """The house state: one dict (``mode``, ``class``, ``flags``, ``source``, ``since``,
    ``until``, ``hvac``, ``seq``) of a single source, no commands. A target gets the levels, never
    the transitions (it compares ``seq`` / ``since``). A stopped source keeps its last state
    flagged ``stale``; with several sources (an error) the live one with the smallest key wins."""

    domain = "house"
    commands = False
    retained = True

    @classmethod
    def on_release(cls, src: CentralSource) -> str:
        return STALE

    @classmethod
    def merge(cls, srcs: list[tuple[Key, CentralSource]], now: float) -> dict[str, Any]:
        k, s = min(srcs, key=lambda ks: (ks[1].stale, ks[0]))
        out = dict(s.states)
        out["stale"] = s.stale
        out["from"] = {"plan": k[0], "block": k[1], "name": s.name}
        out["sources"] = [
            {"plan": a[0], "block": a[1], "name": b.name, "stale": b.stale}
            for a, b in sorted(srcs, key=lambda ks: ks[0])
        ]
        return out


RULES: dict[str, type[DomainRules]] = {
    r.domain: r for r in (ShadeRules, HeatRules, LightRules, HouseRules, LampRules)
}

#: protection and shading states stay importable from here (the shading rules own them)
PROTECT_STATES = ShadeRules.protect
SHADE_STATES = ShadeRules.states or ()

#: what a consumer without any house state sees: everybody is at home, nothing is stale
HOUSE_DEFAULT: dict[str, Any] = {
    "mode": "present",
    "class": "present",
    "flags": {"present": True, "away": False, "sleep": False, "vacation": False, "guests": False},
    "source": "",
    "since": 0.0,
    "until": 0.0,
    "hvac": {},
    "seq": 0,
    "stale": False,
    "known": False,
}


def house_view(raw: Any) -> dict[str, Any]:
    """The house state a consumer works with: the bus value of its hidden input ``_house`` over
    ``HOUSE_DEFAULT`` (None, a malformed value: everybody is present). ``known`` tells that a
    house state was delivered."""
    out = {k: (dict(v) if isinstance(v, dict) else v) for k, v in HOUSE_DEFAULT.items()}
    if not isinstance(raw, dict) or not isinstance(raw.get("mode"), str) or not raw["mode"]:
        return out
    out.update({k: raw[k] for k in HOUSE_DEFAULT if k in raw})
    out["class"] = str(out["class"] or out["mode"])
    out["known"] = True
    out["stale"] = raw.get("stale") is True
    if isinstance(raw.get("from"), dict):
        out["from"] = dict(raw["from"])
    return out


@dataclass
class _Cmd:
    id: int
    kind: str
    value: float | None
    until: str
    source: Key


@dataclass
class CentralBus:
    """``deliver(target, value)`` is called when what a shading target gets changed (``value`` is
    the dict of ``merged``, or None when nothing addresses the target any more);
    ``deliver_domain(domain, target, value)`` the same for the other domains."""

    clock: Clock
    deliver: Callable[[Key, dict[str, Any] | None], None]
    deliver_domain: Callable[[str, Key, dict[str, Any] | None], None] | None = None
    sources: dict[Key, CentralSource] = field(default_factory=dict)
    #: last command per target (kept until the target runs it; a started target never gets one)
    cmds: dict[Key, _Cmd] = field(default_factory=dict)
    _seq: int = 0
    _timers: dict[Key, Timer] = field(default_factory=dict)
    _sent: dict[tuple[Key, str], dict[str, Any] | None] = field(default_factory=dict)

    def __post_init__(self) -> None:
        # command ids grow across restarts too (wall clock: the loop clock restarts at a reboot)
        self._seq = int(wall(self.clock) * 1000)

    # -- queries ----------------------------------------------------------------------
    def addressed(self, target: Key, domain: str = DEFAULT_DOMAIN) -> bool:
        return any(target in s.targets for s in self._of(domain).values())

    def centrals_of(self, target: Key, domain: str = DEFAULT_DOMAIN) -> list[Key]:
        return [k for k, s in self._of(domain).items() if target in s.targets]

    def _of(self, domain: str) -> dict[Key, CentralSource]:
        return {k: s for k, s in self.sources.items() if s.domain == domain}

    def merged(
        self, target: Key, with_cmd: bool = True, domain: str = DEFAULT_DOMAIN
    ) -> dict[str, Any] | None:
        """What ``target`` gets: states merged over its centrals by the rules of the domain, the
        last command (domains with commands), the centrals; None when no central addresses it."""
        srcs = [
            (k, s) for k, s in self.sources.items() if s.domain == domain and target in s.targets
        ]
        if not srcs:
            return None
        rules = RULES[domain]
        out = rules.merge(srcs, self.clock.now())
        if rules.commands:
            cmd = self.cmds.get(target)
            out["cmd"] = (
                {"id": cmd.id, "kind": cmd.kind, "value": cmd.value, "until": cmd.until}
                if cmd is not None and with_cmd
                else None
            )
            #: the id of the last command: a target that starts now has "seen" it (no replay)
            out["seen"] = cmd.id if cmd is not None and not with_cmd else 0
        return out

    # -- updates ----------------------------------------------------------------------
    def update(
        self,
        key: Key,
        states: dict[str, Any],
        targets: list[Key],
        hand_until: str = "rules",
        name: str = "",
        cmds: list[tuple[str, float | None]] | None = None,
        domain: str = DEFAULT_DOMAIN,
    ) -> dict[Key, bool]:
        """A central block executed: take its states, targets and new commands, deliver what
        changed. Returns the targets of the new commands: ``{target: addressed}`` (for the
        feedback; a target that is not running does not run the command)."""
        if domain not in RULES:
            raise ValueError(f"unknown central domain {domain!r}")
        old = self.sources.get(key)
        before = set(old.targets) if old else set()
        timer = self._timers.pop(key, None)
        if timer is not None:
            timer.cancel()
        self.sources[key] = CentralSource(
            dict(states), list(targets), hand_until, name, domain=domain
        )
        affected = before | set(targets)
        cmds = cmds if RULES[domain].commands else None
        for kind, value in cmds or []:
            self._seq = max(self._seq + 1, int(wall(self.clock) * 1000))
            cmd = _Cmd(self._seq, kind, value, hand_until, key)
            for t in targets:
                self.cmds[t] = cmd
        self._push(affected, domain)
        if old is not None and old.domain != domain:
            self._push(before, old.domain)
        return dict.fromkeys(targets, True) if cmds else {}

    def preload(
        self,
        key: Key,
        states: dict[str, Any],
        targets: list[Key],
        name: str = "",
        domain: str = "house",
    ) -> None:
        """Before any plan runs: the last retained state of a source of ``domain`` (it keeps its
        last state), flagged stale until the source block runs and publishes. Does nothing when
        the source is already known."""
        if key in self.sources or not RULES[domain].retained:
            return
        self.sources[key] = CentralSource(
            dict(states), list(targets), "rules", name, domain=domain, stale=True
        )
        self._push(set(targets), domain)

    def release(self, key: Key) -> None:
        """The central block stopped (plan stopped, disabled, failed) or was removed: its states
        end now, protection is held ``PROTECT_HOLD_S`` more (the source stays in the list with a
        hold time); a house source stays with its last state, flagged stale. Does nothing for an
        unknown central."""
        src = self.sources.get(key)
        if src is None:
            return
        affected = set(src.targets)
        what = RULES[src.domain].on_release(src)
        if what == STALE:
            src.stale = True
        elif what == HOLD:
            src.hold_until = self.clock.now() + PROTECT_HOLD_S
            self._timers[key] = self.clock.call_later(PROTECT_HOLD_S, lambda: self._expire(key))
        else:
            del self.sources[key]
        self._push(affected, src.domain)

    def forget(self, key: Key) -> None:
        """Drop a central block without a hold (the block was removed from its plan)."""
        src = self.sources.pop(key, None)
        timer = self._timers.pop(key, None)
        if timer is not None:
            timer.cancel()
        if src is not None:
            self._push(set(src.targets), src.domain)

    def _expire(self, key: Key) -> None:
        self._timers.pop(key, None)
        src = self.sources.get(key)
        if src is None or src.hold_until <= 0:
            return
        del self.sources[key]
        self._push(set(src.targets), src.domain)

    def _push(self, targets: set[Key], domain: str = DEFAULT_DOMAIN) -> None:
        for t in sorted(targets):
            value = self.merged(t, domain=domain)
            sk = (t, domain)
            if sk in self._sent and self._sent[sk] == value:
                continue
            self._sent[sk] = value
            if domain == DEFAULT_DOMAIN or self.deliver_domain is None:
                self.deliver(t, value)
            else:
                self.deliver_domain(domain, t, value)
            if value is None:  # nobody addresses it any more: forget its command and state
                if RULES[domain].commands:
                    self.cmds.pop(t, None)
                self._sent.pop(sk, None)

    def snapshot(self, target: Key, domain: str = DEFAULT_DOMAIN) -> dict[str, Any] | None:
        """The state for a target that starts now: no command (they are never replayed)."""
        return self.merged(target, with_cmd=False, domain=domain)
