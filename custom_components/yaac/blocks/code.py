"""Python code block ``PY``: a few lines of Python with typed ports. Must not import homeassistant.

The code runs inside the Home Assistant process with its rights. The checks below prevent
accidents (endless loops, slow code, typos that reach into Python internals); they are **not**
a sandbox, CPython cannot be sandboxed reliably. Code blocks only run when the integration
option "Allow Python code blocks" is on (``CodePolicy.code``); ``import`` and dunder attributes
additionally need "Allow imports in Python blocks" (``CodePolicy.imports``). Even then modules
for the network and for other processes (``NETWORK_MODULES``) are refused in live operation:
network traffic goes through the NET_* blocks, so a backtest or simulation never reaches out.

Per execution the program sees its inputs and outputs as global variables (an output it does
not assign keeps its last value), ``state`` (dict, retained across restarts, JSON values),
``dt`` (seconds since the last execution), ``now`` (epoch seconds of the engine clock),
``wake(seconds)``, ``log(...)``/``print(...)`` and ``math``.
"""

from __future__ import annotations

import ast
import builtins
import keyword
import logging
import math
import time
import warnings
from collections.abc import Callable
from types import CodeType
from typing import Any, ClassVar

from ..engine.calendar import wall
from ..engine.types import CodePolicy, PortType, Value, coerce, default_for
from .base import Block, Inputs, Outputs, register

_LOGGER = logging.getLogger(__name__)

PORT_TYPES = tuple(t.value for t in PortType)
#: what an invalid (None) input does: skip the execution (outputs invalid), pass None, pass
#: the last valid value (None if there was none) or the port's configured default
INVALID_MODES = ("skip", "none", "last", "default")

#: limits per block (``params.limits`` overrides them: at least ``MIN_LIMITS``, at most
#: ``MAX_LIMITS`` where one is given)
DEFAULT_LIMITS: dict[str, int] = {
    "time_ms": 20,  # an execution longer than this is a strike
    "strikes": 3,  # this many strikes in a row switch the block off
    "off_ms": 200,  # one execution longer than this switches the block off at once
    "loops": 100_000,  # loop iterations + function calls per execution
    "chars": 4000,  # length of the program (editor only, see SOFT_LIMITS)
    "ports": 4,  # inputs and outputs each (editor only, see SOFT_LIMITS)
}
#: limits only the editor enforces, without an upper bound: they keep a block readable but do
#: not protect Home Assistant, so the engine never rejects a plan for its port count or code
#: length (old plans and imports keep working whatever these limits are)
SOFT_LIMITS = frozenset({"chars", "ports"})
MIN_LIMITS: dict[str, int] = {k: 1 for k in DEFAULT_LIMITS}
#: hard maxima of the runtime limits, enforced whatever a plan says (the code runs on Home
#: Assistant's event loop); the soft limits have none
MAX_LIMITS: dict[str, int] = {
    "time_ms": 1000,
    "strikes": 100,
    "off_ms": 5000,
    "loops": 10_000_000,
}

#: names the block provides (a port must not use them)
RESERVED = frozenset(
    {"state", "dt", "now", "wake", "log", "print", "math", "code", "ports", "limits"}
)
#: shortest wake-up (s), so a block cannot keep the event loop busy with timers
MIN_WAKE = 0.1
#: log lines per execution
MAX_LOG_LINES = 10

DEFAULT_CODE = "# inputs: x   outputs: y\ny = x\n"
DEFAULT_PORTS: dict[str, list[dict[str, Any]]] = {
    "in": [{"name": "x", "type": "REAL"}],
    "out": [{"name": "y", "type": "REAL"}],
}

