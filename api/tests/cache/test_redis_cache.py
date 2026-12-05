from unittest.mock import AsyncMock, patch

import pytest
from pydantic import BaseModel
from redis.exceptions import ConnectionError as RedisConnectionError

from app.cache.redis_cache import get_or_compute, make_cache_key


def test_make_cache_key_is_stable_for_key_order() -> None:
    a = make_cache_key("natal_chart", {"latitude": 1.0, "longitude": 2.0, "name": "x"})
    b = make_cache_key("natal_chart", {"name": "x", "longitude": 2.0, "latitude": 1.0})
    assert a == b
    assert a.startswith("natal_chart:")
    assert not a.startswith("rq:")
    assert len(a.split(":")[1]) == 64


def test_make_cache_key_changes_with_type_or_params() -> None:
    shared = {"latitude": 0.0, "longitude": 0.0}
    assert make_cache_key("kundli", shared) != make_cache_key("dasha", shared)
    assert make_cache_key("kundli", shared) != make_cache_key("kundli", {**shared, "latitude": 1.0})


class _Sample(BaseModel):
    n: int


class _FakeRedis:
    def __init__(self) -> None:
        self.store: dict[str, str] = {}
        self.gets = 0
        self.sets = 0
        self.last_ex: int | None = None

    async def get(self, key: str) -> str | None:
        self.gets += 1
        return self.store.get(key)

    async def set(self, key: str, value: str, ex: int | None = None) -> None:
        self.sets += 1
        self.last_ex = ex
        self.store[key] = value


@pytest.mark.asyncio
async def test_get_or_compute_miss_then_hit() -> None:
    redis = _FakeRedis()
    calls = 0

    async def compute() -> int:
        nonlocal calls
        calls += 1
        return 8

    with patch("app.cache.redis_cache.get_redis", return_value=redis):
        first = await get_or_compute("numerology.life_path:abc", compute, 60)
        second = await get_or_compute("numerology.life_path:abc", compute, 60)

    assert first == 8
    assert second == 8
    assert calls == 1
    assert redis.sets == 1
    assert redis.gets == 2
    assert redis.last_ex == 60


@pytest.mark.asyncio
async def test_get_or_compute_round_trips_pydantic() -> None:
    redis = _FakeRedis()

    async def compute() -> _Sample:
        return _Sample(n=11)

    with patch("app.cache.redis_cache.get_redis", return_value=redis):
        miss = await get_or_compute("master:1", compute, 30)
        hit = await get_or_compute("master:1", compute, 30)

    assert miss == _Sample(n=11)
    assert hit == _Sample(n=11)


@pytest.mark.asyncio
async def test_get_or_compute_fail_open_on_redis_error() -> None:
    broken = AsyncMock()
    broken.get.side_effect = RedisConnectionError("down")
    broken.set.side_effect = RedisConnectionError("down")
    calls = 0

    async def compute() -> int:
        nonlocal calls
        calls += 1
        return 3

    with patch("app.cache.redis_cache.get_redis", return_value=broken):
        value = await get_or_compute("x:y", compute, 10)

    assert value == 3
    assert calls == 1


@pytest.mark.asyncio
async def test_get_or_compute_rejects_non_positive_ttl() -> None:
    redis = _FakeRedis()

    async def compute() -> int:
        return 1

    with patch("app.cache.redis_cache.get_redis", return_value=redis):
        with pytest.raises(ValueError, match="positive"):
            await get_or_compute("natal_chart:x", compute, 0)
        with pytest.raises(ValueError, match="positive"):
            await get_or_compute("natal_chart:x", compute, -1)

    assert redis.sets == 0
    assert redis.gets == 0
