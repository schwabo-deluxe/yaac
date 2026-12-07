"""Blocks that offer a choice to Home Assistant as ``select`` entities.

A block gets selects by mixing in ``SelectHost`` next to ``Block`` and doing four things:

1. ``select_specs(params)`` (classmethod) lists the selects: ``SelectSpec(key, name, options)``.
   It depends only on the params, so the entities exist while the plan is stopped (they are then
   unavailable). ``params["expose"] is False`` hides all of them.
2. ``select_current(key)`` returns the option shown now (an element of ``options``) or None.
3. ``select_apply(key, option)`` is the write-back callback: the user picked ``option`` in Home
   Assistant; the block stores it (it runs on the event loop, before the block is recomputed).
4. The block declares the hidden input ``_select`` (``inputs["_select"] = DATA``,
   ``hidden_ports = ("_select",)``): the manager sets it after the callback, which recomputes the
   block so it can act on the choice and its outputs follow.

Must not import homeassistant.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

#: the hidden input a block with selects declares (DATA); its value is a counter, ignore it
SELECT_PORT = "_select"


@dataclass(frozen=True)
class SelectSpec:
    """One select entity of a block."""

    #: id within the block (unique per block); part of the entity's unique id
    key: str
    #: name shown for the entity (the user's block title, already in the user's language)
    name: str
    #: the options, as shown to the user (HA language); the callback gets the same string
    options: tuple[str, ...]
    #: icon (``mdi:...``); empty = the platform default
    icon: str = ""


@dataclass(frozen=True)
class SceneSpec:
    """One ``scene.*`` entity of a block (activating it picks that choice in the block)."""

    #: id within the block (unique per block); part of the entity's unique id
    key: str
    #: name of the scene (the entity name gets the block title or plan name in front)
    name: str
    #: icon (``mdi:...``); empty = the platform default
    icon: str = ""


class SelectHost:
    """Mixin for ``Block`` subclasses that expose selects, see the module docstring."""

    #: the entity name gets the plan name in front unless the block has a ``title`` (room blocks)
    plan_named = False

    @classmethod
    def select_specs(cls, params: dict[str, Any]) -> list[SelectSpec]:
        return []

    def own_selects(self) -> list[SelectSpec]:
        """The selects of this instance (``select_specs`` of its params)."""
        return self.select_specs(getattr(self, "p", {}))

    def select_current(self, key: str) -> str | None:
        return None

    def select_apply(self, key: str, option: str) -> None:
        raise NotImplementedError

    @classmethod
    def scene_specs(cls, params: dict[str, Any]) -> list[SceneSpec]:
        """The ``scene.*`` entities of the block (depends only on the params; default none)."""
        return []

    def scene_activate(self, key: str) -> None:
        """A scene entity was activated in Home Assistant (like ``select_apply``)."""
        raise NotImplementedError

    def select_attributes(self, key: str) -> dict[str, Any]:
        """Extra state attributes of the select (JSON-able values), e.g. for a dashboard card."""
        return {}
