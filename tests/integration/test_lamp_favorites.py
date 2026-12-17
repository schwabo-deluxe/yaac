"""LAMP recent colours: HassIO writes them as the favourite colours of the light entity in the
entity registry (other light options stay, unregistered entities are skipped)."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from custom_components.yaac.ha_io import HassIO

COLS = [{"color_temp_kelvin": 2700}, {"hs_color": [30.0, 60.0]}, {"rgb_color": [1, 2, 3]}]


async def test_favorite_colors_are_written_to_the_registry(hass: HomeAssistant) -> None:
    reg = er.async_get(hass)
    entry = reg.async_get_or_create("light", "test", "wz", suggested_object_id="wz")
    reg.async_update_entity_options(entry.entity_id, "light", {"other": 1})
    io = HassIO(hass)
    io.favorite_colors("light.wz", COLS)
    opts = reg.async_get("light.wz").options["light"]
    assert opts == {"other": 1, "favorite_colors": COLS}
    io.favorite_colors("light.wz", [])  # an empty list writes nothing
    assert reg.async_get("light.wz").options["light"]["favorite_colors"] == COLS
    io.favorite_colors("light.nobody", COLS)  # not in the registry: no error, no entry
    assert reg.async_get("light.nobody") is None
