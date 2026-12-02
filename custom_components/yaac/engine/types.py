"""Port types and values. Invalid values are represented by ``None``."""

from __future__ import annotations

import json
import math
from dataclasses import dataclass
from enum import StrEnum
from typing import Any

#: a value on a wire: BOOL/INT/REAL numbers, TEXT strings, DATA JSON-like dicts/lists
Value = bool | int | float | str | dict[str, Any] | list[Any] | None

#: largest TEXT/DATA value (bytes as compact JSON / UTF-8); protects live view, websocket, retain
MAX_VALUE_BYTES = 16 * 1024


class PortType(StrEnum):
    BOOL = "BOOL"
    REAL = "REAL"
    INT = "INT"
    TEXT = "TEXT"  # str
    DATA = "DATA"  # JSON value: dict/list of str/number/bool/None, nested


#: types whose values are numbers or bools (charts, HA sensors, hand controls from HA)
SCALAR_TYPES = frozenset({PortType.BOOL, PortType.REAL, PortType.INT})


@dataclass(frozen=True)
class CodePolicy:
    """What code blocks may do, from the integration options (default: nothing runs).

    ``code``: Python code blocks may run at all; ``imports``: they may use ``import`` and
    dunder attributes (the code then runs with the full rights of Home Assistant);
    ``sandbox``: backtest/simulation: ``socket`` is a dummy that sends nothing and only
    modules without side effects can be imported; input blocks skip their staleness check."""

    code: bool = False
    imports: bool = False
    sandbox: bool = False


def default_for(port_type: PortType) -> Value:
    """Neutral constant for an unwired input without explicit constant."""
    if port_type is PortType.BOOL:
        return False
    if port_type is PortType.INT:
        return 0
    if port_type is PortType.TEXT:
        return ""
    if port_type is PortType.DATA:
        return {}
    return 0.0


def coerce(port_type: PortType, value: Any) -> Value:
    """Convert ``value`` to ``port_type``; None and NaN stay invalid.

    Raises TypeError/ValueError when it cannot be converted (also for TEXT/DATA values
    larger than ``MAX_VALUE_BYTES``). DATA values come back as a deep copy.
    """
    if value is None:
        return None
    if port_type is PortType.REAL:  # the hot path: most wires are REAL
        if type(value) is float:
            return None if value != value else value  # NaN is invalid
    elif port_type is PortType.TEXT:
        return _text(value)
    elif port_type is PortType.DATA:
        return _data(value)
    if isinstance(value, dict | list):
        raise TypeError(f"cannot convert {type(value).__name__} to {port_type.value}")
    if port_type is PortType.BOOL:
        return bool(value)
    if port_type is PortType.INT:
        return int(value)
    result = float(value)
    return None if math.isnan(result) else result


def _text(value: Any) -> str | None:
    if isinstance(value, str):
        text = value
    elif isinstance(value, float) and math.isnan(value):
        return None
    elif isinstance(value, bool | int | float):
        text = str(value)
    elif isinstance(value, dict | list):
        text = json.dumps(value, ensure_ascii=False, allow_nan=False)
    else:
        raise TypeError(f"cannot convert {type(value).__name__} to TEXT")
    if len(text) > MAX_VALUE_BYTES // 4 and len(text.encode()) > MAX_VALUE_BYTES:
        raise ValueError(f"TEXT value larger than {MAX_VALUE_BYTES // 1024} KB")
    return text


def _data(value: Any) -> Value:
    try:
        raw = json.dumps(value, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    except (TypeError, ValueError, RecursionError) as err:
        raise TypeError(f"DATA must be JSON-like (dict/list/str/number/bool/None): {err}") from err
    if len(raw.encode()) > MAX_VALUE_BYTES:
        raise ValueError(f"DATA value larger than {MAX_VALUE_BYTES // 1024} KB")
    result: Value = json.loads(raw)
    return result


def compatible(src: PortType, dst: PortType) -> bool:
    """INT and BOOL (as 0/1) widen to REAL; REAL->BOOL needs a converter block (threshold);
    TEXT/DATA only to themselves."""
    return src is dst or (src in (PortType.INT, PortType.BOOL) and dst is PortType.REAL)
