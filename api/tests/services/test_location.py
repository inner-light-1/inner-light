from datetime import datetime, timedelta
from unittest.mock import patch
from zoneinfo import ZoneInfo

import pytest

from app.services.location import (
    Coordinates,
    LocationNotFoundError,
    LocationService,
    TimezoneNotFoundError,
    utc_offset,
)


class _Point:
    def __init__(self, latitude: float, longitude: float) -> None:
        self.latitude = latitude
        self.longitude = longitude


class _NominatimHit:
    def __init__(
        self,
        latitude: float,
        longitude: float,
        *,
        city: str,
        state: str,
        country: str,
        addresstype: str,
        place_rank: int,
        display_name: str,
        address_city_key: str | None = "city",
    ) -> None:
        self.latitude = latitude
        self.longitude = longitude
        self.address = display_name
        address: dict[str, str] = {"state": state, "country": country}
        if address_city_key is not None:
            address[address_city_key] = city
        self.raw = {
            "display_name": display_name,
            "addresstype": addresstype,
            "type": addresstype,
            "place_rank": place_rank,
            "address": address,
        }


class _FakeGeocoder:
    def __init__(self, point: _Point | None, calls: list[str]) -> None:
        self._point = point
        self.calls = calls

    def geocode(self, query: str) -> _Point | None:
        self.calls.append(query)
        return self._point


class _ListGeocoder:
    def __init__(self, hits: list[_NominatimHit], calls: list[str]) -> None:
        self._hits = hits
        self.calls = calls

    def geocode(self, query: str, *args: object, **kwargs: object) -> list[_NominatimHit]:
        self.calls.append(query)
        return list(self._hits)


class _FakeFinder:
    def __init__(self, name: str | None) -> None:
        self._name = name

    def timezone_at(self, *, lng: float, lat: float) -> str | None:
        return self._name

    def closest_timezone_at(self, *, lng: float, lat: float) -> str | None:
        return self._name


@pytest.mark.asyncio
async def test_geocode_uses_nominatim_query_and_returns_coordinates() -> None:
    calls: list[str] = []
    geocoder = _FakeGeocoder(_Point(12.9716, 77.5946), calls)
    service = LocationService(geocoder=geocoder, timezone_finder=_FakeFinder("Asia/Kolkata"))

    async def through(_key: str, compute_fn: object, ttl_seconds: int) -> Coordinates:
        assert ttl_seconds == 30 * 24 * 60 * 60
        result = compute_fn()  # type: ignore[operator]
        return await result

    with patch("app.services.location.get_or_compute", side_effect=through):
        coords = await service.geocode("Bengaluru", "India")

    assert coords == Coordinates(latitude=12.9716, longitude=77.5946)
    assert calls == ["Bengaluru, India"]


@pytest.mark.asyncio
async def test_geocode_cache_hit_skips_nominatim() -> None:
    calls: list[str] = []
    geocoder = _FakeGeocoder(_Point(0.0, 0.0), calls)
    service = LocationService(geocoder=geocoder, timezone_finder=_FakeFinder("UTC"))
    cached = Coordinates(latitude=40.7128, longitude=-74.006)

    async def hit(_key: str, _compute_fn: object, _ttl_seconds: int) -> Coordinates:
        return cached

    with patch("app.services.location.get_or_compute", side_effect=hit):
        coords = await service.geocode("New York", "USA")

    assert coords == cached
    assert calls == []


@pytest.mark.asyncio
async def test_geocode_raises_when_unknown() -> None:
    service = LocationService(
        geocoder=_FakeGeocoder(None, []),
        timezone_finder=_FakeFinder("UTC"),
    )

    async def through(_key: str, compute_fn: object, _ttl_seconds: int) -> Coordinates:
        result = compute_fn()  # type: ignore[operator]
        return await result

    with (
        patch("app.services.location.get_or_compute", side_effect=through),
        pytest.raises(LocationNotFoundError),
    ):
        await service.geocode("Narnia", "Nowhere")


def test_get_timezone_returns_iana_name() -> None:
    service = LocationService(
        geocoder=_FakeGeocoder(None, []),
        timezone_finder=_FakeFinder("America/New_York"),
    )
    assert service.get_timezone(40.7128, -74.006) == "America/New_York"


def test_get_timezone_raises_when_unknown() -> None:
    service = LocationService(
        geocoder=_FakeGeocoder(None, []),
        timezone_finder=_FakeFinder(None),
    )
    with pytest.raises(TimezoneNotFoundError):
        service.get_timezone(0.0, 0.0)


def test_utc_offset_handles_dst() -> None:
    winter = datetime(2024, 1, 15, 12, 0)
    summer = datetime(2024, 7, 15, 12, 0)
    assert utc_offset("America/New_York", winter) == timedelta(hours=-5)
    assert utc_offset("America/New_York", summer) == timedelta(hours=-4)


