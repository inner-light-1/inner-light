# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""City geocoding (Nominatim) and IANA timezone lookup.

Nominatim is rate-limited (1 req/s). ``geocode`` caches coordinates in Redis
for 30 days. ``get_timezone`` is local (timezonefinder). ``utc_offset`` uses
zoneinfo so historical birth dates get the correct DST offset.

The primary, recommended path is: ``GET /location/search`` → the user picks a
ranked candidate → submit that candidate's ``latitude`` / ``longitude`` on
birth-chart / kundli / panchang. ``geocode({city, country})`` is a
**best-effort fallback** for callers that skip the dropdown. It prefers a
city/town over a district/region when Nominatim returns both, but it cannot
disambiguate two real cities with the same name — search-and-select can.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Protocol, cast
from zoneinfo import ZoneInfo

from geopy.exc import GeocoderServiceError
from geopy.extra.rate_limiter import RateLimiter
from geopy.geocoders import Nominatim
from pydantic import BaseModel, Field
from timezonefinder import TimezoneFinder

from app.cache.redis_cache import get_or_compute, make_cache_key
from app.core.config import get_settings
from app.schemas.common import BirthEventRequest, PlaceInput
from app.schemas.location import LocationCandidate, LocationSearchResult
from app.services.timeutil import to_utc


