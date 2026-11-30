"""Serves the panel bundle (``/yaac_static/<file>``) with cache headers that fit a new build.

The panel's module URL carries a content hash (``yaac-panel.js?v=<hash>``) that is computed
when the integration is set up. A deploy that only replaces the frontend files keeps that URL,
and a plain static path sends no ``Cache-Control``: browsers then cache the file heuristically
(from ``Last-Modified``) and keep the old bundle until HA restarts. So ``yaac-panel.js`` is sent
with ``no-cache`` (the browser revalidates on every page load, an unchanged file costs a 304 via
ETag/Last-Modified), the chunks have content hashes in their names and may be cached for long.
"""

from __future__ import annotations

import re
from pathlib import Path

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant

from .const import STATIC_URL

#: entry module: always revalidated; everything else is named by its content hash
ENTRY = "yaac-panel.js"
ENTRY_CACHE = "no-cache"
CHUNK_CACHE = "public, max-age=31536000, immutable"
_NAME = re.compile(r"[A-Za-z0-9_-][A-Za-z0-9._-]*\.(js|css|map)")
#: set explicitly: a module script needs a JavaScript type, whatever the system's MIME table says
_TYPES = {"js": "text/javascript", "css": "text/css", "map": "application/json"}


class FrontendView(HomeAssistantView):
    """Files of the built panel; no auth like any HA static path (the panel itself is admin)."""

    url = STATIC_URL + "/{name}"
    name = "yaac:static"
    requires_auth = False

    def __init__(self, hass: HomeAssistant, directory: Path) -> None:
        self.hass = hass
        self.directory = directory

    async def get(self, request: web.Request, name: str) -> web.StreamResponse:
        match = _NAME.fullmatch(name)
        if match is None:
            raise web.HTTPNotFound
        path = self.directory / name
        if not await self.hass.async_add_executor_job(path.is_file):
            raise web.HTTPNotFound
        cache = ENTRY_CACHE if name == ENTRY else CHUNK_CACHE
        response = web.FileResponse(path, headers={"Cache-Control": cache})
        response.content_type = _TYPES[match.group(1)]
        return response
