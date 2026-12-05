# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.clients.calc_engine import ICalcEngineClient, get_calc_engine_client
from app.db.repositories import (
    BirthChartRepository,
    BirthProfileRepository,
    CalculationCacheRepository,
    NewsletterSubscriberRepository,
    PanchangDailyRepository,
    UserRepository,
)
from app.db.repositories.protocols import (
    IBirthChartRepository,
    IBirthProfileRepository,
    ICalculationCacheRepository,
    INewsletterSubscriberRepository,
    IPanchangDailyRepository,
    IUserRepository,
)
from app.db.session import get_session
from app.services.astrology import AstrologyService
from app.services.charts import ChartsService
from app.services.location import LocationService, get_location_service
from app.services.newsletter import NewsletterService
from app.services.numerology_service import NumerologyService
from app.services.panchang import PanchangService
from app.services.vedic import VedicService

CalcDep = Annotated[ICalcEngineClient, Depends(get_calc_engine_client)]
LocationDep = Annotated[LocationService, Depends(get_location_service)]


def get_user_repository() -> IUserRepository:
    return UserRepository()


def get_birth_profile_repository() -> IBirthProfileRepository:
    return BirthProfileRepository()


def get_birth_chart_repository() -> IBirthChartRepository:
    return BirthChartRepository()


def get_panchang_daily_repository() -> IPanchangDailyRepository:
    return PanchangDailyRepository()


def get_calculation_cache_repository() -> ICalculationCacheRepository:
    return CalculationCacheRepository()


def get_newsletter_subscriber_repository() -> INewsletterSubscriberRepository:
    return NewsletterSubscriberRepository()


UserRepoDep = Annotated[IUserRepository, Depends(get_user_repository)]
BirthProfileRepoDep = Annotated[IBirthProfileRepository, Depends(get_birth_profile_repository)]
BirthChartRepoDep = Annotated[IBirthChartRepository, Depends(get_birth_chart_repository)]
PanchangDailyRepoDep = Annotated[IPanchangDailyRepository, Depends(get_panchang_daily_repository)]
CalculationCacheRepoDep = Annotated[
    ICalculationCacheRepository, Depends(get_calculation_cache_repository)
]
NewsletterRepoDep = Annotated[
    INewsletterSubscriberRepository, Depends(get_newsletter_subscriber_repository)
]


def get_astrology_service(
    session: Annotated[AsyncSession, Depends(get_session)],
    users: UserRepoDep,
    profiles: BirthProfileRepoDep,
    charts: BirthChartRepoDep,
    calc: CalcDep,
    calculations: CalculationCacheRepoDep,
    locations: LocationDep,
) -> AstrologyService:
    return AstrologyService(session, users, profiles, charts, calc, calculations, locations)


def get_vedic_service(
    session: Annotated[AsyncSession, Depends(get_session)],
    calculations: CalculationCacheRepoDep,
    calc: CalcDep,
    locations: LocationDep,
) -> VedicService:
    return VedicService(session, calculations, calc, locations)


def get_panchang_service(
    session: Annotated[AsyncSession, Depends(get_session)],
    panchang: PanchangDailyRepoDep,
    calculations: CalculationCacheRepoDep,
    calc: CalcDep,
    locations: LocationDep,
) -> PanchangService:
    return PanchangService(session, panchang, calculations, calc, locations)


def get_numerology_service(
    session: Annotated[AsyncSession, Depends(get_session)],
    calculations: CalculationCacheRepoDep,
) -> NumerologyService:
    return NumerologyService(session, calculations)


def get_newsletter_service(
    session: Annotated[AsyncSession, Depends(get_session)],
    subscribers: NewsletterRepoDep,
) -> NewsletterService:
    return NewsletterService(session, subscribers)


AstrologyDep = Annotated[AstrologyService, Depends(get_astrology_service)]
VedicDep = Annotated[VedicService, Depends(get_vedic_service)]
PanchangDep = Annotated[PanchangService, Depends(get_panchang_service)]
NumerologyDep = Annotated[NumerologyService, Depends(get_numerology_service)]
NewsletterDep = Annotated[NewsletterService, Depends(get_newsletter_service)]


def get_charts_service(
    astrology: AstrologyDep,
    vedic: VedicDep,
    locations: LocationDep,
) -> ChartsService:
    return ChartsService(astrology, vedic, locations)


ChartsDep = Annotated[ChartsService, Depends(get_charts_service)]
