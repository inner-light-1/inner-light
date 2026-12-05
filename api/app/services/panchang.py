# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date, datetime
from zoneinfo import ZoneInfo

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.clients.calc_engine import ICalcEngineClient
from app.core.config import get_settings
from app.db.models import PanchangDaily
from app.db.repositories.protocols import ICalculationCacheRepository, IPanchangDailyRepository
from app.schemas.common import PlaceInput
from app.schemas.panchang import ChoghadiyaPeriod, MoonVisibilityResult, PanchangResult
from app.services.cached_calc import get_or_compute_persisted
from app.services.ephemeris_bounds import require_panchang_civil_sun, require_panchang_date
from app.services.location import ILocationService, resolve_place


class PanchangService:
    def __init__(
        self,
        session: AsyncSession,
        panchang: IPanchangDailyRepository,
        calculations: ICalculationCacheRepository,
        calc: ICalcEngineClient,
        locations: ILocationService,
    ) -> None:
        self._session = session
        self._panchang = panchang
        self._calculations = calculations
        self._calc = calc
        self._locations = locations
        self._calculation_version = get_settings().calculation_version

    async def get_panchang(
        self,
        civil_date: date | None,
        place: PlaceInput,
    ) -> PanchangResult:
        coords = await resolve_place(self._locations, place)
        timezone = self._locations.get_timezone(coords.latitude, coords.longitude)
        when = require_panchang_date(civil_date or datetime.now(ZoneInfo(timezone)).date())
        require_panchang_civil_sun(when, coords.latitude)
        return await self._panchang_at(when, coords.latitude, coords.longitude, timezone)

    async def get_choghadiya(
        self,
        civil_date: date | None,
        place: PlaceInput,
    ) -> list[ChoghadiyaPeriod]:
        return (await self.get_panchang(civil_date, place)).choghadiya

    async def get_moon_visibility(
        self,
        civil_date: date | None,
        place: PlaceInput,
    ) -> MoonVisibilityResult:
        coords = await resolve_place(self._locations, place)
        timezone = self._locations.get_timezone(coords.latitude, coords.longitude)
        when = require_panchang_date(civil_date or datetime.now(ZoneInfo(timezone)).date())
        require_panchang_civil_sun(when, coords.latitude)

        async def compute() -> MoonVisibilityResult:
            return await self._calc.get_moon_visibility(
                when,
                coords.latitude,
                coords.longitude,
                timezone,
            )

        return MoonVisibilityResult.model_validate(
            await get_or_compute_persisted(
                "moon_visibility",
                {
                    "date": when.isoformat(),
                    "latitude": coords.latitude,
                    "longitude": coords.longitude,
                    "timezone": timezone,
                },
                compute,
                session=self._session,
                cache=self._calculations,
            )
        )

    async def _panchang_at(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult:
        async def compute() -> PanchangResult:
            async with self._session.begin():
                stored = await self._panchang.get_by_location_date(
                    self._session,
                    civil_date,
                    latitude,
                    longitude,
                    timezone,
                )
                if stored is not None:
                    return PanchangResult.model_validate(stored.result_json)
            result = await self._calc.get_panchang(civil_date, latitude, longitude, timezone)
            await self._store(civil_date, latitude, longitude, timezone, result)
            return result

        return PanchangResult.model_validate(
            await get_or_compute_persisted(
                "panchang",
                {
                    "date": civil_date.isoformat(),
                    "latitude": latitude,
                    "longitude": longitude,
                    "timezone": timezone,
                },
                compute,
                session=self._session,
                cache=self._calculations,
            )
        )

    async def _store(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
        result: PanchangResult,
    ) -> None:
        try:
            await self.upsert_result(civil_date, latitude, longitude, timezone, result)
        except IntegrityError:
            return

    async def upsert_result(
        self,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
        result: PanchangResult,
    ) -> None:
        async with self._session.begin():
            await self._panchang.upsert(
                self._session,
                PanchangDaily(
                    date=civil_date,
                    latitude=latitude,
                    longitude=longitude,
                    timezone=timezone,
                    result_json=result.model_dump(mode="json"),
                    calculation_version=self._calculation_version,
                ),
            )
