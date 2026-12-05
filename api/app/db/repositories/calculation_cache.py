# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import CalculationCache
from app.db.repositories._session import add_and_flush


class CalculationCacheRepository:
    async def get_by_hash(
        self,
        session: AsyncSession,
        calculation_type: str,
        input_hash: str,
    ) -> CalculationCache | None:
        return await session.scalar(
            select(CalculationCache)
            .where(
                CalculationCache.calculation_type == calculation_type,
                CalculationCache.input_hash == input_hash,
            )
            .order_by(CalculationCache.created_at.desc())
        )

    async def add(self, session: AsyncSession, row: CalculationCache) -> CalculationCache:
        return await add_and_flush(session, row)
