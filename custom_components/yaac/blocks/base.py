"""Block base class and registry. Must not import homeassistant."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, ClassVar

from ..engine.types import CodePolicy, PortType, Value
from .descriptions import LANGUAGES, describe
from .port_names import port_name

Inputs = dict[str, Value]
Outputs = dict[str, Value]

REGISTRY: dict[str, type[Block]] = {}

# Param holding the number of used inputs of a variadic block.
N_INPUTS = "n_inputs"

CATEGORY_COLORS: dict[str, str] = {
    "io": "#4caf50",
    "logic": "#2196f3",
    "compare": "#00bcd4",
    "math": "#ff9800",
    "math_adv": "#f57c00",
    "select": "#9c27b0",
    "convert": "#607d8b",
    "timer": "#e91e63",
    "analog": "#795548",
    "control": "#f44336",
    "note": "#e6c34a",
    "ref": "#3f51b5",
    "jump": "#5c6bc0",
    "code": "#455a64",
    "random": "#8bc34a",
    "net": "#009688",
    "energy": "#c0ca33",
}

# Metadata shared by ports/params of the same name; ``Block.meta`` overrides per class.
COMMON_META: dict[str, dict[str, Any]] = {
    "PT": {"unit": "s", "min": 0, "desc": "time"},
    "TI": {"unit": "s", "min": 0, "desc": "integral time, 0 = off"},
    "TD": {"unit": "s", "min": 0, "desc": "derivative time"},
    "T": {"unit": "s", "min": 0, "desc": "time constant"},
    "UP": {"min": 0, "desc": "max rise within T_UP, 0 = jump"},
    "T_UP": {"unit": "s", "min": 0, "desc": "time for UP, 0 = jump"},
    "DOWN": {"min": 0, "desc": "max fall within T_DOWN, 0 = jump"},
    "T_DOWN": {"unit": "s", "min": 0, "desc": "time for DOWN, 0 = jump"},
    "cycle_s": {"unit": "s", "min": 0.01, "desc": "sample interval"},
    "step_s": {"unit": "s", "min": 0.01, "desc": "update interval while moving, empty = automatic"},
    "entity_id": {"kind": "entity", "desc": "Home Assistant entity"},
    "attribute": {"desc": "read this attribute instead of the state"},
    "service": {"desc": "domain.service override, empty = by domain"},
    "deadband": {"min": 0, "desc": "write only if the change exceeds this"},
    "min_interval_s": {"unit": "s", "min": 0, "desc": "minimum time between writes"},
    "fallback": {"desc": "written when the value turns invalid, empty = hold"},
    "on_stop": {"desc": "written when the plan stops (disabled, error, shutdown), empty = hold"},
    "fallback_after_s": {
        "unit": "s",
        "min": 0,
        "desc": "fallback only after this long invalid (also from the start), 0 = at once",
    },
    "verify_s": {
        "unit": "s",
        "min": 0,
        "desc": "check after this time that the entity shows the value, 0 = no check",
    },
    "repeat_s": {
        "unit": "s",
        "min": 0,
        "desc": "while SAFE: send the value again every this long (at least 10), 0 = off",
    },
}


_BASE_ATTRS = frozenset(
    {
        "id",
        "p",
        "in_ports",
        "out_ports",
        "_scheduler",
        "clock",
        "policy",
        "fired",
        "_compute",
        "plan_id",
    }
)

#: ``compute(block_id, fn, done)``: run ``fn()`` off the event loop, then ``done(result)``
Compute = Callable[[str, Callable[[], Any], Callable[[Any], None]], None]


def _plain(v: Any) -> bool:
    return v is None or type(v) in (bool, int, float, str)


@dataclass(frozen=True)
class CentralCaps:
    """What a block offers to central blocks (``CENTRAL_*``): its ``domain`` (``shading``) and the
    ``features`` it can follow (``move``, ``position``, ``auto``, ``shade_now``, ``shade_off``,
    ``lock``, ``wind``, ...). An instance may offer fewer (``Block.central_features``)."""

    domain: str
    features: frozenset[str] = frozenset()


@dataclass(frozen=True)
class HouseCaps:
    """A block that reads the house state (``HOUSE_MODE``) of the central bus: the bus delivers it
    to the hidden input ``_house`` (declare it in ``inputs`` and ``hidden_ports``; a block that
    gets nothing sees None = everybody present). ``features``: ``mode`` (the mode and its flags),
    ``hvac`` (heating / cooling). An instance may offer fewer (``Block.house_features``)."""

    features: frozenset[str] = frozenset({"mode"})


class Block:
    """Subclass, set ports/params, implement ``execute``.

    ``params`` holds non-port parameters with defaults. Unwired inputs take
    ``params[<port>]`` from the plan, else ``input_defaults``, else the type default.
    With ``handles_invalid`` False, any invalid (None) input makes all outputs invalid.

    ``variadic = (min, max)``: only the first ``params["n_inputs"]`` (default ``min``)
    of the declared ``inputs`` exist on an instance; ``execute`` sees only those.
    """

    type_name: ClassVar[str] = ""
    category: ClassVar[str] = ""
    symbol: ClassVar[str] = ""
    # output ports whose empty value (None = no message) does not make the block "invalid"
    status_ignore: ClassVar[frozenset[str]] = frozenset()
    meta: ClassVar[dict[str, dict[str, Any]]] = {}
    inputs: ClassVar[dict[str, PortType]] = {}
    outputs: ClassVar[dict[str, PortType]] = {}
    #: shown port names where they differ from the port id (e.g. a renamed output whose id
    #: stays for the wires of older plans)
    labels: ClassVar[dict[str, str]] = {}
    #: the dialog labels the parameters with their full names (``port_names``) instead of the keys
    named_params: ClassVar[bool] = False
    #: DATA ports that carry a bundle of named values (a dict like PACK's), per side ``in``/``out``:
    #: only the editor uses it (own colour); the type stays DATA
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {}
    #: DATA inputs that take a Settings block (``CFG``) of one kind: {port: kind}; the plan
    #: validation reports a Settings block of another kind wired to them
    cfg_inputs: ClassVar[dict[str, str]] = {}
    params: ClassVar[dict[str, Any]] = {}
    #: params of older versions that plans may still carry: accepted by the validation, ignored
    legacy_params: ClassVar[frozenset[str]] = frozenset()
    #: outputs that exist only while a param is set (not 0/empty): ``{port: param}``, e.g. the
    #: VALID output of an input block with ``stale_min``; ``outputs`` lists them all
    optional_outputs: ClassVar[dict[str, str]] = {}
    input_defaults: ClassVar[dict[str, Value]] = {}
    #: ports the engine wires itself (jump marks): left out of the catalog, the editor
    #: neither shows nor wires them
    hidden_ports: ClassVar[tuple[str, ...]] = ()
    #: used only by the engine (device blocks expand into it): left out of the catalog
    internal: ClassVar[bool] = False
    handles_invalid: ClassVar[bool] = False
    is_output: ClassVar[bool] = False
    variadic: ClassVar[tuple[int, int] | None] = None
    #: inputs that are interchangeable: the outputs are the same for every assignment of the
    #: sources (wires, constants, negations) to these inputs. The editor may reorder the wires
    #: on them so that they do not cross; all of them need the same type and input default
    commutative: ClassVar[tuple[str, ...]] = ()
    #: the block can be a target of a central block (a ``CENTRAL_*`` block lists it in its
    #: ``targets``); the central bus delivers to the hidden input ``_central``
    central: ClassVar[CentralCaps | None] = None
    #: the block reads the house state: a house source (``bus_domain = "house"``) lists it in its
    #: ``targets``; the central bus delivers to the hidden input ``_house``
    house: ClassVar[HouseCaps | None] = None
    #: the block is a source of the central bus of this domain (``CENTRAL_*``, ``HOUSE_MODE``);
    #: it offers ``bus_states()``, ``target_list()`` and ``take_cmds()`` for the manager
    bus_domain: ClassVar[str | None] = None
    #: the block has a state that can survive a Home Assistant restart (``get_state``/
    #: ``set_state``, JSON values); a plan can switch it off per block (``retain: false``)
    retain: ClassVar[bool] = False
    #: ``error()`` is shown as block error although the outputs stay valid (network blocks:
    #: the last send failed; OK/STATUS/RESPONSE still tell what happened)
    soft_error: ClassVar[bool] = False
    #: user code (Python block): only runs when the integration options allow it
    is_code: ClassVar[bool] = False
    #: the outputs depend only on the current inputs and params (no state, no time, no
    #: wake-ups, no side effects): a cycle skips the block while its inputs stay the same
    pure: ClassVar[bool] = False
    #: the block delivers events (messages): after an execution with ``fired`` set, the blocks
    #: wired to its outputs run again even when the values are unchanged (a message that equals
    #: the one before is still a new message)
    events: ClassVar[bool] = False
    #: ``events`` blocks: the last execution delivered a new event
    fired: bool = False
    #: set by the runtime: id of the plan the block runs in
    plan_id: str = ""
    #: set by the runtime; time-of-day blocks read the wall clock from it
    clock: Any = None
    #: set by the runtime: the inputs driven by a wire (the others get their constant)
    wired_inputs: frozenset[str] = frozenset()
    #: set by the runtime: what code blocks may do
    policy: CodePolicy = CodePolicy()
    #: set by the runtime when long computations run elsewhere (``offload``)
    _compute: Compute | None = None
    #: debug recording (``engine/trace.py``): ``all`` ports as they change, ``coarse`` (at most one
    #: row a minute, wider deadband) or ``off``
    debug_record: ClassVar[str] = "all"
    #: ports recorded coarse although the block records ``all`` (timer ET / remaining ...)
    debug_coarse: ClassVar[frozenset[str]] = frozenset()
    #: DATA port -> ``flat`` (default: the scalar leaves become tracks) | ``summary`` (size and
    #: hash only) | ``off``; the key ``"*"`` sets the mode of every DATA port not listed
    debug_data: ClassVar[dict[str, str]] = {}
    #: adapter kind (``lamp``, ``scene_mgr``, ``blinds``, ``hand_override``): the block offers
    #: ``debug_sample`` and the debug view renders its state with a special panel
    debug_kind: ClassVar[str | None] = None
    #: adapter field meta: ``{field: {kind: line|lane|colour|marker, group, unit?, label, db?,
    #: window_s?}}``; a key with ``*`` (``"*.pos"``) matches dynamic names (``"<cover>.pos"``)
    debug_fields: ClassVar[dict[str, dict[str, Any]]] = {}

    def __init__(
        self,
        block_id: str,
        params: dict[str, Any] | None = None,
        scheduler: Callable[[float], None] | None = None,
    ) -> None:
        self.id = block_id
        self.p: dict[str, Any] = {**type(self).params_for(params or {}), **(params or {})}
        self.in_ports = type(self).input_ports(self.p)
        self.out_ports = type(self).output_ports(self.p)
        self._scheduler = scheduler

    @classmethod
    def params_for(cls, params: dict[str, Any]) -> dict[str, Any]:
        """The params (with defaults) an instance with these params has; default ``params``
        (the Settings block: those of its kind)."""
        return cls.params

    @classmethod
    def meta_for(cls, params: dict[str, Any]) -> dict[str, dict[str, Any]]:
        """Param metadata of an instance with these params (options are checked); default
        ``meta``."""
        return cls.meta

    def update_params(self, params: dict[str, Any]) -> None:
        """Take changed params of the plan in place (the runtime keeps the state)."""
        self.p = {**type(self).params_for(params), **params}

    @classmethod
    def input_count(cls, params: dict[str, Any]) -> int:
        """Number of used inputs (clamped; ``validate`` reports bad values)."""
        if cls.variadic is None:
            return len(cls.inputs)
        lo, hi = cls.variadic
        raw = params.get(N_INPUTS, lo)
        n = raw if isinstance(raw, int) and not isinstance(raw, bool) else lo
        return min(max(n, lo), hi)

    @classmethod
    def input_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        """Inputs of an instance with these params."""
        if cls.variadic is None:
            return cls.inputs
        return dict(list(cls.inputs.items())[: cls.input_count(params)])

    @classmethod
    def output_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        """Outputs of an instance with these params (code blocks, ``optional_outputs``)."""
        if not cls.optional_outputs:
            return cls.outputs
        merged = {**cls.params, **params}
        return {
            k: v
            for k, v in cls.outputs.items()
            if k not in cls.optional_outputs or bool(merged.get(cls.optional_outputs[k]))
        }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        """Extra parameter checks (messages without block id); default none."""
        return []

    @classmethod
    def check_code(cls, params: dict[str, Any], policy: CodePolicy) -> list[str]:
        """Checks that depend on the code policy (code blocks only); default none."""
        return []

    def central_features(self) -> frozenset[str]:
        """Central features of this instance (default: those of the class)."""
        return self.central.features if self.central is not None else frozenset()

    def house_features(self) -> frozenset[str]:
        """House features of this instance (default: those of the class)."""
        return self.house.features if self.house is not None else frozenset()

    @classmethod
    def bus_preload(cls, retained: Any, params: dict[str, Any]) -> dict[str, Any] | None:
        """A bus source with a retained state (``retain``): the state it publishes after a
        restart, built from its retained ``get_state`` value, before any plan starts; None when
        it has nothing to say yet (default)."""
        return None

    def central_status(self) -> dict[str, Any]:
        """Feedback for the central blocks (target blocks): small JSON dict; default empty."""
        return {}

    def error(self) -> str | None:
        """Text of the last failure for the online view (code blocks); default none."""
        return None

    def offload(self, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
        """Run a long computation ``fn`` (a pure function of an immutable snapshot: it must not
        touch the block) and hand its result to ``done``. With a compute hook (live in Home
        Assistant: an executor thread) ``done`` runs later and the block is executed again
        (trigger ``compute:<id>``; ``None`` = the job failed; dropped after a plan stop);
        without one (simulation, tests) ``done(fn())`` runs at once, so the result applies at
        the same instant."""
        compute = self._compute
        if compute is None:
            done(fn())
        else:
            compute(self.id, fn, done)

    def schedule(self, seconds: float) -> None:
        """Wake this block (re-execute) after ``seconds``; replaces a pending wake-up."""
        if self._scheduler is not None:
            self._scheduler(seconds)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        raise NotImplementedError

    def wake_trigger(self) -> str | None:
        """Cause shown for a run started by this block's wake-up (``None``: ``timer:<id>``)."""
        return None

    def debug_sample(self, drain: bool = True) -> dict[str, Any] | None:
        """Adapter sample for the debug recording: ``{"fields": {name: value}, "state": {...},
        "events": [{"kind": ..}]}`` (events queued by the block since the last sample; only
        ``drain`` takes them out of the queue); None for blocks without an adapter (default)."""
        return None

    @classmethod
    def debug_render(cls, state: dict[str, Any], lang: str) -> dict[str, Any]:
        """The adapter state as the debug view shows it: adds texts (``why_text`` ...) from the
        block's own text tables (default: unchanged)."""
        return state

    def timer(self) -> float | None:
        """PT (s) of a timer that is running now, else None (shown online with its wake-up)."""
        return None

    def get_state(self) -> Any:
        """Retained state (JSON-serializable); only called when ``retain`` is set.

        Default: the block's own plain attributes (numbers, bools, strings, None).
        """
        return {k: v for k, v in vars(self).items() if k not in _BASE_ATTRS and _plain(v)}

    def set_state(self, state: Any) -> None:
        """Restore a state from ``get_state`` before the first execution.

        Default: sets the attributes of ``get_state`` that exist with a matching type.
        """
        if not isinstance(state, dict):
            return
        for k, v in state.items():
            if k in _BASE_ATTRS or not hasattr(self, k) or not _plain(v):
                continue
            cur = getattr(self, k)
            if cur is None or v is None or type(cur) is type(v):
                setattr(self, k, v)
            elif isinstance(cur, float) and type(v) is int:
                setattr(self, k, float(v))

    @classmethod
    def catalog(cls) -> dict[str, Any]:
        hidden = set(cls.hidden_ports)
        ins = {k: v for k, v in cls.inputs.items() if k not in hidden}
        outs = {k: v for k, v in cls.outputs.items() if k not in hidden}
        names = [*ins, *outs, *cls.params]
        meta = {n: {**COMMON_META.get(n, {}), **cls.meta.get(n, {})} for n in names}
        title, text, port_desc = describe(cls.type_name, names)
        return {
            "type": cls.type_name,
            "category": cls.category,
            "symbol": cls.symbol or cls.type_name,
            "color": CATEGORY_COLORS.get(cls.category, "#9e9e9e"),
            "retain": cls.retain,
            "doc": (cls.__doc__ or "").strip().split("\n")[0],
            "title": title,
            "desc": text,
            "port_desc": port_desc,
            # secondary languages; the frontend falls back to the English fields above
            "i18n": {
                lang: dict(
                    zip(
                        ("title", "desc", "port_desc"),
                        describe(cls.type_name, names, lang),
                        strict=True,
                    )
                )
                for lang in LANGUAGES
                if lang != "en"
            },
            "inputs": {k: v.value for k, v in ins.items()},
            "outputs": {k: v.value for k, v in outs.items()},
            "params": dict(cls.params),
            "input_defaults": dict(cls.input_defaults),
            "meta": {k: v for k, v in meta.items() if v},
            **({"labels": dict(cls.labels)} if cls.labels else {}),
            **(
                {
                    "param_names": {
                        lang: {k: n for k in cls.params if (n := port_name(cls.type_name, k, lang))}
                        for lang in LANGUAGES
                    }
                }
                if cls.named_params
                else {}
            ),
            **({"optional_outputs": dict(cls.optional_outputs)} if cls.optional_outputs else {}),
            **(
                {"bundles": {side: list(names) for side, names in cls.bundles.items()}}
                if cls.bundles
                else {}
            ),
            **(
                {"variadic": {"min": cls.variadic[0], "max": cls.variadic[1]}}
                if cls.variadic
                else {}
            ),
            **({"commutative": list(cls.commutative)} if cls.commutative else {}),
            **(
                {
                    "central": {
                        "domain": cls.central.domain,
                        "features": sorted(cls.central.features),
                    }
                }
                if cls.central is not None
                else {}
            ),
            **(
                {"house": {"features": sorted(cls.house.features)}} if cls.house is not None else {}
            ),
            **({"bus_domain": cls.bus_domain} if cls.bus_domain else {}),
        }


def register(
    name: str, category: str = "", symbol: str = ""
) -> Callable[[type[Block]], type[Block]]:
    def deco(cls: type[Block]) -> type[Block]:
        if name in REGISTRY:
            raise ValueError(f"block type {name!r} already registered")
        cls.type_name = name
        cls.category = category
        cls.symbol = symbol
        REGISTRY[name] = cls
        return cls

    return deco


def unregister(name: str) -> bool:
    """Remove a block type (extensions on unload); True if it was registered."""
    return REGISTRY.pop(name, None) is not None


def get_block_class(name: str) -> type[Block] | None:
    return REGISTRY.get(name)


def catalog() -> list[dict[str, Any]]:
    return [cls.catalog() for _, cls in sorted(REGISTRY.items()) if not cls.internal]
