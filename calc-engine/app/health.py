# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Process health: each calculation provider must return a trivial result."""

from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel

from app.core.config import get_settings
from app.services.factory import (
    create_ephemeris_provider,
    create_panchang_provider,
    create_vedic_provider,
    create_western_provider,
)

HealthStatus = Literal["ok", "error"]

logger = logging.getLogger(__name__)

_UNAVAILABLE = "unavailable"


class HealthReport(BaseModel):
    status: HealthStatus
    checks: dict[str, str]


def _probe(label: str, action: Callable[[], object], checks: dict[str, str]) -> None:
    try:
        action()
        checks[label] = "ok"
    except Exception:
        logger.exception("provider health probe failed: %s", label)
        checks[label] = _UNAVAILABLE


def check_providers() -> HealthReport:
    """Run a 0°N/0°E sample at the current UTC instant / civil date."""
    settings = get_settings()
    now = datetime.now(UTC)
    today = now.date()
    lat, lon = 0.0, 0.0
    checks: dict[str, str] = {}

    ephemeris = create_ephemeris_provider(settings.ephe_path, settings.node_mode)

    _probe(
        "ephemeris",
        lambda: ephemeris.get_planetary_positions(now, lat, lon),
        checks,
    )
    _probe(
        "panchang",
        lambda: create_panchang_provider(ephemeris).get_panchang(today, lat, lon, "UTC"),
        checks,
    )
    _probe(
        "vedic:jyotish_api",
        lambda: create_vedic_provider("jyotish_api", ephemeris).get_kundli(now, lat, lon),
        checks,
    )
    _probe(
        "vedic:pyhora",
        lambda: create_vedic_provider("pyhora", ephemeris).get_kundli(now, lat, lon),
        checks,
    )
    _probe(
        "western",
        lambda: create_western_provider(ephemeris).get_natal_chart(now, lat, lon, "P"),
        checks,
    )

    status: HealthStatus = "ok" if all(value == "ok" for value in checks.values()) else "error"
    return HealthReport(status=status, checks=checks)
