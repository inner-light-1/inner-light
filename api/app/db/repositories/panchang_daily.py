# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PanchangDaily
from app.db.repositories._session import add_and_flush


class PanchangDailyRepository:
    async def get_by_location_date(
        self,
        session: AsyncSession,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangDaily | None:
        return await session.scalar(
            select(PanchangDaily).where(
                PanchangDaily.date == civil_date,
                PanchangDaily.latitude == latitude,
                PanchangDaily.longitude == longitude,
                PanchangDaily.timezone == timezone,
            )
        )

    async def add(self, session: AsyncSession, row: PanchangDaily) -> PanchangDaily:
        return await add_and_flush(session, row)

    async def upsert(self, session: AsyncSession, row: PanchangDaily) -> PanchangDaily:
        """Insert or replace result for the unique (date, lat, lon, timezone) key."""
        stmt = insert(PanchangDaily).values(
            id=row.id,
            date=row.date,
            latitude=row.latitude,
            longitude=row.longitude,
            timezone=row.timezone,
            result_json=row.result_json,
            calculation_version=row.calculation_version,
            created_at=row.created_at,
        )
        stmt = stmt.on_conflict_do_update(
            constraint="uq_panchang_daily_date_lat_lon_tz",
            set_={
                "result_json": stmt.excluded.result_json,
                "calculation_version": stmt.excluded.calculation_version,
            },
        )
        await session.execute(stmt)
        await session.flush()
        return row
