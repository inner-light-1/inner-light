# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Redis + calculation_cache table. Redis remains app/cache/redis_cache.get_or_compute."""

from __future__ import annotations

import inspect
from collections.abc import Awaitable, Callable, Mapping
from typing import Any, TypeVar, cast, get_args, get_origin, get_type_hints, overload

from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache.redis_cache import get_or_compute, make_cache_key
from app.core.config import get_settings
from app.db.models import CalculationCache
from app.db.repositories.protocols import ICalculationCacheRepository

T = TypeVar("T")


def cache_digest(key: str) -> str:
    return key.split(":", 1)[1]


@overload
async def get_or_compute_persisted(
    calc_type: str,
    params: Mapping[str, object],
    compute_fn: Callable[[], Awaitable[T]],
    *,
    session: AsyncSession,
    cache: ICalculationCacheRepository,
) -> T: ...


@overload
async def get_or_compute_persisted(
    calc_type: str,
    params: Mapping[str, object],
    compute_fn: Callable[[], T],
    *,
    session: AsyncSession,
    cache: ICalculationCacheRepository,
) -> T: ...


async def get_or_compute_persisted(
    calc_type: str,
    params: Mapping[str, object],
    compute_fn: Callable[[], T] | Callable[[], Awaitable[T]],
    *,
    session: AsyncSession,
    cache: ICalculationCacheRepository,
) -> T:
    """Check Redis, then the table; on miss compute, write both, return."""
    key = make_cache_key(calc_type, params)
    digest = cache_digest(key)
    ttl = get_settings().cache_ttl_seconds
    version = get_settings().calculation_version

    async def compute() -> T:
        async with session.begin():
            row = await cache.get_by_hash(session, calc_type, digest)
            if row is not None:
                return cast(T, _from_jsonb(row.result_json, compute_fn))
        value = await _invoke(compute_fn)
        async with session.begin():
            await cache.add(
                session,
                CalculationCache(
                    calculation_type=calc_type,
                    input_hash=digest,
                    result_json=_to_jsonb(value),
                    calculation_version=version,
                ),
            )
        return value

    return await get_or_compute(key, compute, ttl)


async def _invoke(compute_fn: Callable[[], T] | Callable[[], Awaitable[T]]) -> T:
    result = compute_fn()
    if inspect.isawaitable(result):
        return await result
    return result


def _to_jsonb(value: object) -> dict[str, object]:
    if isinstance(value, BaseModel):
        dumped = value.model_dump(mode="json")
        if not isinstance(dumped, dict):
            raise TypeError("cached result must dump to an object")
        return dumped
    if isinstance(value, list):
        return {
            "items": [
                item.model_dump(mode="json") if isinstance(item, BaseModel) else item
                for item in value
            ]
        }
    return {"value": value}


def _from_jsonb(payload: dict[str, object], compute_fn: Callable[..., object]) -> object:
    ret = _return_annotation(compute_fn)
    origin = get_origin(ret)
    if inspect.isclass(ret) and issubclass(ret, BaseModel):
        return ret.model_validate(payload)
    if origin is list:
        args = get_args(ret)
        items = payload.get("items", [])
        if not isinstance(items, list):
            return items
        inner = args[0] if args else None
        if inspect.isclass(inner) and issubclass(inner, BaseModel):
            return [inner.model_validate(item) for item in items]
        return items
    return payload.get("value")


def _return_annotation(compute_fn: Callable[..., object]) -> Any:
    try:
        hints = get_type_hints(compute_fn)
    except Exception:
        return None
    return hints.get("return")
