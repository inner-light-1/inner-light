# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Readiness: Postgres, Redis, and calc-engine, each reported on its own field."""

from __future__ import annotations

import logging

from sqlalchemy import text

from app.cache.redis import ping_redis
from app.clients.calc_engine import get_calc_engine_client
from app.db.session import get_engine
from app.schemas.health import DependencyHealth, HealthReport, HealthStatus

logger = logging.getLogger(__name__)

_UNAVAILABLE = "unavailable"


async def check_health() -> HealthReport:
    database = await _probe_db()
    redis = await _probe_redis()
    calc_engine = await _probe_calc_engine()
    status: HealthStatus = (
        "ok"
        if database.status == "ok" and redis.status == "ok" and calc_engine.status == "ok"
        else "error"
    )
    return HealthReport(
        status=status,
        database=database,
        redis=redis,
        calc_engine=calc_engine,
    )


async def _probe_db() -> DependencyHealth:
    try:
        async with get_engine().connect() as connection:
            await connection.execute(text("SELECT 1"))
        return DependencyHealth(status="ok")
    except Exception:
        logger.exception("database health probe failed")
        return DependencyHealth(status="error", detail=_UNAVAILABLE)


async def _probe_redis() -> DependencyHealth:
    try:
        await ping_redis()
        return DependencyHealth(status="ok")
    except Exception:
        logger.exception("redis health probe failed")
        return DependencyHealth(status="error", detail=_UNAVAILABLE)


async def _probe_calc_engine() -> DependencyHealth:
    try:
        healthy = await get_calc_engine_client().health()
        if healthy:
            return DependencyHealth(status="ok")
        logger.warning("calc-engine health probe: status not ok")
        return DependencyHealth(status="error", detail=_UNAVAILABLE)
    except Exception:
        logger.exception("calc-engine health probe failed")
        return DependencyHealth(status="error", detail=_UNAVAILABLE)
