# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import NewsletterSubscriber
from app.db.repositories.protocols import INewsletterSubscriberRepository
from app.jobs.newsletter import enqueue_welcome_email
from app.schemas.newsletter import NewsletterSubscribe, NewsletterSubscriberRead


class DuplicateSubscriberError(Exception):
    """Email is already on the list."""


class SubscriberNotFoundError(Exception):
    """No subscriber row for the given email."""


class NewsletterService:
    def __init__(self, session: AsyncSession, subscribers: INewsletterSubscriberRepository) -> None:
        self._session = session
        self._subscribers = subscribers

    async def subscribe(self, body: NewsletterSubscribe) -> NewsletterSubscriberRead:
        subscriber = NewsletterSubscriber(
            email=str(body.email).lower(),
            birth_profile_id=body.birth_profile_id,
            timezone=body.timezone,
            is_active=True,
        )
        try:
            async with self._session.begin():
                subscriber = await self._subscribers.add(self._session, subscriber)
        except IntegrityError as exc:
            raise DuplicateSubscriberError from exc
        enqueue_welcome_email(subscriber.email)
        return NewsletterSubscriberRead.model_validate(subscriber, from_attributes=True)

    async def unsubscribe(self, email: str) -> None:
        async with self._session.begin():
            subscriber = await self._subscribers.get_by_email(self._session, email)
            if subscriber is None:
                raise SubscriberNotFoundError
            subscriber.is_active = False
            await self._subscribers.save(self._session, subscriber)
