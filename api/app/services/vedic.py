# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from sqlalchemy.ext.asyncio import AsyncSession

from app.clients.calc_engine import ICalcEngineClient
from app.db.repositories.protocols import ICalculationCacheRepository
from app.schemas.astrology import PlanetaryPositions
from app.schemas.common import BirthEventRequest
from app.schemas.vedic import DashaTimeline, GunaMilanResult, KundliResult
from app.services.cached_calc import get_or_compute_persisted
from app.services.chart_display import UNKNOWN_TIME_NOTE, grahas_from_positions
from app.services.location import ILocationService, ResolvedMoment, resolve_birth_moment

DASHA_TIME_REQUIRED = (
    "Vimshottari dasha requires a known birth time. An approximate "
    "time can place the Moon in the wrong nakshatra and return the "
    "wrong mahadasha entirely."
)

GUNA_MILAN_TIME_REQUIRED = (
    "Guna Milan requires a known birth time for both people. The eight "
    "kootas are computed from each Moon's nakshatra and sign; an unknown "
    "or midnight time can put the Moon in the wrong nakshatra and silently "
    "mis-score Nadi Dosha."
)


class BirthTimeRequiredError(Exception):
    """A Moon-nakshatra feature cannot be computed without a known birth time."""


class DashaTimeRequiredError(BirthTimeRequiredError):
    """Vimshottari dasha cannot be computed without a known birth time."""


class GunaMilanTimeRequiredError(BirthTimeRequiredError):
    """Ashta Koota cannot be computed without a known birth time for both people."""


class VedicService:
    def __init__(
        self,
        session: AsyncSession,
        calculations: ICalculationCacheRepository,
        calc: ICalcEngineClient,
        locations: ILocationService,
    ) -> None:
        self._session = session
        self._calculations = calculations
        self._calc = calc
        self._locations = locations

    async def kundli(
        self,
        query: BirthEventRequest,
        *,
        resolved: ResolvedMoment | None = None,
    ) -> KundliResult:
        moment = resolved or await resolve_birth_moment(self._locations, query)
        if not moment.time_known or moment.datetime_utc is None:
            return await self._kundli_without_birth_time(query, moment)

        when_utc = moment.datetime_utc

        async def compute() -> KundliResult:
            return await self._calc.get_kundli(
                when_utc,
                moment.latitude,
                moment.longitude,
            )

        kundli = await get_or_compute_persisted(
            "kundli",
            {
                "datetime_utc": when_utc.isoformat(),
                "latitude": moment.latitude,
                "longitude": moment.longitude,
            },
            compute,
            session=self._session,
            cache=self._calculations,
        )
        return KundliResult.model_validate(kundli).model_copy(
            update={"houses_available": True, "note": None}
        )

    async def _kundli_without_birth_time(
        self,
        query: BirthEventRequest,
        resolved: ResolvedMoment,
    ) -> KundliResult:
        when = resolved.instant_for_planets()

        async def compute() -> PlanetaryPositions:
            return await self._calc.get_planetary_positions(
                when,
                resolved.latitude,
                resolved.longitude,
            )

        positions = PlanetaryPositions.model_validate(
            await get_or_compute_persisted(
                "kundli_date_only",
                {
                    "birth_date": query.birth_date.isoformat(),
                    "latitude": resolved.latitude,
                    "longitude": resolved.longitude,
                    "timezone": resolved.timezone,
                },
                compute,
                session=self._session,
                cache=self._calculations,
            )
        )
        return KundliResult(
            lagna=None,
            grahas=grahas_from_positions(positions),
            bhavas=None,
            backend="calc-engine",
            houses_available=False,
            note=UNKNOWN_TIME_NOTE,
        )

    async def dasha(self, query: BirthEventRequest) -> DashaTimeline:
        if query.birth_time_unknown:
            raise DashaTimeRequiredError(DASHA_TIME_REQUIRED)
        resolved = await resolve_birth_moment(self._locations, query)
        when_utc = resolved.datetime_utc
        if when_utc is None:
            raise DashaTimeRequiredError(DASHA_TIME_REQUIRED)

        async def compute() -> DashaTimeline:
            return await self._calc.get_dasha(
                when_utc,
                resolved.latitude,
                resolved.longitude,
            )

        return await get_or_compute_persisted(
            "dasha",
            {
                "datetime_utc": when_utc.isoformat(),
                "latitude": resolved.latitude,
                "longitude": resolved.longitude,
            },
            compute,
            session=self._session,
            cache=self._calculations,
        )

    async def guna_milan(
        self,
        person_a: BirthEventRequest,
        person_b: BirthEventRequest,
    ) -> GunaMilanResult:
        if person_a.birth_time_unknown or person_b.birth_time_unknown:
            raise GunaMilanTimeRequiredError(GUNA_MILAN_TIME_REQUIRED)
        resolved_a = await resolve_birth_moment(self._locations, person_a)
        resolved_b = await resolve_birth_moment(self._locations, person_b)
        if resolved_a.datetime_utc is None or resolved_b.datetime_utc is None:
            raise GunaMilanTimeRequiredError(GUNA_MILAN_TIME_REQUIRED)
        when_a = resolved_a.datetime_utc
        when_b = resolved_b.datetime_utc

        async def compute() -> GunaMilanResult:
            return await self._calc.get_guna_milan(
                when_a,
                resolved_a.latitude,
                resolved_a.longitude,
                when_b,
                resolved_b.latitude,
                resolved_b.longitude,
            )

        return await get_or_compute_persisted(
            "guna_milan",
            {
                "person_a": {
                    "datetime_utc": when_a.isoformat(),
                    "latitude": resolved_a.latitude,
                    "longitude": resolved_a.longitude,
                },
                "person_b": {
                    "datetime_utc": when_b.isoformat(),
                    "latitude": resolved_b.latitude,
                    "longitude": resolved_b.longitude,
                },
            },
            compute,
            session=self._session,
            cache=self._calculations,
        )
