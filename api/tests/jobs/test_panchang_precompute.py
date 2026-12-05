from datetime import UTC, date, datetime, timedelta
from unittest.mock import AsyncMock, MagicMock
from zoneinfo import ZoneInfo

import pytest

from app.jobs.panchang_precompute import run_panchang_precompute
from app.schemas.panchang import PanchangResult
from app.services.location import Coordinates, LocationNotFoundError
from tests.conftest import FakeCalcEngine


class _FakeLocation:
    def __init__(self) -> None:
        self.geocode_calls: list[tuple[str, str]] = []

    async def geocode(self, city_name: str, country: str) -> Coordinates:
        self.geocode_calls.append((city_name, country))
        if city_name == "Narnia":
            raise LocationNotFoundError
        return Coordinates(latitude=19.076, longitude=72.8777)

    def get_timezone(self, latitude: float, longitude: float) -> str:
        return "Asia/Kolkata"


@pytest.mark.asyncio
async def test_precompute_geocodes_and_upserts_today_and_tomorrow() -> None:
    location = _FakeLocation()
    calc = FakeCalcEngine()
    calc.get_panchang = AsyncMock(side_effect=FakeCalcEngine().get_panchang)  # type: ignore[method-assign]
    panchang = MagicMock()
    panchang.upsert_result = AsyncMock()
    now = datetime(2026, 9, 7, 12, 0, tzinfo=UTC)

    await run_panchang_precompute(
        [("Mumbai", "India")],
        location=location,  # type: ignore[arg-type]
        calc=calc,
        panchang=panchang,
        now=now,
    )

    today = now.astimezone(ZoneInfo("Asia/Kolkata")).date()
    tomorrow = today + timedelta(days=1)
    assert location.geocode_calls == [("Mumbai", "India")]
    assert calc.get_panchang.await_count == 2
    dates = [call.args[0] for call in calc.get_panchang.await_args_list]
    assert dates == [today, tomorrow]
    for call in calc.get_panchang.await_args_list:
        assert call.args[1:] == (19.076, 72.8777, "Asia/Kolkata")
    assert panchang.upsert_result.await_count == 2
    first_result = panchang.upsert_result.await_args_list[0].args[4]
    assert isinstance(first_result, PanchangResult)
    assert panchang.upsert_result.await_args_list[0].args[0] == today
    assert panchang.upsert_result.await_args_list[1].args[0] == tomorrow


@pytest.mark.asyncio
async def test_precompute_skips_unknown_city_and_continues() -> None:
    location = _FakeLocation()
    calc = FakeCalcEngine()
    calc.get_panchang = AsyncMock(side_effect=FakeCalcEngine().get_panchang)  # type: ignore[method-assign]
    panchang = MagicMock()
    panchang.upsert_result = AsyncMock()

    await run_panchang_precompute(
        [("Narnia", "Nowhere"), ("Mumbai", "India")],
        location=location,  # type: ignore[arg-type]
        calc=calc,
        panchang=panchang,
        now=datetime(2026, 9, 7, 12, 0, tzinfo=UTC),
    )

    assert calc.get_panchang.await_count == 2
    assert panchang.upsert_result.await_count == 2


def test_civil_dates_use_city_timezone_not_utc() -> None:
    """Late UTC can still be the previous civil date in US timezones."""
    now = datetime(2026, 9, 8, 2, 0, tzinfo=UTC)
    assert now.date() == date(2026, 9, 8)
    assert now.astimezone(ZoneInfo("America/New_York")).date() == date(2026, 9, 7)
