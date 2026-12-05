"""Restore a missing Origin from Referer when a reverse proxy strips it.

Coolify/Traefik on api.inner-light.live has been observed to forward requests
without an Origin header. Starlette's CORSMiddleware then skips CORS handling
(OPTIONS → 405, GET → no ACAO), which breaks every browser calculator.

Browsers still send Referer on cross-origin fetches; rebuild Origin from it for
known production hosts so CORSMiddleware can run.
"""

from __future__ import annotations

from urllib.parse import urlsplit

from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Receive, Scope, Send

_ALLOWED_ORIGINS = frozenset(
    {
        "https://inner-light.live",
        "https://www.inner-light.live",
    }
)


def origin_from_referer(referer: str | None) -> str | None:
    if not referer:
        return None
    parts = urlsplit(referer.strip())
    if parts.scheme not in {"http", "https"} or not parts.netloc:
        return None
    origin = f"{parts.scheme}://{parts.netloc}"
    if origin in _ALLOWED_ORIGINS:
        return origin
    # Cloudflare Pages previews for this project.
    host = parts.netloc.lower()
    if host == "inner-light-frontend.pages.dev" or host.endswith(
        ".inner-light-frontend.pages.dev"
    ):
        return origin
    return None


class RestoreOriginMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "http":
            headers = MutableHeaders(scope=scope)
            if "origin" not in headers:
                restored = origin_from_referer(headers.get("referer"))
                if restored:
                    headers["origin"] = restored
        await self.app(scope, receive, send)
