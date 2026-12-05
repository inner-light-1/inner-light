# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sync Redis connection used by RQ (enqueue + worker).

Shares ``REDIS_URL`` (same instance and DB) with the async cache client.
Safe because cache keys are ``{calc_type}:{sha256}`` with a TTL, while RQ
uses ``rq:*`` keys that typically have no expire. Compose sets
``maxmemory-policy volatile-ttl`` so Redis can evict cache keys under
pressure without dropping queued jobs.
"""

from redis import Redis
from rq import Queue

from app.core.config import get_settings

_connection: Redis | None = None


def _create_client() -> Redis:
    return Redis.from_url(get_settings().redis_url)


def get_redis_sync() -> Redis:
    global _connection
    if _connection is None:
        _connection = _create_client()
    return _connection


def close_redis_sync() -> None:
    global _connection
    if _connection is not None:
        _connection.close()
        _connection = None


def get_queue(name: str = "default") -> Queue:
    return Queue(name, connection=get_redis_sync())
