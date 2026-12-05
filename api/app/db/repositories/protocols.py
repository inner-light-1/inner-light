# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Protocol
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    BirthChart,
    BirthProfile,
    CalculationCache,
    NewsletterSubscriber,
    PanchangDaily,
    User,
)


class IUserRepository(Protocol):
    async def get_by_id(self, session: AsyncSession, user_id: UUID) -> User | None: ...

    async def get_by_email(self, session: AsyncSession, email: str) -> User | None: ...

    async def add(self, session: AsyncSession, user: User) -> User: ...


class IBirthProfileRepository(Protocol):
    async def get_by_id(self, session: AsyncSession, profile_id: UUID) -> BirthProfile | None: ...

    async def add(self, session: AsyncSession, profile: BirthProfile) -> BirthProfile: ...


class IBirthChartRepository(Protocol):
    async def get_by_id(self, session: AsyncSession, chart_id: UUID) -> BirthChart | None: ...

    async def get_by_profile_and_system(
        self,
        session: AsyncSession,
        profile_id: UUID,
        system: str,
    ) -> BirthChart | None: ...

    async def list_by_profile(
        self, session: AsyncSession, profile_id: UUID
    ) -> list[BirthChart]: ...

    async def add(self, session: AsyncSession, chart: BirthChart) -> BirthChart: ...


class IPanchangDailyRepository(Protocol):
    async def get_by_location_date(
        self,
        session: AsyncSession,
        civil_date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangDaily | None: ...

    async def add(self, session: AsyncSession, row: PanchangDaily) -> PanchangDaily: ...

    async def upsert(self, session: AsyncSession, row: PanchangDaily) -> PanchangDaily: ...


class ICalculationCacheRepository(Protocol):
    async def get_by_hash(
        self,
        session: AsyncSession,
        calculation_type: str,
        input_hash: str,
    ) -> CalculationCache | None: ...

    async def add(self, session: AsyncSession, row: CalculationCache) -> CalculationCache: ...


class INewsletterSubscriberRepository(Protocol):
    async def get_by_email(
        self,
        session: AsyncSession,
        email: str,
    ) -> NewsletterSubscriber | None: ...

    async def add(
        self,
        session: AsyncSession,
        subscriber: NewsletterSubscriber,
    ) -> NewsletterSubscriber: ...

    async def save(
        self,
        session: AsyncSession,
        subscriber: NewsletterSubscriber,
    ) -> NewsletterSubscriber: ...
