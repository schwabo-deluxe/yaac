"""Settings block ``CFG``: the settings of one kind (schema in ``cfg_schemas``) as one DATA value,
grouped for the editor, with presets. Must not import homeassistant.

Param ``kind`` selects the schema; every field of the kind is a param of its own with the
documented default, so a plan stores only what deviates. The output is flat and holds the
effective value of every field (default < preset < param); it is the ``cfg`` input of the blind
template or the ``CFG`` input of an energy block (own param > CFG > default there)."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.types import PortType, coerce
from . import cfg_schemas
from .base import Block, Inputs, Outputs, register
from .cfg_schemas import KIND, PRESET, SCHEMAS


def _kind(params: dict[str, Any]) -> str:
    kind = params.get(KIND, "blind")
    return kind if isinstance(kind, str) and kind in SCHEMAS else "blind"


@register("CFG", "io", "CFG")
class Cfg(Block):
    """Settings of one kind as one DATA value (all settings, flat); presets, every setting
    with its default."""

    pure = True

    outputs = {"OUT": PortType.DATA}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("OUT",)}
    params: ClassVar[dict[str, Any]] = {KIND: "blind", PRESET: ""}
    meta: ClassVar[dict[str, dict[str, Any]]] = {KIND: {"options": list(SCHEMAS)}}

    def __init__(self, block_id: str, params: dict[str, Any] | None = None, scheduler: Any = None):
        super().__init__(block_id, params, scheduler)
        # only the params of the plan override the preset (self.p also has the defaults)
        self._value = cfg_schemas.effective(_kind(self.p), dict(params or {}))

    @classmethod
    def params_for(cls, params: dict[str, Any]) -> dict[str, Any]:
        kind = _kind(params)
        # retired keys stay valid params (None = unset) so stored plans keep loading
        legacy = dict.fromkeys(SCHEMAS[kind].legacy)
        return {**cls.params, **legacy, **cfg_schemas.defaults(kind)}

    @classmethod
    def meta_for(cls, params: dict[str, Any]) -> dict[str, dict[str, Any]]:
        schema = SCHEMAS[_kind(params)]
        return {
            **cls.meta,
            PRESET: {"options": ["", *schema.presets], "presets": schema.presets},
            **{k: cfg_schemas.field_meta(f) for k, f in schema.fields.items()},
        }

    def update_params(self, params: dict[str, Any]) -> None:
        super().update_params(params)
        self._value = cfg_schemas.effective(_kind(self.p), dict(params))

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        kind = params.get(KIND, "blind")
        if not isinstance(kind, str) or kind not in SCHEMAS:
            return [f"kind: one of {', '.join(SCHEMAS)}"]
        return cfg_schemas.problems(kind, params)

    @classmethod
    def catalog(cls) -> dict[str, Any]:
        from .descriptions import cfg_texts

        entry = super().catalog()
        entry["schemas"] = {
            kind: {
                "groups": list(s.groups),
                "fields": {
                    k: {"default": f.default, **cfg_schemas.field_meta(f)}
                    for k, f in s.fields.items()
                },
                "presets": s.presets,
                **({"simple": list(s.simple)} if s.simple else {}),
                "texts": cfg_texts(kind, "en"),
                "i18n": {"de": cfg_texts(kind, "de")},
            }
            for kind, s in SCHEMAS.items()
        }
        return entry

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(PortType.DATA, self._value)}
