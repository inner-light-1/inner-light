# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import NewsletterSubscriber
from app.db.repositories._session import add_and_flush


class NewsletterSubscriberRepository:
    async def get_by_email(
        self,
        session: AsyncSession,
        email: str,
    ) -> NewsletterSubscriber | None:
        return await session.scalar(
            select(NewsletterSubscriber).where(NewsletterSubscriber.email == email.lower())
        )

    async def add(
        self,
        session: AsyncSession,
        subscriber: NewsletterSubscriber,
    ) -> NewsletterSubscriber:
        subscriber.email = subscriber.email.lower()
        return await add_and_flush(session, subscriber)

    async def save(
        self,
        session: AsyncSession,
        subscriber: NewsletterSubscriber,
    ) -> NewsletterSubscriber:
        return await add_and_flush(session, subscriber)
