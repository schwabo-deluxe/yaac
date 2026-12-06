"""German full names of the ports and parameters; data in ``names/de_<group>.py``."""

from __future__ import annotations

from .names import load

NAMES: dict[str, dict[str, str]] = load("de")
