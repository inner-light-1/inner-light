# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Composition facade over western natal and Vedic kundli. No calc of its own."""

from __future__ import annotations

from app.schemas.charts import ChartRequest, CombinedChartResult
from app.schemas.common import BirthEventRequest
from app.services.astrology import AstrologyService
from app.services.location import ILocationService, resolve_birth_moment
from app.services.vedic import VedicService


class ChartsService:
    def __init__(
        self,
        astrology: AstrologyService,
        vedic: VedicService,
        locations: ILocationService,
    ) -> None:
        self._astrology = astrology
        self._vedic = vedic
        self._locations = locations

    async def get_charts(self, request: ChartRequest) -> CombinedChartResult:
        resolved = await resolve_birth_moment(self._locations, request)
        event = _birth_event(request)
        western = None
        vedic = None
        # Sequential: both services share this request's AsyncSession, which
        # cannot run two begin() transactions concurrently.
        if request.system in {"western", "both"}:
            western = await self._astrology.natal_chart(event, resolved=resolved)
        if request.system in {"vedic", "both"}:
            vedic = await self._vedic.kundli(event, resolved=resolved)
        return CombinedChartResult(western=western, vedic=vedic)


def _birth_event(request: ChartRequest) -> BirthEventRequest:
    return BirthEventRequest(
        birth_date=request.birth_date,
        birth_time=request.birth_time,
        birth_time_unknown=request.birth_time_unknown,
        place=request.place,
        house_system=request.house_system,
    )
