# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Chart generation jobs. Imported by ``app.worker`` and by routes that enqueue."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable
from datetime import datetime
from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.cache.redis_cache import get_or_compute, make_cache_key
from app.clients.calc_engine import CalcEngineClient
from app.core.config import get_settings
from app.db.models import (
    CHART_SYSTEM_VEDIC,
    CHART_SYSTEM_WESTERN,
    VEDIC_STATUS_FAILED,
    VEDIC_STATUS_READY,
    BirthChart,
)
from app.db.repositories import BirthChartRepository, BirthProfileRepository
from app.db.session import get_session_factory
from app.jobs.queue import get_queue
from app.schemas.astrology import NatalChartResult
from app.schemas.vedic import KundliResult
from app.services.timeutil import to_utc

logger = logging.getLogger(__name__)


def enqueue_chart_generation(profile_id: UUID, system: str) -> None:
    get_queue("charts").enqueue(generate_chart, str(profile_id), system)


def generate_chart(profile_id: str, system: str) -> None:
    asyncio.run(_generate_chart(UUID(profile_id), system))


async def _set_vedic_status(
    profiles: BirthProfileRepository,
    factory: Callable[[], AsyncSession] | async_sessionmaker[AsyncSession],
    profile_id: UUID,
    status: str,
) -> None:
    async with factory() as session:
        async with session.begin():
            profile = await profiles.get_by_id(session, profile_id)
            if profile is None:
                return
            if status == VEDIC_STATUS_FAILED and profile.vedic_status == VEDIC_STATUS_READY:
                return
            profile.vedic_status = status


async def _generate_chart(profile_id: UUID, system: str) -> None:
    client = CalcEngineClient.from_settings()
    profiles = BirthProfileRepository()
    charts = BirthChartRepository()
    factory = get_session_factory()
    version = get_settings().calculation_version
    try:
        try:
            async with factory() as session:
                async with session.begin():
                    profile = await profiles.get_by_id(session, profile_id)
                    if profile is None:
                        logger.warning("birth profile %s not found", profile_id)
                        return
                    existing = await charts.get_by_profile_and_system(session, profile_id, system)
                    if existing is not None:
                        if system == CHART_SYSTEM_VEDIC:
                            profile.vedic_status = VEDIC_STATUS_READY
                        return
                    moment = to_utc(profile.date, profile.time, profile.timezone)
                    coords = (profile.latitude, profile.longitude)

            payload = await _compute_payload(client, moment, coords, system)

            async with factory() as session:
                try:
                    async with session.begin():
                        already = await charts.get_by_profile_and_system(
                            session, profile_id, system
                        )
                        if already is not None:
                            if system == CHART_SYSTEM_VEDIC:
                                stored = await profiles.get_by_id(session, profile_id)
                                if stored is not None:
                                    stored.vedic_status = VEDIC_STATUS_READY
                            return
                        await charts.add(
                            session,
                            BirthChart(
                                profile_id=profile_id,
                                system=system,
                                calculation_version=version,
                                result_json=payload,
                            ),
                        )
                        if system == CHART_SYSTEM_VEDIC:
                            stored = await profiles.get_by_id(session, profile_id)
                            if stored is not None:
                                stored.vedic_status = VEDIC_STATUS_READY
                except IntegrityError:
                    logger.info(
                        "birth chart already exists for profile %s system %s; skipping",
                        profile_id,
                        system,
                    )
                    if system == CHART_SYSTEM_VEDIC:
                        await _set_vedic_status(profiles, factory, profile_id, VEDIC_STATUS_READY)
                    return
        except Exception:
            if system == CHART_SYSTEM_VEDIC:
                logger.exception("vedic chart generation failed for profile %s", profile_id)
                try:
                    await _set_vedic_status(profiles, factory, profile_id, VEDIC_STATUS_FAILED)
                except Exception:
                    logger.exception(
                        "could not persist vedic_status=failed for profile %s",
                        profile_id,
                    )
            else:
                logger.exception(
                    "chart generation failed for profile %s system %s",
                    profile_id,
                    system,
                )
            raise
    finally:
        await client.aclose()


async def _compute_payload(
    client: CalcEngineClient,
    datetime_utc: datetime,
    coords: tuple[float, float],
    system: str,
) -> dict[str, object]:
    latitude, longitude = coords
    ttl = get_settings().cache_ttl_seconds
    if system == CHART_SYSTEM_WESTERN:
        key = make_cache_key(
            "natal_chart",
            {
                "datetime_utc": datetime_utc.isoformat(),
                "latitude": latitude,
                "longitude": longitude,
                "house_system": "P",
            },
        )

        async def compute_natal() -> NatalChartResult:
            return await client.get_natal_chart(datetime_utc, latitude, longitude)

        natal = await get_or_compute(key, compute_natal, ttl)
        return natal.model_dump(mode="json")
    if system == CHART_SYSTEM_VEDIC:
        key = make_cache_key(
            "kundli",
            {
                "datetime_utc": datetime_utc.isoformat(),
                "latitude": latitude,
                "longitude": longitude,
            },
        )

        async def compute_kundli() -> KundliResult:
            return await client.get_kundli(datetime_utc, latitude, longitude)

        kundli = await get_or_compute(key, compute_kundli, ttl)
        return kundli.model_dump(mode="json")
    raise ValueError(f"unknown chart system: {system}")
