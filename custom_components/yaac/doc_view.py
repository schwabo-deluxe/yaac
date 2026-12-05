"""Serves the block documentation (``/yaac_doc/<lang>/<type>``, index at ``/yaac_doc/<lang>/``).

The pages are rendered on request from the block registry and the doc texts of the installed
version (``blocks.docs.render``): nothing is committed or generated at build time, so a page is
always current and also covers blocks of extensions. The panel's "?" button opens them in a new
browser tab.

No authentication, like the panel bundle (``static.py``): a new tab does not carry the HA token
(the panel authenticates through the websocket), and the pages contain only generic block
documentation, nothing of the user's plans or entities. The response is plain read-only HTML with
a restrictive Content-Security-Policy.
"""

from __future__ import annotations

import re

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .blocks.docs.labels import LANGUAGES
from .blocks.docs.render import render_index, render_missing, render_page
from .const import DOC_URL

_TYPE = re.compile(r"[A-Za-z0-9_:]{1,64}")
_HEADERS = {
    # always current (a block or an extension may change between two page loads)
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": (
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'"
    ),
}


class DocView(HomeAssistantView):
    """Block documentation pages; no auth (see the module docstring)."""

    url = DOC_URL + "/{lang}/{name}"
    extra_urls = [DOC_URL + "/{lang}/", DOC_URL + "/{lang}", DOC_URL]
    name = "yaac:doc"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass

    async def get(self, request: web.Request, lang: str = "", name: str = "") -> web.Response:
        if not lang:
            # bare /yaac_doc: the browser's language
            accept = request.headers.get("Accept-Language", "").lower()
            raise web.HTTPFound(f"{DOC_URL}/{'de' if accept.startswith('de') else 'en'}/")
        if lang not in LANGUAGES:
            raise web.HTTPFound(f"{DOC_URL}/en/{name}")
        if not name:
            html = await self.hass.async_add_executor_job(render_index, lang)
            return self._response(html)
        if _TYPE.fullmatch(name) is None:
            return self._response(render_missing("?", lang), 404)
        html = await self.hass.async_add_executor_job(render_page, name, lang)
        if html is None:
            return self._response(render_missing(name, lang), 404)
        return self._response(html)

    @staticmethod
    def _response(html: str, status: int = 200) -> web.Response:
        return web.Response(
            text=html, status=status, content_type="text/html", charset="utf-8", headers=_HEADERS
        )
