# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

import secrets
import uuid

from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import get_settings

# Header Next.js server fetches send so SlowAPI does not count them against the IP bucket.
SERVER_API_KEY_HEADER = "x-inner-light-server-key"

# Verified crawler tokens Google documents for Googlebot family UAs.
_GOOGLEBOT_UA_MARKERS = (
    "Googlebot/",
    "Googlebot-Image/",
    "Googlebot-News",
    "Googlebot-Video/",
    "Storebot-Google",
    "Google-InspectionTool",
    "AdsBot-Google",
)


def is_trusted_server_request(request: Request) -> bool:
    # Read settings per call so tests (and late env) see INNER_LIGHT_SERVER_API_KEY.
    expected = (get_settings().inner_light_server_api_key or "").strip()
    if not expected:
        return False
    provided = (request.headers.get(SERVER_API_KEY_HEADER) or "").strip()
    if not provided:
        return False
    return secrets.compare_digest(provided, expected)


def is_googlebot_user_agent(request: Request) -> bool:
    ua = request.headers.get("user-agent") or ""
    return any(marker in ua for marker in _GOOGLEBOT_UA_MARKERS)


def rate_limit_key(request: Request) -> str:
    """Per-IP for browsers; unique key for trusted server/Googlebot so the limiter never trips."""
    if is_trusted_server_request(request) or is_googlebot_user_agent(request):
        return f"exempt:{uuid.uuid4()}"
    return get_remote_address(request)


_boot = get_settings()
limiter = Limiter(
    key_func=rate_limit_key,
    default_limits=[_boot.rate_limit],
    enabled=_boot.rate_limit_enabled,
)
