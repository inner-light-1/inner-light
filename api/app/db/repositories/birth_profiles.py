# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.models import BirthProfile
from app.db.repositories._session import add_and_flush


class BirthProfileRepository:
    async def get_by_id(self, session: AsyncSession, profile_id: UUID) -> BirthProfile | None:
        return await session.scalar(
            select(BirthProfile)
            .where(BirthProfile.id == profile_id)
            .options(selectinload(BirthProfile.charts))
        )

    async def add(self, session: AsyncSession, profile: BirthProfile) -> BirthProfile:
        return await add_and_flush(session, profile)
