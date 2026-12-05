# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

import logging
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.clients.calc_engine import ICalcEngineClient
from app.core.config import get_settings
from app.db.models import (
    CHART_SYSTEM_VEDIC,
    CHART_SYSTEM_WESTERN,
    VEDIC_STATUS_FAILED,
    VEDIC_STATUS_PENDING,
    VEDIC_STATUSES,
    BirthChart,
    BirthProfile,
)
from app.db.repositories.protocols import (
    IBirthChartRepository,
    IBirthProfileRepository,
    ICalculationCacheRepository,
    IUserRepository,
)
from app.jobs.charts import enqueue_chart_generation
from app.schemas.astrology import (
    AspectHit,
    NatalChartResult,
    PlanetaryPositions,
    SynastryRequest,
    SynastryResult,
    WesternChartQuery,
)
from app.schemas.common import (
    BirthChartRead,
    BirthEventRequest,
    BirthProfileCreate,
    BirthProfileRead,
)
from app.services.cached_calc import get_or_compute_persisted
from app.services.chart_display import (
    POSITIONS_UNKNOWN_TIME_NOTE,
    UNKNOWN_TIME_NOTE,
    planets_from_positions,
)
from app.services.location import ILocationService, ResolvedMoment, resolve_birth_moment
from app.services.timeutil import to_utc

logger = logging.getLogger(__name__)

_HOUSE_POINT_NAMES = frozenset(
    {
        "asc",
        "mc",
        "dsc",
        "ic",
        "ascendant",
        "midheaven",
        "descendant",
        "imum_coeli",
        "imum coeli",
    }
)


class UserNotFoundError(Exception):
    """No users row for the given user_id."""


class ProfileNotFoundError(Exception):
    """No birth_profiles row for the given profile_id."""


