# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date, datetime
from typing import Literal, Self
from uuid import UUID

from pydantic import BaseModel, Field, model_validator

from app.schemas.civil_time import CivilTime


class MomentLocation(BaseModel):
    datetime_utc: datetime
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class PlaceInput(BaseModel):
    """Either a named place or coordinates — never both, never neither."""

    city: str | None = None
    country: str | None = None
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    @model_validator(mode="after")
    def exactly_one_form(self) -> Self:
        city_form = self.city is not None and self.country is not None
        coord_form = self.latitude is not None and self.longitude is not None
        if city_form and coord_form:
            raise ValueError("place must be city/country or latitude/longitude, not both")
        if city_form:
            city = (self.city or "").strip()
            country = (self.country or "").strip()
            if not city or not country:
                raise ValueError("city and country must be non-empty")
            self.city = city
            self.country = country
            return self
        if coord_form:
            return self
        raise ValueError("place must be {city, country} or {latitude, longitude}")


class BirthEventRequest(BaseModel):
    """Public birth-moment input: civil date, optional time, place."""

    birth_date: date
    birth_time: CivilTime | None = None
    birth_time_unknown: bool = False
    place: PlaceInput
    house_system: str = Field(
        default="P",
        description="Western house system letter (P=Placidus). Ignored for Vedic.",
    )

    @model_validator(mode="after")
    def require_time_unless_unknown(self) -> Self:
        if not self.birth_time_unknown and self.birth_time is None:
            raise ValueError("birth_time is required when birth_time_unknown is false")
        return self


class BirthProfileCreate(BaseModel):
    user_id: UUID
    date: date
    time: CivilTime
    timezone: str = Field(default="UTC", description="IANA timezone name")
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    house_system: str = Field(default="P", description="House system letter (P=Placidus)")


class BirthChartRead(BaseModel):
    id: UUID
    system: str
    calculation_version: str
    result_json: dict[str, object]
    created_at: datetime


VedicStatus = Literal["pending", "ready", "failed"]


class BirthProfileRead(BaseModel):
    id: UUID
    user_id: UUID
    date: date
    time: CivilTime
    timezone: str
    latitude: float
    longitude: float
    vedic_status: VedicStatus = Field(
        description=(
            "Async Vedic kundli job: pending while enqueued, ready when the "
            "vedic chart is stored, failed if generation raised (error is "
            "logged server-side). Distinct from charts simply omitting vedic."
        ),
    )
    created_at: datetime
    charts: list[BirthChartRead] = Field(default_factory=list)
