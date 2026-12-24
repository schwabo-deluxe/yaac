"""Names of the fields of the Settings (CFG) kinds, the label of a field in a settings form.

The blind kind reuses the leaf names of the BLINDS block (``names/leaf_blinds.py``, ``cfg.<key>``);
the other kinds are in ``names/cfg_fields.py``. ``OVERRIDES`` replaces a blind name where the form
needs to say more than the debug view. Must not import homeassistant.
"""

from __future__ import annotations

from . import leaf_names
from .cfg_schemas import SCHEMAS
from .names.cfg_fields import NAMES

#: ``{key: (English, German)}`` of blind fields whose form label is more precise than the leaf name
OVERRIDES: dict[str, dict[str, tuple[str, str]]] = {
    "blind": {
        "t_max_min": (
            "Shade from forecast maximum outdoor temperature",
            "Beschatten ab erwarteter Außentemperatur (Höchstwert)",
        ),
        "t_room_min": ("… or from room temperature", "… oder ab Raumtemperatur"),
    }
}


def field_names(kind: str, lang: str = "en") -> dict[str, str]:
    """``{field key: name}`` of every field of ``kind`` in ``lang`` (en / de)."""
    schema = SCHEMAS.get(kind)
    if schema is None:
        return {}
    i = 1 if lang == "de" else 0
    out: dict[str, str] = {}
    for key in schema.fields:
        entry = OVERRIDES.get(kind, {}).get(key) or NAMES.get(kind, {}).get(key)
        if entry:
            out[key] = entry[i]
        elif kind == "blind":
            name = leaf_names.leaf_name("BLINDS", "cfg", key, lang)
            if name:
                out[key] = name
    return out