class AstrologyService:
    def __init__(
        self,
        session: AsyncSession,
        users: IUserRepository,
        profiles: IBirthProfileRepository,
        charts: IBirthChartRepository,
        calc: ICalcEngineClient,
        calculations: ICalculationCacheRepository,
        locations: ILocationService,
    ) -> None:
        self._session = session
        self._users = users
        self._profiles = profiles
        self._charts = charts
        self._calc = calc
        self._calculations = calculations
        self._locations = locations
        self._calculation_version = get_settings().calculation_version

    async def planetary_positions(self, query: BirthEventRequest) -> PlanetaryPositions:
        resolved = await resolve_birth_moment(self._locations, query)
        when = resolved.instant_for_planets()

        async def compute() -> PlanetaryPositions:
            return await self._calc.get_planetary_positions(
                when,
                resolved.latitude,
                resolved.longitude,
            )

        positions = PlanetaryPositions.model_validate(
            await get_or_compute_persisted(
                "planetary_positions",
                {
                    "birth_date": query.birth_date.isoformat(),
                    "time_known": resolved.time_known,
                    "datetime_utc": when.isoformat(),
                    "latitude": resolved.latitude,
                    "longitude": resolved.longitude,
                    "timezone": resolved.timezone,
                },
                compute,
                session=self._session,
                cache=self._calculations,
            )
        )
        note = None if resolved.time_known else POSITIONS_UNKNOWN_TIME_NOTE
        return positions.model_copy(update={"precision_note": note})

    async def natal_chart(
        self,
        query: BirthEventRequest,
        *,
        resolved: ResolvedMoment | None = None,
    ) -> NatalChartResult:
        moment = resolved or await resolve_birth_moment(self._locations, query)
        if not moment.time_known:
            return await self._natal_without_birth_time(query, moment)
        natal = await self._natal_chart_technical(_western_query(query, moment))
        return NatalChartResult.model_validate(natal).model_copy(
            update={"houses_available": True, "note": None}
        )

    async def _natal_chart_technical(self, query: WesternChartQuery) -> NatalChartResult:
        async def compute() -> NatalChartResult:
            return await self._calc.get_natal_chart(
                query.datetime_utc,
                query.latitude,
                query.longitude,
                query.house_system,
            )

        return await get_or_compute_persisted(
            "natal_chart",
            query.model_dump(mode="json"),
            compute,
            session=self._session,
            cache=self._calculations,
        )

    async def _natal_without_birth_time(
        self,
        query: BirthEventRequest,
        resolved: ResolvedMoment,
    ) -> NatalChartResult:
        when = resolved.instant_for_planets()

        async def compute() -> PlanetaryPositions:
            return await self._calc.get_planetary_positions(
                when,
                resolved.latitude,
                resolved.longitude,
            )

        positions = PlanetaryPositions.model_validate(
            await get_or_compute_persisted(
                "natal_chart_date_only",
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
        return NatalChartResult(
            planets=planets_from_positions(positions, sidereal=False),
            houses=None,
            aspects=None,
            backend="calc-engine",
            ephemeris_source="planetary_positions",
            houses_available=False,
            note=UNKNOWN_TIME_NOTE,
        )

    async def synastry(self, query: SynastryRequest) -> SynastryResult:
        resolved_a = await resolve_birth_moment(self._locations, query.person_a)
        resolved_b = await resolve_birth_moment(self._locations, query.person_b)
        chart_a = _western_query(query.person_a, resolved_a)
        chart_b = _western_query(query.person_b, resolved_b)

        async def compute() -> SynastryResult:
            return await self._calc.get_synastry(chart_a, chart_b)

        raw = SynastryResult.model_validate(
            await get_or_compute_persisted(
                "synastry",
                {
                    "person_a": query.person_a.model_dump(mode="json"),
                    "person_b": query.person_b.model_dump(mode="json"),
                    "chart_a": chart_a.model_dump(mode="json"),
                    "chart_b": chart_b.model_dump(mode="json"),
                    "person_a_houses_available": resolved_a.time_known,
                    "person_b_houses_available": resolved_b.time_known,
                },
                compute,
                session=self._session,
                cache=self._calculations,
            )
        )
        return raw.model_copy(
            update={
                "aspects": _filter_house_overlay_aspects(
                    raw.aspects,
                    resolved_a.time_known,
                    resolved_b.time_known,
                ),
                "person_a_houses_available": resolved_a.time_known,
                "person_b_houses_available": resolved_b.time_known,
            }
        )

    async def create_profile_with_natal_chart(self, body: BirthProfileCreate) -> BirthProfileRead:
        """Persist a birth profile and its first western natal chart in one transaction."""
        datetime_utc = to_utc(body.date, body.time, body.timezone)
        natal = NatalChartResult.model_validate(
            await self._natal_chart_technical(
                WesternChartQuery(
                    datetime_utc=datetime_utc,
                    latitude=body.latitude,
                    longitude=body.longitude,
                    house_system=body.house_system,
                )
            )
        )
        async with self._session.begin():
            user = await self._users.get_by_id(self._session, body.user_id)
            if user is None:
                raise UserNotFoundError
            profile = await self._profiles.add(
                self._session,
                BirthProfile(
                    user_id=body.user_id,
                    date=body.date,
                    time=body.time,
                    timezone=body.timezone,
                    latitude=body.latitude,
                    longitude=body.longitude,
                    vedic_status=VEDIC_STATUS_PENDING,
                ),
            )
            chart = await self._charts.add(
                self._session,
                BirthChart(
                    profile_id=profile.id,
                    system=CHART_SYSTEM_WESTERN,
                    calculation_version=self._calculation_version,
                    result_json=natal.model_dump(mode="json"),
                ),
            )

        try:
            enqueue_chart_generation(profile.id, CHART_SYSTEM_VEDIC)
        except Exception:
            logger.exception("failed to enqueue vedic chart for profile %s", profile.id)
            profile.vedic_status = VEDIC_STATUS_FAILED
            async with self._session.begin():
                stored = await self._profiles.get_by_id(self._session, profile.id)
                if stored is not None:
                    stored.vedic_status = VEDIC_STATUS_FAILED
        return _profile_read(profile, [chart])

    async def get_profile(self, profile_id: UUID) -> BirthProfileRead:
        async with self._session.begin():
            profile = await self._profiles.get_by_id(self._session, profile_id)
            if profile is None:
                raise ProfileNotFoundError
            charts = await self._charts.list_by_profile(self._session, profile_id)
            return _profile_read(profile, charts)


def _western_query(query: BirthEventRequest, resolved: ResolvedMoment) -> WesternChartQuery:
    return WesternChartQuery(
        datetime_utc=resolved.instant_for_planets(),
        latitude=resolved.latitude,
        longitude=resolved.longitude,
        house_system=query.house_system,
    )


def _is_house_point(name: str) -> bool:
    lowered = name.lower().replace("-", "_").replace(" ", "_")
    if lowered in _HOUSE_POINT_NAMES:
        return True
    return "house" in lowered


def _filter_house_overlay_aspects(
    aspects: list[AspectHit],
    person_a_houses: bool,
    person_b_houses: bool,
) -> list[AspectHit]:
    kept: list[AspectHit] = []
    for hit in aspects:
        if not person_a_houses and _is_house_point(hit.planet_a):
            continue
        if not person_b_houses and _is_house_point(hit.planet_b):
            continue
        kept.append(hit)
    return kept


def _vedic_status(value: str) -> str:
    if value in VEDIC_STATUSES:
        return value
    return VEDIC_STATUS_PENDING


def _profile_read(profile: BirthProfile, charts: list[BirthChart]) -> BirthProfileRead:
    return BirthProfileRead(
        id=profile.id,
        user_id=profile.user_id,
        date=profile.date,
        time=profile.time,
        timezone=profile.timezone,
        latitude=profile.latitude,
        longitude=profile.longitude,
        vedic_status=_vedic_status(profile.vedic_status),
        created_at=profile.created_at,
        charts=[
            BirthChartRead(
                id=chart.id,
                system=chart.system,
                calculation_version=chart.calculation_version,
                result_json=chart.result_json,
                created_at=chart.created_at,
            )
            for chart in charts
        ],
    )
