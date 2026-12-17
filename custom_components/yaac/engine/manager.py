"""Plan manager: owns plans and their runtimes, wires them to an I/O adapter.

No homeassistant imports; ``ha_io`` provides the adapter.
"""

from __future__ import annotations

import copy
import json
import logging
from collections import deque
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any, Protocol

from ..blocks import house_core
from ..blocks.ask import Ask
from ..blocks.base import get_block_class
from ..blocks.calendar_in import CalendarIn
from ..blocks.central import CentralShade
from ..blocks.central_heat import CentralHeat
from ..blocks.house import HouseMode
from ..blocks.inout import Forecast, OutData, _EntityIn, _In, _Out
from ..blocks.jumps import JumpIn, JumpOut
from ..blocks.lamp import Lamp
from ..blocks.light import LightCtrl
from ..blocks.light_scene_mgr import LightSceneMgr
from ..blocks.net import NetBlock
from ..blocks.net_in import NetIn
from ..blocks.net_poll import NetPoll
from ..blocks.prices import Prices
from ..blocks.refs import RefIn, RefInBool, RefInChannel, RefOut, is_channel
from ..blocks.select_expose import SELECT_PORT, SelectHost
from . import ask, net, net_in, net_poll
from . import prices as pr
from .calendar import wall
from .central_hub import CentralHub, CentralProblem, source_domain
from .clock import Clock, Timer
from .composite import (
    Expansion,
    TypeDef,
    expand,
    interface,
    is_instance,
    type_of,
    uses,
    validate_type,
)
from .debug import plan_meta
from .demo import DemoError, DemoRegistry, DemoSession, DemoTarget, DemoWrite
from .eventlog import EventLog
from .graph import (
    CODE_DISABLED,
    BlockSpec,
    Plan,
    ValidationError,
    check,
    migrate,
    off_blocks,
    off_sheets,
)
from .io import (
    COVER_MOVE,
    COVER_POSITION,
    COVER_TILT,
    VERIFY_SKIP,
    OutputGate,
    cover_at_target,
    data_call_error,
    is_event_entity,
    is_test_entity,
    parse_state,
    same_action_domain,
    write_service,
    written_attribute,
)
from .plan_checks import control_warnings
from .ref_deps import PlanRefs, RefProblem, ref_problems
from .rename import apply_renames, check_renames, remap_key, retarget
from .runtime import EngineError, Runtime
from .series import SeriesRequest, forecast_request, next_refresh
from .trace import PlanMeta, RecBatch, RecTap
from .types import SCALAR_TYPES, CodePolicy, PortType, Value, coerce, default_for

_LOGGER = logging.getLogger(__name__)
#: ``on_version(old, new, kind)``: plan data before / after a change that bumps the rev
VersionHook = Callable[[dict[str, Any] | None, dict[str, Any] | None, str], None]

#: a manual value (``hand``) ends after this many hours, 0 = never (``Manager(hand_max_h=...)``)
HAND_MAX_H = 24.0

#: the functions of a CENTRAL_SHADE block offered as Home Assistant entities: (function, kind)
CENTRAL_FUNCTIONS = (
    ("lock", "SWITCH"),
    ("wind", "SWITCH"),
    ("frost", "SWITCH"),
    ("rain", "SWITCH"),
    ("shade_off", "SWITCH"),
    ("up", "BUTTON"),
    ("down", "BUTTON"),
    ("auto", "BUTTON"),
    ("shade_now", "BUTTON"),
    ("pos", "POSITION"),
)
#: the functions of a CENTRAL_HEAT block (the mode is a select, see ``select_controls``)
HEAT_FUNCTIONS = (
    ("ofs", "OFFSET"),
    ("reset", "BUTTON"),
)

#: a plan version that ran this long without an error becomes the fallback for later edits (s)
GOOD_AFTER = 600.0


#: domains of outputs that switch something physical (relays, valves): a plan warning when an
#: output to them has neither ``fallback`` nor ``on_stop``
RELAY_DOMAINS = frozenset({"switch", "valve", "siren"})

#: longest DATA value kept as is in the event log (longer: shortened JSON text)
LOG_DATA_CHARS = 300


def _log_value(value: Value) -> Value:
    if isinstance(value, dict | list):
        text = json.dumps(value, separators=(",", ":"))
        return value if len(text) <= LOG_DATA_CHARS else text[: LOG_DATA_CHARS - 1] + "…"
    return value


def _changes(msgs: list[Value]) -> list[Value]:
    """The messages without a repeat of the one before (``[T, T, F]`` -> ``[T, F]``)."""
    return [m for i, m in enumerate(msgs) if i == 0 or m != msgs[i - 1]]


