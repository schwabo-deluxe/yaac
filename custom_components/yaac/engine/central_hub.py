"""The manager's side of the central bus: it registers the central blocks (``CENTRAL_*``) of the
running plans, delivers states and commands to the hidden input ``_central`` of the target blocks,
collects their reports for the central blocks, and answers the editor (candidates, links) and the
repair issues. Must not import homeassistant."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

from ..blocks.base import get_block_class
from ..blocks.central import CentralShade
from .central import DEFAULT_DOMAIN, RULES, CentralBus, Key
from .runtime import STATE_KEY, EngineError

if TYPE_CHECKING:
    from .manager import Manager, PlanState

_LOGGER = logging.getLogger(__name__)

#: the reasons of a central problem
PLAN_STOPPED = "plan_stopped"
MISSING_TARGET = "missing_target"
#: the plan of the HOUSE_MODE block does not run (its last state stays, flagged stale)
HOUSE_MODE_STOPPED = "house_mode_stopped"
#: more than one HOUSE_MODE block in the installation (``detail``: another one)
HOUSE_MODE_TWICE = "house_mode_twice"
HOUSE_DOMAIN = "house"


@dataclass(frozen=True)
class CentralProblem:
    """A central block that cannot do its job: its plan is enabled but does not run (states are
    released, protection held), or a linked target does not exist any more."""

    reason: str
    plan_id: str
    plan_name: str
    block_id: str
    #: ``plan/block`` of the missing target (``missing_target``) or of the other house block
    #: (``house_mode_twice``), else empty
    detail: str = ""

    @property
    def issue_key(self) -> str:
        return f"{self.reason}_{self.plan_id}_{self.block_id}_{self.detail}".strip("_")


def source_domain(block_or_cls: Any) -> str | None:
    """The bus domain a block (or block class) is a source of, None when it is none."""
    cls = block_or_cls if isinstance(block_or_cls, type) else type(block_or_cls)
    if issubclass(cls, CentralShade):
        return DEFAULT_DOMAIN
    dom = getattr(cls, "bus_domain", None)
    return dom if dom in RULES else None


def _hidden_port(domain: str) -> str:
    return "_house" if domain == HOUSE_DOMAIN else "_central"


def _target_caps(cls: Any, domain: str) -> Any:
    """What a block class offers a source of ``domain`` (None: it cannot be a target)."""
    if domain == HOUSE_DOMAIN:
        return cls.house
    caps = cls.central
    return caps if caps is not None and caps.domain == domain else None


def parse_targets(raw: Any) -> list[Key]:
    """The ``targets`` param of a source block as keys (malformed entries left out)."""
    if not isinstance(raw, list):
        return []
    return [
        (str(t["plan"]), str(t["block"]))
        for t in raw
        if isinstance(t, dict) and t.get("plan") and t.get("block")
    ]


class CentralHub:
    def __init__(self, manager: Manager) -> None:
        self.m = manager
        self.bus = CentralBus(manager.clock, self._deliver, self._deliver_domain)
        #: last report of each target block (plan, block) and last item list sent to each central
        self._reports: dict[Key, dict[str, Any]] = {}
        self._sent_items: dict[Key, list[dict[str, Any]]] = {}
        self._busy = False
        #: centrals whose report was asked for while another report was being delivered
        self._later: set[Key] = set()

    # -- registration ---------------------------------------------------------------------
    def sync(self, state: PlanState) -> None:
        """After a computation of ``state``: take what its central blocks publish, send the
        reports of its target blocks."""
        rt = state.runtime
        if rt is None:
            return
        for bid, block in list(rt.blocks.items()):
            domain = source_domain(block)
            if domain is not None and bid not in rt.off:
                key = (state.id, bid)
                name = str(block.p.get("title") or bid)
                src = self.bus.sources.get(key)
                new = src is None or src.stale or src.hold_until > 0
                self.bus.update(
                    key,
                    block.bus_states(),  # type: ignore[attr-defined]
                    block.target_list(),  # type: ignore[attr-defined]
                    str(block.p.get("central_hand_until", "rules")),
                    name,
                    block.take_cmds(),  # type: ignore[attr-defined]
                    domain,
                )
                if new:
                    self.report(key)
        for bid, block in rt.blocks.items():
            key = (state.id, bid)
            caps = type(block).central
            if caps is None or bid in rt.off or not self.bus.addressed(key, caps.domain):
                continue
            fb = block.central_status()
            if self._reports.get(key) != fb:
                self._reports[key] = fb
                for ckey in self.bus.centrals_of(key, caps.domain):
                    self.report(ckey)

    def start_values(self, state: PlanState) -> None:
        """Before a plan starts: its target blocks get the current state (no command)."""
        rt = state.runtime
        if rt is None:
            return
        self.snapshot(state, set(rt.blocks))

    def snapshot(self, state: PlanState, bids: set[str]) -> None:
        rt = state.runtime
        if rt is None:
            return
        for bid in bids:
            block = rt.blocks.get(bid)
            if block is None:
                continue
            caps = type(block).central
            if caps is not None:
                snap = self.bus.snapshot((state.id, bid), caps.domain)
                if snap is not None:
                    rt.set_hidden(bid, _hidden_port(caps.domain), snap, run=False)
            if type(block).house is not None:
                snap = self.bus.snapshot((state.id, bid), HOUSE_DOMAIN)
                if snap is not None:
                    rt.set_hidden(bid, "_house", snap, run=False)

    def preload(self) -> None:
        """Before the first plan starts: the last retained state of every house source of an
        enabled plan goes onto the bus (flagged stale until the source runs), so the targets see
        the house mode at once after a restart, whatever the start order."""
        for state in self.m.plans.values():
            plan = state.plan
            if plan is None or not plan.enabled:
                continue
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if cls is None or source_domain(cls) != HOUSE_DOMAIN:
                    continue
                kept = self.m.retained.get(plan.id, {}).get(spec.id)
                if isinstance(kept, dict) and STATE_KEY in kept:  # as flushed at a stop
                    kept = kept[STATE_KEY]
                loaded = cls.bus_preload(kept, dict(spec.params))
                if loaded is None:
                    continue
                self.bus.preload(
                    (plan.id, spec.id),
                    loaded,
                    parse_targets(spec.params.get("targets", [])),
                    str(spec.params.get("title") or spec.id),
                    HOUSE_DOMAIN,
                )

    def plan_stopped(self, state: PlanState, keys: list[Key], bids: list[str]) -> None:
        """A plan stopped: its central blocks release their states (a restart, e.g. a save, that
        registers them again at once changes nothing), and the reports on it change."""
        if keys:
            self.m.clock.call_later(0, lambda: self._release(keys))
        for bid in bids:
            self._reports.pop((state.id, bid), None)
            self._sent_items.pop((state.id, bid), None)
        self.clock_reports(state.id)

    def clock_reports(self, plan_id: str) -> None:
        """Refresh the reports of the centrals that address blocks of plan ``plan_id``."""
        for ckey, src in list(self.bus.sources.items()):
            if any(t[0] == plan_id for t in src.targets):
                self.report(ckey)

    def _release(self, keys: list[Key]) -> None:
        for key in keys:
            self._sent_items.pop(key, None)
            state = self.m.plans.get(key[0])
            rt = state.runtime if state else None
            if rt is not None and key[1] in rt.blocks and key[1] not in rt.off:
                continue  # started again: it registered itself
            if rt is not None and key[1] not in rt.blocks:
                self.bus.forget(key)  # the block is gone from its plan
            else:
                self.bus.release(key)

    # -- delivery -------------------------------------------------------------------------
    def _deliver(self, target: Key, value: dict[str, Any] | None) -> None:
        self._deliver_domain(DEFAULT_DOMAIN, target, value)

    def _deliver_domain(self, domain: str, target: Key, value: dict[str, Any] | None) -> None:
        state = self.m.plans.get(target[0])
        rt = state.runtime if state else None
        if state is None or rt is None:
            return
        block = rt.blocks.get(target[1])
        if block is None or _target_caps(type(block), domain) is None:
            return
        if value is not None and target[1] in rt.off and "cmd" in value:
            value = {**value, "cmd": None}  # a command is not kept for a block that is off
        try:
            rt.trigger = "central"
            rt.set_hidden(target[1], _hidden_port(domain), value)
        except EngineError as err:
            self.m._fail(state, err)

    # -- reports --------------------------------------------------------------------------
    def items(self, key: Key) -> list[dict[str, Any]]:
        """One report per target of the central block ``key``."""
        src = self.bus.sources.get(key)
        out: list[dict[str, Any]] = []
        for tkey in src.targets if src else []:
            info = self.describe(tkey)
            fb = self._reports.get(tkey, {})
            out.append({**info, **(fb if info["state"] == "ok" else {})})
        return out

    def report(self, key: Key) -> None:
        """Send the target reports to the central block ``key`` (when they changed)."""
        state = self.m.plans.get(key[0])
        rt = state.runtime if state else None
        if state is None or rt is None or key[1] not in rt.blocks or key[1] in rt.off:
            return
        if "_targets" not in type(rt.blocks[key[1]]).hidden_ports:
            return  # (a house source gets no target reports)
        if self._busy:
            self._later.add(key)  # (a target answered while a report is delivered: after it)
            return
        items = self.items(key)
        if self._sent_items.get(key) == items:
            return
        self._sent_items[key] = items
        self._busy = True
        try:
            rt.trigger = "central"
            rt.set_hidden(key[1], "_targets", {"items": items})
        except EngineError as err:
            self.m._fail(state, err)
        finally:
            self._busy = False
        while self._later:
            self.report(self._later.pop())

    def describe(self, tkey: Key) -> dict[str, Any]:
        """Name, room, plan and run state of a target block."""
        state = self.m.plans.get(tkey[0])
        info: dict[str, Any] = {
            "plan": tkey[0],
            "block": tkey[1],
            "plan_name": tkey[0],
            "name": tkey[1],
            "room": "",
            "state": "missing",
        }
        if state is None or state.plan is None:
            return info
        plan = state.plan
        info["plan_name"] = plan.name or plan.id
        spec = next((b for b in plan.blocks if b.id == tkey[1]), None)
        if spec is None:
            return info
        info["name"] = str(spec.params.get("title") or spec.comment or spec.id)
        info["room"] = room_of(spec.params, area_title(plan.blocks, spec), info["plan_name"])
        rt = state.runtime
        if state.status == "error":
            info["state"] = "error"
        elif rt is None or tkey[1] not in rt.blocks or tkey[1] in rt.off:
            info["state"] = "off"
        else:
            info["state"] = "ok"
        return info

    # -- the editor -----------------------------------------------------------------------
    def candidates(self, domain: str, current: Key | None = None) -> list[dict[str, Any]]:
        """All blocks of all plans that a central block of ``domain`` can address, with their
        features, run state and the other centrals that already link them."""
        out: list[dict[str, Any]] = []
        for state in self.m.plans.values():
            plan = state.plan
            if plan is None:
                continue
            sheets = {s["id"]: s.get("name", "") for s in plan.sheets}
            first = plan.sheets[0]["id"] if plan.sheets else ""
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if cls is None or _target_caps(cls, domain) is None:
                    continue
                feats = sorted(self.features(state, spec.id, cls, domain))
                tkey = (plan.id, spec.id)
                info = self.describe(tkey)
                sheet = spec.sheet or first
                out.append(
                    {
                        "plan": plan.id,
                        "plan_name": info["plan_name"],
                        "group": plan.group,
                        "sheet": sheet,
                        "sheet_name": sheets.get(sheet, ""),
                        "block": spec.id,
                        "type": spec.type,
                        "name": info["name"],
                        "room": info["room"],
                        "features": feats,
                        "state": info["state"],
                        "also_in": [
                            {"plan": c[0], "block": c[1], "name": self._central_name(c)}
                            for c in self.links_of(tkey, domain)
                            if c != current
                        ],
                    }
                )
        return out

    def features(
        self, state: PlanState, bid: str, cls: Any, domain: str = DEFAULT_DOMAIN
    ) -> frozenset[str]:
        rt = state.runtime
        block = rt.blocks.get(bid) if rt else None
        if domain == HOUSE_DOMAIN:
            if block is not None:
                return block.house_features()
            return cls.house.features if cls.house is not None else frozenset()
        if block is not None:
            return block.central_features()
        return cls.central.features if cls.central is not None else frozenset()

    def _sheet_of(self, key: Key) -> str:
        """The sheet of a block (the first one when it has none)."""
        state = self.m.plans.get(key[0])
        plan = state.plan if state is not None else None
        if plan is None:
            return ""
        spec = next((b for b in plan.blocks if b.id == key[1]), None)
        first = plan.sheets[0]["id"] if plan.sheets else ""
        return (spec.sheet if spec is not None else "") or first

    def _central_name(self, key: Key) -> str:
        state = self.m.plans.get(key[0])
        spec = None
        if state is not None and state.plan is not None:
            spec = next((b for b in state.plan.blocks if b.id == key[1]), None)
        title = str(spec.params.get("title") or "") if spec else ""
        plan = state.plan.name if state is not None and state.plan is not None else key[0]
        return title or f"{plan} / {key[1]}"

    def configured(self, domain: str | None = DEFAULT_DOMAIN) -> dict[Key, list[Key]]:
        """Every central block of ``domain`` (None: all) of every plan (also stopped ones) with
        its stored targets."""
        return {k: tl for k, (d, tl) in self._configured_all().items() if domain in (None, d)}

    def _configured_all(self) -> dict[Key, tuple[str, list[Key]]]:
        out: dict[Key, tuple[str, list[Key]]] = {}
        for state in self.m.plans.values():
            if state.plan is None:
                continue
            for spec in state.plan.blocks:
                cls = get_block_class(spec.type)
                dom = source_domain(cls) if cls is not None else None
                if dom is None:
                    continue
                out[(state.id, spec.id)] = (dom, parse_targets(spec.params.get("targets", [])))
        return out

    def links_of(self, target: Key, domain: str | None = DEFAULT_DOMAIN) -> list[Key]:
        return [c for c, tl in self.configured(domain).items() if target in tl]

    def links(self, domain: str | None = DEFAULT_DOMAIN) -> dict[str, list[dict[str, Any]]]:
        """Target ``plan/block`` -> the centrals of ``domain`` (None: all) that link it, with
        their running state (the central symbol and its tooltip)."""
        out: dict[str, list[dict[str, Any]]] = {}
        for ckey, (dom, targets) in self._configured_all().items():
            if domain not in (None, dom):
                continue
            src = self.bus.sources.get(ckey)
            live = src is not None and src.hold_until <= 0 and not src.stale
            st = (
                {n: bool(v) for n, v in src.states.items()}
                if src is not None and live and dom != HOUSE_DOMAIN
                else {}
            )
            for t in targets:
                entry: dict[str, Any] = {
                    "plan": ckey[0],
                    "block": ckey[1],
                    "name": self._central_name(ckey),
                    "sheet": self._sheet_of(ckey),
                    "running": live,
                    "states": st,
                    "domain": dom,
                }
                if dom == HOUSE_DOMAIN and src is not None:
                    entry.update(
                        {
                            "stale": src.stale,
                            "mode": src.states.get("mode"),
                            "class": src.states.get("class"),
                        }
                    )
                out.setdefault(f"{t[0]}/{t[1]}", []).append(entry)
        return out

    # -- repair issues --------------------------------------------------------------------
    def problems(self) -> list[CentralProblem]:
        """Central blocks of enabled plans that do not run, links to blocks that are gone, a house
        source that stopped (its last state stays, stale) and more than one HOUSE_MODE block."""
        m = self.m
        if not m.started or m.starting:
            return []
        out: list[CentralProblem] = []
        houses: list[Key] = []
        for ckey, (dom, targets) in self._configured_all().items():
            state = m.plans[ckey[0]]
            plan = state.plan
            if plan is None:
                continue
            pname = plan.name or plan.id
            running = state.status in ("running", "fallback")
            if dom == HOUSE_DOMAIN and plan.enabled:
                houses.append(ckey)
            if not targets:
                continue
            if dom != HOUSE_DOMAIN and plan.enabled and not running:
                out.append(CentralProblem(PLAN_STOPPED, ckey[0], pname, ckey[1]))
            for t in targets:
                if self.describe(t)["state"] == "missing":
                    out.append(
                        CentralProblem(MISSING_TARGET, ckey[0], pname, ckey[1], f"{t[0]}/{t[1]}")
                    )
        # a house source whose state is held stale (its plan stopped, failed, was disabled or
        # deleted) while it has targets
        for ckey, src in sorted(self.bus.sources.items()):
            if src.domain != HOUSE_DOMAIN or not src.stale or not src.targets:
                continue
            held = m.plans.get(ckey[0])
            plan = held.plan if held is not None else None
            pname = (plan.name or plan.id) if plan is not None else ckey[0]
            out.append(CentralProblem(HOUSE_MODE_STOPPED, ckey[0], pname, ckey[1]))
        if len(houses) > 1:
            houses.sort()
            for h in houses:
                other = next(o for o in houses if o != h)
                plan = m.plans[h[0]].plan
                pname = (plan.name or plan.id) if plan is not None else h[0]
                out.append(
                    CentralProblem(HOUSE_MODE_TWICE, h[0], pname, h[1], f"{other[0]}/{other[1]}")
                )
        return out


def area_title(blocks: list[Any], spec: Any) -> str:
    """The title (comment) of the smallest area (FRAME) on the block's sheet that encloses it."""
    best: tuple[float, str] | None = None
    for f in blocks:
        if f.type != "FRAME" or f.sheet != spec.sheet or not str(f.comment or "").strip():
            continue
        w, h = float(f.params.get("width", 400)), float(f.params.get("height", 240))
        if (
            f.x <= spec.x <= f.x + w
            and f.y <= spec.y <= f.y + h
            and (best is None or w * h < best[0])
        ):
            best = (w * h, str(f.comment).strip())
    return best[1] if best else ""


def room_of(params: dict[str, Any], area: str, plan_name: str) -> str:
    """The room of a target block: its ``room`` param, else its title, else the title of the area
    it sits in, else the plan name."""
    return str(params.get("room") or params.get("title") or area or plan_name)
