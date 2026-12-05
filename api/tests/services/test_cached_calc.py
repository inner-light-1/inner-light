from datetime import date
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from sqlalchemy.exc import InvalidRequestError

from app.db.models import CalculationCache
from app.schemas.numerology import LifePathResult
from app.services.cached_calc import get_or_compute_persisted
from tests.conftest import DummySession, DummyTransaction


class _Cache:
    def __init__(self) -> None:
        self.rows: dict[tuple[str, str], CalculationCache] = {}

    async def get_by_hash(
        self,
        _session: object,
        calculation_type: str,
        input_hash: str,
    ) -> CalculationCache | None:
        return self.rows.get((calculation_type, input_hash))

    async def add(self, _session: object, row: CalculationCache) -> CalculationCache:
        self.rows[(row.calculation_type, row.input_hash)] = row
        return row


@pytest.mark.asyncio
async def test_persisted_compute_writes_table_and_skips_second_engine_call() -> None:
    cache = _Cache()
    session = DummySession()
    calls = 0

    async def compute() -> LifePathResult:
        nonlocal calls
        calls += 1
        return LifePathResult(birth_date=date(1990, 7, 15), life_path=5)

    with patch("app.services.cached_calc.get_or_compute", side_effect=_through_compute):
        first = await get_or_compute_persisted(
            "numerology.life_path",
            {"birth_date": "1990-07-15"},
            compute,
            session=session,  # type: ignore[arg-type]
            cache=cache,  # type: ignore[arg-type]
        )
        second = await get_or_compute_persisted(
            "numerology.life_path",
            {"birth_date": "1990-07-15"},
            compute,
            session=session,  # type: ignore[arg-type]
            cache=cache,  # type: ignore[arg-type]
        )

    assert first.life_path == 5
    assert second.life_path == 5
    assert calls == 1
    assert len(cache.rows) == 1


async def _through_compute(_key: str, compute_fn: object, _ttl_seconds: int) -> object:
    result = compute_fn()  # type: ignore[operator]
    return await result


@pytest.mark.asyncio
async def test_redis_hit_skips_table_and_compute() -> None:
    cache = AsyncMock()
    session = MagicMock()
    session.begin.return_value = DummyTransaction()
    cached = LifePathResult(birth_date=date(1990, 7, 15), life_path=5)
    calls = 0

    async def compute() -> LifePathResult:
        nonlocal calls
        calls += 1
        return LifePathResult(birth_date=date(1990, 7, 15), life_path=9)

    async def redis_hit(_key: str, _compute_fn: object, _ttl: int) -> LifePathResult:
        return cached

    with patch("app.services.cached_calc.get_or_compute", side_effect=redis_hit):
        result = await get_or_compute_persisted(
            "numerology.life_path",
            {"birth_date": "1990-07-15"},
            compute,
            session=session,
            cache=cache,
        )

    assert result.life_path == 5
    assert calls == 0
    cache.get_by_hash.assert_not_awaited()
    cache.add.assert_not_awaited()


class _AutobeginSession:
    """Mimics SQLAlchemy 2: first execute opens a transaction; a later begin() fails."""

    def __init__(self) -> None:
        self._active = False
        self.begin_calls = 0

    def in_transaction(self) -> bool:
        return self._active

    async def scalar(self, *_args: object, **_kwargs: object) -> None:
        if not self._active:
            self._active = True
        return None

    def begin(self) -> "_Txn":
        if self._active:
            raise InvalidRequestError("A transaction is already begun on this Session.")
        self._active = True
        self.begin_calls += 1
        return _Txn(self)


class _Txn:
    def __init__(self, session: _AutobeginSession) -> None:
        self._session = session

    async def __aenter__(self) -> "_Txn":
        return self

    async def __aexit__(self, *_args: object) -> bool:
        self._session._active = False
        return False


class _SessionBackedCache:
    """Same shape as CalculationCacheRepository: lookup executes SQL on the session."""

    def __init__(self) -> None:
        self.rows: dict[tuple[str, str], CalculationCache] = {}

    async def get_by_hash(
        self,
        session: _AutobeginSession,
        calculation_type: str,
        input_hash: str,
    ) -> CalculationCache | None:
        await session.scalar("select")
        return self.rows.get((calculation_type, input_hash))

    async def add(self, _session: _AutobeginSession, row: CalculationCache) -> CalculationCache:
        self.rows[(row.calculation_type, row.input_hash)] = row
        return row


@pytest.mark.asyncio
async def test_lookup_sql_must_not_precede_begin() -> None:
    cache = _SessionBackedCache()
    session = _AutobeginSession()

    async def compute() -> LifePathResult:
        return LifePathResult(birth_date=date(1990, 7, 15), life_path=5)

    with patch("app.services.cached_calc.get_or_compute", side_effect=_through_compute):
        result = await get_or_compute_persisted(
            "numerology.life_path",
            {"birth_date": "1990-07-15"},
            compute,
            session=session,  # type: ignore[arg-type]
            cache=cache,  # type: ignore[arg-type]
        )

    assert result.life_path == 5
    assert session.begin_calls == 2
    assert session.in_transaction() is False
    assert len(cache.rows) == 1
