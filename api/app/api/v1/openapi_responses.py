# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Shared OpenAPI error envelopes for documented non-2xx statuses."""

from __future__ import annotations

from fastapi import status

from app.schemas.errors import ErrorResponse

RATE_LIMITED_RESPONSES: dict[int | str, dict[str, object]] = {
    status.HTTP_429_TOO_MANY_REQUESTS: {
        "model": ErrorResponse,
        "description": "Too many requests (per-IP rate limiter).",
    }
}

NOT_FOUND_RESPONSES: dict[int | str, dict[str, object]] = {
    status.HTTP_404_NOT_FOUND: {
        "model": ErrorResponse,
        "description": "Resource or place was not found.",
    }
}

CONFLICT_RESPONSES: dict[int | str, dict[str, object]] = {
    status.HTTP_409_CONFLICT: {
        "model": ErrorResponse,
        "description": "Resource already exists (duplicate subscribe).",
    }
}

VALIDATION_RESPONSES: dict[int | str, dict[str, object]] = {
    status.HTTP_422_UNPROCESSABLE_ENTITY: {
        "model": ErrorResponse,
        "description": "Request validation failed.",
    }
}

PANCHANG_VALIDATION_RESPONSES: dict[int | str, dict[str, object]] = {
    status.HTTP_422_UNPROCESSABLE_ENTITY: {
        "model": ErrorResponse,
        "description": (
            "Request validation failed. Panchang also rejects dates outside "
            "0001-01-01 through 3000-12-31 (Swiss Ephemeris Moshier) and "
            "latitude/date pairs with no civil sunrise or sunset "
            "(polar day or polar night)."
        ),
    }
}
