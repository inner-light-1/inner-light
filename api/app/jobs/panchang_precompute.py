# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Nightly panchang precompute. RQ job on the default queue.

Geocoding, calc-engine HTTP, and ``panchang_daily`` writes go through
``LocationService``, ``CalcEngineClient``, and ``PanchangDailyRepository``.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Sequence
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from app.clients.calc_engine import CalcEngineClient, ICalcEngineClient
from app.core.config import get_settings
from app.db.repositories import CalculationCacheRepository, PanchangDailyRepository
from app.db.session import get_session_factory
from app.services.location import LocationNotFoundError, LocationService, TimezoneNotFoundError
from app.services.panchang import PanchangService

logger = logging.getLogger(__name__)

City = tuple[str, str]


def precompute_panchang(cities: Sequence[Sequence[str]]) -> None:
    asyncio.run(run_panchang_precompute(cities))


async def run_panchang_precompute(
    cities: Sequence[Sequence[str]],
    *,
    location: LocationService | None = None,
    calc: ICalcEngineClient | None = None,
    panchang: PanchangService | None = None,
    now: datetime | None = None,
) -> None:
    owns_client = calc is None
    client: ICalcEngineClient = calc or CalcEngineClient.from_settings()
    try:
        if panchang is not None:
            await _precompute_with_service(
                cities,
                location or LocationService(),
                client,
                panchang,
                now,
            )
            return
        factory = get_session_factory()
        async with factory() as session:
            service = PanchangService(
                session,
                PanchangDailyRepository(),
                CalculationCacheRepository(),
                client,
                location or LocationService(),
            )
            await _precompute_with_service(
                cities,
                location or LocationService(),
                client,
                service,
                now,
            )
    finally:
        if owns_client:
            await client.aclose()


async def _precompute_with_service(
    cities: Sequence[Sequence[str]],
    location: LocationService,
    calc: ICalcEngineClient,
    panchang: PanchangService,
    now: datetime | None,
) -> None:
    instant = now or datetime.now(UTC)
    version = get_settings().calculation_version
    for city_name, country in _normalize_cities(cities):
        try:
            coords = await location.geocode(city_name, country)
            timezone = location.get_timezone(coords.latitude, coords.longitude)
            today = instant.astimezone(ZoneInfo(timezone)).date()
            for civil_date in (today, today + timedelta(days=1)):
                result = await calc.get_panchang(
                    civil_date,
                    coords.latitude,
                    coords.longitude,
                    timezone,
                )
                await panchang.upsert_result(
                    civil_date,
                    coords.latitude,
                    coords.longitude,
                    timezone,
                    result,
                )
            logger.info(
                "precomputed panchang city=%s country=%s tz=%s dates=%s,%s version=%s",
                city_name,
                country,
                timezone,
                today,
                today + timedelta(days=1),
                version,
            )
        except (LocationNotFoundError, TimezoneNotFoundError):
            logger.exception("skipping panchang precompute for %s, %s", city_name, country)
        except Exception:
            logger.exception("panchang precompute failed for %s, %s", city_name, country)


def _normalize_cities(cities: Sequence[Sequence[str]]) -> list[City]:
    return [(str(city[0]), str(city[1])) for city in cities]
