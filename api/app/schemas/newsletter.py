# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.safe_text import PostgresText


class NewsletterSubscribe(BaseModel):
    email: EmailStr
    timezone: PostgresText = Field(default="UTC", description="IANA timezone name")
    birth_profile_id: UUID | None = None

    @field_validator("timezone")
    @classmethod
    def timezone_must_be_iana(cls, value: str) -> str:
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError) as exc:
            raise ValueError("timezone must be a valid IANA name") from exc
        return value


class NewsletterSubscriberRead(BaseModel):
    id: UUID
    email: EmailStr
    birth_profile_id: UUID | None
    timezone: str
    signup_date: date
    is_active: bool