class Coordinates(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


@dataclass(frozen=True)
class ResolvedMoment:
    """Public birth-moment after geocoding/timezone lookup.

    ``datetime_utc`` is None when the clock time is unknown. Callers that only
    need planetary longitudes (not houses) use ``instant_for_planets``.
    """

    latitude: float
    longitude: float
    timezone: str
    datetime_utc: datetime | None
    birth_date: date

    @property
    def time_known(self) -> bool:
        return self.datetime_utc is not None

    def instant_for_planets(self) -> datetime:
        if self.datetime_utc is not None:
            return self.datetime_utc
        return to_utc(self.birth_date, time(0, 0), self.timezone)


class LocationNotFoundError(Exception):
    """Nominatim returned no match for the city/country query."""


class TimezoneNotFoundError(Exception):
    """No IANA timezone for the given coordinates."""


class _GeoPoint(Protocol):
    latitude: float
    longitude: float


class ILocationService(Protocol):
    async def geocode(self, city_name: str, country: str) -> Coordinates: ...

    def get_timezone(self, latitude: float, longitude: float) -> str: ...

    async def search(self, query: str, *, limit: int = 8) -> list[LocationCandidate]: ...


async def resolve_place(locations: ILocationService, place: PlaceInput) -> Coordinates:
    if place.city is not None and place.country is not None:
        return await locations.geocode(place.city, place.country)
    if place.latitude is None or place.longitude is None:
        raise ValueError("place is missing coordinates")
    return Coordinates(latitude=place.latitude, longitude=place.longitude)


async def resolve_birth_moment(
    locations: ILocationService,
    query: BirthEventRequest,
) -> ResolvedMoment:
    coords = await resolve_place(locations, query.place)
    timezone = locations.get_timezone(coords.latitude, coords.longitude)
    datetime_utc: datetime | None = None
    if not query.birth_time_unknown and query.birth_time is not None:
        datetime_utc = to_utc(query.birth_date, query.birth_time, timezone)
    return ResolvedMoment(
        latitude=coords.latitude,
        longitude=coords.longitude,
        timezone=timezone,
        datetime_utc=datetime_utc,
        birth_date=query.birth_date,
    )


class IGeocoder(Protocol):
    def geocode(self, query: str, *args: object, **kwargs: object) -> object: ...


class ITimezoneFinder(Protocol):
    def timezone_at(self, *, lng: float, lat: float) -> str | None: ...


class LocationService:
    def __init__(
        self,
        geocoder: IGeocoder | None = None,
        timezone_finder: ITimezoneFinder | None = None,
        *,
        cache_ttl_seconds: int | None = None,
        nominatim_user_agent: str | None = None,
    ) -> None:
        settings = get_settings()
        self._cache_ttl = (
            cache_ttl_seconds
            if cache_ttl_seconds is not None
            else settings.geocode_cache_ttl_seconds
        )
        self._search_cache_ttl = settings.location_search_cache_ttl_seconds
        self._nominatim_timeout = settings.nominatim_timeout_seconds
        if geocoder is None:
            nominatim = Nominatim(
                user_agent=nominatim_user_agent or settings.nominatim_user_agent,
                timeout=self._nominatim_timeout,
            )
            self._geocoder = RateLimiter(nominatim.geocode, min_delay_seconds=1.0)
        else:
            self._geocoder = geocoder
        self._timezone_finder = timezone_finder or TimezoneFinder()

    async def geocode(self, city_name: str, country: str) -> Coordinates:
        """Best-effort fallback when the caller did not pick a search candidate.

        Not a substitute for search-and-select. When Nominatim returns several
        hits for the same ``city, country`` string, a city/town is preferred
        over a district or state so a query like ``Anand, India`` does not
        silently resolve to the district centroid.
        """
        city = city_name.strip()
        nation = country.strip()
        key = make_cache_key("geocode", {"city": city.casefold(), "country": nation.casefold()})

        async def lookup() -> Coordinates:
            return await asyncio.to_thread(self._geocode_uncached, city, nation)

        return await get_or_compute(key, lookup, self._cache_ttl)

    def get_timezone(self, latitude: float, longitude: float) -> str:
        name = self._timezone_finder.timezone_at(lng=longitude, lat=latitude)
        if name is None:
            closest = getattr(self._timezone_finder, "closest_timezone_at", None)
            if callable(closest):
                name = closest(lng=longitude, lat=latitude)
        if name is None:
            raise TimezoneNotFoundError(f"no timezone at {latitude}, {longitude}")
        ZoneInfo(name)
        return name

    def _invoke_geocoder(self, query: str, **kwargs: object) -> object:
        method = getattr(self._geocoder, "geocode", self._geocoder)
        if not callable(method):
            raise RuntimeError("geocoder is not callable")
        if kwargs:
            return method(query, **kwargs)
        return method(query)

    def utc_offset(self, timezone_name: str, at: datetime) -> timedelta:
        """UTC offset at ``at``, including DST for historical civil times."""
        tz = ZoneInfo(timezone_name)
        local = at.replace(tzinfo=tz) if at.tzinfo is None else at.astimezone(tz)
        offset = local.utcoffset()
        if offset is None:
            return timedelta(0)
        return offset

    def _geocode_uncached(self, city_name: str, country: str) -> Coordinates:
        query = f"{city_name}, {country}"
        hits = self._nominatim_raw(query, limit=_MAX_SEARCH_CANDIDATES)
        if not hits:
            raise LocationNotFoundError(query)
        location = _prefer_locality(hits)
        point = cast(_GeoPoint, location)
        return Coordinates(latitude=float(point.latitude), longitude=float(point.longitude))

    async def search(self, query: str, *, limit: int = 8) -> list[LocationCandidate]:
        text = query.strip()
        if not _searchable_query(text):
            return []
        capped = max(1, min(limit, _MAX_SEARCH_CANDIDATES))
        key = make_cache_key("geocode_search", {"query": text.casefold(), "limit": capped})

        async def lookup() -> LocationSearchResult:
            try:
                items = await asyncio.wait_for(
                    asyncio.to_thread(self._search_uncached, text, capped),
                    timeout=self._nominatim_timeout,
                )
            except TimeoutError:
                items = []
            return LocationSearchResult(items=items)

        result = await get_or_compute(key, lookup, self._search_cache_ttl)
        return result.items

    def _search_uncached(self, query: str, limit: int) -> list[LocationCandidate]:
        try:
            return self._nominatim_candidates(query, limit)
        except (LocationNotFoundError, GeocoderServiceError, TimeoutError, OSError):
            return []

    def _nominatim_candidates(self, query: str, limit: int) -> list[LocationCandidate]:
        hits = self._nominatim_raw(query, limit)
        return [_candidate_from_location(item) for item in hits[:limit]]

    def _nominatim_raw(self, query: str, limit: int) -> list[object]:
        try:
            try:
                raw = self._invoke_geocoder(
                    query,
                    exactly_one=False,
                    limit=limit,
                    addressdetails=True,
                )
            except TypeError:
                point = self._invoke_geocoder(query)
                raw = [point] if point is not None else []
        except (GeocoderServiceError, TimeoutError, OSError):
            return []
        if not raw:
            return []
        if not isinstance(raw, list | tuple):
            raw = [raw]
        return [item for item in raw if item is not None]


_MAX_SEARCH_QUERY_CHARS = 100
_MAX_SEARCH_CANDIDATES = 8
_LOCALITY_TYPES = frozenset(
    {"city", "town", "village", "hamlet", "suburb", "neighbourhood", "quarter"}
)
_REGION_TYPES = frozenset({"state", "region", "country", "continent"})


def _searchable_query(text: str) -> bool:
    """Skip Nominatim for empty, huge, or control-character queries."""
    if not text or len(text) > _MAX_SEARCH_QUERY_CHARS:
        return False
    if any(ord(ch) < 32 for ch in text):
        return False
    return any(ch.isalpha() for ch in text)


def _address_dict(location: object) -> dict[str, object]:
    raw = getattr(location, "raw", {}) or {}
    if not isinstance(raw, dict):
        return {}
    address = raw.get("address", {})
    return address if isinstance(address, dict) else {}


def _nominatim_place_kind(location: object) -> str:
    raw = getattr(location, "raw", {}) or {}
    if not isinstance(raw, dict):
        return ""
    addresstype = raw.get("addresstype") or raw.get("type") or ""
    return str(addresstype).casefold()


def _place_specificity(location: object, index: int) -> tuple[int, int, int]:
    """Lower tuple sorts first: locality, then smaller place_rank, then Nominatim order."""
    kind = _nominatim_place_kind(location)
    if kind in _LOCALITY_TYPES:
        bucket = 0
    elif kind in _REGION_TYPES:
        bucket = 2
    else:
        bucket = 1
    raw = getattr(location, "raw", {}) or {}
    place_rank = 0
    if isinstance(raw, dict) and raw.get("place_rank") is not None:
        try:
            place_rank = int(raw["place_rank"])
        except (TypeError, ValueError):
            place_rank = 0
    return (bucket, -place_rank, index)


def _prefer_locality(hits: list[object]) -> object:
    ranked = sorted(enumerate(hits), key=lambda item: _place_specificity(item[1], item[0]))
    return ranked[0][1]


def _candidate_from_location(location: object) -> LocationCandidate:
    point = cast(_GeoPoint, location)
    latitude = float(point.latitude)
    longitude = float(point.longitude)
    raw = getattr(location, "raw", {}) or {}
    address = _address_dict(location)
    city = str(
        address.get("city")
        or address.get("town")
        or address.get("village")
        or address.get("hamlet")
        or address.get("suburb")
        or ""
    )
    region_raw = address.get("state") or address.get("region")
    region = str(region_raw).strip() if region_raw else None
    if region == "":
        region = None
    country = str(address.get("country") or "")
    display = getattr(location, "address", None)
    if display is None and isinstance(raw, dict):
        display = raw.get("display_name")
    display_name = str(display) if display else None
    if not city and display_name:
        city = display_name.split(",")[0].strip()
    return LocationCandidate(
        city=city or "Unknown",
        region=region,
        country=country or "Unknown",
        latitude=latitude,
        longitude=longitude,
        display_name=display_name,
    )


_service: LocationService | None = None


def get_location_service() -> LocationService:
    global _service
    if _service is None:
        _service = LocationService()
    return _service


def utc_offset(timezone_name: str, at: datetime) -> timedelta:
    return get_location_service().utc_offset(timezone_name, at)
