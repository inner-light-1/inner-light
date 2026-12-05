# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.civil_time import CivilTime


class MoonVisibilityResult(BaseModel):
    """Moon–Sun geometry at local sunset. Angles only; no visibility verdict."""

    date: date
    latitude: float
    longitude: float
    timezone: str
    sunset: CivilTime
    elongation_degrees: float = Field(ge=0, le=180)
    moon_altitude_degrees: float


class PanchangLimb(BaseModel):
    index: int
    name: str
    ends_at: CivilTime | None = None


class TimeWindow(BaseModel):
    start: CivilTime
    end: CivilTime


class ChoghadiyaPeriod(BaseModel):
    name: str
    start: CivilTime
    end: CivilTime
    session: Literal["day", "night"]


class PanchangResult(BaseModel):
    date: date
    latitude: float
    longitude: float
    timezone: str
    tithi: PanchangLimb
    nakshatra: PanchangLimb
    yoga: PanchangLimb
    karana: PanchangLimb
    vaara: PanchangLimb
    sunrise: CivilTime
    sunset: CivilTime
    moonrise: CivilTime
    moonset: CivilTime
    choghadiya: list[ChoghadiyaPeriod] = Field(min_length=16, max_length=16)
    rahu_kaal: TimeWindow
    yamaganda: TimeWindow
    gulika: TimeWindow
    abhijit_muhurta: TimeWindow