class PlanIO(Protocol):
    def read(
        self, entity_id: str, attribute: str, port_type: PortType, match: str = ""
    ) -> Value: ...
    def subscribe(
        self, entity_id: str, callback: Callable[[], None], reports: bool = False
    ) -> Callable[[], None]:
        """Call ``callback`` on state changes; ``reports``: also on unchanged reports."""
        ...

    def write(
        self,
        entity_id: str,
        service: str,
        port_type: PortType,
        value: Value,
        on_error: Callable[[str], None] | None = None,
        origin: dict[str, Any] | None = None,
    ) -> None:
        """Write ``value``; ``on_error(text)`` when the target refuses it (may be later).

        ``origin`` (plan_id, plan, block, trigger) tells the adapter who writes (logbook).
        """

    # Optional (the manager looks them up with getattr, adapters without them get no retry
    # check and no check after the write):
    #   available(entity_id) -> bool       False while the entity is missing or unavailable
    #   raw_state(entity_id) -> (state, attributes) | None   what a cover shows now
    #   verify(entity_id, service, port_type, value) -> (result, shown)
    #       result "ok" / "mismatch" / "wait" / "skip" (engine.io.written_check)

    def fetch_hourly(
        self,
        request: SeriesRequest,
        done: Callable[..., None],
    ) -> None:
        """Fetch hourly values (history + forecast) asynchronously.

        ``done(values, offsets, past)``: uncorrected values and their solar offsets (K, same
        length; None = none), ``past`` = number of leading history values (may be left out:
        all but the last ``hours_ahead`` values); ``done(None, None)`` on failure.
        """

    def compute(self, block_id: str, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
        """Run ``fn`` off the event loop (a planner's solve) and call ``done(result)`` on the
        loop afterwards, ``done(None)`` when it raised. Optional: without it plans compute
        inline."""

    def fetch_prices(self, request: pr.PriceRequest, done: Callable[[Any], None]) -> None:
        """Fetch a price series asynchronously: ``done((points, unit))`` with the raw
        ``(timestamp, value)`` points and the unit of the values (``currency/MWh`` …),
        ``done(None)`` on failure."""

    def net_link(
        self, kind: str, params: dict[str, Any], report: Callable[[net.Result], None]
    ) -> net.NetLink:
        """The link of one network block (``kind`` http/udp/mqtt/ws/tcp, the block's params).

        Never blocks: sends run in the adapter's event loop and end with ``done(result)``.
        WS/TCP connect at once, keep one connection and reconnect with backoff; what arrives
        on it, and a lost connection, go to ``report`` (an incoming message carries only
        ``response``). ``close()`` when the plan stops."""
        ...

    def net_listen(
        self,
        kind: str,
        params: dict[str, Any],
        deliver: net_in.Deliver,
        status: net_in.Status,
    ) -> net_in.NetListener:
        """The listener of one receiver block (``kind`` mqtt/udp/webhook, the block's params).

        Every raw message goes to ``deliver`` (``net_in.Incoming``), which returns why it was
        dropped (None: accepted; a webhook answers with it). ``status(text)`` reports a problem
        of the listener (port in use, MQTT not set up, ...), ``status(None)`` that it works.
        ``close()`` when the plan stops or the block's sheet is switched off."""
        ...

    def net_poll(self, kind: str, params: dict[str, Any]) -> net_poll.PollLink:
        """The link of one poller block (``kind`` http/modbus, the block's params).

        ``poll(done)`` asks once without blocking and ends with ``done(PollResult)``;
        the manager decides when (``net_poll.Poller``). ``close()`` when the plan stops, the
        block's sheet is switched off or its params change."""
        ...

    def notify(
        self, service: str, data: dict[str, Any], on_error: Callable[[str], None] | None = None
    ) -> None:
        """Call the notify action ``service`` (``notify.<name>``) with ``data`` without
        blocking; a refused call goes to ``on_error(text)`` (question block ASK)."""

    def ask_listen(self, prefix: str, deliver: Callable[[str], None]) -> Callable[[], None]:
        """Hand every tapped notification button whose action id starts with ``prefix`` to
        ``deliver(action)``; returns the unsubscribe."""
        ...

    def ask_issue(self, issue_id: str, issue: dict[str, Any]) -> None:
        """Create (or update) the repair issue of a question (``ask.issue``: title, message,
        buttons, nonce); it survives a restart."""

    def ask_issue_delete(self, issue_id: str) -> None:
        """Remove the repair issue of a question (no error when there is none)."""

    def ask_answers(self, issue_id: str, answer: Callable[[str, str], None]) -> Callable[[], None]:
        """Route the answer chosen in the fix flow of ``issue_id`` to ``answer(nonce, key)``
        while the block runs; returns the unsubscribe (the issue stays)."""
        ...


class ConflictError(Exception):
    """Plan was saved by someone else since it was loaded (rev mismatch)."""


class EmptyPlanError(Exception):
    """A save would replace a plan that has blocks by one without any (use ``allow_empty``)."""


class UnknownPlanError(KeyError):
    pass


class TypeImpactError(Exception):
    """Saving a block type would break plans or types that use it (save again with force)."""

    def __init__(self, impact: dict[str, dict[str, list[str]]]) -> None:
        self.impact = impact
        names = [*(f"plan {p}" for p in impact["plans"]), *(f"type {t}" for t in impact["types"])]
        super().__init__(f"the change breaks {', '.join(names)}")


@dataclass
class PlanState:
    data: dict[str, Any]
    plan: Plan | None = None
    runtime: Runtime | None = None
    status: str = "stopped"  # stopped | running | fallback | error
    error: str | None = None
    #: rev of the last working version that runs while the current one fails (status fallback)
    fallback_rev: int | None = None
    warnings: list[str] = field(default_factory=list)
    gates: dict[str, OutputGate] = field(default_factory=dict)
    #: network block id -> its send gate
    net_gates: dict[str, net.NetGate] = field(default_factory=dict)
    #: poller block id -> its schedule (diagnostics)
    pollers: dict[str, net_poll.Poller] = field(default_factory=dict)
    unsubs: list[Callable[[], None]] = field(default_factory=list)
    #: block id -> what to undo when the block stops (input subscription, network link, ...);
    #: a sheet switched off stops its blocks alone
    block_unsubs: dict[str, list[Callable[[], None]]] = field(default_factory=dict)
    #: the running plan with its block type instances expanded
    flat: Expansion | None = None
    #: OUT block id -> trigger of the evaluation that last changed its value (event log)
    triggers: dict[str, str] = field(default_factory=dict)
    #: OUT block id -> what its write check found (entity does not follow, see ``verify_s``)
    verify_failed: dict[str, dict[str, Any]] = field(default_factory=dict)
    #: ends the oldest manual value (``hand_max_h``)
    hand_timer: Timer | None = None
    #: (block id, port) -> wall time a manual value without stored ``since`` was first seen
    hand_seen: dict[tuple[str, str], float] = field(default_factory=dict)

    @property
    def id(self) -> str:
        return str(self.data.get("id", ""))

    def summary(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.data.get("name", ""),
            "group": self.data.get("group", "") or "",
            "sheets": list(self.data.get("sheets") or []),
            "enabled": bool(self.data.get("enabled", False)),
            "rev": int(self.data.get("rev", 0)),
            "status": self.status,
            "error": self.error,
            "fallback_rev": self.fallback_rev,
            "warnings": [*self.warnings, *(stack_warnings(self.plan.blocks) if self.plan else [])],
        }


def stack_warnings(blocks: list[BlockSpec]) -> list[str]:
    """Warn when 3+ blocks (not notes) of one sheet share one position (layout missing)."""
    groups: dict[tuple[str, float, float], int] = {}
    for b in blocks:
        if b.type == "NOTE":
            continue
        key = (b.sheet, float(b.x), float(b.y))
        groups[key] = groups.get(key, 0) + 1
    return [
        f"{n} blocks share the position ({x:g}, {y:g}): layout missing, arrange the sheet"
        for (_, x, y), n in groups.items()
        if n >= 3
    ]


class Manager:
    """``on_change(plan_id)`` fires after status/plan changes (store save, live push)."""

    def __init__(
        self,
        clock: Clock,
        io: PlanIO,
        *,
        dev_only_test_entities: bool = True,
        on_change: Callable[[str], None] | None = None,
        on_retain: Callable[[], None] | None = None,
        on_types: Callable[[], None] | None = None,
        on_version: VersionHook | None = None,
        log: EventLog | None = None,
        policy: CodePolicy | None = None,
        hand_max_h: float = HAND_MAX_H,
        on_record: Callable[[str, RecBatch], None] | None = None,
        on_record_meta: Callable[[str, PlanMeta | None], None] | None = None,
    ) -> None:
        """``on_retain`` fires when a retained block state changed (persist ``retained``),
        ``on_types`` when the block types changed (persist ``dump_types()``),
        ``on_version(old, new, kind)`` when a plan got a new rev or was deleted (revision
        history: ``old``/``new`` plan data, None for a new / deleted plan; ``kind`` is save,
        tune, hand, meta or delete).

        ``policy``: whether Python code blocks may run (and import); default: they may not.
        Plans with code blocks can still be saved, but not started or enabled then.

        ``hand_max_h``: a manual value (hand mode of an output) ends after this many hours
        (0 = never); the plan shows a warning while one is on.

        ``on_record(plan_id, batch)`` / ``on_record_meta(plan_id, meta)``: the debug recording
        (``engine/trace.py``): the live runtimes collect what changed and hand it over after each
        evaluation; the meta (structure of the plan) when a plan starts, None when it stops."""
        self.on_record = on_record
        self.on_record_meta = on_record_meta
        self.hand_max_h = max(float(hand_max_h), 0.0)
        self.clock = clock
        self.policy = policy if policy is not None else CodePolicy()
        #: what YAAC switched, when and why
        self.log = log if log is not None else EventLog(lambda: wall(clock))
        self.on_types = on_types
        self.on_retain = on_retain
        #: plan id -> block id -> retained block state (survives restarts via the store)
        self.retained: dict[str, dict[str, Any]] = {}
        self.io = io
        self.dev_only = dev_only_test_entities
        self.on_change = on_change
        self.on_version = on_version
        #: ``on_rename(plan_id, renames)`` before a plan with renamed blocks restarts: carry
        #: over what is stored per block id outside the engine (HA entity unique ids, issues)
        self.on_rename: Callable[[str, dict[str, str]], None] | None = None
        self.plans: dict[str, PlanState] = {}
        #: reusable block types by id
        self.types: dict[str, TypeDef] = {}
        #: stored types that cannot be read (kept so no data is lost)
        self._broken_types: list[dict[str, Any]] = []
        #: plan id -> data of the last version that ran GOOD_AFTER without an error (persisted)
        self.last_good: dict[str, dict[str, Any]] = {}
        self.started = False
        self._warn_refresh: Timer | None = None
        #: while start() runs the plans one after another (a publisher may not run yet)
        self.starting = False
        # page references: last published value per name, delivery queue of (name, value)
        self.ref_values: dict[str, Value] = {}
        self._ref_queue: deque[tuple[str, Value]] = deque()
        self._ref_busy = False
        #: central blocks (CENTRAL_*): bus, delivery to the target blocks, reports
        self.central_hub = CentralHub(self)
        self._ha_seq = 0
        #: blinds demo: covers driven by a demo session (plans do not write them meanwhile)
        self.demo = DemoRegistry(clock, self)

    # -- persistence --------------------------------------------------------
    def load(self, plans: list[dict[str, Any]], types: list[dict[str, Any]] | None = None) -> None:
        """Load stored plans and block types. Broken ones are kept so no data is lost."""
        for raw in types or []:
            try:
                t = TypeDef.from_dict(raw)
                self.types[t.id] = t
            except ValidationError as err:
                _LOGGER.error("block type %s cannot be read: %s", raw.get("id"), err)
                self._broken_types.append(dict(raw))
        for data in plans:
            state = PlanState(data=dict(data))
            try:
                state.data = migrate(state.data)
                state.plan = Plan.from_dict(state.data)
            except ValidationError as err:
                state.status, state.error = "error", str(err)
            self.plans[state.id] = state

    def _house_block(self, plan_id: str, block_id: str) -> HouseMode | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        return block if isinstance(block, HouseMode) and block_id not in rt.off else None  # type: ignore[union-attr]

    def dump(self) -> list[dict[str, Any]]:
        return [s.data for s in self.plans.values()]

    def dump_types(self) -> list[dict[str, Any]]:
        return [t.to_dict() for t in self.types.values()] + self._broken_types

    def expand(self, plan: Plan, types: dict[str, TypeDef] | None = None) -> Expansion:
        """``plan`` with its block type instances expanded (raises ValidationError)."""
        return expand(plan, self.types if types is None else types)

    # -- lifecycle ----------------------------------------------------------
    def start(self) -> None:
        self.started = True
        self.starting = True
        try:
            # house states retained by their sources are on the bus before any plan starts
            self.central_hub.preload()
            # plans with central blocks first: a target that starts before its central would
            # see no central at all (and treat that as the end of a lock)
            for state in sorted(self.plans.values(), key=lambda s: not self._has_central(s)):
                self._start_plan(state)
        finally:
            self.starting = False
        self._refresh_warnings()  # warnings that depend on other plans: now all have started

    def stop(self, write_stop: bool = True) -> None:
        """Stop all plans (HA shutdown, unload): outputs with ``on_stop`` get that value;
        ``write_stop=False`` when the plans start again at once (``reload``)."""
        self.started = False
        if self._warn_refresh is not None:
            self._warn_refresh.cancel()
            self._warn_refresh = None
        self.demo.stop_all("shutdown")  # blinds demo: the covers go back before the plans stop
        for state in self.plans.values():
            self._stop_plan(state, write_stop=write_stop)

    @staticmethod
    def _has_central(state: PlanState) -> bool:
        plan = state.plan
        return plan is not None and any(
            b.type.startswith("CENTRAL_")
            or (c := get_block_class(b.type)) is not None
            and source_domain(c) is not None
            for b in plan.blocks
        )

    def _start_plan(self, state: PlanState) -> None:
        self._stop_plan(state)
        plan = state.plan
        if plan is None or not plan.enabled or not self.started:
            return
        state.error = None
        self._expire_hands(state, reschedule=False)  # a manual value that ended while it was off
        try:
            self._run(state, plan)
        except (ValidationError, EngineError) as err:
            self._fail(state, err)
            return
        rt = state.runtime
        used = state.flat.used if state.flat else {}

        def promote() -> None:
            if state.runtime is rt and state.status == "running":
                # the types are frozen with it: a later type edit does not change the fallback
                good = copy.deepcopy(state.data)
                if used:
                    good["types"] = {tid: t.to_dict() for tid, t in used.items()}
                self.last_good[state.id] = good
                self.log.add("plan", plan=state.id, new=good.get("rev"), text="promoted")
                self._changed(state)

        if not _same_version(self.last_good.get(state.id), plan.rev, used):
            timer = self.clock.call_later(GOOD_AFTER, promote)
            state.unsubs.append(timer.cancel)
        self._changed(state)

    def _start_fallback(self, state: PlanState) -> bool:
        """Run the last working version of a failing plan; False if none (or it fails too)."""
        good = self.last_good.get(state.id)
        if good is None or state.plan is None:
            return False
        if _same_version(good, state.plan.rev, self._used(state.plan)):
            return False  # the failing version is the last working one
        try:
            frozen = {tid: TypeDef.from_dict(t) for tid, t in (good.get("types") or {}).items()}
            data = copy.deepcopy(good)
            data.pop("types", None)
            plan = Plan.from_dict(migrate(data))
            plan.enabled = True
            state.fallback_rev = plan.rev
            self._run(state, plan, fallback=True, types=frozen)
        except (ValidationError, EngineError) as err:
            _LOGGER.error("plan %s: last working version fails too: %s", state.id, err)
            self._stop_plan(state)
            return False
        return True

    def _used(self, plan: Plan) -> dict[str, TypeDef]:
        """Types ``plan`` uses now (empty when it cannot be expanded)."""
        try:
            return self.expand(plan).used
        except ValidationError:
            return {}

    def _run(
        self,
        state: PlanState,
        authored: Plan,
        fallback: bool = False,
        types: dict[str, TypeDef] | None = None,
    ) -> None:
        """Build and start the runtime of a plan for ``state`` (its block type instances
        expanded with ``types``, default: the current ones); raises on errors."""
        state.flat = self.expand(authored, types)
        plan = state.flat.flat
        rt = Runtime(
            plan,
            self.clock,
            on_output=lambda bid, v: self._on_output(state, bid, v),
            on_error=lambda err: self._fail(state, err),
            on_state=lambda bid, st: self._on_state(state.id, bid, st),
            on_block_error=lambda bid, text: self._block_error(state, bid, text),
            policy=self.policy,
            compute=self._compute_hook(state.id),
        )
        rt.on_idle = lambda: self._idle(state)
        state.runtime = rt
        state.warnings = self._warnings(plan)
        for spec in plan.blocks:
            if spec.id not in rt.off:  # a switched-off sheet starts when it is switched on
                self._start_block(state, rt, spec)
        kept = {bid: st for bid, st in self.retained.get(plan.id, {}).items() if rt.retains(bid)}
        if kept != self.retained.get(plan.id, {}):  # drop states of removed blocks
            self._set_retained(plan.id, kept)
        rt.restore(kept)
        self._sent_gates(state, rt, set(rt.blocks))
        state.status = "fallback" if fallback else "running"
        if not fallback:  # a fallback start is logged as "fallback" by _fail
            self.log.add("plan", plan=state.id, new=authored.rev, text="started")
        self.central_hub.start_values(state)  # the target blocks start with the central state
        rt.trigger = "start"
        rt.start()
        self._started_gates(state, set(rt.blocks))
        self.central_hub.clock_reports(state.id)
        published = {str(b.p["name"]) for b in rt.blocks.values() if isinstance(b, RefOut)}
        if published and not self.starting:  # receivers that warned of a missing publisher
            self._refresh_ref_warnings(published)
        self._sync_hand_expiry(state)
        self._record_start(state, rt)
        if not self.starting:  # other plans' double-writer / no-receiver warnings
            self._refresh_warnings()

    def _record_start(self, state: PlanState, rt: Runtime) -> None:
        """Debug recording: the structure of the plan, then every value (the first batch)."""
        if self.on_record is None or self.on_record_meta is None:
            return
        try:
            self.on_record_meta(state.id, plan_meta(state))
            rt.tap = RecTap()
            self.on_record(state.id, rt.full_batch())
        except Exception:  # noqa: BLE001 - recording must never stop a plan
            _LOGGER.exception("plan %s: debug recording failed to start", state.id)
            rt.tap = None

    def _record_drain(self, state: PlanState) -> None:
        rt = state.runtime
        if rt is None or rt.tap is None or rt.tap.empty or self.on_record is None:
            return
        try:
            self.on_record(state.id, rt.drain_tap())
        except Exception:  # noqa: BLE001 - recording must never stop a plan
            _LOGGER.exception("plan %s: debug recording failed", state.id)
            rt.tap = None

    @staticmethod
    def _rec_mark(state: PlanState, kind: str, where: dict[str, Any], text: str = "") -> None:
        """A write (or a blocked / failed one) as marker of the debug recording."""
        rt = state.runtime
        if rt is None or rt.tap is None:
            return
        data = {k: where.get(k) for k in ("block", "entity", "old", "new", "trigger")}
        if text:
            data["text"] = text
        rt.tap.marks.append((kind, data))

    def _start_block(self, state: PlanState, rt: Runtime, spec: BlockSpec) -> None:
        """What a block needs from outside when its plan (or its sheet) starts: output gate,
        network link, input value and subscription, reference value, forecast fetches."""
        block = rt.blocks[spec.id]
        entity = str(spec.params.get("entity_id", ""))
        unsubs = state.block_unsubs.setdefault(spec.id, [])
        if isinstance(block, _Out):
            port_type = type(block).inputs["IN"]
            p = block.p
            service = write_service(entity, p, port_type)
            # starts at the entity's value: an unchanged value is not written again; later
            # it compares with what it wrote, so a cover still moving there is not sent again
            state.gates[spec.id] = OutputGate(
                self.clock,
                self._writer(state, spec.id, entity, service, port_type),
                port_type,
                deadband=float(p.get("deadband", 0) or 0),
                min_interval=float(p.get("min_interval_s", 0) or 0),
                fallback=p.get("fallback"),
                current=(
                    self.io.read(entity, written_attribute(entity, service, port_type), port_type)
                    if entity and port_type in SCALAR_TYPES
                    else None
                ),
                fallback_after=float(p.get("fallback_after_s", 0) or 0),
                verify_s=float(p.get("verify_s", 0) or 0),
                verify=self._verifier(state, spec.id, entity, service, port_type),
                on_verified=self._verified(state, spec.id, entity),
                repeat_s=float(p.get("repeat_s", 0) or 0),
                at_target=self._cover_at_target(entity, service, port_type),
                bounds=self._entity_bounds(entity, port_type),
            )
            if entity and "," not in entity and getattr(self.io, "available", None) is not None:
                # a target that was unavailable gets the value that waits for it when it is back
                unsubs.append(self.io.subscribe(entity, self._target_cb(state, spec.id, entity)))
            # a cover takes over what the start computes (restored states) instead of being
            # driven there: a restart or save never moves a blind (until _started_gates)
            state.gates[spec.id].adopt = entity.strip().startswith("cover.")
        elif isinstance(block, NetBlock):
            self._start_net(state, rt, spec.id, block)
        elif isinstance(block, NetIn):
            self._start_listen(state, rt, spec.id, block)
        elif isinstance(block, NetPoll):
            self._start_poll(state, rt, spec.id, block)
        elif isinstance(block, Ask):
            self._start_ask(state, rt, spec.id, block)
        elif isinstance(block, Lamp):
            fav = getattr(self.io, "favorite_colors", None)
            lamp_entity = str(spec.params.get("entity") or "").strip()
            if fav is not None and lamp_entity.startswith("light."):
                block.on_favorites = lambda colours, e=lamp_entity: fav(e, colours)
        elif isinstance(block, RefIn):
            # a channel delivers only new messages, not the last one again
            block.value = (
                None if is_channel(type(block)) else self.ref_values.get(str(block.p["name"]))
            )
        elif isinstance(block, Forecast):
            if entity:
                unsubs.append(self._start_forecast(state, rt, spec.id, block))
        elif isinstance(block, Prices):
            if entity:
                unsubs.append(self._start_prices(state, rt, spec.id, block))
        elif isinstance(block, CalendarIn):
            if entity:
                block.accept(self._calendar_snapshot(entity))
                cb = self._calendar_cb(state, rt, spec.id, entity)
                unsubs.append(self.io.subscribe(entity, cb))
        elif isinstance(block, _In) and entity:
            attr = str(spec.params.get("attribute", ""))
            port_type = type(block).outputs["OUT"]
            match = str(spec.params.get("match", "") or "")
            block.value = self.io.read(entity, attr, port_type, match)
            cb = self._input_cb(state, spec.id, entity, attr, match)
            if port_type is PortType.BOOL and not attr and is_event_entity(entity):
                cb = self._event_cb(state, spec.id, entity, match)
            if isinstance(block, _EntityIn) and "VALID" in block.out_ports:
                # the data check: unchanged reports count as a sign of life too
                block.reported(self._age(entity))
                unsubs.append(self.io.subscribe(entity, cb, reports=True))
            else:
                unsubs.append(self.io.subscribe(entity, cb))

    @staticmethod
    def _sent_gates(state: PlanState, rt: Runtime, bids: set[str]) -> None:
        """OUT_DATA and network blocks of ``bids`` compare with the data they last sent
        (retained), so a start sends only data that differs."""
        for bid in bids:
            gate, ngate, block = state.gates.get(bid), state.net_gates.get(bid), rt.blocks.get(bid)
            if isinstance(block, OutData | NetBlock) and block.sent:
                if block.sent["to"] != block.target():
                    continue
                if gate is not None:
                    gate.last = gate.previous = block.sent["data"]
                elif ngate is not None:
                    ngate.gate.last = ngate.gate.previous = block.sent["data"]

    @staticmethod
    def _started_gates(state: PlanState, bids: set[str]) -> None:
        """The start computation of ``bids`` is done: cover gates write changes from now on."""
        for bid in bids:
            gate = state.gates.get(bid)
            if gate is not None and gate.adopt:
                # a cover whose input is still invalid keeps adopting its first valid value
                gate.adopt_until_valid = True
                if gate._ever_valid:
                    gate.adopt = gate.adopt_until_valid = False

    def _stop_blocks(self, state: PlanState, bids: set[str]) -> None:
        """Undo ``_start_block`` for ``bids``: a write or send put off by ``min_interval`` is
        dropped, subscriptions, forecast fetches and network links end."""
        for bid in bids:
            for unsub in state.block_unsubs.pop(bid, []):
                unsub()
            gate = state.gates.pop(bid, None)
            if gate is not None:
                gate.close()
            ngate = state.net_gates.pop(bid, None)
            if ngate is not None:
                ngate.close()
            state.triggers.pop(bid, None)
            state.verify_failed.pop(bid, None)

    def _stop_values(
        self, state: PlanState, only: set[str] | None = None
    ) -> list[tuple[str, str, str, PortType, Value]]:
        """What the OUT blocks of the running plan write when it stops (their ``on_stop``):
        ``(block id, entity, action, type, value)``; ``only``: just these blocks (a sheet
        switched off). Collected before the runtime is dropped."""
        rt = state.runtime
        if rt is None:
            return []
        out: list[tuple[str, str, str, PortType, Value]] = []
        for bid, block in rt.blocks.items():
            if not isinstance(block, _Out) or isinstance(block, OutData):
                continue
            if (only is not None and bid not in only) or (only is None and bid in rt.off):
                continue  # (blocks of a sheet that is off stopped already)
            raw = block.p.get("on_stop")
            entity = str(block.p.get("entity_id", "") or "")
            if raw in (None, "") or not entity:
                continue
            port_type = type(block).inputs["IN"]
            try:
                value = (
                    parse_state(raw, port_type) if isinstance(raw, str) else coerce(port_type, raw)
                )
            except (TypeError, ValueError):
                continue
            if value is not None:
                out.append(
                    (bid, entity, write_service(entity, block.p, port_type), port_type, value)
                )
        return out

    def _write_stops(
        self, state: PlanState, stops: list[tuple[str, str, str, PortType, Value]]
    ) -> None:
        """Write the ``on_stop`` values (event log trigger ``stop``); not to a cover a demo
        drives, not in dev mode outside the test entities."""
        for bid, entity, service, port_type, value in stops:
            where: dict[str, Any] = {
                "plan": state.id,
                "block": bid,
                "entity": entity,
                "old": None,
                "new": _log_value(value),
                "trigger": "stop",
            }
            if self.demo.holds(entity):
                self.log.add("write_blocked", **where, text="demo")
                continue
            if not self._allowed(entity):
                self.log.add("write_blocked", **where)
                continue
            self.log.add("write", **where, text="on_stop")

            def failed(text: str, where: dict[str, Any] = where) -> None:
                self.log.add("write_failed", **where, text=text)

            origin = {
                "plan_id": state.id,
                "plan": str(state.data.get("name") or state.id),
                "block": bid,
                "trigger": "stop",
            }
            self.io.write(entity, service, port_type, value, failed, origin)

    def _stop_plan(self, state: PlanState, *, write_stop: bool = False) -> None:
        """Stop a plan. ``write_stop``: its outputs with ``on_stop`` get that value (plan
        disabled, deleted, stopped by the shutdown); a stop that is followed by a start (save,
        restart) or by the last working version (``_fail``) leaves the outputs alone."""
        stops = self._stop_values(state) if write_stop else []
        state.verify_failed.clear()
        state.flat = None
        old_rt = state.runtime
        old_off = old_rt.off if old_rt else set()
        central_keys = [
            (state.id, bid)
            for bid, b in (old_rt.blocks.items() if old_rt else [])
            if source_domain(b) is not None and bid not in old_off
        ]
        central_bids = list(state.runtime.blocks) if state.runtime else []
        if state.hand_timer is not None:
            state.hand_timer.cancel()
            state.hand_timer = None
        rt = state.runtime
        names = (
            [
                str(b.p["name"])
                for b in rt.blocks.values()
                if isinstance(b, RefOut) and not b.channel
            ]
            if rt
            else []
        )
        for unsub in state.unsubs:
            unsub()
        state.unsubs.clear()
        for unsubs in state.block_unsubs.values():
            for unsub in unsubs:
                unsub()
        state.block_unsubs.clear()
        for gate in state.gates.values():
            gate.close()
        state.gates.clear()
        for ngate in state.net_gates.values():
            ngate.close()
        state.net_gates.clear()
        state.triggers.clear()
        if state.runtime is not None:
            self._record_drain(state)
            state.runtime.flush()
            state.runtime.stop()
            state.runtime.tap = None
            state.runtime = None
            if self.on_record_meta is not None:
                try:
                    self.on_record_meta(state.id, None)
                except Exception:  # noqa: BLE001
                    _LOGGER.exception("plan %s: debug recording failed to stop", state.id)
        if state.status in ("running", "fallback"):
            state.status = "stopped"
        state.fallback_rev = None
        self._write_stops(state, stops)
        if central_keys or central_bids:
            self.central_hub.plan_stopped(state, central_keys, central_bids)
        self._schedule_warning_refresh()
        if names:
            # a restart (save) publishes again right away; only a real stop invalidates
            self.clock.call_later(0, lambda: self._orphan_refs(names))

    def _orphan_refs(self, names: list[str]) -> None:
        live = self._ref_sources()
        for name in names:
            if name not in live and self.ref_values.get(name) is not None:
                self._publish(name, None)
        self._refresh_ref_warnings(set(names))

    def _refresh_ref_warnings(self, names: set[str]) -> None:
        """Running plans that receive one of ``names`` get their warnings again (a publisher
        that stopped, or came back, shows up without a restart of the receivers)."""
        for state in self.plans.values():
            flat = state.flat
            if state.runtime is None or flat is None:
                continue
            if not any(
                isinstance(b, RefIn) and str(b.p.get("name", "")) in names
                for b in state.runtime.blocks.values()
            ):
                continue
            warnings = self._warnings(flat.flat)
            if warnings != state.warnings:
                state.warnings = warnings
                self._changed(state)

    def _schedule_warning_refresh(self) -> None:
        """Warnings that look at other plans (the same entity written twice, a channel nobody
        receives) change when a plan stops: refresh right after (a restart does not flicker)."""
        if not self.started or self._warn_refresh is not None:
            return

        def run() -> None:
            self._warn_refresh = None
            self._refresh_warnings()

        self._warn_refresh = self.clock.call_later(0, run)

    def _refresh_warnings(self) -> None:
        """Recompute the warnings of every running plan (they depend on the other plans)."""
        if not self.started or self.starting:
            return
        for state in self.plans.values():
            flat = state.flat
            if state.runtime is None or flat is None:
                continue
            warnings = self._warnings(flat.flat)
            if warnings != state.warnings:
                state.warnings = warnings
                self._changed(state)

    # -- manual values (hand) end after ``hand_max_h`` ---------------------------------
    def set_hand_max_h(self, hours: float) -> None:
        """Change the limit of manual values at once (the options changed)."""
        self.hand_max_h = max(float(hours), 0.0)
        for state in self.plans.values():
            self._expire_hands(state)

    def _hand_since(
        self, state: PlanState, bid: str, port: str, entry: dict[str, Any], now: float
    ) -> float:
        """Wall time the manual value was set: stored with it; one stored before this check
        existed counts from the first time it is seen."""
        since = entry.get("since")
        if isinstance(since, int | float) and not isinstance(since, bool):
            return float(since)
        return state.hand_seen.setdefault((bid, port), now)

    def _active_hands(self, state: PlanState) -> list[tuple[str, str, dict[str, Any]]]:
        plan = state.plan
        if plan is None:
            return []
        found = [
            (spec.id, port, h) for spec in plan.blocks for port, h in spec.hand.items() if h["on"]
        ]
        live = {(bid, port) for bid, port, _ in found}
        state.hand_seen = {k: v for k, v in state.hand_seen.items() if k in live}
        return found

    def _expire_hands(self, state: PlanState, *, reschedule: bool = True) -> None:
        """End the manual values older than ``hand_max_h`` and schedule the next end."""
        if self.hand_max_h > 0:
            now, limit = wall(self.clock), self.hand_max_h * 3600
            for bid, port, h in self._active_hands(state):
                if self._hand_since(state, bid, port, h, now) + limit <= now:
                    self.set_hand(state.id, bid, port, on=False, why="expired")
        if reschedule:
            self._sync_hand_expiry(state)

    def _sync_hand_expiry(self, state: PlanState) -> None:
        """One timer per plan at the end of its oldest manual value."""
        if state.hand_timer is not None:
            state.hand_timer.cancel()
            state.hand_timer = None
        if self.hand_max_h <= 0 or not self.started or state.runtime is None:
            return
        now, limit = wall(self.clock), self.hand_max_h * 3600
        ends = [
            self._hand_since(state, bid, port, h, now) + limit
            for bid, port, h in self._active_hands(state)
        ]
        if ends:
            state.hand_timer = self.clock.call_later(
                max(min(ends) - now, 0.0), lambda: self._expire_hands(state)
            )

    def _hand_warnings(self, plan: Plan) -> list[str]:
        """A plan warning for every manual value that is on: it keeps the output where it is
        and the logic (vetoes, limits, budgets) does not reach it."""
        state = self.plans.get(plan.id)
        authored = state.plan if state is not None and state.plan is not None else plan
        out: list[str] = []
        for spec in authored.blocks:
            for port, h in spec.hand.items():
                if not h["on"]:
                    continue
                since = h.get("since")
                when = (
                    f" since {datetime.fromtimestamp(since, UTC):%Y-%m-%d %H:%M} UTC"
                    if isinstance(since, int | float) and not isinstance(since, bool)
                    else ""
                )
                ends = (
                    f", ends after {self.hand_max_h:g} h"
                    if self.hand_max_h > 0
                    else ", never ends (hand_max_h 0)"
                )
                out.append(f"{spec.id}.{port}: manual value on{when}{ends}")
        return out

    def _sheet_warnings(self, plan: Plan) -> list[str]:
        """A wire between blocks on different sheets: the editor does not draw it (invisible
        wire); a jump mark pair shows it. The editor converts such wires on every change."""
        state = self.plans.get(plan.id)
        authored = state.plan if state is not None and state.plan is not None else plan
        if len(authored.sheets) < 2:
            return []
        ids = {s["id"] for s in authored.sheets}
        first = authored.sheets[0]["id"]
        sheet = {b.id: (b.sheet if b.sheet in ids else first) for b in authored.blocks}
        names = {s["id"]: s.get("name") or s["id"] for s in authored.sheets}
        out: list[str] = []
        for w in authored.wires:
            a, b = sheet.get(w.src), sheet.get(w.dst)
            if a is not None and b is not None and a != b:
                out.append(
                    f"{w.dst}.{w.dst_port}: wire from {w.src}.{w.src_port} crosses sheets "
                    f"({names[a]!r} -> {names[b]!r}) and is not drawn; "
                    "use a jump mark pair (JUMP_OUT / JUMP_IN)"
                )
        return out

    def _fail(self, state: PlanState, err: Exception) -> None:
        """Stop a failing plan; the last working version runs instead until an edit runs."""
        was_fallback = state.status == "fallback"
        stops = self._stop_values(state)
        self._stop_plan(state)
        if was_fallback:
            # the last working version failed too: keep the edited version's error
            _LOGGER.error("plan %s: last working version stopped: %s", state.id, err)
            state.status = "error"
            self.log.add("plan", plan=state.id, text=f"error: {err}")
            self._write_stops(state, stops)
        elif self._start_fallback(state):
            _LOGGER.error(
                "plan %s failed, running rev %s instead: %s", state.id, state.fallback_rev, err
            )
            state.error = str(err)
            self.log.add("plan", plan=state.id, new=state.fallback_rev, text=f"fallback: {err}")
        else:
            _LOGGER.error("plan %s stopped: %s", state.id, err)
            state.status, state.error = "error", str(err)
            self.log.add("plan", plan=state.id, text=f"error: {err}")
            self._write_stops(state, stops)
        self._changed(state)

    def _on_state(self, plan_id: str, bid: str, st: Any) -> None:
        self._set_retained(plan_id, {**self.retained.get(plan_id, {}), bid: st})

    def _set_retained(self, plan_id: str, states: dict[str, Any]) -> None:
        if states:
            self.retained[plan_id] = states
        else:
            self.retained.pop(plan_id, None)
        if self.on_retain is not None:
            self.on_retain()

    def _before(self, state: PlanState) -> dict[str, Any] | None:
        """Copy of the plan data before an in-place change (only kept for the history)."""
        return copy.deepcopy(state.data) if self.on_version is not None else None

    def _version(self, old: dict[str, Any] | None, new: dict[str, Any] | None, kind: str) -> None:
        if self.on_version is None:
            return
        try:
            self.on_version(old, new, kind)
        except Exception:  # the history must never break a save
            _LOGGER.exception("plan history: recording %s failed", kind)

    def _changed(self, state: PlanState) -> None:
        if self.on_change is not None:
            self.on_change(state.id)

    # -- I/O ----------------------------------------------------------------
    def _input_cb(
        self, state: PlanState, bid: str, entity: str, attr: str, match: str = ""
    ) -> Callable[[], None]:
        def changed() -> None:
            rt = state.runtime
            if rt is None or self.demo.holds(entity):  # a demo moves the cover: not a hand move
                return
            port_type = type(rt.blocks[bid]).outputs["OUT"]
            try:
                rt.trigger = f"entity:{entity}"
                value = self.io.read(entity, attr, port_type, match)
                if value != rt.values.get((bid, "OUT")):
                    self._mark_origin(rt, bid, entity)
                rt.set_input(bid, value)
            except EngineError as err:
                self._fail(state, err)

        return changed

    def _mark_origin(self, rt: Runtime, bid: str, entity: str) -> None:
        """Debug recording: where the change of an input entity came from (the HA layer tells:
        ``yaac`` echo, ``user``, ``automation``, ``other``)."""
        origin = getattr(self.io, "origin", None)
        if rt.tap is None or origin is None:
            return
        cls = origin(entity)
        if cls:
            rt.tap.marks.append(("ctx", {"block": bid, "entity": entity, "origin": cls}))

    def _event_cb(
        self, state: PlanState, bid: str, entity: str, match: str = ""
    ) -> Callable[[], None]:
        """A button or event entity on an IN_BOOL: each new press/event (a new time stamp in its
        state; with ``match`` only events of that ``event_type``) pulses the block. Becoming
        available again with the old stamp (restart) is no press."""
        last: list[Value] = [self.io.read(entity, "", PortType.TEXT, match)]

        def changed() -> None:
            rt = state.runtime
            stamp = self.io.read(entity, "", PortType.TEXT, match)
            if rt is None or stamp is None:
                return  # unavailable: keep the last stamp
            prev, last[0] = last[0], stamp
            if prev is None or not stamp or stamp == prev:
                return
            try:
                rt.trigger = f"entity:{entity}"
                self._mark_origin(rt, bid, entity)
                rt.set_input(bid, True)
            except EngineError as err:
                self._fail(state, err)

        return changed

    def _calendar_snapshot(self, entity: str) -> dict[str, Any] | None:
        """The state and attributes of a calendar entity for a CALENDAR block (None while the
        entity is unavailable or missing)."""
        text, flag = PortType.TEXT, PortType.BOOL
        state = self.io.read(entity, "", text)
        if state is None:
            return None
        return {
            "state": state,
            "title": self.io.read(entity, "message", text),
            "start": self.io.read(entity, "start_time", text),
            "end": self.io.read(entity, "end_time", text),
            "all_day": self.io.read(entity, "all_day", flag),
        }

    def _calendar_cb(
        self, state: PlanState, rt: Runtime, bid: str, entity: str
    ) -> Callable[[], None]:
        def changed() -> None:
            if state.runtime is not rt or bid in rt.off:
                return
            try:
                rt.trigger = f"entity:{entity}"
                rt.deliver(bid, self._calendar_snapshot(entity))
            except EngineError as err:
                self._fail(state, err)

        return changed

    def _age(self, entity: str) -> float | None:
        """Seconds since ``entity`` last reported (None: unknown or no such entity)."""
        age = getattr(self.io, "age", None)
        return None if age is None else age(entity)

    def _start_forecast(
        self, state: PlanState, rt: Runtime, bid: str, block: Forecast
    ) -> Callable[[], None]:
        """Fetch now and then every ``refresh_min`` on the clock grid (15 min -> :00, :15,
        ...); returns the cancel function."""
        p = block.p
        request = forecast_request(p)
        interval = max(float(p["refresh_min"] or 60), 1.0) * 60
        timer: list[Any] = [None]
        retry: list[Any] = [None]  # pending retry timer after a failed fetch
        backoff = [60.0]
        active = [True]

        max_age = float(p.get("max_age_min") or 0) * 60
        source = (
            str(p.get("history_entity") or "")
            if float(p["hours_ahead"] or 0) <= 0 and float(p["hours_back"] or 0) <= 0
            else ""
        ) or str(p["entity_id"])

        def done(
            values: list[float] | None, offsets: list[float] | None = None, past: int | None = None
        ) -> None:
            if not active[0] or state.runtime is not rt:
                return
            if values is not None and max_age > 0:
                age = self._age(source)
                if age is not None and age > max_age:
                    _LOGGER.warning(
                        "plan %s: forecast %s: %s has not reported for %.0f min",
                        state.id,
                        bid,
                        source,
                        age / 60,
                    )
                    values, offsets = None, None
            try:
                rt.trigger = f"forecast:{bid}"
                rt.set_input(bid, None if values is None else (values, offsets, past))
            except EngineError as err:
                self._fail(state, err)
                return
            if retry[0] is not None:
                retry[0].cancel()
                retry[0] = None
            if values is not None:
                backoff[0] = 60.0
                return
            # failed (e.g. the weather integration has not loaded yet): retry sooner than the
            # next regular refresh, 60 s doubling up to 15 min
            now = self.clock.now()
            delay = backoff[0]
            backoff[0] = min(backoff[0] * 2, 900.0)
            if now + delay < next_refresh(now, interval):
                retry[0] = self.clock.call_later(delay, fetch_retry)

        def fetch_retry() -> None:
            retry[0] = None
            if active[0]:
                self.io.fetch_hourly(request, done)

        def fetch() -> None:
            if not active[0]:
                return
            if retry[0] is not None:
                retry[0].cancel()
                retry[0] = None
            now = self.clock.now()
            timer[0] = self.clock.call_later(next_refresh(now, interval) - now, fetch)
            self.io.fetch_hourly(request, done)

        timer[0] = self.clock.call_later(0, fetch)  # after rt.start()

        def cancel() -> None:
            active[0] = False
            if timer[0] is not None:
                timer[0].cancel()
            if retry[0] is not None:
                retry[0].cancel()
                retry[0] = None

        return cancel

    def _start_prices(
        self, state: PlanState, rt: Runtime, bid: str, block: Prices
    ) -> Callable[[], None]:
        """Fetch prices now and then every ``refresh_min`` on the clock grid; returns the
        cancel function. A failed fetch (``None``) keeps the block's series."""
        request = pr.request(block.p)
        interval = max(float(block.p.get("refresh_min") or 15), 1.0) * 60
        timer: list[Any] = [None]
        active = [True]

        def done(result: Any) -> None:
            if not active[0] or state.runtime is not rt:
                return
            try:
                rt.trigger = f"prices:{bid}"
                rt.set_input(bid, result)
            except EngineError as err:
                self._fail(state, err)

        def fetch() -> None:
            if not active[0]:
                return
            now = self.clock.now()
            timer[0] = self.clock.call_later(next_refresh(now, interval) - now, fetch)
            self.io.fetch_prices(request, done)

        timer[0] = self.clock.call_later(0, fetch)  # after rt.start()

        def cancel() -> None:
            active[0] = False
            if timer[0] is not None:
                timer[0].cancel()

        return cancel

    # -- page references ----------------------------------------------------
    def _ref_sources(self) -> dict[str, tuple[str, str]]:
        """Running REF_OUT blocks: name -> (plan_id, block_id)."""
        out: dict[str, tuple[str, str]] = {}
        for state in self.plans.values():
            if state.runtime is None:
                continue
            for bid, block in state.runtime.blocks.items():
                if isinstance(block, RefOut) and bid not in state.runtime.off:
                    out[str(block.p["name"])] = (state.id, bid)
        return out

    def _publish(self, name: str, value: Value, hold: bool = False) -> None:
        """Send a reference value or message to every running REF_IN of that name.

        Queued as (name, value), so every message keeps its own value (several senders in one
        computation, a receiver that sends on) and references between plans cannot recurse.
        ``hold``: the sender's plan is computing, its messages go out together when it is done
        (``Runtime.on_idle``), so messages of one computation arrive at once."""
        self.ref_values[name] = value
        self._ref_queue.append((name, value))
        if not hold:
            self._deliver_refs()

    def _idle(self, state: PlanState) -> None:
        """After a computation of a plan: references, central bus."""
        self._deliver_refs()
        self.central_hub.sync(state)
        self._record_drain(state)

    # -- central functions as Home Assistant entities --------------------------------------
    def central_controls(self) -> list[dict[str, Any]]:
        """The functions of the CENTRAL_SHADE blocks (``expose`` on) for Home Assistant: switches
        (lock, wind protection, sun protection off), buttons (all up / down, back to automatic,
        shade now) and a position number."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if cls is None or spec.params.get("expose", True) is False:
                    continue
                if issubclass(cls, HouseMode):  # the house mode: one button back to automatic
                    (sel,) = cls.select_specs({**cls.params, **spec.params})
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.central_auto",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": "auto",
                            "type": "BUTTON",
                            "name": sel.name,
                        }
                    )
                    continue
                if issubclass(cls, Lamp):  # the button Resume: end the hand pause of the lamp
                    for func in ("resume", "save"):
                        out.append(
                            {
                                "key": f"{plan.id}.{spec.id}.central_lamp_{func}",
                                "plan_id": plan.id,
                                "block_id": spec.id,
                                "port": f"lamp_{func}",
                                "type": "BUTTON",
                                "name": str(spec.params.get("title") or plan.name or plan.id),
                            }
                        )
                    continue
                if issubclass(cls, LightCtrl | LightSceneMgr):  # the switch "light automatic" (EN)
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.central_light_auto",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": "light_auto",
                            "type": "SWITCH",
                            "name": str(spec.params.get("title") or plan.name or plan.id),
                        }
                    )
                    continue
                funcs: tuple[tuple[str, str], ...]
                if issubclass(cls, CentralShade):
                    funcs = CENTRAL_FUNCTIONS
                elif issubclass(cls, CentralHeat):
                    funcs = HEAT_FUNCTIONS
                else:
                    continue
                name = str(spec.params.get("title") or plan.name or plan.id)
                for func, kind in funcs:
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.central_{func}",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": func,
                            "type": kind,
                            "name": name,
                        }
                    )
        return out

    def central_state(self, plan_id: str, block_id: str, func: str) -> bool | float | None:
        """The state of a central switch or the last position (None: not running)."""
        if self._house_block(plan_id, block_id) is not None:
            return True
        if self._lamp_block(plan_id, block_id) is not None:
            return True
        light = self._light_block(plan_id, block_id)
        if light is not None:
            return light.ha_auto
        heat = self._heat_block(plan_id, block_id)
        if heat is not None:
            return heat.ha_ofs  # (any function: the block runs)
        block = self._central_block(plan_id, block_id)
        if block is None:
            return None
        if func == "pos":
            return block.ha_pos
        return bool(block.ha_states.get(func, False))

    def _central_block(self, plan_id: str, block_id: str) -> CentralShade | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        return block if isinstance(block, CentralShade) and block_id not in rt.off else None  # type: ignore[union-attr]

    def _heat_block(self, plan_id: str, block_id: str) -> CentralHeat | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        return block if isinstance(block, CentralHeat) and block_id not in rt.off else None  # type: ignore[union-attr]

    def _lamp_block(self, plan_id: str, block_id: str) -> Lamp | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        return block if isinstance(block, Lamp) and block_id not in rt.off else None  # type: ignore[union-attr]

    def _light_block(self, plan_id: str, block_id: str) -> LightCtrl | LightSceneMgr | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        if rt is None or not isinstance(block, LightCtrl | LightSceneMgr) or block_id in rt.off:
            return None
        return block

    def central_set(self, plan_id: str, block_id: str, func: str, on: bool) -> None:
        """A Home Assistant switch of a central block (lock, wind, shade_off) or the switch
        "light automatic" of a LIGHT_CTRL."""
        light = self._light_block(plan_id, block_id)
        if light is not None:
            lrt = self.plans[plan_id].runtime
            assert lrt is not None
            lrt.trigger = "central"
            lrt.set_hidden(block_id, "_ha", {"auto": on})
            return
        block = self._central_block(plan_id, block_id)
        state = self.plans.get(plan_id)
        if block is None or state is None or state.runtime is None:
            raise EngineError(f"central block {plan_id}/{block_id} is not running")
        states = {**block.ha_states, func: on}
        state.runtime.trigger = "central"
        state.runtime.set_hidden(block_id, "_ha", {"states": states, "cmd": None})

    # -- block selects as Home Assistant entities ------------------------------------------
    def select_controls(self) -> list[dict[str, Any]]:
        """The selects of all blocks that offer some (``SelectHost``, ``expose`` not off) for
        Home Assistant: key, plan, block, ``port`` (the select's key in the block), type
        ``SELECT``, name, ``options`` and ``icon``."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if (
                    cls is None
                    or not issubclass(cls, SelectHost)
                    or spec.params.get("expose", True) is False
                ):
                    continue
                for sel in cls.select_specs({**cls.params, **spec.params}):
                    name = sel.name
                    if cls.plan_named and not spec.params.get("title"):
                        name = f"{plan.name or plan.id} {name}"
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.select_{sel.key}",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": sel.key,
                            "type": "SELECT",
                            "name": name,
                            "options": list(sel.options),
                            "icon": sel.icon,
                        }
                    )
        return out

    def scene_controls(self) -> list[dict[str, Any]]:
        """The ``scene.*`` entities of all blocks that offer some (``SelectHost.scene_specs``,
        ``expose`` not off): key, plan, block, ``port`` (the scene's key in the block), type
        ``SCENE``, name (block title or plan name in front) and ``icon``."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if (
                    cls is None
                    or not issubclass(cls, SelectHost)
                    or spec.params.get("expose", True) is False
                ):
                    continue
                for sc in cls.scene_specs({**cls.params, **spec.params}):
                    head = str(spec.params.get("title") or "") or (
                        str(plan.name or plan.id) if cls.plan_named else ""
                    )
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.scene_{sc.key}",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": sc.key,
                            "type": "SCENE",
                            "name": f"{head} {sc.name}".strip(),
                            "icon": sc.icon,
                        }
                    )
        return out

    def scene_running(self, plan_id: str, block_id: str) -> bool:
        return self._select_block(plan_id, block_id) is not None

    def scene_activate(self, plan_id: str, block_id: str, key: str) -> None:
        """A scene entity was activated in Home Assistant: call the block's ``scene_activate``
        and recompute it. Raises EngineError for a block that is not running or an unknown
        scene."""
        block = self._select_block(plan_id, block_id)
        state = self.plans.get(plan_id)
        if block is None or state is None or state.runtime is None:
            raise EngineError(f"block {plan_id}/{block_id} is not running")
        if key not in {s.key for s in block.scene_specs(getattr(block, "p", {}))}:
            raise EngineError(f"block {plan_id}/{block_id} has no scene {key!r}")
        block.scene_activate(key)
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        state.runtime.trigger = "select"
        state.runtime.set_hidden(block_id, SELECT_PORT, self._ha_seq)

    def _select_block(self, plan_id: str, block_id: str) -> SelectHost | None:
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        if rt is None or block_id in rt.off:
            return None
        block = rt.blocks.get(block_id)
        return block if isinstance(block, SelectHost) else None

    def select_state(self, plan_id: str, block_id: str, key: str) -> str | None:
        """The option a block's select shows now (None: block not running, nothing chosen)."""
        block = self._select_block(plan_id, block_id)
        return None if block is None else block.select_current(key)

    def select_option(self, plan_id: str, block_id: str, key: str, option: str) -> None:
        """The user picked ``option`` in Home Assistant: call the block's ``select_apply``
        (write-back) and recompute the block. Raises EngineError for a block that is not
        running, an unknown select or an option the block does not offer."""
        block = self._select_block(plan_id, block_id)
        state = self.plans.get(plan_id)
        if block is None or state is None or state.runtime is None:
            raise EngineError(f"block {plan_id}/{block_id} is not running")
        specs = {s.key: s for s in block.own_selects()}
        if key not in specs:
            raise EngineError(f"block {plan_id}/{block_id} has no select {key!r}")
        if option not in specs[key].options:
            raise EngineError(f"{option!r} is not an option of select {key!r}")
        block.select_apply(key, option)
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        state.runtime.trigger = "select"
        state.runtime.set_hidden(block_id, SELECT_PORT, self._ha_seq)

    def scene_clear_learned(
        self, plan_id: str, block_id: str, scene: int | None = None, lamp: str | None = None
    ) -> None:
        """Drop the learned levels of a running LIGHT_SCENE_MGR (all, one scene, one lamp or one
        lamp of a scene) and recompute it. Raises EngineError when it is not running."""
        state = self.plans.get(plan_id)
        rt = state.runtime if state else None
        block = rt.blocks.get(block_id) if rt else None
        if rt is None or not isinstance(block, LightSceneMgr) or block_id in rt.off:
            raise EngineError(f"scene manager {plan_id}/{block_id} is not running")
        block.request_clear_learned(scene, lamp)
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        rt.trigger = "select"
        rt.set_hidden(block_id, SELECT_PORT, self._ha_seq)

    def lamp_preview(
        self, plan_id: str, block_id: str, level: dict[str, Any] | None, ttl_s: float = 60.0
    ) -> None:
        """Show ``level`` at a running LAMP (scene editor preview, top priority below the central
        lock) for ``ttl_s`` seconds; None ends it. Raises EngineError when it is not running."""
        block = self._lamp_block(plan_id, block_id)
        state = self.plans.get(plan_id)
        if block is None or state is None or state.runtime is None:
            raise EngineError(f"lamp {plan_id}/{block_id} is not running")
        if not block.set_preview(level, ttl_s):
            raise EngineError("preview level needs a brightness (bri) and at most one colour")
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        state.runtime.trigger = "central"
        cur = state.runtime.hidden(block_id, "_ha")
        state.runtime.set_hidden(
            block_id, "_ha", {**(cur if isinstance(cur, dict) else {}), "preview": self._ha_seq}
        )

    def select_attributes(self, plan_id: str, block_id: str, key: str) -> dict[str, Any]:
        """Extra state attributes of a block's select (empty: block not running)."""
        block = self._select_block(plan_id, block_id)
        return {} if block is None else block.select_attributes(key)

    def _house_target(self, plan_id: str | None, block_id: str | None) -> tuple[str, str]:
        """The running HOUSE_MODE a house action addresses: the named one, or the only one."""
        found = [
            (pid, bid)
            for pid, state in self.plans.items()
            if (plan_id is None or pid == plan_id) and state.runtime is not None
            for bid in state.runtime.blocks
            if (block_id is None or bid == block_id) and self._house_block(pid, bid) is not None
        ]
        if not found:
            raise EngineError("no running HOUSE_MODE block found")
        if len(found) > 1:
            names = ", ".join(f"{p}/{b}" for p, b in found)
            raise EngineError(f"more than one HOUSE_MODE block ({names}): name plan and block")
        return found[0]

    def _house_kick(self, plan_id: str, block_id: str) -> None:
        state = self.plans[plan_id]
        assert state.runtime is not None
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        state.runtime.trigger = "select"
        state.runtime.set_hidden(block_id, SELECT_PORT, self._ha_seq)

    def set_house_mode(
        self,
        mode: str,
        *,
        minutes: float | None = None,
        until: float | None = None,
        plan_id: str | None = None,
        block_id: str | None = None,
    ) -> dict[str, Any]:
        """Choose a house mode manually (action ``yaac.set_house_mode``). ``mode`` is an id or a
        label (either language). The choice lasts ``minutes`` from now, or until the wall time
        ``until``; 0 minutes means open-ended; without both the block's own rule decides. A
        named end holds even when the automatic changes before. Raises EngineError for an unknown
        mode, an end in the past, both ends, or no / several HOUSE_MODE blocks."""
        if minutes is not None and until is not None:
            raise EngineError("name either a duration or an end time, not both")
        pid, bid = self._house_target(plan_id, block_id)
        block = self._house_block(pid, bid)
        assert block is not None
        found = house_core.find(block.modes, mode)
        if found is None:
            raise EngineError(f"unknown house mode {mode!r}")
        now = wall(self.clock)
        end: float | None = None
        if minutes is not None:
            if minutes < 0:
                raise EngineError("the duration must not be negative")
            end = now + minutes * 60.0 if minutes > 0 else 0.0
        elif until is not None:
            if until <= now:
                raise EngineError("the end time is in the past")
            end = until
        block.request_set(found.id, end)
        self._house_kick(pid, bid)
        return {"plan": pid, "block": bid, "mode": found.id, "until": end or 0.0}

    def house_mode_auto(
        self, plan_id: str | None = None, block_id: str | None = None
    ) -> dict[str, Any]:
        """End the manual house mode (action ``yaac.house_mode_auto``)."""
        pid, bid = self._house_target(plan_id, block_id)
        block = self._house_block(pid, bid)
        assert block is not None
        block.request_auto()
        self._house_kick(pid, bid)
        return {"plan": pid, "block": bid}

    def central_press(
        self, plan_id: str, block_id: str, kind: str, value: float | None = None
    ) -> None:
        """A Home Assistant button (or the position number) of a central block."""
        house = self._house_block(plan_id, block_id)
        state = self.plans.get(plan_id)
        if house is not None and state is not None and state.runtime is not None:
            house.request_auto()  # the button of the house mode: back to automatic
            self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
            state.runtime.trigger = "select"
            state.runtime.set_hidden(block_id, SELECT_PORT, self._ha_seq)
            return
        if self._lamp_block(plan_id, block_id) is not None and state is not None:
            assert state.runtime is not None
            self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
            state.runtime.trigger = "central"
            now_ha = state.runtime.hidden(block_id, "_ha")
            cur = dict(now_ha) if isinstance(now_ha, dict) else {}
            state.runtime.set_hidden(
                block_id, "_ha", {**cur, kind.removeprefix("lamp_"): self._ha_seq}
            )
            return
        heat = self._heat_block(plan_id, block_id)
        if heat is not None and state is not None and state.runtime is not None:
            self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
            state.runtime.trigger = "central"
            if kind == "ofs":  # the number: the offset, no command
                state.runtime.set_hidden(block_id, "_ha", {"ofs": value, "cmd": None})
            else:
                cmd = {"id": self._ha_seq, "kind": kind, "value": value}
                state.runtime.set_hidden(block_id, "_ha", {"ofs": heat.ha_ofs, "cmd": cmd})
            return
        block = self._central_block(plan_id, block_id)
        if block is None or state is None or state.runtime is None:
            raise EngineError(f"central block {plan_id}/{block_id} is not running")
        self._ha_seq = max(self._ha_seq + 1, int(wall(self.clock) * 1000))
        cmd = {"id": self._ha_seq, "kind": kind, "value": value}
        state.runtime.trigger = "central"
        state.runtime.set_hidden(block_id, "_ha", {"states": dict(block.ha_states), "cmd": cmd})

    def central_problems(self) -> list[CentralProblem]:
        """Central blocks that cannot do their job (plan not running, missing target)."""
        return self.central_hub.problems()

    def _deliver_refs(self) -> None:
        """Deliver the queued reference messages: those queued so far arrive at once (one
        ``set_inputs`` per receiver), what the receivers send in turn in the next round.
        A value reference and a channel receiver in mode ``latest`` get only the newest message
        of a round, the other receive modes all of them (``RefInChannel``). Receivers on a
        switched-off sheet get nothing (no retain)."""
        if self._ref_busy or not self._ref_queue:
            return
        self._ref_busy = True
        try:
            rounds = 0
            while self._ref_queue:
                rounds += 1
                if rounds > 1000:
                    names = sorted({n for n, _ in self._ref_queue})
                    _LOGGER.error("page references do not settle (loop?): %s", names)
                    self._ref_queue.clear()
                    break
                batch: dict[str, list[Value]] = {}
                for name, msg in self._ref_queue:
                    batch.setdefault(name, []).append(msg)
                self._ref_queue.clear()
                for name, msgs in batch.items():
                    self._deliver_ref(name, msgs)
        finally:
            self._ref_busy = False

    def _deliver_ref(self, name: str, msgs: list[Value]) -> None:
        for state in list(self.plans.values()):
            rt = state.runtime
            if rt is None:
                continue
            for bid, block in list(rt.blocks.items()):
                if not isinstance(block, RefIn) or str(block.p["name"]) != name or bid in rt.off:
                    continue
                every = isinstance(block, RefInChannel) and block.takes_every()
                try:
                    rt.trigger = f"ref:{name}"
                    if isinstance(block, RefInBool):
                        # every change counts (a pulse sent within one round is not lost): one
                        # delivery per change; a cycle-mode plan catches it until its next cycle
                        for msg in _changes(msgs):
                            rt.set_inputs(bid, [msg])
                        continue
                    rt.set_inputs(bid, msgs if every else msgs[-1:])
                except EngineError as err:
                    self._fail(state, err)
                    break

    def refs(self) -> list[dict[str, Any]]:
        """All references of all plans (for the editor: targets, jump links)."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            sheets = {s["id"]: s.get("name", "") for s in plan.sheets}
            first = plan.sheets[0]["id"] if plan.sheets else ""
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                if cls is None or not issubclass(cls, RefIn | RefOut):
                    continue
                sheet = spec.sheet or first
                out.append(
                    {
                        "name": str(spec.params.get("name", "")),
                        "dir": "out" if issubclass(cls, RefOut) else "in",
                        "type": (cls.inputs if issubclass(cls, RefOut) else cls.outputs)[
                            "IN" if issubclass(cls, RefOut) else "OUT"
                        ].value,
                        "plan_id": plan.id,
                        "plan_name": plan.name or plan.id,
                        "group": plan.group,
                        "sheet": sheet,
                        "sheet_name": sheets.get(sheet, ""),
                        "block_id": spec.id,
                        "value": self.ref_values.get(str(spec.params.get("name", ""))),
                    }
                )
        return out

    def ref_problems(self) -> list[RefProblem]:
        """References that enabled plans read and no running plan publishes (nothing while the
        plans start one after another or are stopped)."""
        if not self.started or self.starting:
            return []
        infos: list[PlanRefs] = []
        for state in self.plans.values():
            plan = state.flat.flat if state.flat is not None else state.plan
            if plan is None:
                continue
            reads: set[str] = set()
            reads_ch: set[str] = set()
            pubs: set[str] = set()
            pubs_ch: set[str] = set()
            for spec in plan.blocks:
                cls = get_block_class(spec.type)
                name = str(spec.params.get("name", "")).strip()
                if cls is None or not name or not issubclass(cls, RefIn | RefOut):
                    continue
                if issubclass(cls, RefOut):
                    (pubs_ch if cls.channel else pubs).add(name)
                else:
                    (reads_ch if is_channel(cls) else reads).add(name)
            infos.append(
                PlanRefs(
                    state.id,
                    str(state.data.get("name") or state.id),
                    bool(state.data.get("enabled", False)),
                    state.status,
                    frozenset(reads),
                    frozenset(reads_ch),
                    frozenset(pubs),
                    frozenset(pubs_ch),
                )
            )
        return ref_problems(infos)

    def _check_refs(self, plan: Plan) -> None:
        """Names must be set; a REF_OUT name is unique across all plans, except TEXT/DATA
        channels, which any number of senders of the same type may share."""
        errors: list[str] = []
        own: dict[str, tuple[str, str, bool]] = {}  # name -> (block, type, channel)
        for spec in plan.blocks:
            cls = get_block_class(spec.type)
            if cls is None or not issubclass(cls, RefIn | RefOut):
                continue
            name = str(spec.params.get("name", "")).strip()
            if not name:
                errors.append(f"{spec.id}: reference name missing")
            elif issubclass(cls, RefOut):
                kind = (cls.inputs["IN"].value, cls.channel)
                if name in own and (own[name][1:] != kind or not cls.channel):
                    errors.append(f"{spec.id}: reference {name!r} already used by {own[name][0]}")
                own[name] = (spec.id, *kind)
        for ref in self.refs():
            if ref["plan_id"] == plan.id or ref["dir"] != "out" or ref["name"] not in own:
                continue
            _, typ, channel = own[ref["name"]]
            if not (channel and ref["type"] == typ):
                errors.append(
                    f"reference {ref['name']!r} already defined in plan {ref['plan_name']!r}"
                )
        if errors:
            raise ValidationError(errors)

    def _on_output(self, state: PlanState, bid: str, value: Value) -> None:
        rt = state.runtime
        block = rt.blocks.get(bid) if rt else None
        if isinstance(block, RefOut):
            if block.channel and (value is None or (rt is not None and rt.trigger == "start")):
                return  # a channel sends messages: no value at the start, no "gone" message
            self._publish(str(block.p["name"]), value, hold=rt is not None and rt.running)
            return
        if isinstance(block, NetBlock):
            ngate = state.net_gates.get(bid)
            if ngate is not None:
                state.triggers[bid] = rt.trigger if rt else ""
                ngate.update(value, block.kick)
            return
        gate = state.gates.get(bid)
        if gate is not None:
            state.triggers[bid] = rt.trigger if rt else ""
            gate.update(value, safe=bool(getattr(block, "safe", False)))

    def _switch_sheets(self, state: PlanState, off: set[str], names: str) -> None:
        """Apply switched-off sheets to the running plan without restarting the rest of it
        (``off``: the blocks on switched-off sheets, ``names``: the sheets just switched off).

        Blocks switched off stop as with a plan stop: nothing runs or is sent, a write put off
        by ``min_interval`` is dropped, their retained states are kept, their references count
        as not running (``REF_IN`` elsewhere turns invalid) and the blocks they feed on other
        sheets see invalid values. Blocks switched on start as with a plan start: new block
        instances with their retained states, outputs compared with the entities' states and
        sent under the start rules (trigger ``start``)."""
        rt = state.runtime
        flat = state.flat
        if rt is None or flat is None:
            return
        stop, back = off - rt.off, rt.off - off
        try:
            if stop:
                stops = self._stop_values(state, stop)
                self._stop_blocks(state, stop)
                self._write_stops(state, stops)
                refs = [
                    str(b.p["name"])
                    for bid, b in rt.blocks.items()
                    if bid in stop and isinstance(b, RefOut) and not b.channel
                ]
                rt.trigger = f"sheet_off:{names}"
                rt.switch_off(stop)
                for bid in stop:  # a central block on the sheet lets go of its targets
                    blk = rt.blocks.get(bid)
                    if blk is not None and source_domain(blk) is not None:
                        self.central_hub.bus.release((state.id, bid))
                self._orphan_refs(refs)
            if back:
                rt.renew(back)
                for spec in flat.flat.blocks:
                    if spec.id in back:
                        self._start_block(state, rt, spec)
                rt.restore(
                    {b: st for b, st in self.retained.get(state.id, {}).items() if b in back}
                )
                self.central_hub.snapshot(state, back)
                self._sent_gates(state, rt, back)
                rt.trigger = "start"
                rt.switch_on(back)
                self._started_gates(state, back)
        except EngineError as err:
            self._fail(state, err)

    def _log_sheets(self, plan_id: str, old: Plan | None, new: Plan) -> None:
        """One event log entry per sheet switched off or on."""
        before = off_sheets(old) if old is not None else set()
        after = off_sheets(new)
        names = {s["id"]: s.get("name") or s["id"] for s in new.sheets}
        for sid in sorted(before ^ after):
            if sid in names:
                word = "sheet off" if sid in after else "sheet on"
                self.log.add("plan", plan=plan_id, new=new.rev, text=f"{word}: {names[sid]}")

    def set_sheets(
        self, plan_id: str, sheets: list[dict[str, Any]], rev: int, kind: str = "sheet"
    ) -> PlanState:
        """Replace the sheet list of a saved plan (names, order, on/off) and persist it (rev + 1)
        without restarting the plan: a sheet switched off stops at once like a stopped plan, a
        sheet switched on starts like a plan start (``_switch_sheets``). Raises
        ConflictError/ValidationError."""
        state = self.get(plan_id)
        if rev != int(state.data.get("rev", 0)):
            raise ConflictError(plan_id)
        old = state.plan
        if old is None:
            raise ValidationError([state.error or "plan is broken"])
        data = copy.deepcopy(state.data)
        if sheets:
            data["sheets"] = sheets
        else:
            data.pop("sheets", None)
        plan = Plan.from_dict(migrate(data))
        ids = [s["id"] for s in plan.sheets]
        if len(set(ids)) != len(ids):
            raise ValidationError(["sheet ids must be unique"])
        plan.rev = rev + 1
        names = {s["id"]: s.get("name") or s["id"] for s in plan.sheets}
        went_off = ", ".join(names.get(s, s) for s in sorted(off_sheets(plan) - off_sheets(old)))
        before = self._before(state)
        self._log_sheets(plan_id, old, plan)
        state.plan = plan
        state.data = plan.to_dict()
        self._version(before, state.data, kind)
        flat = state.flat
        if state.runtime is not None and flat is not None:
            # the running (flat) plan may be the old plan object itself
            flat.flat.sheets = copy.deepcopy(plan.sheets)
            flat.flat.rev = plan.rev
            self._switch_sheets(state, off_blocks(flat.flat), went_off)
        self._changed(state)
        return state

    def _block_error(self, state: PlanState, bid: str, text: str) -> None:
        trigger = state.runtime.trigger if state.runtime else ""
        self.log.add("block_error", plan=state.id, block=bid, trigger=trigger, text=text)
        self._rec_mark(state, "error", {"block": bid, "trigger": trigger}, text)

    def _writer(
        self, state: PlanState, bid: str, entity: str, service: str, port_type: PortType
    ) -> Callable[[Value], bool | None]:
        """Write of an OUT block; every write (or blocked/failed one) goes to the event log."""

        data = port_type is PortType.DATA  # OUT_DATA: action call, the entity is optional

        def write(value: Value) -> bool | None:
            if not entity and not data:
                return None
            gate = state.gates.get(bid)
            where: dict[str, Any] = {
                "plan": state.id,
                "block": bid,
                "entity": entity or service,
                "old": _log_value(gate.previous) if gate else None,
                "new": _log_value(value),
                "trigger": state.triggers.get(bid, ""),
            }
            if self.demo.holds(entity):  # a blinds demo drives this cover
                self.log.add("write_blocked", **where, text="demo")
                self._rec_mark(state, "write_blocked", where, "demo")
                if gate is not None:
                    gate.held = value  # written when the demo is over
                    if gate.safe:  # a safety value (wind guard) ends the demo
                        self.demo.stop_entity(entity, "wind")
                return None
            if not self._allowed(entity) or (
                data and self.dev_only and not same_action_domain(entity, service)
            ):
                self.log.add("write_blocked", **where)
                self._rec_mark(state, "write_blocked", where)
                return None
            error = data_call_error(service, value) if data else None
            if error is not None:
                self.log.add("write_failed", **where, text=error)
                self._rec_mark(state, "write_failed", where, error)
                return None
            if entity and not self._available(entity):
                # Home Assistant skips an unavailable entity without an error: the value waits
                # (a first attempt is logged, the repeats of the back-off are not)
                if gate is None or not gate.retrying:
                    self.log.add("write_failed", **where, text="target unavailable: pending")
                    self._rec_mark(state, "write_failed", where, "target unavailable: pending")
                return False
            retry = gate.retrying if gate else ""
            self.log.add("write", **where, text=retry)
            self._rec_mark(state, "write", where, retry)
            seq = gate.seq if gate else 0
            rt = state.runtime
            out = rt.blocks.get(bid) if rt else None
            sent_before = out.sent if isinstance(out, OutData) else None
            sent = {"to": out.target(), "data": value} if isinstance(out, OutData) else None

            def failed(text: str) -> None:
                current = state.gates.get(bid)
                if current is not None and current is gate:
                    current.write_failed(seq)  # tried again after the back-off
                self.log.add("write_failed", **where, text=text)
                self._rec_mark(state, "write_failed", where, text)
                if isinstance(out, OutData) and out.sent is sent and state.runtime is rt and rt:
                    out.sent = sent_before  # not sent: a restart sends it again
                    rt.report_state(bid)

            origin = {
                "plan_id": state.id,
                "plan": str(state.data.get("name") or state.id),
                "block": bid,
                "trigger": where["trigger"],
            }
            if isinstance(out, OutData) and rt:  # before the call: a refusal may come at once
                out.sent = sent
                rt.report_state(bid)
            self.io.write(entity, service, port_type, value, failed, origin)
            return None

        return write

    def _available(self, entity: str) -> bool:
        """False while the target entity is missing or unavailable (adapters that cannot tell
        count as available)."""
        check = getattr(self.io, "available", None)
        if check is None or not entity or "," in entity:
            return True
        return bool(check(entity))

    def _target_cb(self, state: PlanState, bid: str, entity: str) -> Callable[[], None]:
        """State change of the target of an OUT block: a value that waits for it goes out."""

        def changed() -> None:
            gate = state.gates.get(bid)
            if gate is not None and gate.waiting and gate.unavailable and self._available(entity):
                gate.retry_now()

        return changed

    def _entity_bounds(
        self, entity: str, port_type: PortType
    ) -> Callable[[], tuple[float | None, float | None]] | None:
        """The ``min``/``max`` attributes of a number-like target (None: not readable)."""
        look = getattr(self.io, "raw_state", None)
        if look is None or port_type is not PortType.REAL or not entity or "," in entity:
            return None

        def bounds() -> tuple[float | None, float | None]:
            shown = look(entity)
            attrs = shown[1] if shown is not None and isinstance(shown[1], dict) else {}
            out: list[float | None] = []
            for key in ("min", "max"):
                try:
                    out.append(float(attrs[key]))
                except (KeyError, TypeError, ValueError):
                    out.append(None)
            return out[0], out[1]

        return bounds

    def _cover_at_target(
        self, entity: str, service: str, port_type: PortType
    ) -> Callable[[Value], bool] | None:
        """For a cover position/tilt output: does the cover already show the value (see
        ``cover_at_target``)? None for other targets or adapters that cannot read the state."""
        look = getattr(self.io, "raw_state", None)
        if (
            look is None
            or port_type is not PortType.REAL
            or not entity.strip().startswith("cover.")
        ):
            return None
        if "," in entity:
            return None

        def at_target(value: Value) -> bool:
            if self.demo.holds(entity):
                return False
            shown = look(entity)
            return shown is not None and cover_at_target(service, value, shown[0], shown[1])

        return at_target

    def _verifier(
        self, state: PlanState, bid: str, entity: str, service: str, port_type: PortType
    ) -> Callable[[Value], tuple[str, str]] | None:
        """The check of what an OUT block wrote (``verify_s``): None when the adapter cannot
        read it back."""
        check = getattr(self.io, "verify", None)
        if check is None or not entity or "," in entity or port_type not in SCALAR_TYPES:
            return None

        def verify(value: Value) -> tuple[str, str]:
            if self.demo.holds(entity):
                return VERIFY_SKIP, ""
            result: tuple[str, str] = check(entity, service, port_type, value)
            return result

        return verify

    def _verified(self, state: PlanState, bid: str, entity: str) -> Callable[[bool, str], None]:
        """Result of the check: an entity that does not follow is an event log entry and a
        problem (repair issue); it goes when the entity shows the value again."""

        def done(ok: bool, shown: str) -> None:
            gate = state.gates.get(bid)
            if ok:
                if state.verify_failed.pop(bid, None) is not None:
                    self.log.add("plan", plan=state.id, block=bid, entity=entity, text="verified")
                    self._changed(state)
                return
            wanted = _log_value(gate.last) if gate else None
            if bid not in state.verify_failed:
                text = f"{entity} does not follow: shows {shown}, wanted {wanted}"
                self.log.add(
                    "write_failed", plan=state.id, block=bid, entity=entity, new=wanted, text=text
                )
            state.verify_failed[bid] = {
                "entity": entity,
                "wanted": "" if wanted is None else str(wanted),
                "shown": shown,
            }
            self._changed(state)

        return done

    def verify_problems(self) -> list[dict[str, str]]:
        """OUT blocks whose entity does not follow what they wrote (``verify_s``): plan, block,
        entity, wanted and shown value; the HA layer shows them as repair issues."""
        return [
            {
                "plan_id": state.id,
                "plan": str(state.data.get("name") or state.id),
                "block": bid,
                **problem,
            }
            for state in self.plans.values()
            for bid, problem in sorted(state.verify_failed.items())
        ]

    # -- network blocks -----------------------------------------------------
    def _net_allowed(self, kind: str, params: dict[str, Any]) -> bool:
        return not self.dev_only or net.dev_allowed(kind, params)

    def _start_net(self, state: PlanState, rt: Runtime, bid: str, block: NetBlock) -> None:
        """Send gate and adapter link of a network block (no link: blocked or incomplete)."""
        kind, params = block.kind, dict(block.p)
        link: net.NetLink | None = None
        if self._net_allowed(kind, params) and net.missing(kind, params) is None:

            def report(result: net.Result) -> None:
                self._net_result(state, rt, bid, result)

            link = self.io.net_link(kind, params, report)
            state.block_unsubs.setdefault(bid, []).append(link.close)
        state.net_gates[bid] = net.NetGate(
            self.clock,
            self._net_sender(state, rt, bid, block, link),
            str(params.get("mode") or "change"),
            float(params.get("min_interval_s") or 0),
        )

    def _net_result(self, state: PlanState, rt: Runtime, bid: str, result: net.Result) -> None:
        if state.runtime is not rt:
            return  # the plan stopped or restarted meanwhile
        try:
            rt.trigger = f"net:{bid}"
            rt.deliver(bid, result)
        except EngineError as err:
            self._fail(state, err)

    def _net_sender(
        self, state: PlanState, rt: Runtime, bid: str, block: NetBlock, link: net.NetLink | None
    ) -> Callable[[Value], None]:
        """Send of a network block; every send (or blocked/failed one) goes to the event log."""
        kind, to = block.kind, block.target()

        def send(value: Value) -> None:
            ngate = state.net_gates.get(bid)
            where: dict[str, Any] = {
                "plan": state.id,
                "block": bid,
                "entity": to,
                "old": _log_value(ngate.gate.previous) if ngate else None,
                "new": _log_value(value),
                "trigger": state.triggers.get(bid, ""),
            }
            if link is None:
                if not self._net_allowed(kind, block.p):
                    text = "blocked (dev mode: no network, MQTT only to yaac_test/ topics)"
                    self.log.add("write_blocked", **where, text=text)
                    self._rec_mark(state, "write_blocked", where, text)
                else:
                    text = f"not sent: {net.missing(kind, block.p)}"
                    self.log.add("write_failed", **where, text=text)
                    self._rec_mark(state, "write_failed", where, text)
                result = net.failed(text)
                # later, not inside the evaluation that is sending
                self.clock.call_later(0, lambda: self._net_result(state, rt, bid, result))
                return
            self.log.add("write", **where)
            self._rec_mark(state, "write", where)

            sent_before = block.sent
            sent = {"to": to, "data": value}

            def done(result: net.Result) -> None:
                if result.get("error"):
                    self.log.add("write_failed", **where, text=str(result["error"]))
                    self._rec_mark(state, "write_failed", where, str(result["error"]))
                    if block.sent is sent and state.runtime is rt:
                        block.sent = sent_before  # not sent: a restart sends it again
                        rt.report_state(bid)
                self._net_result(state, rt, bid, result)

            block.sent = sent
            rt.report_state(bid)
            link.send(value, done)

        return send

    # -- network receivers ---------------------------------------------------
    def _start_listen(self, state: PlanState, rt: Runtime, bid: str, block: NetIn) -> None:
        """Listener of a receiver block (also in dev mode: it only receives). What arrives is
        checked by the block's ``Intake`` and fed in as a message (trigger ``net_in:<id>``); a
        dropped message only counts (DROPPED is updated at most every ``REFRESH_S``)."""
        kind, params = block.kind, dict(block.p)
        gap = net_in.missing(kind, params)
        if gap is not None:
            block.fault = gap
            return
        intake = net_in.Intake(kind, params, self.clock)
        block.drops = intake.counts
        active = [True]
        timer: list[Any] = [None]

        def alive() -> bool:
            return active[0] and state.runtime is rt and bid not in rt.off

        def refresh() -> None:
            timer[0] = None
            if not alive():
                return
            try:
                rt.trigger = f"net_in:{bid}"
                rt.set_inputs(bid, [])
            except EngineError as err:
                self._fail(state, err)

        def later(delay: float) -> None:
            if timer[0] is None:
                timer[0] = self.clock.call_later(delay, refresh)

        def deliver(inc: net_in.Incoming) -> str | None:
            if not alive():
                return "stopped"
            msg, reason = intake.check(inc)
            if msg is None:
                block.refused = intake.dropped
                later(net_in.REFRESH_S)
                return reason
            try:
                rt.trigger = f"net_in:{bid}"
                rt.set_inputs(bid, [msg])
            except EngineError as err:
                self._fail(state, err)
            return None

        def status(text: str | None) -> None:
            if alive() and block.fault != text:
                block.fault = text
                later(0)

        listener = self.io.net_listen(kind, params, deliver, status)

        def close() -> None:
            active[0] = False
            if timer[0] is not None:
                timer[0].cancel()
                timer[0] = None
            listener.close()

        state.block_unsubs.setdefault(bid, []).append(close)

    # -- questions (ASK) -----------------------------------------------------
    def _start_ask(self, state: PlanState, rt: Runtime, bid: str, block: Ask) -> None:
        """Channels of a question block: the asker that sends and withdraws its questions and
        the routing of answers (tapped notification buttons, the fix flow of its repair
        issue) back into the block (trigger ``ask:<id>``). The repair issue of a question
        still open after a restart is kept by ``open_questions`` (HA layer)."""
        plan_id = state.id
        prefix = ask.action_prefix(plan_id, bid)
        issue_id = ask.issue_id(plan_id, bid)
        active = [True]

        def alive() -> bool:
            return active[0] and state.runtime is rt and bid not in rt.off

        def deliver(result: dict[str, Any]) -> None:
            if not alive():
                return
            try:
                rt.trigger = f"ask:{bid}"
                rt.deliver(bid, result)
            except EngineError as err:
                self._fail(state, err)

        def answer(nonce: str, key: str) -> None:
            deliver({"answer": {"nonce": nonce, "button": key}})

        def tapped(action: str) -> None:
            got = ask.parse_action(action, prefix)
            if got is not None:
                answer(*got)

        def asker(op: str, nonce: str) -> None:
            p = block.qp
            where: dict[str, Any] = {
                "plan": plan_id,
                "block": bid,
                "trigger": rt.trigger,
                "new": ask.message(p),
            }
            if op != "ask":
                self.io.ask_issue_delete(issue_id)  # also after a channel change
                if ask.uses_push(p) and p.get("clear", True) and not self.dev_only:
                    for service in ask.services(p):
                        self.io.notify(service, ask.clear_data(p, plan_id, bid))
                return
            gap = ask.missing(p)
            if gap is not None:
                block.fault = gap
                self.log.add("write_failed", **where, entity=bid, text=gap)
                return
            if ask.uses_repair(p):
                self.log.add("write", **where, entity=f"repairs:{issue_id}")
                self.io.ask_issue(issue_id, ask.issue(p, nonce))
            if not ask.uses_push(p):
                return
            for service in ask.services(p):
                if self.dev_only:
                    self.log.add("write_blocked", **where, entity=service, text=ask.DEV_BLOCKED)
                    continue
                self.log.add("write", **where, entity=service)

                def failed(text: str, service: str = service) -> None:
                    self.log.add("write_failed", **where, entity=service, text=text)
                    deliver({"error": text})

                self.io.notify(service, ask.ask_data(p, plan_id, bid, nonce), failed)
            if self.dev_only and not ask.uses_repair(p):
                block.fault = ask.DEV_BLOCKED

        block.asker = asker
        unsubs = state.block_unsubs.setdefault(bid, [])
        unsubs.append(self.io.ask_listen(prefix, tapped))
        unsubs.append(self.io.ask_answers(issue_id, answer))

        def close() -> None:
            active[0] = False
            if block.asker is asker:
                block.asker = None

        unsubs.append(close)

    def open_questions(self) -> dict[str, dict[str, Any]]:
        """Repair issues the running plans want now: ``issue_id -> ask.issue`` of every open
        question of an ASK block with the repair channel (the HA layer creates these and
        removes the other ASK issues: answered, plan stopped, disabled or deleted, block
        removed)."""
        out: dict[str, dict[str, Any]] = {}
        for state in self.plans.values():
            rt = state.runtime
            if rt is None or state.status not in ("running", "fallback"):
                continue
            for bid, block in rt.blocks.items():
                if isinstance(block, Ask) and block.open and bid not in rt.off:
                    if ask.uses_repair(block.p):
                        out[ask.issue_id(state.id, bid)] = ask.issue(block.qp, block.nonce)
        return out

    # -- pollers -------------------------------------------------------------
    def _start_poll(self, state: PlanState, rt: Runtime, bid: str, block: NetPoll) -> None:
        """Link and schedule of a poller block: polls at the start (after ``rt.start()``),
        every ``interval_s`` and on a rising edge of TRIG; every answer is fed in (trigger
        ``poll:<id>``). Reading also works in dev mode, an HTTP POST does not."""
        kind, params = block.kind, dict(block.p)
        gap = net_poll.missing(kind, params)
        if gap is None and self.dev_only and not net_poll.dev_allowed(kind, params):
            gap = net_poll.DEV_BLOCKED
        if gap is not None:
            block.fault = gap
            return

        def done(result: net_poll.PollResult) -> None:
            if state.runtime is not rt or bid in rt.off:
                return
            try:
                rt.trigger = f"poll:{bid}"
                rt.set_inputs(bid, [result])
            except EngineError as err:
                self._fail(state, err)

        link = self.io.net_poll(kind, params)
        poller = net_poll.Poller(self.clock, net_poll.interval(kind, params), link, done)
        block.poll_now = poller.kick
        state.pollers[bid] = poller
        poller.start()

        def close() -> None:
            poller.close()
            link.close()
            block.poll_now = None
            if state.pollers.get(bid) is poller:
                del state.pollers[bid]

        state.block_unsubs.setdefault(bid, []).append(close)

    def pollers(self) -> list[dict[str, Any]]:
        """Running poller blocks (diagnostics): plan, block, what they ask (no headers, no URL
        credentials or query), polls, failures and the last error."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            rt = state.runtime
            if rt is None:
                continue
            for bid, poller in state.pollers.items():
                block = rt.blocks.get(bid)
                if not isinstance(block, NetPoll) or bid in rt.off:
                    continue
                out.append(
                    {
                        "plan": state.id,
                        "block": bid,
                        "type": block.kind,
                        "where": net_poll.where(block.kind, block.p),
                        "interval_s": poller.interval,
                        "polls": poller.polls,
                        "failed": poller.failed,
                        "error": block.error(),
                    }
                )
        return out

    def listeners(self) -> list[dict[str, Any]]:
        """Running receiver blocks (diagnostics): plan, block, what they listen on (no webhook
        id), messages dropped per reason and the listener's problem."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            rt = state.runtime
            if rt is None:
                continue
            for bid, block in rt.blocks.items():
                if not isinstance(block, NetIn) or bid in rt.off:
                    continue
                out.append(
                    {
                        "plan": state.id,
                        "block": bid,
                        "type": block.kind,
                        "where": net_in.where(block.kind, block.p),
                        "dropped": dict(block.drops),
                        "error": block.error(),
                    }
                )
        return out

    def _check_webhooks(self, plan: Plan) -> None:
        """Every NET_WEBHOOK gets an id (a random one when empty) that no other webhook block in
        any plan uses; raises ValidationError."""
        errors: list[str] = []
        own: dict[str, str] = {}
        for spec in plan.blocks:
            if spec.type != "NET_WEBHOOK":
                continue
            wid = str(spec.params.get("webhook_id") or "").strip()
            if not wid:
                wid = spec.params["webhook_id"] = net_in.new_webhook_id()
            if wid in own:
                errors.append(f"{spec.id}: webhook id already used by {own[wid]}")
            own.setdefault(wid, spec.id)
        for other in self.plans.values():
            if other.id == plan.id or other.plan is None:
                continue
            for spec in other.plan.blocks:
                wid = str(spec.params.get("webhook_id") or "").strip()
                if spec.type == "NET_WEBHOOK" and wid in own:
                    name = other.plan.name or other.id
                    errors.append(f"{own[wid]}: webhook id already used in plan {name!r}")
        if errors:
            raise ValidationError(errors)

    def _check_lamps(self, plan: Plan) -> None:
        """Every LAMP is the only writer of its lamp: no other LAMP block, in this or any other
        plan, may have the same lamp id or the same light entity; raises ValidationError."""
        errors: list[str] = []
        own: dict[tuple[str, str], str] = {}  # (kind, value) -> block
        for spec in plan.blocks:
            if spec.type != "LAMP":
                continue
            for kind in ("lamp", "entity"):
                val = str(spec.params.get(kind) or "").strip()
                if val and (kind, val) in own:
                    errors.append(f"{spec.id}: {kind} {val!r} already used by {own[(kind, val)]}")
                elif val:
                    own[(kind, val)] = spec.id
        for other in self.plans.values():
            if other.id == plan.id or other.plan is None:
                continue
            for spec in other.plan.blocks:
                if spec.type != "LAMP":
                    continue
                for kind in ("lamp", "entity"):
                    val = str(spec.params.get(kind) or "").strip()
                    if val and (kind, val) in own:
                        name = other.plan.name or other.id
                        errors.append(
                            f"{own[(kind, val)]}: {kind} {val!r} already used by LAMP "
                            f"{spec.id} in plan {name!r}"
                        )
        if errors:
            raise ValidationError(errors)

    def _allowed(self, entity: str) -> bool:
        return not self.dev_only or is_test_entity(entity)

    def _warnings(self, plan: Plan) -> list[str]:
        ins: dict[str, set[str]] = {}
        outs: list[tuple[str, str]] = []
        warnings: list[str] = []
        for spec in plan.blocks:
            entity = str(spec.params.get("entity_id", ""))
            if spec.type.startswith("IN_"):
                if not entity:
                    warnings.append(f"{spec.id}: no entity")
                ins.setdefault(entity, set()).add(spec.id)
            elif spec.type == "OUT_DATA":
                if "." not in str(spec.params.get("service", "")):
                    warnings.append(f"{spec.id}: no action")
                if not entity and self.dev_only:
                    warnings.append(f"{spec.id}: action without entity blocked (dev mode)")
                elif self.dev_only and not same_action_domain(
                    entity, str(spec.params.get("service", ""))
                ):
                    warnings.append(f"{spec.id}: action of another domain blocked (dev mode)")
                outs.append((spec.id, entity))
            elif spec.type in net_in.KINDS:
                cls = get_block_class(spec.type)
                p = {**(cls.params if cls else {}), **spec.params}
                if (gap := net_in.missing(net_in.KINDS[spec.type], p)) is not None:
                    warnings.append(f"{spec.id}: {gap}")
            elif spec.type in net_poll.KINDS:
                kind = net_poll.KINDS[spec.type]
                cls = get_block_class(spec.type)
                p = {**(cls.params if cls else {}), **spec.params}
                if (gap := net_poll.missing(kind, p)) is not None:
                    warnings.append(f"{spec.id}: {gap}")
                elif self.dev_only and not net_poll.dev_allowed(kind, p):
                    warnings.append(f"{spec.id}: {net_poll.DEV_BLOCKED}")
                if (short := net_poll.invalid_after_gap(kind, p)) is not None:
                    warnings.append(f"{spec.id}: {short}")
            elif spec.type in net.KINDS:
                kind = net.KINDS[spec.type]
                cls = get_block_class(spec.type)
                p = {**(cls.params if cls else {}), **spec.params}
                if (gap := net.missing(kind, p)) is not None:
                    warnings.append(f"{spec.id}: {gap}")
                elif not self._net_allowed(kind, p):
                    warnings.append(
                        f"{spec.id}: blocked (dev mode: no network, MQTT only to yaac_test/ topics)"
                    )
            elif spec.type.startswith("OUT_"):
                if not entity:
                    warnings.append(f"{spec.id}: no entity")
                elif (
                    spec.type == "OUT_BOOL"
                    and entity.partition(".")[0] in RELAY_DOMAINS
                    and spec.params.get("fallback") in (None, "")
                    and spec.params.get("on_stop") in (None, "")
                ):
                    warnings.append(
                        f"{spec.id}: {entity} is a switch without fallback and on_stop: it keeps "
                        "its state when the plan stops or its source fails"
                    )
                outs.append((spec.id, entity))
        for bid, entity in outs:
            if entity and any(w.dst == bid and w.src in ins.get(entity, ()) for w in plan.wires):
                warnings.append(f"{bid}: {entity} is input and output (loop via HA)")
            if entity and not self._allowed(entity):
                warnings.append(f"{bid}: {entity} blocked (dev mode: only *.yaac_test_*)")
        warnings += self._writer_warnings(plan)
        warnings += self._hand_warnings(plan)
        warnings += self._sheet_warnings(plan)
        state = self.plans.get(plan.id)
        warnings += control_warnings(plan, state.plan if state is not None else None)
        refs = self.refs()
        ref_outs = {r["name"] for r in refs if r["dir"] == "out"}
        #: plans that publish a name but do not run (disabled, stopped, failed)
        idle: dict[str, str] = {}
        for r in refs:
            state = self.plans.get(r["plan_id"])
            if r["dir"] == "out" and (state is None or state.runtime is None):
                idle.setdefault(r["name"], r["plan_id"])
        for r in refs:
            if r["dir"] == "out" and self.plans[r["plan_id"]].runtime is not None:
                idle.pop(r["name"], None)
        for spec in plan.blocks:
            cls = get_block_class(spec.type)
            name = str(spec.params.get("name", ""))
            if (
                cls is not None
                and issubclass(cls, RefIn)
                and not is_channel(cls)  # a channel without senders is fine
                and name
                and name not in ref_outs
            ):
                warnings.append(f"{spec.id}: no REF_OUT named {name!r}")
            elif (
                cls is not None and issubclass(cls, RefIn) and not is_channel(cls) and name in idle
            ):
                warnings.append(
                    f"{spec.id}: REF_OUT {name!r} is in plan {idle[name]!r}, which is not running"
                )
        warnings += self._channel_warnings(plan)
        return warnings

    @staticmethod
    def _writer_key(spec: BlockSpec) -> tuple[str, str, str] | None:
        """What an OUT block writes: (entity, block type, action); None = nothing to compare
        (no entity; a cover moved by direction, several blocks may open, close and stop it)."""
        if not spec.type.startswith("OUT_"):
            return None
        cls = get_block_class(spec.type)
        entity = str(spec.params.get("entity_id", "")).strip()
        if cls is None or not entity or "IN" not in cls.inputs:
            return None
        service = write_service(entity, {**cls.params, **spec.params}, cls.inputs["IN"])
        if service == COVER_MOVE:
            return None
        return entity, spec.type, service

    def _writer_warnings(self, plan: Plan) -> list[str]:
        """The same entity written by more than one OUT block (same type and action): in this
        plan or in another enabled plan. The writers fight, each one overwrites the other."""
        mine: dict[tuple[str, str, str], list[str]] = {}
        for spec in plan.blocks:
            if (key := self._writer_key(spec)) is not None:
                mine.setdefault(key, []).append(spec.id)
        if not mine:
            return []
        elsewhere: dict[tuple[str, str, str], list[str]] = {}
        for other in self.plans.values():
            if other.id == plan.id or other.plan is None or not other.plan.enabled:
                continue
            src = other.flat.flat if other.flat is not None else other.plan
            for spec in src.blocks:
                if (key := self._writer_key(spec)) is not None and key in mine:
                    label = f"{spec.id} of plan {other.plan.name or other.id!r}"
                    elsewhere.setdefault(key, []).append(label)
        out: list[str] = []
        for key, ids in mine.items():
            for bid in ids:
                others = [f"{i}" for i in ids if i != bid] + elsewhere.get(key, [])
                if others:
                    shown = ", ".join(others[:3]) + (", ..." if len(others) > 3 else "")
                    out.append(f"{bid}: {key[0]} is also written by {shown}")
        return out

    def _channel_warnings(self, plan: Plan) -> list[str]:
        """A message channel this plan sends on that no running plan receives: the messages
        are lost (the receiving plan is disabled, stopped or has no input of that name)."""
        names = {
            str(s.params.get("name", "")).strip(): s.id
            for s in plan.blocks
            if (cls := get_block_class(s.type)) is not None
            and issubclass(cls, RefOut)
            and cls.channel
        }
        names.pop("", None)
        if not names:
            return []
        received = {
            str(b.p.get("name", "")).strip()
            for state in self.plans.values()
            if state.runtime is not None
            for bid, b in state.runtime.blocks.items()
            if isinstance(b, RefIn) and is_channel(type(b)) and bid not in state.runtime.off
        }
        return [
            f"{bid}: nobody receives message channel {name!r} (no running plan has a "
            "message channel input with that name): the messages are lost"
            for name, bid in names.items()
            if name not in received
        ]

    # -- API ----------------------------------------------------------------
    def get(self, plan_id: str) -> PlanState:
        try:
            return self.plans[plan_id]
        except KeyError:
            raise UnknownPlanError(plan_id) from None

    def save(
        self,
        data: dict[str, Any],
        rev: int | None = None,
        *,
        base_rev: int = 0,
        kind: str = "save",
        allow_empty: bool = False,
        renames: dict[str, str] | None = None,
    ) -> PlanState:
        """Validate and store a plan; ``rev`` must match the stored rev of an existing plan.

        A plan without blocks does not replace a stored one that has blocks (EmptyPlanError)
        unless ``allow_empty``; new plans may be empty.

        New plans start disabled with rev ``base_rev + 1`` (a plan id used before goes on
        with its old numbering). Raises ValidationError or ConflictError.

        ``renames`` (old block id -> new id): ``data`` already uses the new ids; the retained
        states (and, via ``on_rename``, the Home Assistant entities) move to them, so a rename
        loses nothing.
        """
        data = migrate(dict(data))
        plan = Plan.from_dict(data)
        old = self.plans.get(plan.id)
        if old is not None:
            if rev is None or rev != int(old.data.get("rev", 0)):
                raise ConflictError(plan.id)
            if not plan.blocks and old.data.get("blocks") and not allow_empty:
                raise EmptyPlanError(plan.id)
            if old.plan is not None and old.runtime is not None and _only_sheets(old.plan, plan):
                # e.g. a sheet switched off or on: applied to the running plan, no restart
                return self.set_sheets(plan.id, plan.sheets, rev, kind=kind)
            plan.rev = rev + 1
        else:
            plan.rev, plan.enabled = base_rev + 1, False  # new plans always start disabled
        self._check_webhooks(plan)
        self._check_lamps(plan)
        check(self.expand(plan).flat, self.save_policy)
        self._check_refs(plan)
        if (
            old is not None
            and old.plan is not None
            and old.runtime is not None
            and old.status == "running"
            and _only_layout(old.plan, plan)
        ):
            # blocks or wire bends only moved (e.g. in online mode): the running plan goes on
            return self._save_layout(old, plan, kind)
        stops = self._stop_values(old) if old is not None and not plan.enabled else []
        if old is not None:
            if renames and self.on_rename is not None:
                self.on_rename(plan.id, renames)
            self._stop_plan(old)  # (a save restarts the plan: the outputs keep their values)
            if renames:
                self._move_retained(plan.id, renames)
        state = PlanState(data=plan.to_dict(), plan=plan)
        self.plans[plan.id] = state
        self._version(old.data if old is not None else None, state.data, kind)
        self.log.add("save", plan=plan.id, new=plan.rev, text="plan")
        self._log_sheets(plan.id, old.plan if old is not None else None, plan)
        self._start_plan(state)
        if stops:  # saved as disabled: the plan stops for good
            self._write_stops(state, stops)
        self._changed(state)
        if renames and old is not None:
            self._retarget_others(plan.id, renames)
        return state

    def _move_retained(self, plan_id: str, renames: dict[str, str]) -> None:
        """Retained states of renamed blocks (and of their block type inner blocks) go to the
        new ids, all at once (a swap works)."""
        old = self.retained.get(plan_id)
        if not old:
            return
        self._set_retained(plan_id, {remap_key(k, renames): v for k, v in old.items()})

    def rename_blocks(self, plan_id: str, rev: int | None, renames: dict[str, str]) -> PlanState:
        """Rename blocks of a plan without losing anything keyed by the id: wires, sim signals
        and scenarios, central-block links (also those of other plans), retained states and
        Home Assistant entities follow. ``rev`` must be the stored rev (ConflictError).
        Raises ValidationError for unknown, empty, invalid or duplicate ids. The plan restarts
        once (rev + 1); other plans with links to the renamed blocks get a new rev too."""
        state = self.get(plan_id)
        if rev is None or rev != int(state.data.get("rev", 0)):
            raise ConflictError(plan_id)
        clean = check_renames(state.data, renames)
        if not clean:
            return state
        return self.save(apply_renames(state.data, clean), rev, renames=clean)

    def _retarget_others(self, plan_id: str, renames: dict[str, str]) -> None:
        """Other plans' central-block links to renamed blocks of ``plan_id`` follow (new rev)."""
        for other in list(self.plans.values()):
            if other.id == plan_id:
                continue
            data = retarget(other.data, plan_id, renames)
            if data is not None:
                self.save(data, int(other.data.get("rev", 0)), kind="rename")

    def _save_layout(self, state: PlanState, plan: Plan, kind: str) -> PlanState:
        """Store a plan that differs from the running one only in its layout (block positions,
        wire bends): rev + 1 without a restart, timers, ramps and memories go on."""
        before = self._before(state)
        plan.rev = int(state.data.get("rev", 0)) + 1
        state.plan = plan
        state.data = plan.to_dict()
        if state.flat is not None:
            state.flat.flat.rev = plan.rev
        self._version(before, state.data, kind)
        self.log.add("save", plan=plan.id, new=plan.rev, text="layout")
        self._changed(state)
        return state

    @property
    def save_policy(self) -> CodePolicy:
        """Saving checks code blocks against the import option, running them is checked
        against the code option too (a plan with code can be stored while code is off)."""
        return CodePolicy(code=True, imports=self.policy.imports)

    def has_code(self, plan: Plan) -> bool:
        """Whether ``plan`` contains a code block (also inside a block type)."""
        try:
            blocks = self.expand(plan).flat.blocks
        except ValidationError:
            blocks = plan.blocks
        return any(getattr(get_block_class(b.type), "is_code", False) for b in blocks)

    def delete(self, plan_id: str) -> None:
        state = self.get(plan_id)
        self._stop_plan(state, write_stop=True)
        del self.plans[plan_id]
        self._version(state.data, None, "delete")
        self.last_good.pop(plan_id, None)
        self.log.add("plan", plan=plan_id, text="deleted")
        if plan_id in self.retained:
            self._set_retained(plan_id, {})
        self._changed(state)

    def set_enabled(self, plan_id: str, enabled: bool) -> PlanState:
        state = self.get(plan_id)
        if state.plan is None:
            raise ValidationError([state.error or "plan is broken"])
        if enabled and not self.policy.code and self.has_code(state.plan):
            raise ValidationError([CODE_DISABLED])
        state.plan.enabled = enabled
        state.data["enabled"] = enabled
        if enabled:
            state.status, state.error = "stopped", None
            self._start_plan(state)
        else:
            self._stop_plan(state, write_stop=True)
            state.status = "stopped"
            self.log.add("plan", plan=plan_id, text="stopped")
        self._changed(state)
        return state

    def set_meta(
        self, plan_id: str, name: str | None = None, group: str | None = None
    ) -> PlanState:
        """Rename a plan or move it to another group without restarting it (rev + 1)."""
        state = self.get(plan_id)
        before = self._before(state)
        if name is not None:
            if not name.strip():
                raise ValidationError(["name must not be empty"])
            state.data["name"] = name.strip()
            if state.plan is not None:
                state.plan.name = name.strip()
        if group is not None:
            g = group.strip()
            if g:
                state.data["group"] = g
            else:
                state.data.pop("group", None)
            if state.plan is not None:
                state.plan.group = g
        rev = int(state.data.get("rev", 0)) + 1
        state.data["rev"] = rev
        if state.plan is not None:
            state.plan.rev = rev
        self._version(before, state.data, "meta")
        self._changed(state)
        return state

    def reload(
        self, plans: list[dict[str, Any]], types: list[dict[str, Any]] | None = None
    ) -> None:
        """Replace all plans (and the block types, when given) and start again (the outputs
        keep their values meanwhile)."""
        self.stop(write_stop=False)
        self.plans.clear()
        if types is not None:
            self.types.clear()
            self._broken_types.clear()
        self.load(plans, types)
        self.start()

    # -- block types ----------------------------------------------------------
    def type_users(self, type_id: str) -> tuple[list[str], list[str]]:
        """Plans and other block types that use ``type_id`` (also through other types)."""
        found = {type_id}
        grew = True
        while grew:
            grew = False
            for t in self.types.values():
                if t.id not in found and uses(t.blocks) & found:
                    found.add(t.id)
                    grew = True
        plans = [
            pid
            for pid, s in self.plans.items()
            if s.plan is not None and uses(s.plan.blocks) & found
        ]
        return sorted(plans), sorted(found - {type_id})

    def type_impact(self, data: dict[str, Any]) -> dict[str, dict[str, list[str]]]:
        """What saving block type ``data`` would break: ``{"plans": {id: errors}, "types":
        {id: errors}}``, only plans and types that are valid now (dry run, changes nothing).
        Raises ValidationError when the type itself is invalid."""
        t = TypeDef.from_dict(data)
        errors = validate_type(t, {k: v for k, v in self.types.items() if k != t.id})
        if errors:
            raise ValidationError(errors)
        new = {**self.types, t.id: t}
        plan_ids, type_ids = self.type_users(t.id)
        impact: dict[str, dict[str, list[str]]] = {"plans": {}, "types": {}}
        for tid in type_ids:
            if not validate_type(self.types[tid], self.types):
                errors = validate_type(new[tid], new)
                if errors:
                    impact["types"][tid] = errors
        for pid in plan_ids:
            plan = self.plans[pid].plan
            assert plan is not None
            if not _plan_errors(plan, self.types):
                errors = _plan_errors(plan, new)
                if errors:
                    impact["plans"][pid] = errors
        return impact

    def save_type(
        self, data: dict[str, Any], rev: int | None = None, force: bool = False
    ) -> TypeDef:
        """Validate and store a block type and restart the plans that use it.

        ``rev`` must match the stored rev of an existing type. A change that breaks plans or
        types using it raises TypeImpactError unless ``force``; forced, a plan that no longer
        runs runs its last working version. Raises ValidationError or ConflictError too.
        """
        t = TypeDef.from_dict(data)
        old = self.types.get(t.id)
        if old is not None and rev != old.rev:
            raise ConflictError(t.id)
        impact = self.type_impact(data)
        if (impact["plans"] or impact["types"]) and not force:
            raise TypeImpactError(impact)
        t.rev = (old.rev if old else 0) + 1
        self.types[t.id] = t
        self.log.add("save", block=t.id, new=t.rev, text="type")
        self._broken_types = [b for b in self._broken_types if b.get("id") != t.id]
        self._types_changed()
        for pid in self.type_users(t.id)[0]:
            state = self.plans[pid]
            self._start_plan(state)
            self._changed(state)
        return t

    def delete_type(self, type_id: str) -> None:
        """Delete a block type that no plan or other type uses."""
        if type_id not in self.types:
            if not any(b.get("id") == type_id for b in self._broken_types):
                raise ValidationError([f"unknown block type {type_id!r}"])
            self._broken_types = [b for b in self._broken_types if b.get("id") != type_id]
            self._types_changed()
            return
        plans, types = self.type_users(type_id)
        if plans or types:
            users = [*(f"plan {p}" for p in plans), *(f"type {t}" for t in types)]
            raise ValidationError([f"block type {type_id!r} is used by {', '.join(users)}"])
        del self.types[type_id]
        self._types_changed()

    def _types_changed(self) -> None:
        if self.on_types is not None:
            self.on_types()

    def force(self, plan_id: str, block_id: str, port: str, value: Any) -> None:
        """Force an output; ``value`` None releases it."""
        rt = self._runtime(plan_id)
        block_id, port = self._resolve(plan_id, block_id, port, "out")
        if block_id in rt.off and value is not None:
            raise EngineError(f"{block_id} is on a switched-off sheet")
        old = rt.forces.get((block_id, port))
        rt.trigger = "force"
        try:
            if value is None:
                rt.release(block_id, port)
            else:
                rt.force(block_id, port, value)
        except EngineError as err:
            if block_id in rt.blocks and port in rt.blocks[block_id].out_ports:
                self._fail(self.plans[plan_id], err)
            raise
        new = rt.forces.get((block_id, port))
        text = "released" if value is None else "forced"
        self.log.add("force", plan=plan_id, block=block_id, port=port, old=old, new=new, text=text)

    def set_hand(
        self,
        plan_id: str,
        block_id: str,
        port: str,
        *,
        on: bool | None = None,
        value: Any = ...,
        ha: bool | None = None,
        why: str | None = None,
    ) -> PlanState:
        """Change the manual mode of an output and persist it (rev + 1, no restart).

        Only the given fields change; the entry is created on first use. Switching hand on
        without a value takes the current output value. A manual value that is on carries the
        time it was set (``since``) and ends after ``hand_max_h`` hours; ``why`` is the text of
        the event log entry (default on / off).
        """
        state = self.get(plan_id)
        plan = state.plan
        spec = next((b for b in plan.blocks if b.id == block_id), None) if plan else None
        before_plan = self._before(state)
        outs = self._outputs(spec) if spec else None
        if plan is None or spec is None or outs is None or port not in outs:
            raise ValidationError([f"{block_id}.{port} is not an output"])
        ptype = outs[port]
        before = dict(spec.hand.get(port) or {"on": False, "value": None, "ha": False})
        h = dict(before)
        if on is not None:
            h["on"] = on
        try:
            if value is not ...:
                h["value"] = coerce(ptype, value)
            if h["on"] and h["value"] is None:
                current = self.value(plan_id, block_id, port)
                h["value"] = coerce(ptype, current if current is not None else default_for(ptype))
        except (TypeError, ValueError, OverflowError) as err:
            raise ValidationError([f"{block_id}.{port}: bad value: {err}"]) from err
        if ha is not None:
            if ha and ptype not in SCALAR_TYPES:
                raise ValidationError([f"{block_id}.{port}: no manual control in Home Assistant"])
            h["ha"] = ha
        if h["on"] and (on is not None or value is not ...):
            h["since"] = wall(self.clock)  # set or changed now: the time to its end starts again
        elif not h["on"]:
            h.pop("since", None)
        if not h["on"] and not h["ha"]:
            spec.hand.pop(port, None)
        else:
            spec.hand[port] = h
        plan.rev += 1
        state.data = plan.to_dict()
        self._version(before_plan, state.data, "hand")
        if (bool(before["on"]), before["value"]) != (bool(h["on"]), h["value"]):
            self.log.add(
                "hand",
                plan=plan_id,
                block=block_id,
                port=port,
                old=before["value"] if before["on"] else None,
                new=h["value"] if h["on"] else None,
                text=why or ("on" if h["on"] else "off"),
            )
        if state.runtime is not None:
            state.runtime.trigger = "hand"
            try:
                state.runtime.set_hand(
                    *self._resolve(plan_id, block_id, port, "out"), h["value"], bool(h["on"])
                )
            except EngineError as err:
                self._fail(state, err)
        self._after_hand_change(state)
        self._changed(state)
        return state

    def _after_hand_change(self, state: PlanState) -> None:
        """A manual value was set, changed or ended: its warning and the end timer."""
        if state.runtime is not None and state.flat is not None:
            state.warnings = self._warnings(state.flat.flat)
        self._sync_hand_expiry(state)

    def tune(
        self, plan_id: str, block_id: str, patch: dict[str, Any], rev: int
    ) -> tuple[PlanState, bool]:
        """Change one block of a saved plan (params/comment/expose/hand) and persist it.

        Parameter changes of logic blocks and hand settings of any block are applied to
        the running plan without a restart (timers, ramps, memories keep their state).
        Parameters of IN/OUT blocks, changed inputs or exposures fall back to a normal
        save (restart). Returns ``(state, live)``.
        """
        state = self.get(plan_id)
        if rev != int(state.data.get("rev", 0)):
            raise ConflictError(plan_id)
        data = copy.deepcopy(state.data)
        raw = next((b for b in data.get("blocks", []) if b.get("id") == block_id), None)
        if raw is None:
            raise ValidationError([f"unknown block {block_id}"])
        old = dict(raw)
        if "retain" in patch:
            if patch["retain"] is False:
                raw["retain"] = False
            else:
                raw.pop("retain", None)
        for key in ("params", "comment", "expose", "hand"):
            if key in patch:
                if patch[key] in (None, {}, "") and key != "params":
                    raw.pop(key, None)
                else:
                    raw[key] = copy.deepcopy(patch[key])
        if "hand" in patch and raw.get("hand"):
            self._stamp_hand(raw["hand"], old.get("hand") or {})
        params_changed = old.get("params") != raw.get("params")
        changed = [
            k for k in ("params", "comment", "expose", "hand", "retain") if old.get(k) != raw.get(k)
        ]
        rt = state.runtime
        block = rt.blocks.get(block_id) if rt else None
        if (
            old.get("expose") != raw.get("expose")
            or rt is None
            or block is None
            # a jump mark's name is a wire: a new name rewires the plan
            or (
                params_changed
                and isinstance(block, _Out | _In | CalendarIn | NetBlock | JumpIn | JumpOut)
            )
        ):
            return self.save(data, rev, kind="tune"), False
        plan = Plan.from_dict(migrate(data))
        flat = self.expand(plan)
        check(flat.flat, self.save_policy)
        spec = next(b for b in plan.blocks if b.id == block_id)
        rt.trigger = "tune"
        if params_changed:
            try:
                rt.set_params(block_id, spec.params)
            except EngineError:
                return self.save(data, rev, kind="tune"), False
        before, after = old.get("hand") or {}, raw.get("hand") or {}
        for port in block.out_ports:
            if before.get(port) == after.get(port):
                continue
            h = spec.hand.get(port)
            on = bool(h and h.get("on"))
            value = h.get("value") if h else None
            if on and value is None:
                value = rt.values.get((block_id, port))
            rt.set_hand(block_id, port, value, on)
        if (old.get("retain", True) is not False) != spec.retain:
            rt.set_retain(block_id, spec.retain)
            if not spec.retain and block_id in self.retained.get(plan_id, {}):
                kept = dict(self.retained[plan_id])
                kept.pop(block_id)
                self._set_retained(plan_id, kept)
        plan.rev = rev + 1
        flat.flat.rev = plan.rev
        rt.plan = flat.flat
        state.flat = flat
        state.plan = plan
        old_data, state.data = state.data, plan.to_dict()
        self._version(old_data, state.data, "tune")
        self.log.add("tune", plan=plan_id, block=block_id, new=plan.rev, text=", ".join(changed))
        if params_changed and self.on_record_meta is not None:
            try:  # the recording's block meta (title, entity, field limits) follows the params
                self.on_record_meta(plan_id, plan_meta(state, tune=block_id))
            except Exception:  # noqa: BLE001 - recording must never stop a plan
                _LOGGER.exception("plan %s: debug recording meta failed", plan_id)
        if "hand" in changed:
            self._after_hand_change(state)
        self._changed(state)
        return state, True

    def _stamp_hand(self, new: dict[str, Any], before: dict[str, Any]) -> None:
        """Give the manual values of ``new`` (raw plan data) the time they were set: kept for an
        entry that did not change, now for a new or changed one, none for one that is off."""
        now = wall(self.clock)
        for port, h in new.items():
            if not isinstance(h, dict):
                continue
            if not h.get("on"):
                h.pop("since", None)
                continue
            prev = before.get(port)
            old: dict[str, Any] = prev if isinstance(prev, dict) else {}
            same = bool(old.get("on")) and old.get("value") == h.get("value")
            h["since"] = old["since"] if same and old.get("since") is not None else now

    def hand_controls(self) -> list[dict[str, Any]]:
        """Outputs whose manual mode is controllable from HA (``hand[port].ha``)."""
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            for spec in plan.blocks:
                outs = self._outputs(spec)
                for port, h in spec.hand.items():
                    if not h.get("ha") or outs is None or port not in outs:
                        continue
                    out.append(
                        {
                            "key": f"{plan.id}.{spec.id}.{port}",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": port,
                            "type": outs[port].value,
                            "name": f"{plan.name or plan.id} {spec.id} {port}",
                        }
                    )
        return out

    def hand_state(self, plan_id: str, block_id: str, port: str) -> dict[str, Any] | None:
        """Stored manual-mode entry of an output (None = never configured)."""
        state = self.plans.get(plan_id)
        if state is None or state.plan is None:
            return None
        spec = next((b for b in state.plan.blocks if b.id == block_id), None)
        return None if spec is None else spec.hand.get(port)

    # -- blinds demo -----------------------------------------------------------
    def demo_start(
        self, plan_id: str, blocks: list[str], owner: Callable[[str], None] | None = None
    ) -> DemoSession:
        """Drive the covers of the given OUT_REAL blocks (position or slats of ``cover.*``)
        of a saved plan for a demo: the plans stop writing to them, the registry records
        their position and tilt and gives them back at the end. ``owner(reason)`` is called
        once when the session ends. Raises DemoError."""
        state = self.get(plan_id)
        if state.plan is None:
            raise DemoError(f"plan {plan_id} cannot be read")
        specs = {s.id: s for s in state.plan.blocks}
        targets: dict[str, DemoTarget] = {}
        name = str(state.data.get("name") or plan_id)
        for bid in blocks:
            # a COVER block is named "<id>/set_pos" or "<id>/set_tilt" (its expanded OUT_REAL)
            base, _, part = bid.partition("/")
            cover_part = {"set_pos": "position", "set_tilt": "tilt"}.get(part)
            spec = specs.get(base if cover_part else bid)
            if spec is None or spec.type != ("COVER" if cover_part else "OUT_REAL"):
                raise DemoError(f"{bid} is not an OUT_REAL or COVER block of plan {plan_id}")
            entity = str(spec.params.get("entity_id", "") or "").strip()
            if not entity.startswith("cover."):
                raise DemoError(f"{bid} does not write a cover")
            if not self._allowed(entity):
                raise DemoError(f"{entity}: write protection (only yaac_test entities)")
            kind: str | None
            if cover_part:
                kind = cover_part
            else:
                service = write_service(entity, spec.params, PortType.REAL)
                kind = {"": "position", COVER_POSITION: "position", COVER_TILT: "tilt"}.get(service)
            if kind is None:
                raise DemoError(f"{bid}: only the position or the slats of a cover can be driven")
            t = targets.setdefault(entity, DemoTarget(entity, plan_id, name))
            if kind in t.blocks:
                raise DemoError(f"{entity}: {kind} is written by two blocks")
            t.blocks[kind] = bid
        session = self.demo.start(list(targets.values()), owner)
        self.log.add(
            "plan", plan=plan_id, text=f"demo started: {', '.join(sorted(session.targets))}"
        )
        return session

    def demo_read(self, entity: str, kind: str) -> float | None:
        attr = "current_tilt_position" if kind == "tilt" else "current_position"
        value = self.io.read(entity, attr, PortType.REAL)
        return float(value) if isinstance(value, int | float) else None

    def demo_write(self, write: DemoWrite) -> None:
        """A demo value (or the restore at the end) through the output path: event log entry
        (trigger ``demo``) and the I/O write with the plan as origin (logbook)."""
        t = write.target
        bid = t.blocks.get(write.kind, "")
        where: dict[str, Any] = {
            "plan": t.plan_id,
            "block": bid,
            "entity": t.entity,
            "old": write.old,
            "new": write.value,
            "trigger": "demo",
        }
        self.log.add("write", **where, text="restore" if write.restore else "")
        demo_state = self.plans.get(t.plan_id)
        if demo_state is not None:
            self._rec_mark(demo_state, "write", where, "restore" if write.restore else "")
            self._record_drain(demo_state)

        def failed(text: str) -> None:
            self.log.add("write_failed", **where, text=text)

        origin = {
            "plan_id": t.plan_id,
            "plan": f"{t.plan_name} (demo)",
            "block": bid,
            "trigger": "demo",
        }
        service = COVER_TILT if write.kind == "tilt" else ""
        self.io.write(t.entity, service, PortType.REAL, write.value, failed, origin)

    def demo_released(self, entity: str, restored: dict[str, float | None]) -> None:
        """A cover is free again: the output gates compare with what it was set back to (the
        plan writes its next change from there), a value the plan wanted during the demo and a
        demo blocked is written now (``min_interval`` counts from the restore), and the inputs
        that read it see it again."""
        for state in self.plans.values():
            rt, plan = state.runtime, state.plan
            if rt is None or plan is None:
                continue
            for spec in plan.blocks:
                block = rt.blocks.get(spec.id)
                if block is None or str(spec.params.get("entity_id", "") or "") != entity:
                    continue
                if isinstance(block, _Out):
                    gate = state.gates.get(spec.id)
                    port_type = type(block).inputs["IN"]
                    service = write_service(entity, block.p, port_type)
                    if gate is None or port_type not in SCALAR_TYPES:
                        continue
                    value: Value
                    if port_type is PortType.REAL and service in ("", COVER_TILT):
                        value = restored.get("tilt" if service == COVER_TILT else "position")
                    else:  # (a state the demo did not set back: what the entity shows)
                        value = self.io.read(
                            entity, written_attribute(entity, service, port_type), port_type
                        )
                    state.triggers[spec.id] = "demo"
                    gate.release(value)
                elif isinstance(block, _In):
                    attr = str(spec.params.get("attribute", "") or "")
                    match = str(spec.params.get("match", "") or "")
                    self._input_cb(state, spec.id, entity, attr, match)()

    def demo_ended(self, session: DemoSession, reason: str) -> None:
        for plan_id in sorted({t.plan_id for t in session.targets.values()}):
            self.log.add("plan", plan=plan_id, text=f"demo ended: {reason}")

    def _runtime(self, plan_id: str) -> Runtime:
        rt = self.get(plan_id).runtime
        if rt is None:
            raise EngineError(f"plan {plan_id!r} is not running")
        return rt

    def exposures(self) -> list[dict[str, Any]]:
        """Outputs published as HA sensors, over all valid plans (also stopped ones).

        Each item: ``key`` (stable, ``plan.block.port``), ``plan_id``, ``block_id``, ``port``,
        ``type`` ("BOOL"/"REAL"/"INT"), ``name``, ``unit`` and ``attrs`` (extra sensor attributes
        of the block type: ``{"port": P}`` = live value of output P, otherwise a param value).
        """
        out: list[dict[str, Any]] = []
        for state in self.plans.values():
            plan = state.plan
            if plan is None:
                continue
            for spec in plan.blocks:
                outs = self._outputs(spec)
                for port, meta in spec.expose.items():
                    if outs is None or port not in outs:
                        continue
                    cls = None if is_instance(spec) else get_block_class(spec.type)
                    attrs = dict(getattr(cls, "expose_attrs", {}).get(port, {}))
                    own = {**cls.params, **spec.params} if cls is not None else {}
                    out.append(
                        {
                            "attrs": {
                                k: own.get(v[6:]) if v.startswith("param:") else {"port": v}
                                for k, v in attrs.items()
                            },
                            "key": f"{plan.id}.{spec.id}.{port}",
                            "plan_id": plan.id,
                            "block_id": spec.id,
                            "port": port,
                            "type": outs[port].value,
                            "name": meta.get("name") or f"{plan.name or plan.id} {spec.id} {port}",
                            "unit": meta.get("unit", ""),
                        }
                    )
        return out

    def sim_inputs(self, plan: Plan) -> tuple[dict[str, Any], list[str]]:
        """Start values of the input blocks of ``plan`` (expanded) for a simulation from now:
        the current entity states, the published references and the forecast values a running
        plan fetched for the same entity. Also the input blocks without a value (``missing``)."""
        values: dict[str, Any] = {}
        missing: list[str] = []
        for spec in plan.blocks:
            cls = get_block_class(spec.type)
            if cls is None or not issubclass(cls, _In):
                continue
            p = {**cls.params, **spec.params}
            value: Any = None
            if issubclass(cls, RefIn):
                if not is_channel(cls):
                    value = self.ref_values.get(str(p.get("name", "")))
            elif issubclass(cls, Forecast):
                value = self._forecast_now(p)
            elif issubclass(cls, Prices):
                value = self._prices_now(p)
            elif entity := str(p.get("entity_id", "") or ""):
                value = self.io.read(
                    entity,
                    str(p.get("attribute", "") or ""),
                    cls.outputs["OUT"],
                    str(p.get("match", "") or ""),
                )
            if value is None:
                missing.append(spec.id)
            else:
                values[spec.id] = value
        return values, missing

    def sim_outputs(self, plan: Plan) -> dict[str, Value]:
        """Current entity value per OUT block of ``plan`` (expanded), as its output gate starts
        live: a simulation from now does not count writing what the entity already has."""
        out: dict[str, Value] = {}
        for spec in plan.blocks:
            cls = get_block_class(spec.type)
            if cls is None or not issubclass(cls, _Out):
                continue
            entity = str(spec.params.get("entity_id", "") or "")
            port_type = cls.inputs["IN"]
            if entity and port_type in SCALAR_TYPES:
                service = write_service(entity, {**cls.params, **spec.params}, port_type)
                value = self.io.read(
                    entity, written_attribute(entity, service, port_type), port_type
                )
                if value is not None:
                    out[spec.id] = value
        return out

    def live_states(self, plan_id: str) -> dict[str, dict[str, Any]] | None:
        """Copy of the retained states of every block with a state of the running plan
        ``plan_id`` (``Runtime.retained_states``, also blocks with retaining switched off), to
        start a simulation from; ``None`` when the plan is not running."""
        state = self.plans.get(plan_id)
        rt = state.runtime if state is not None else None
        if rt is None:
            return None
        return copy.deepcopy(rt.retained_states(every=True))

    def _forecast_now(self, params: dict[str, Any]) -> Any:
        """Values and offsets of a running FORECAST block with the same source and range."""
        same = (
            "entity_id",
            "field",
            "history_entity",
            "hours_back",
            "hours_ahead",
            "attribute",
            "more_entities",
            "solar_field",
            "until",
        )
        for state in self.plans.values():
            rt = state.runtime
            if rt is None or not params.get("entity_id"):
                continue
            for bid, block in rt.blocks.items():
                if bid in rt.off:
                    continue
                if isinstance(block, Forecast) and block.values is not None:
                    if all(block.p.get(k) == params.get(k) for k in same):
                        return (list(block.values), list(block.offsets), block.past)
        return None

    def _prices_now(self, params: dict[str, Any]) -> Any:
        """The series of a running PRICES block with the same source and price maths."""
        same: tuple[str, ...] = ("entity_id", "source", "attribute", "select", "factor")
        same += ("adder", "adder_program", "vat_pct")
        for state in self.plans.values():
            rt = state.runtime
            if rt is None or not params.get("entity_id"):
                continue
            for bid, block in rt.blocks.items():
                if bid not in rt.off and isinstance(block, Prices) and block.series is not None:
                    if all(block.p.get(k) == params.get(k) for k in same):
                        return (dict(block.series), dict(block.spot or block.series))
        return None

    def value(self, plan_id: str, block_id: str, port: str) -> Value:
        """Current output value; None when the plan is not running or unknown."""
        state = self.plans.get(plan_id)
        if state is None or state.runtime is None:
            return None
        return state.runtime.values.get(self._resolve(plan_id, block_id, port, "out"))

    def _resolve(self, plan_id: str, block_id: str, port: str, direction: str) -> tuple[str, str]:
        """The running block port behind ``block_id.port`` (through block type instances)."""
        state = self.plans.get(plan_id)
        flat = state.flat if state else None
        return flat.resolve(block_id, port, direction) if flat else (block_id, port)

    def _outputs(self, spec: BlockSpec) -> dict[str, PortType] | None:
        """Output ports of a block of a plan (None = unknown type)."""
        if is_instance(spec):
            t = self.types.get(type_of(spec))
            return None if t is None else interface(t)[0].outputs
        cls = get_block_class(spec.type)
        return None if cls is None else dict(cls.output_ports(spec.params))

    def _compute_hook(
        self, plan_id: str
    ) -> Callable[[str, Callable[[], Any], Callable[[Any], None]], None] | None:
        """The IO's compute hook for one plan, the job keyed ``plan/block`` (a failure is
        logged once per plan and block)."""
        compute = getattr(self.io, "compute", None)
        if compute is None:
            return None
        return lambda bid, fn, done: compute(f"{plan_id}/{bid}", fn, done)

    def compute_load(self) -> dict[str, Any]:
        """Compute load of every running plan and the sum (``cpu_pct`` of one core)."""
        plans = {
            pid: st.runtime.load.as_dict()
            for pid, st in self.plans.items()
            if st.runtime is not None
        }
        total = {
            k: round(sum(p[k] for p in plans.values()), 3)
            for k in ("runs_per_min", "ms_per_min", "cpu_pct")
        }
        return {"plans": plans, "total": total}

    def snapshot(self, plan_id: str) -> dict[str, Any]:
        """Live values (``"block.port": value``), block status and forces of a plan."""
        state = self.get(plan_id)
        rt = state.runtime
        out: dict[str, Any] = {
            **state.summary(),
            "values": {},
            "blocks": {},
            "forces": {},
            "hands": {},
            "timers": {},
            "errors": {},
            "load": None,
        }
        if rt is not None:
            out.update(rt.snapshot())
            if state.flat is not None:
                state.flat.add_live_aliases(out)
        return out


