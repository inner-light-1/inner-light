import logging
from datetime import date, time
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import uuid4

import pytest
from sqlalchemy import UniqueConstraint
from sqlalchemy.exc import IntegrityError

from app.clients.calc_engine import CalcEngineError
from app.db.models import (
    CHART_SYSTEM_VEDIC,
    VEDIC_STATUS_FAILED,
    VEDIC_STATUS_PENDING,
    BirthChart,
    BirthProfile,
)
from app.jobs.charts import _generate_chart
from app.services.astrology import AstrologyService
from tests.conftest import FakeCalcEngine, FakeLocationService


class _Begin:
    async def __aenter__(self) -> None:
        return None

    async def __aexit__(self, *args: object) -> bool:
        return False


class _Session:
    def begin(self) -> _Begin:
        return _Begin()

    async def __aenter__(self) -> "_Session":
        return self

    async def __aexit__(self, *args: object) -> bool:
        return False


class _Factory:
    def __call__(self) -> _Session:
        return _Session()


def test_birth_chart_unique_profile_and_system() -> None:
    uniques = [
        constraint
        for constraint in BirthChart.__table__.constraints
        if isinstance(constraint, UniqueConstraint)
    ]
    assert len(uniques) == 1
    constraint = uniques[0]
    assert constraint.name == "uq_birth_charts_profile_id_system"
    assert list(constraint.columns.keys()) == ["profile_id", "system"]


def _profile() -> MagicMock:
    profile = MagicMock()
    profile.date = date(2000, 1, 1)
    profile.time = time(12, 0)
    profile.timezone = "UTC"
    profile.latitude = 0.0
    profile.longitude = 0.0
    return profile


@pytest.mark.asyncio
async def test_generate_chart_skips_when_unique_constraint_conflicts() -> None:
    profile_id = uuid4()
    profiles = AsyncMock()
    profiles.get_by_id = AsyncMock(return_value=_profile())
    charts = AsyncMock()
    charts.get_by_profile_and_system = AsyncMock(return_value=None)
    charts.add = AsyncMock(side_effect=IntegrityError("INSERT", {}, Exception("unique")))
    client = AsyncMock()
    client.aclose = AsyncMock()

    with (
        patch("app.jobs.charts.CalcEngineClient.from_settings", return_value=client),
        patch("app.jobs.charts.BirthProfileRepository", return_value=profiles),
        patch("app.jobs.charts.BirthChartRepository", return_value=charts),
        patch("app.jobs.charts.get_session_factory", return_value=_Factory()),
        patch("app.jobs.charts._compute_payload", AsyncMock(return_value={"backend": "fake"})),
    ):
        await _generate_chart(profile_id, CHART_SYSTEM_VEDIC)

    charts.add.assert_awaited_once()
    client.aclose.assert_awaited_once()


@pytest.mark.asyncio
async def test_generate_chart_skips_when_row_already_exists() -> None:
    profile_id = uuid4()
    profiles = AsyncMock()
    profiles.get_by_id = AsyncMock(return_value=_profile())
    charts = AsyncMock()
    charts.get_by_profile_and_system = AsyncMock(return_value=object())
    charts.add = AsyncMock()
    client = AsyncMock()
    client.aclose = AsyncMock()
    compute = AsyncMock()

    with (
        patch("app.jobs.charts.CalcEngineClient.from_settings", return_value=client),
        patch("app.jobs.charts.BirthProfileRepository", return_value=profiles),
        patch("app.jobs.charts.BirthChartRepository", return_value=charts),
        patch("app.jobs.charts.get_session_factory", return_value=_Factory()),
        patch("app.jobs.charts._compute_payload", compute),
    ):
        await _generate_chart(profile_id, CHART_SYSTEM_VEDIC)

    compute.assert_not_awaited()
    charts.add.assert_not_awaited()
    client.aclose.assert_awaited_once()


async def _invoke_compute(_key: str, compute_fn: object, _ttl: int) -> object:
    result = compute_fn()  # type: ignore[operator]
    if hasattr(result, "__await__"):
        return await result  # type: ignore[misc]
    return result


@pytest.mark.asyncio
async def test_vedic_job_failure_is_visible_as_failed_on_profile_get(
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Calc-engine errors must set vedic_status=failed; GET must not stay silent."""
    profile_id = uuid4()
    profile = BirthProfile(
        id=profile_id,
        user_id=uuid4(),
        date=date(2000, 1, 1),
        time=time(12, 0),
        timezone="UTC",
        latitude=0.0,
        longitude=0.0,
        vedic_status=VEDIC_STATUS_PENDING,
    )
    profiles = AsyncMock()
    profiles.get_by_id = AsyncMock(return_value=profile)
    charts = AsyncMock()
    charts.get_by_profile_and_system = AsyncMock(return_value=None)
    charts.list_by_profile = AsyncMock(return_value=[])
    charts.add = AsyncMock()
    client = AsyncMock()
    client.get_kundli = AsyncMock(
        side_effect=CalcEngineError(503, "calc-engine is temporarily unavailable", retryable=True)
    )
    client.aclose = AsyncMock()

    with (
        caplog.at_level(logging.ERROR),
        patch("app.jobs.charts.CalcEngineClient.from_settings", return_value=client),
        patch("app.jobs.charts.BirthProfileRepository", return_value=profiles),
        patch("app.jobs.charts.BirthChartRepository", return_value=charts),
        patch("app.jobs.charts.get_session_factory", return_value=_Factory()),
        patch("app.jobs.charts.get_or_compute", side_effect=_invoke_compute),
        pytest.raises(CalcEngineError, match="temporarily unavailable"),
    ):
        await _generate_chart(profile_id, CHART_SYSTEM_VEDIC)

    assert profile.vedic_status == VEDIC_STATUS_FAILED
    assert "vedic chart generation failed" in caplog.text
    charts.add.assert_not_awaited()
    client.aclose.assert_awaited_once()

    session = MagicMock()
    session.begin.return_value = _Begin()
    fetched = await AstrologyService(
        session,
        AsyncMock(),
        profiles,
        charts,
        FakeCalcEngine(),
        AsyncMock(),
        FakeLocationService(),
    ).get_profile(profile_id)
    assert fetched.vedic_status == "failed"
    assert fetched.charts == []
