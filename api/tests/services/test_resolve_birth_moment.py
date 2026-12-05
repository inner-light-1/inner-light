from datetime import date, time
from unittest.mock import AsyncMock

import pytest

from app.schemas.common import BirthEventRequest, PlaceInput
from app.services.chart_display import sign_from_longitude
from app.services.location import Coordinates, resolve_birth_moment


class _Locations:
    async def geocode(self, city_name: str, country: str) -> Coordinates:
        assert city_name == "Bengaluru"
        assert country == "India"
        return Coordinates(latitude=12.97, longitude=77.59)

    def get_timezone(self, latitude: float, longitude: float) -> str:
        return "Asia/Kolkata"

    async def search(self, query: str, *, limit: int = 8) -> list[object]:
        return []


@pytest.mark.asyncio
async def test_resolve_geocodes_city_and_converts_to_utc() -> None:
    query = BirthEventRequest(
        birth_date=date(2000, 1, 1),
        birth_time=time(12, 0),
        place=PlaceInput(city="Bengaluru", country="India"),
    )
    resolved = await resolve_birth_moment(_Locations(), query)  # type: ignore[arg-type]
    assert resolved.latitude == 12.97
    assert resolved.timezone == "Asia/Kolkata"
    assert resolved.datetime_utc is not None
    assert resolved.datetime_utc.isoformat() == "2000-01-01T06:30:00+00:00"
    assert resolved.time_known is True


def test_sign_from_longitude() -> None:
    assert sign_from_longitude(0.0) == "Aries"
    assert sign_from_longitude(120.0) == "Leo"
    assert sign_from_longitude(96.0) == "Cancer"


@pytest.mark.asyncio
async def test_unknown_time_does_not_invent_datetime() -> None:
    query = BirthEventRequest(
        birth_date=date(2000, 1, 1),
        birth_time_unknown=True,
        place=PlaceInput(latitude=0.0, longitude=0.0),
    )
    locations = AsyncMock()
    locations.geocode = AsyncMock()
    locations.get_timezone = lambda lat, lon: "UTC"
    resolved = await resolve_birth_moment(locations, query)
    assert resolved.datetime_utc is None
    assert resolved.time_known is False
    assert resolved.instant_for_planets().isoformat() == "2000-01-01T00:00:00+00:00"
    locations.geocode.assert_not_awaited()
