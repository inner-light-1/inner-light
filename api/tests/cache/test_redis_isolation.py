import json

import pytest
from redis import Redis
from redis.exceptions import RedisError

from app.cache.redis import get_redis
from app.core.config import get_settings

_CANARY = "natal_chart:isolation-canary"
_WARM_PAYLOAD = json.dumps({"backend": "kerykeion", "ephemeris_source": "leak-probe"})


def _real_redis() -> Redis:
    return Redis.from_url(get_settings().redis_url, decode_responses=True)


@pytest.mark.asyncio
async def test_get_redis_does_not_see_or_mutate_real_instance() -> None:
    try:
        real = _real_redis()
        real.ping()
    except RedisError:
        pytest.skip("no local Redis to prove isolation against")

    real.set(_CANARY, _WARM_PAYLOAD, ex=120)
    try:
        fake = get_redis()
        assert await fake.get(_CANARY) is None
        await fake.set(_CANARY, json.dumps({"backend": "fake"}), ex=60)
        assert await fake.get(_CANARY) == json.dumps({"backend": "fake"})
        assert real.get(_CANARY) == _WARM_PAYLOAD
    finally:
        real.delete(_CANARY)
