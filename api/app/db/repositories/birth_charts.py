# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import BirthChart
from app.db.repositories._session import add_and_flush


class BirthChartRepository:
    async def get_by_id(self, session: AsyncSession, chart_id: UUID) -> BirthChart | None:
        return await session.get(BirthChart, chart_id)

    async def get_by_profile_and_system(
        self,
        session: AsyncSession,
        profile_id: UUID,
        system: str,
    ) -> BirthChart | None:
        return await session.scalar(
            select(BirthChart).where(
                BirthChart.profile_id == profile_id,
                BirthChart.system == system,
            )
        )

    async def list_by_profile(self, session: AsyncSession, profile_id: UUID) -> list[BirthChart]:
        result = await session.scalars(
            select(BirthChart)
            .where(BirthChart.profile_id == profile_id)
            .order_by(BirthChart.created_at)
        )
        return list(result.all())

    async def add(self, session: AsyncSession, chart: BirthChart) -> BirthChart:
        return await add_and_flush(session, chart)
