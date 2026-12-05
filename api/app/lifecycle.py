# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Process-scoped clients: open on web startup, close on web/worker shutdown."""

from __future__ import annotations

import logging

from app.cache.redis import close_redis, get_redis
from app.clients.calc_engine import close_calc_engine_client, get_calc_engine_client
from app.db.session import dispose_engine, get_engine, get_session_factory
from app.jobs.queue import close_redis_sync, get_redis_sync

logger = logging.getLogger("uvicorn.error")

# Must stay below Docker stop_grace_period so lifespan still runs after drain.
UVICORN_GRACEFUL_SHUTDOWN_SECONDS = 25


def open_web_resources() -> None:
    """Create the process-wide pool and HTTP/Redis clients (connections stay lazy)."""
    get_engine()
    get_session_factory()
    get_redis()
    get_redis_sync()
    get_calc_engine_client()
    logger.info("opened db engine, redis, calc-engine client")


async def close_all_resources() -> None:
    await close_calc_engine_client()
    logger.info("closed calc-engine client")
    await close_redis()
    logger.info("closed redis")
    close_redis_sync()
    logger.info("closed redis sync")
    await dispose_engine()
    logger.info("closed db engine")
