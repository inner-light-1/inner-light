# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, String, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models._defaults import apply_id_and_created_at, utcnow

if TYPE_CHECKING:
    from app.db.models.birth import BirthProfile


class User(Base):
    __tablename__ = "users"

    def __init__(self, **kwargs: object) -> None:
        super().__init__(**apply_id_and_created_at(kwargs))

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    email: Mapped[str] = mapped_column(String(320), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )

    birth_profiles: Mapped[list[BirthProfile]] = relationship(back_populates="user")