def test_utc_offset_historical_birth_date() -> None:
    before = datetime(2020, 3, 7, 12, 0)
    after = datetime(2020, 3, 9, 12, 0)
    assert utc_offset("America/New_York", before) == timedelta(hours=-5)
    assert utc_offset("America/New_York", after) == timedelta(hours=-4)


@pytest.mark.asyncio
async def test_search_returns_nominatim_candidate_fields() -> None:
    calls: list[str] = []
    hits = [
        _NominatimHit(
            12.97,
            77.59,
            city="Bengaluru",
            state="Karnataka",
            country="India",
            addresstype="city",
            place_rank=16,
            display_name="Bengaluru, Karnataka, India",
        )
    ]
    service = LocationService(
        geocoder=_ListGeocoder(hits, calls),
        timezone_finder=_FakeFinder("Asia/Kolkata"),
    )

    async def through(_key: str, compute_fn: object, ttl_seconds: int) -> object:
        result = compute_fn()  # type: ignore[operator]
        return await result

    with patch("app.services.location.get_or_compute", side_effect=through):
        found = await service.search("Bengaluru, India")

    assert len(found) == 1
    assert found[0].city == "Bengaluru"
    assert found[0].region == "Karnataka"
    assert found[0].country == "India"
    assert found[0].latitude == 12.97
    assert found[0].display_name == "Bengaluru, Karnataka, India"
    assert calls == ["Bengaluru, India"]


@pytest.mark.asyncio
async def test_search_skips_control_character_queries() -> None:
    calls: list[str] = []
    geocoder = _FakeGeocoder(_Point(1.0, 2.0), calls)
    service = LocationService(geocoder=geocoder, timezone_finder=_FakeFinder("UTC"))
    found = await service.search("Z\r-a")
    assert found == []
    assert calls == []


def test_timezonefinder_new_york_offline() -> None:
    from timezonefinder import TimezoneFinder

    service = LocationService(
        geocoder=_FakeGeocoder(None, []),
        timezone_finder=TimezoneFinder(),
    )
    assert service.get_timezone(40.7128, -74.006) == "America/New_York"
    ZoneInfo("America/New_York")


_ANAND_HITS = [
    _NominatimHit(
        22.4739858,
        72.7361779,
        city="Anand",
        state="Gujarat",
        country="India",
        addresstype="state_district",
        place_rank=10,
        display_name="Anand, Gujarat, India",
        address_city_key=None,
    ),
    _NominatimHit(
        22.5586555,
        72.9627227,
        city="Anand",
        state="Gujarat",
        country="India",
        addresstype="city",
        place_rank=16,
        display_name="Anand, Anand City Taluka, Anand, Gujarat, 388001, India",
    ),
    _NominatimHit(
        27.1,
        94.6,
        city="Anand Nagar",
        state="Assam",
        country="India",
        addresstype="suburb",
        place_rank=20,
        display_name="Anand Nagar, Assam, India",
        address_city_key="suburb",
    ),
    _NominatimHit(
        31.23,
        76.50,
        city="Anandpur",
        state="Punjab",
        country="India",
        addresstype="town",
        place_rank=18,
        display_name="Anandpur, Punjab, India",
        address_city_key="town",
    ),
]


@pytest.mark.asyncio
async def test_search_anand_returns_distinct_indian_regions() -> None:
    calls: list[str] = []
    service = LocationService(
        geocoder=_ListGeocoder(_ANAND_HITS, calls),
        timezone_finder=_FakeFinder("Asia/Kolkata"),
    )

    async def through(_key: str, compute_fn: object, ttl_seconds: int) -> object:
        result = compute_fn()  # type: ignore[operator]
        return await result

    with patch("app.services.location.get_or_compute", side_effect=through):
        found = await service.search("Anand")

    india = [item for item in found if item.country == "India"]
    assert len(india) >= 3
    assert all(item.region for item in india)
    assert {item.region for item in india} >= {"Gujarat", "Assam", "Punjab"}
    assert all(item.display_name for item in india)
    assert all(item.city for item in india)
    assert calls == ["Anand"]


@pytest.mark.asyncio
async def test_geocode_prefers_city_over_district() -> None:
    calls: list[str] = []
    service = LocationService(
        geocoder=_ListGeocoder(_ANAND_HITS[:2], calls),
        timezone_finder=_FakeFinder("Asia/Kolkata"),
    )

    async def through(_key: str, compute_fn: object, ttl_seconds: int) -> Coordinates:
        result = compute_fn()  # type: ignore[operator]
        return await result

    with patch("app.services.location.get_or_compute", side_effect=through):
        coords = await service.geocode("Anand", "India")

    assert coords == Coordinates(latitude=22.5586555, longitude=72.9627227)
    assert calls == ["Anand, India"]
