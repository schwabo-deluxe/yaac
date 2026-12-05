"""HA layer: the block documentation pages are served without auth, rendered on request."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from test_init import _setup


async def test_block_pages_index_and_languages(
    hass: HomeAssistant, hass_client_no_auth: Any
) -> None:
    await _setup(hass)
    client = await hass_client_no_auth()  # no token: a new browser tab has none

    res = await client.get("/yaac_doc/en/TON")
    html = await res.text()
    assert res.status == 200 and res.headers["Content-Type"].startswith("text/html")
    assert "On delay" in html and "<h2>Parameters</h2>" in html
    assert res.headers["Cache-Control"] == "no-cache"
    assert "default-src 'none'" in res.headers["Content-Security-Policy"]

    de = await (await client.get("/yaac_doc/de/TON")).text()
    assert "Einschaltverzögerung" in de and "<h2>Parameter</h2>" in de

    index = await (await client.get("/yaac_doc/de/")).text()
    assert 'href="/yaac_doc/de/TON"' in index and 'href="/yaac_doc/de/BLINDS"' in index


async def test_redirects_and_unknown_pages(hass: HomeAssistant, hass_client_no_auth: Any) -> None:
    await _setup(hass)
    client = await hass_client_no_auth()

    res = await client.get("/yaac_doc/xx/TON", allow_redirects=False)
    assert res.status == 302 and res.headers["Location"] == "/yaac_doc/en/TON"
    res = await client.get(
        "/yaac_doc", headers={"Accept-Language": "de-DE,de;q=0.9"}, allow_redirects=False
    )
    assert res.status == 302 and res.headers["Location"] == "/yaac_doc/de/"
    res = await client.get("/yaac_doc", allow_redirects=False)
    assert res.headers["Location"] == "/yaac_doc/en/"
    assert (await client.get("/yaac_doc/en", allow_redirects=False)).status == 200

    for name in ("NOPE", "a.b", "x" * 80):
        res = await client.get(f"/yaac_doc/en/{name}")
        assert res.status == 404 and "Block type not found" in await res.text(), name
    # a hostile name is refused (HA's request filter: 400) or never echoed unescaped
    res = await client.get("/yaac_doc/en/%3Cscript%3E")
    assert res.status in (400, 404) and "<script>" not in await res.text()
