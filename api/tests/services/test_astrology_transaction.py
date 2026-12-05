from datetime import date, time
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import uuid4

import pytest

from app.db.models import BirthChart, BirthProfile, User
from app.schemas.astrology import NatalChartResult
from app.schemas.common import BirthProfileCreate
from app.services.astrology import AstrologyService, UserNotFoundError
from tests.conftest import FakeCalcEngine, FakeLocationService


async def _through_cache(_key: str, compute_fn: object, _ttl: int) -> object:
    result = compute_fn()  # type: ignore[operator]
    if hasattr(result, "__await__"):
        return await result  # type: ignore[misc]
    return result


class _Begin:
    async def __aenter__(self) -> None:
        return None

    async def __aexit__(self, *args: object) -> None:
        return None


def _begin_session() -> MagicMock:
    session = MagicMock()
    session.begin.return_value = _Begin()
    session.flush = AsyncMock()
    session.commit = AsyncMock()
    return session


def _repos(user: User | None) -> tuple[AsyncMock, AsyncMock, AsyncMock, AsyncMock]:
    users = AsyncMock()
    users.get_by_id = AsyncMock(return_value=user)
    profiles = AsyncMock()
    charts = AsyncMock()
    calculations = AsyncMock()
    calculations.get_by_hash = AsyncMock(return_value=None)

    async def add_profile(_session: object, profile: BirthProfile) -> BirthProfile:
        return profile

    async def add_chart(_session: object, chart: BirthChart) -> BirthChart:
        return chart

    async def add_cache(_session: object, row: object) -> object:
        return row

    profiles.add = AsyncMock(side_effect=add_profile)
    charts.add = AsyncMock(side_effect=add_chart)
    calculations.add = AsyncMock(side_effect=add_cache)
    return users, profiles, charts, calculations


@pytest.mark.asyncio
async def test_create_profile_uses_explicit_transaction() -> None:
    session = _begin_session()
    user = User(email="native@example.com")
    users, profiles, charts, calculations = _repos(user)
    service = AstrologyService(
        session, users, profiles, charts, FakeCalcEngine(), calculations, FakeLocationService()
    )
    body = BirthProfileCreate(
        user_id=user.id,
        date=date(2000, 1, 1),
        time=time(12, 0),
        timezone="UTC",
        latitude=0.0,
        longitude=0.0,
        house_system="P",
    )

    with (
        patch("app.services.astrology.enqueue_chart_generation"),
        patch("app.services.cached_calc.get_or_compute", side_effect=_through_cache),
    ):
        await service.create_profile_with_natal_chart(body)

    session.begin.assert_called()
    session.commit.assert_not_called()
    users.get_by_id.assert_awaited_once_with(session, user.id)
    assert profiles.add.await_count == 1
    assert charts.add.await_count == 1
    assert profiles.add.await_args.args[0] is session
    assert charts.add.await_args.args[0] is session


@pytest.mark.asyncio
async def test_create_profile_computes_chart_before_writing() -> None:
    session = _begin_session()
    user = User(email="native@example.com")
    users, profiles, charts, calculations = _repos(user)
    calc = MagicMock(wraps=FakeCalcEngine())
    calc.get_natal_chart = AsyncMock(side_effect=FakeCalcEngine().get_natal_chart)
    service = AstrologyService(
        session,
        users,
        profiles,
        charts,
        calc,
        calculations,
        FakeLocationService(),
    )
    body = BirthProfileCreate(
        user_id=user.id,
        date=date(2000, 1, 1),
        time=time(12, 0),
        timezone="UTC",
        latitude=1.0,
        longitude=2.0,
    )

    with (
        patch("app.services.astrology.enqueue_chart_generation"),
        patch("app.services.cached_calc.get_or_compute", side_effect=_through_cache),
    ):
        result = await service.create_profile_with_natal_chart(body)

    calc.get_natal_chart.assert_awaited_once()
    assert result.charts[0].system == "western"
    assert result.vedic_status == "pending"
    assert NatalChartResult.model_validate(result.charts[0].result_json).backend == "fake"


@pytest.mark.asyncio
async def test_create_profile_requires_existing_user() -> None:
    session = _begin_session()
    users, profiles, charts, calculations = _repos(None)
    service = AstrologyService(
        session, users, profiles, charts, FakeCalcEngine(), calculations, FakeLocationService()
    )
    body = BirthProfileCreate(
        user_id=uuid4(),
        date=date(2000, 1, 1),
        time=time(12, 0),
        timezone="UTC",
        latitude=0.0,
        longitude=0.0,
    )
    with (
        pytest.raises(UserNotFoundError),
        patch("app.services.astrology.enqueue_chart_generation"),
        patch("app.services.cached_calc.get_or_compute", side_effect=_through_cache),
    ):
        await service.create_profile_with_natal_chart(body)
    profiles.add.assert_not_awaited()
    charts.add.assert_not_awaited()
