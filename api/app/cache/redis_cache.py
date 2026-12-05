# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Cache-aside for calc-engine and numerology. The only Redis value API."""

from __future__ import annotations

import hashlib
import inspect
import json
import logging
from collections.abc import Awaitable, Callable, Mapping
from datetime import date, datetime
from typing import Any, TypeVar, cast, get_type_hints, overload
from uuid import UUID

from pydantic import BaseModel
from redis.exceptions import RedisError

from app.cache.redis import get_redis

logger = logging.getLogger(__name__)

T = TypeVar("T")


def make_cache_key(calc_type: str, params: Mapping[str, object]) -> str:
    """``{calc_type}:{sha256}`` of canonical JSON (sorted keys) of ``params``.

    Distinct from RQ's ``rq:*`` keys on the same Redis DB.
    """
    payload = json.dumps(
        params,
        sort_keys=True,
        separators=(",", ":"),
        default=_json_default,
    )
    digest = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    return f"{calc_type}:{digest}"


@overload
async def get_or_compute(
    key: str,
    compute_fn: Callable[[], Awaitable[T]],
    ttl_seconds: int,
) -> T: ...


@overload
async def get_or_compute(
    key: str,
    compute_fn: Callable[[], T],
    ttl_seconds: int,
) -> T: ...


async def get_or_compute(
    key: str,
    compute_fn: Callable[[], T] | Callable[[], Awaitable[T]],
    ttl_seconds: int,
) -> T:
    """Return cached JSON for ``key``, or compute, store, and return.

    ``ttl_seconds`` must be positive so every cache write carries an expire.
    That lets Redis ``volatile-*`` eviction drop cache keys under memory
    pressure without touching RQ keys, which are stored without a TTL.
    """
    if ttl_seconds <= 0:
        raise ValueError("cache TTL must be a positive number of seconds")
    cached = await _get(key)
    result_type: type[Any] | None = _return_annotation(compute_fn)
    if cached is not None:
        return cast(T, _decode(cached, result_type))

    value = await _invoke(compute_fn)
    await _set(key, _encode(value), ttl_seconds)
    return value


def _json_default(obj: object) -> str:
    if isinstance(obj, datetime | date):
        return obj.isoformat()
    if isinstance(obj, UUID):
        return str(obj)
    raise TypeError(f"not JSON serializable: {type(obj)!r}")


def _return_annotation(compute_fn: Callable[..., object]) -> type[Any] | None:
    try:
        hints = get_type_hints(compute_fn)
    except Exception:
        return None
    ret = hints.get("return")
    if inspect.isclass(ret):
        return ret
    return None


async def _invoke(compute_fn: Callable[[], T] | Callable[[], Awaitable[T]]) -> T:
    result = compute_fn()
    if inspect.isawaitable(result):
        return await result
    return result


def _encode(value: object) -> str:
    if isinstance(value, BaseModel):
        return value.model_dump_json()
    return json.dumps(value, default=_json_default)


def _decode(raw: str, result_type: type[Any] | None) -> object:
    if result_type is not None and issubclass(result_type, BaseModel):
        return result_type.model_validate_json(raw)
    return json.loads(raw)


async def _get(key: str) -> str | None:
    try:
        value = await get_redis().get(key)
    except RedisError:
        logger.warning("redis get failed for %s", key, exc_info=True)
        return None
    return value if isinstance(value, str) else None


async def _set(key: str, payload: str, ttl_seconds: int) -> None:
    try:
        await get_redis().set(key, payload, ex=ttl_seconds)
    except RedisError:
        logger.warning("redis set failed for %s", key, exc_info=True)
