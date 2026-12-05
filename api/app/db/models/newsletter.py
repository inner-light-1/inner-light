# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import date
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import Boolean, Date, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models._defaults import utcnow

if TYPE_CHECKING:
    from app.db.models.birth import BirthProfile


class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    def __init__(self, **kwargs: object) -> None:
        kwargs.setdefault("id", uuid4())
        kwargs.setdefault("signup_date", utcnow().date())
        super().__init__(**kwargs)

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    email: Mapped[str] = mapped_column(String(320), nullable=False, unique=True, index=True)
    birth_profile_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("birth_profiles.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    timezone: Mapped[str] = mapped_column(String(64), nullable=False)
    signup_date: Mapped[date] = mapped_column(Date, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    birth_profile: Mapped[BirthProfile | None] = relationship(
        back_populates="newsletter_subscribers",
    )