def _plan_errors(plan: Plan, types: dict[str, TypeDef]) -> list[str]:
    """Problems of ``plan`` with its instances expanded with ``types`` (empty = valid)."""
    try:
        check(expand(plan, types).flat)
    except ValidationError as err:
        return list(err.errors)
    return []


def _only_sheets(old: Plan, new: Plan) -> bool:
    """Whether ``new`` differs from ``old`` in nothing but the sheet list (and the rev)."""
    a, b = old.to_dict(), new.to_dict()
    for d in (a, b):
        d.pop("rev", None)
        d.pop("sheets", None)
    return a == b and old.sheets != new.sheets


#: block and wire fields the engine ignores (editor layout only)
_LAYOUT_BLOCK = ("x", "y")
_LAYOUT_WIRE = ("x", "y", "xa", "xb")


def _without_layout(plan: Plan) -> dict[str, Any]:
    d = plan.to_dict()
    d.pop("rev", None)
    d["blocks"] = [{k: v for k, v in b.items() if k not in _LAYOUT_BLOCK} for b in d["blocks"]]
    d["wires"] = [{k: v for k, v in w.items() if k not in _LAYOUT_WIRE} for w in d["wires"]]
    return d


def _only_layout(old: Plan, new: Plan) -> bool:
    """Whether ``new`` differs from ``old`` in nothing but block positions and wire bends
    (and the rev)."""
    a, b = old.to_dict(), new.to_dict()
    a.pop("rev", None)
    b.pop("rev", None)
    return a != b and _without_layout(old) == _without_layout(new)


def _same_version(good: dict[str, Any] | None, rev: int, used: dict[str, TypeDef]) -> bool:
    """Whether the stored last working version is plan ``rev`` with these type versions."""
    if good is None or int(good.get("rev", 0)) != rev:
        return False
    frozen = good.get("types") or {}
    return {tid: int(t.get("rev", 0)) for tid, t in frozen.items()} == {
        tid: t.rev for tid, t in used.items()
    }