#: builtins without ``import``: no file, network, introspection or eval access
SAFE_BUILTINS = (
    "abs all any ascii bin bool bytearray bytes callable chr classmethod complex dict divmod "
    "enumerate filter float format frozenset hasattr hash hex id int isinstance issubclass "
    "iter len list map max min next object oct ord pow property range repr reversed round "
    "set slice sorted staticmethod str sum super tuple type zip "
    "__build_class__ "
    "ArithmeticError AssertionError AttributeError Exception IndexError KeyError LookupError "
    "NameError NotImplementedError OverflowError RecursionError RuntimeError StopIteration "
    "TypeError ValueError ZeroDivisionError ArithmeticError NotImplemented Ellipsis"
).split()
#: modules code may import in a backtest or simulation (no side effects outside the block);
#: ``socket`` is replaced by a dummy, everything else is refused there
SIM_MODULES = frozenset(
    "array base64 binascii bisect calendar cmath collections colorsys copy dataclasses datetime "
    "decimal enum fractions functools hashlib heapq hmac itertools json math operator random re "
    "statistics string struct textwrap time typing uuid zlib zoneinfo".split()
)


class _SimSocket:
    """``socket.socket`` in a simulation: every call works, nothing is sent or received."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        pass

    def __enter__(self) -> _SimSocket:
        return self

    def __exit__(self, *args: Any) -> None:
        return None

    def send(self, data: bytes, *args: Any) -> int:
        return len(data)

    sendall = send

    def sendto(self, data: bytes, *args: Any) -> int:
        return len(data)

    def recv(self, *args: Any) -> bytes:
        return b""

    def recvfrom(self, *args: Any) -> tuple[bytes, tuple[str, int]]:
        return b"", ("0.0.0.0", 0)

    def __getattr__(self, name: str) -> Callable[..., None]:
        return lambda *args, **kwargs: None  # connect, bind, settimeout, setsockopt, close, ...


#: modules for the network and other processes: refused in live operation also with the import
#: option (use the NET_* blocks); ``importlib``/``_socket`` would bypass the check
NETWORK_MODULES = frozenset(
    "socket _socket ssl _ssl http urllib urllib3 requests aiohttp httpx websocket websockets "
    "paho asyncio subprocess _posixsubprocess multiprocessing concurrent smtplib ftplib "
    "telnetlib poplib imaplib nntplib socketserver xmlrpc select selectors importlib".split()
)
NET_BLOCKS = "NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP"


def _network_error(name: str) -> str:
    return (
        f"import of {name!r} is not allowed: network and processes only through the network "
        f"blocks ({NET_BLOCKS})"
    )


def _live_import(
    name: str, globals: Any = None, locals: Any = None, fromlist: Any = (), level: int = 0
) -> Any:
    """``__import__`` of live code with the import option: no network or process modules
    (``__import__("socket")`` would pass the check of the import statements)."""
    if not level and name.split(".")[0] in NETWORK_MODULES:
        raise ImportError(_network_error(name.split(".")[0]))
    return builtins.__import__(name, globals, locals, fromlist, level)


def _live_builtins() -> dict[str, Any]:
    b = dict(builtins.__dict__)
    b["__import__"] = _live_import
    return b


def _sim_socket_module() -> Any:
    import socket as real
    import types

    mod = types.ModuleType("socket", "Simulation dummy: sends nothing.")
    for name in dir(real):
        if name.isupper() or name in ("error", "timeout", "gaierror", "herror"):
            setattr(mod, name, getattr(real, name))
    mod.socket = _SimSocket  # type: ignore[attr-defined]
    mod.create_connection = lambda *a, **k: _SimSocket()  # type: ignore[attr-defined]
    mod.gethostbyname = lambda host: "0.0.0.0"  # type: ignore[attr-defined]
    mod.gethostname = lambda: "simulation"  # type: ignore[attr-defined]
    return mod


_SIM_SOCKET: Any = None


def _sim_import(
    name: str, globals: Any = None, locals: Any = None, fromlist: Any = (), level: int = 0
) -> Any:
    global _SIM_SOCKET
    root = name.split(".")[0]
    if root == "socket" and level == 0:
        if _SIM_SOCKET is None:
            _SIM_SOCKET = _sim_socket_module()
        return _SIM_SOCKET
    if root not in SIM_MODULES or level:
        raise ImportError(
            f"import {name!r} is not available in a backtest or simulation "
            "(only socket as a dummy and modules without side effects)"
        )
    return builtins.__import__(name, globals, locals, fromlist, level)


def _sim_builtins() -> dict[str, Any]:
    """Full builtins for code with the import option, but imports go through the simulation
    filter and files cannot be opened."""
    b = dict(builtins.__dict__)
    b["__import__"] = _sim_import

    def no_open(*args: Any, **kwargs: Any) -> Any:
        raise OSError("files cannot be opened in a backtest or simulation")

    b["open"] = no_open
    return b


#: attributes that lead from an object to frames and with them to everything else
FRAME_ATTRS = frozenset(
    {
        "gi_frame",
        "gi_code",
        "cr_frame",
        "cr_code",
        "ag_frame",
        "ag_code",
        "tb_frame",
        "tb_next",
        "f_globals",
        "f_locals",
        "f_builtins",
        "f_back",
        "f_code",
    }
)
#: time source of the time budget in seconds (tests replace it)
PERF: Callable[[], float] = time.perf_counter
_TICK = "_yaac_tick"
_CHECK = "_yaac_check"
_FILE = "<py>"


class CodeError(Exception):
    """A code block failed; the message names the line when there is one."""


class _Limit(BaseException):
    """Raised inside the code when a limit is hit; a BaseException so ``except Exception`` in
    the code does not swallow it (bare ``except`` is caught by the check in every handler)."""


def limits(params: dict[str, Any]) -> dict[str, int]:
    """Effective limits: the defaults with the block's overrides, clamped to the minimum and
    (runtime limits only) to the maximum."""
    raw = params.get("limits")
    out = dict(DEFAULT_LIMITS)
    if isinstance(raw, dict):
        for k, v in raw.items():
            if k in out and isinstance(v, int | float) and not isinstance(v, bool):
                v = max(v, MIN_LIMITS[k])
                out[k] = int(min(v, MAX_LIMITS[k]) if k in MAX_LIMITS else v)
    return out


def port_list(params: dict[str, Any], side: str) -> list[dict[str, Any]]:
    """The well-formed port definitions of one side (``in``/``out``); bad ones are skipped
    (``check_params`` reports them)."""
    ports = params.get("ports")
    raw = ports.get(side) if isinstance(ports, dict) else None
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for p in raw if isinstance(raw, list) else []:
        if not isinstance(p, dict):
            continue
        name, ptype = p.get("name"), p.get("type", "REAL")
        if not isinstance(name, str) or not _valid_name(name) or name in seen:
            continue
        if ptype not in PORT_TYPES:
            continue
        seen.add(name)
        out.append(p)
    return out


def _valid_name(name: str) -> bool:
    return (
        name.isidentifier()
        and not keyword.iskeyword(name)
        and not name.startswith("_")
        and name not in RESERVED
    )


def _line(node: ast.AST) -> int:
    return int(getattr(node, "lineno", 0) or 0)


class _Checker(ast.NodeVisitor):
    """Constructs refused in the code (with line numbers)."""

    def __init__(self, imports: bool, sandbox: bool = False) -> None:
        self.imports = imports
        #: live code may not import network/process modules (the sandbox has its own rules)
        self.network_ban = imports and not sandbox
        self.errors: list[str] = []

    def _err(self, node: ast.AST, text: str) -> None:
        self.errors.append(f"line {_line(node)}: {text}")

    def _name(self, node: ast.AST, name: str) -> None:
        if name.startswith("_yaac"):
            self._err(node, f"name {name!r} is reserved")
        elif not self.imports and name.startswith("__") and name.endswith("__"):
            self._err(node, f"name {name!r} is not allowed (needs the import option)")

    def visit_Import(self, node: ast.Import) -> None:
        if not self.imports:
            self._err(node, "import is not allowed (needs the import option)")
        else:
            self._modules(node, [a.name for a in node.names])
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom) -> None:
        if not self.imports:
            self._err(node, "import is not allowed (needs the import option)")
        elif not node.level:
            self._modules(node, [node.module or ""])
        self.generic_visit(node)

    def _modules(self, node: ast.AST, names: list[str]) -> None:
        if not self.network_ban:
            return
        for name in names:
            root = name.split(".")[0]
            if root in NETWORK_MODULES:
                self._err(node, _network_error(root))

    def visit_Name(self, node: ast.Name) -> None:
        self._name(node, node.id)

    def visit_arg(self, node: ast.arg) -> None:
        self._name(node, node.arg)
        self.generic_visit(node)

    def visit_FunctionDef(self, node: ast.FunctionDef) -> None:
        if node.name.startswith("_yaac"):
            self._err(node, f"name {node.name!r} is reserved")
        self.generic_visit(node)

    visit_AsyncFunctionDef = visit_FunctionDef  # type: ignore[assignment]

    def visit_ClassDef(self, node: ast.ClassDef) -> None:
        self._name(node, node.name)
        self.generic_visit(node)

    def visit_Global(self, node: ast.Global) -> None:
        for name in node.names:
            self._name(node, name)

    visit_Nonlocal = visit_Global  # type: ignore[assignment]

    def visit_Attribute(self, node: ast.Attribute) -> None:
        self._attr(node, node.attr)
        self.generic_visit(node)

    def visit_MatchClass(self, node: ast.MatchClass) -> None:
        for attr in node.kwd_attrs:
            self._attr(node, attr)
        self.generic_visit(node)

    def _attr(self, node: ast.AST, attr: str) -> None:
        if attr.startswith("_yaac"):
            self._err(node, f"attribute {attr!r} is reserved")
        elif self.imports:
            return
        elif attr.startswith("__"):
            self._err(node, f"attribute {attr!r} is not allowed (needs the import option)")
        elif attr in FRAME_ATTRS:
            self._err(node, f"attribute {attr!r} is not allowed (needs the import option)")
        elif attr in ("format", "format_map"):
            self._err(node, f"str.{attr} is not allowed, use an f-string")


def _stmt(fn: str, at: ast.AST) -> ast.stmt:
    call = ast.Expr(ast.Call(ast.Name(fn, ast.Load()), [], []))
    return ast.copy_location(call, at)


class _Instrument(ast.NodeTransformer):
    """Count loop iterations and function calls; re-raise a hit limit in every handler."""

    def _loop(self, node: Any) -> Any:
        self.generic_visit(node)
        node.body = [_stmt(_TICK, node), *node.body]
        return node

    visit_For = visit_While = visit_AsyncFor = _loop
    visit_FunctionDef = visit_AsyncFunctionDef = _loop

    def visit_Lambda(self, node: ast.Lambda) -> Any:
        self.generic_visit(node)
        tick = ast.copy_location(ast.Call(ast.Name(_TICK, ast.Load()), [], []), node)
        node.body = ast.copy_location(ast.BoolOp(ast.And(), [tick, node.body]), node)
        return node

    def visit_comprehension(self, node: ast.comprehension) -> Any:
        self.generic_visit(node)
        tick = ast.copy_location(ast.Call(ast.Name(_TICK, ast.Load()), [], []), node.target)
        node.ifs = [tick, *node.ifs]
        return node

    def visit_ExceptHandler(self, node: ast.ExceptHandler) -> Any:
        self.generic_visit(node)
        node.body = [_stmt(_CHECK, node), *node.body]
        return node

    def _try(self, node: Any) -> Any:
        self.generic_visit(node)
        if node.finalbody:
            node.finalbody = [_stmt(_CHECK, node.finalbody[0]), *node.finalbody]
        return node

    visit_Try = _try
    visit_TryStar = _try


def _parse(code: str) -> ast.Module:
    with warnings.catch_warnings():  # syntax warnings of user code are not for the HA log
        warnings.simplefilter("ignore")
        return ast.parse(code, _FILE, "exec")


def compile_code(
    code: str, imports: bool, sandbox: bool = False
) -> tuple[CodeType | None, list[str]]:
    """Check and compile a program; returns (code object, errors with their line).

    ``sandbox``: backtest/simulation, where imports go through the simulation filter instead
    of the network ban (``socket`` is a dummy there)."""
    try:
        tree = _parse(code)
    except SyntaxError as err:
        return None, [f"line {err.lineno or 0}: {err.msg}"]
    except ValueError as err:  # e.g. null bytes
        return None, [str(err)]
    checker = _Checker(imports, sandbox)
    checker.visit(tree)
    if checker.errors:
        return None, checker.errors
    tree = ast.fix_missing_locations(_Instrument().visit(tree))
    try:
        with warnings.catch_warnings():  # e.g. "return in finally": not for the HA log
            warnings.simplefilter("ignore")
            return compile(tree, _FILE, "exec"), []
    except (SyntaxError, ValueError) as err:  # pragma: no cover - parsed above
        return None, [str(err)]


def _error_text(err: BaseException) -> str:
    """``line N: Type: message`` with the line of the program where it happened."""
    line = 0
    tb = err.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == _FILE:
            line = tb.tb_lineno
        tb = tb.tb_next
    text = str(err) if isinstance(err, _Limit) else f"{type(err).__name__}: {err}"
    return f"line {line}: {text}" if line else text


_SAFE = {k: getattr(builtins, k) for k in SAFE_BUILTINS if hasattr(builtins, k)}


@register("PY", "code", "Py")
class PY(Block):
    """Python code with typed ports (BOOL, REAL, INT, TEXT, DATA)."""

    is_code = True
    retain = True
    handles_invalid = True  # the invalid mode of each input decides
    params: ClassVar[dict[str, Any]] = {
        "code": DEFAULT_CODE,
        "ports": DEFAULT_PORTS,
        "limits": {},
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "code": {"kind": "code"},
        "ports": {"kind": "ports"},
        "limits": {"kind": "limits"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.state: dict[str, Any] = {}
        self._last: dict[str, Value] = {}  # last valid value of each input
        self._out: dict[str, Value] = {}  # last value of each output
        self._compiled: tuple[str, bool, bool, CodeType] | None = None
        self._strikes = 0
        self._off: str | None = None  # switched off (until restart) with this reason
        self._error: str | None = None
        self._abort: _Limit | None = None

    # -- ports --------------------------------------------------------------
    @classmethod
    def input_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        return {p["name"]: PortType(p.get("type", "REAL")) for p in port_list(params, "in")}

    @classmethod
    def output_ports(cls, params: dict[str, Any]) -> dict[str, PortType]:
        return {p["name"]: PortType(p.get("type", "REAL")) for p in port_list(params, "out")}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        errors: list[str] = []
        raw_limits = params.get("limits")
        if not isinstance(raw_limits, dict):
            errors.append("limits must be an object")
        else:
            for k, v in raw_limits.items():
                if k not in DEFAULT_LIMITS:
                    errors.append(f"unknown limit {k!r}")
                elif not isinstance(v, int) or isinstance(v, bool):
                    errors.append(f"limit {k!r} must be an integer")
                elif k not in MAX_LIMITS and v < MIN_LIMITS[k]:
                    errors.append(f"limit {k!r} must be at least {MIN_LIMITS[k]}")
                elif k in MAX_LIMITS and not MIN_LIMITS[k] <= v <= MAX_LIMITS[k]:
                    errors.append(f"limit {k!r} must be {MIN_LIMITS[k]}..{MAX_LIMITS[k]}")
        lim = limits(params)
        if lim["off_ms"] < lim["time_ms"]:
            errors.append("limit 'off_ms' must not be below 'time_ms'")
        # port count and code length (SOFT_LIMITS) are left to the editor
        errors.extend(_check_ports(params))
        code = params.get("code")
        if not isinstance(code, str):
            return [*errors, "code must be a text"]
        try:
            _parse(code)
        except SyntaxError as err:
            errors.append(f"line {err.lineno or 0}: {err.msg}")
        except ValueError as err:
            errors.append(str(err))
        return errors

    @classmethod
    def check_code(cls, params: dict[str, Any], policy: CodePolicy) -> list[str]:
        code = params.get("code")
        if not isinstance(code, str):
            return []
        try:
            _parse(code)
        except (SyntaxError, ValueError):
            return []  # reported by check_params
        return compile_code(code, policy.imports, policy.sandbox)[1]

    @classmethod
    def catalog(cls) -> dict[str, Any]:
        return {
            **super().catalog(),
            "code": {
                "limits": dict(DEFAULT_LIMITS),
                "min": dict(MIN_LIMITS),
                "max": dict(MAX_LIMITS),
                "types": list(PORT_TYPES),
                "invalid": list(INVALID_MODES),
                "reserved": sorted(RESERVED),
            },
        }

    # -- execution ----------------------------------------------------------
    def error(self) -> str | None:
        return self._error

    def _program(self) -> CodeType:
        code = str(self.p.get("code") or "")
        imports, sandbox = self.policy.imports, self.policy.sandbox
        if not self.policy.code:
            raise CodeError("Python code blocks are disabled")
        if self._compiled is None or self._compiled[:3] != (code, imports, sandbox):
            obj, errors = compile_code(code, imports, sandbox)
            if obj is None:
                raise CodeError("; ".join(errors))
            self._compiled = (code, imports, sandbox, obj)
        return self._compiled[3]

    def _inputs(self, inp: Inputs) -> dict[str, Value] | None:
        """Values the code sees, or None to skip this execution (an input in skip mode is
        invalid)."""
        values: dict[str, Value] = {}
        skip = False
        for p in port_list(self.p, "in"):
            name, ptype = p["name"], PortType(p.get("type", "REAL"))
            v = inp.get(name)
            mode = p.get("invalid", "skip")
            if v is not None:
                if mode == "last":
                    self._last[name] = coerce(ptype, v)  # a copy: the code may change v
                values[name] = v
            elif mode == "none":
                values[name] = None
            elif mode == "last":
                values[name] = coerce(ptype, self._last.get(name))
            elif mode == "default":
                d = p.get("default")
                values[name] = default_for(ptype) if d is None else coerce(ptype, d)
            else:
                skip = True
        return None if skip else values

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        if self._off is not None:
            raise CodeError(self._off)
        try:
            program = self._program()
        except CodeError as err:
            self._error = str(err)
            raise
        values = self._inputs(inp)
        outs = port_list(self.p, "out")
        if values is None:
            return {p["name"]: None for p in outs}
        lim = limits(self.p)
        t0 = PERF()
        g = self._namespace(values, dt, lim, t0)
        self._abort = None
        failure: BaseException | None = None
        try:
            exec(program, g)  # noqa: S102 - the purpose of this block
        except KeyboardInterrupt:  # pragma: no cover
            raise
        except BaseException as err:  # noqa: BLE001 - also SystemExit and the limits
            failure = err
        took = (PERF() - t0) * 1000.0
        if self._abort is not None and failure is None:
            failure = self._abort  # swallowed by the code (e.g. a context manager)
        self._budget(took, lim, failure)
        if failure is not None:
            self._error = _error_text(failure)
            raise CodeError(self._error) from None
        result = self._collect(g, outs)
        self._error = None
        return result

    def _budget(self, took: float, lim: dict[str, int], failure: BaseException | None) -> None:
        """Strikes and switching off (until the plan restarts)."""
        if isinstance(failure, _Limit) and str(failure).startswith("time limit"):
            self._off = f"switched off: {_error_text(failure)} (restart the plan to run it again)"
        elif took > lim["off_ms"]:
            self._off = (
                f"switched off: one execution took {took:.0f} ms, more than"
                f" {lim['off_ms']} ms (restart the plan to run it again)"
            )
        elif took > lim["time_ms"]:
            self._strikes += 1
            if self._strikes >= lim["strikes"]:
                self._off = (
                    f"switched off: {self._strikes} executions in a row took more than"
                    f" {lim['time_ms']} ms (restart the plan to run it again)"
                )
        else:
            self._strikes = 0
        if self._off is not None:
            self._error = self._off
            raise CodeError(self._off)

    def _collect(self, g: dict[str, Any], outs: list[dict[str, Any]]) -> Outputs:
        st = g.get("state")
        if not isinstance(st, dict):
            raise self._fail("state must stay a dict")
        try:
            coerce(PortType.DATA, st)  # JSON-like and not too large (it is retained)
        except (TypeError, ValueError) as err:
            raise self._fail(f"state: {err}") from None
        self.state = st
        result: Outputs = {}
        for p in outs:
            name = p["name"]
            value = g.get(name, self._out.get(name))
            try:
                value = coerce(PortType(p.get("type", "REAL")), value)
            except (TypeError, ValueError, OverflowError) as err:
                raise self._fail(f"output {name!r}: {err}") from None
            self._out[name] = value
            result[name] = value
        return result

    def _fail(self, text: str) -> CodeError:
        self._error = text
        return CodeError(text)

    def _namespace(
        self, values: dict[str, Value], dt: float, lim: dict[str, int], t0: float
    ) -> dict[str, Any]:
        count = 0
        loops = lim["loops"]
        off_s = lim["off_ms"] / 1000.0

        def abort(text: str) -> None:
            self._abort = _Limit(text)
            raise self._abort

        def tick() -> bool:
            nonlocal count
            if self._abort is not None:
                raise self._abort
            count += 1
            if count > loops:
                abort(f"loop limit: more than {loops} loop iterations and calls")
            if not count & 255 and PERF() - t0 > off_s:
                abort(f"time limit: ran longer than {lim['off_ms']} ms")
            return True

        def check() -> None:
            if self._abort is not None:
                raise self._abort

        lines = 0

        def log(*args: Any) -> None:
            nonlocal lines
            lines += 1
            if lines <= MAX_LOG_LINES:
                text = " ".join(str(a) for a in args)[:500]
                _LOGGER.info("PY %s: %s", self.id, text)

        def wake(seconds: float) -> None:
            self.schedule(max(float(seconds), MIN_WAKE))

        g: dict[str, Any] = {
            "__builtins__": _sim_builtins()
            if self.policy.imports and self.policy.sandbox
            else _live_builtins()
            if self.policy.imports
            else dict(_SAFE),
            "__name__": "yaac_py",
            _TICK: tick,
            _CHECK: check,
            "math": math,
            "state": self.state,
            "dt": dt,
            "now": wall(self.clock),
            "wake": wake,
            "log": log,
            "print": log,
        }
        for p in port_list(self.p, "out"):
            g[p["name"]] = self._out.get(p["name"])
        g.update(values)
        return g

    # -- retain -------------------------------------------------------------
    def get_state(self) -> Any:
        return {
            "state": coerce(PortType.DATA, self.state),
            "last": dict(self._last),
            "out": dict(self._out),
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        st = state.get("state")
        if isinstance(st, dict):
            self.state = st
        ins = self.input_ports(self.p)
        outs = self.output_ports(self.p)
        for key, ports, target in (("last", ins, self._last), ("out", outs, self._out)):
            raw = state.get(key)
            if not isinstance(raw, dict):
                continue
            for name, v in raw.items():
                if name in ports:
                    try:
                        target[name] = coerce(ports[name], v)
                    except (TypeError, ValueError, OverflowError):
                        continue


def _check_ports(params: dict[str, Any]) -> list[str]:
    ports = params.get("ports")
    if not isinstance(ports, dict):
        return ["ports must be an object with 'in' and 'out' lists"]
    errors: list[str] = []
    names: set[str] = set()
    for side in ("in", "out"):
        raw = ports.get(side, [])
        if not isinstance(raw, list):
            errors.append(f"ports.{side} must be a list")
            continue
        for p in raw:
            if not isinstance(p, dict):
                errors.append(f"ports.{side}: bad entry {p!r}")
                continue
            name, ptype = p.get("name"), p.get("type", "REAL")
            if not isinstance(name, str) or not _valid_name(name):
                errors.append(
                    f"port name {name!r} must be a Python name, not starting with _"
                    f" and not one of {', '.join(sorted(RESERVED))}"
                )
                continue
            if name in names:
                errors.append(f"port name {name!r} is used twice")
            names.add(name)
            if ptype not in PORT_TYPES:
                errors.append(f"port {name!r}: unknown type {ptype!r}")
                continue
            if not isinstance(p.get("desc", ""), str):
                errors.append(f"port {name!r}: desc must be a text")
            if "bundle" in p and (
                not isinstance(p["bundle"], bool) or (p["bundle"] and ptype != "DATA")
            ):
                errors.append(f"port {name!r}: bundle must be true or false, true only on DATA")
            if side == "in":
                mode = p.get("invalid", "skip")
                if mode not in INVALID_MODES:
                    errors.append(
                        f"port {name!r}: invalid must be one of {', '.join(INVALID_MODES)}"
                    )
                if p.get("default") is not None:
                    try:
                        coerce(PortType(ptype), p["default"])
                    except (TypeError, ValueError, OverflowError):
                        errors.append(f"port {name!r}: bad default {p['default']!r}")
    return errors
