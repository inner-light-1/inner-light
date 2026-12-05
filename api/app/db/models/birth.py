# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import date, datetime, time
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    Float,
    ForeignKey,
    String,
    Time,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models._defaults import apply_id_and_created_at, utcnow

if TYPE_CHECKING:
    from app.db.models.newsletter import NewsletterSubscriber
    from app.db.models.user import User

CHART_SYSTEM_WESTERN = "western"
CHART_SYSTEM_VEDIC = "vedic"

VEDIC_STATUS_PENDING = "pending"
VEDIC_STATUS_READY = "ready"
VEDIC_STATUS_FAILED = "failed"
VEDIC_STATUSES = (VEDIC_STATUS_PENDING, VEDIC_STATUS_READY, VEDIC_STATUS_FAILED)


class BirthProfile(Base):
    __tablename__ = "birth_profiles"
    __table_args__ = (
        CheckConstraint(
            "vedic_status IN ('pending', 'ready', 'failed')",
            name="ck_birth_profiles_vedic_status",
        ),
    )

    def __init__(self, **kwargs: object) -> None:
        super().__init__(**apply_id_and_created_at(kwargs))

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    user_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    date: Mapped[date] = mapped_column(Date, nullable=False)
    time: Mapped[time] = mapped_column(Time, nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    vedic_status: Mapped[str] = mapped_column(
        String(16),
        nullable=False,
        default=VEDIC_STATUS_PENDING,
        server_default=VEDIC_STATUS_PENDING,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    user: Mapped[User] = relationship(back_populates="birth_profiles")
    charts: Mapped[list[BirthChart]] = relationship(
        back_populates="profile",
        cascade="all, delete-orphan",
    )
    newsletter_subscribers: Mapped[list[NewsletterSubscriber]] = relationship(
        back_populates="birth_profile",
    )


class BirthChart(Base):
    __tablename__ = "birth_charts"
    __table_args__ = (
        CheckConstraint(
            "system IN ('western', 'vedic')",
            name="ck_birth_charts_system",
        ),
        UniqueConstraint(
            "profile_id",
            "system",
            name="uq_birth_charts_profile_id_system",
        ),
    )

    def __init__(self, **kwargs: object) -> None:
        super().__init__(**apply_id_and_created_at(kwargs))

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    profile_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("birth_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    system: Mapped[str] = mapped_column(String(16), nullable=False)
    calculation_version: Mapped[str] = mapped_column(String(64), nullable=False)
    result_json: Mapped[dict[str, object]] = mapped_column(JSONB, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    profile: Mapped[BirthProfile] = relationship(back_populates="charts")
