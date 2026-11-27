"""Port types and values. Invalid values are represented by ``None``."""

from __future__ import annotations

import math
from enum import StrEnum
from typing import Any

Value = bool | int | float | None


class PortType(StrEnum):
    BOOL = "BOOL"
    REAL = "REAL"
    INT = "INT"


def default_for(port_type: PortType) -> Value:
    """Neutral constant for an unwired input without explicit constant."""
    if port_type is PortType.BOOL:
        return False
    if port_type is PortType.INT:
        return 0
    return 0.0


def coerce(port_type: PortType, value: Any) -> Value:
    """Convert ``value`` to ``port_type``; None and NaN stay invalid."""
    if value is None:
        return None
    if port_type is PortType.BOOL:
        return bool(value)
    if port_type is PortType.INT:
        return int(value)
    result = float(value)
    return None if math.isnan(result) else result


def compatible(src: PortType, dst: PortType) -> bool:
    """BOOL<->REAL needs a converter block; INT widens to REAL."""
    return src is dst or (src is PortType.INT and dst is PortType.REAL)
