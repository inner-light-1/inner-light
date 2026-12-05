# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date, time
from typing import Literal

from pydantic import BaseModel, Field


class PanchangLimb(BaseModel):
    index: int
    name: str
    ends_at: time | None = None


class TimeWindow(BaseModel):
    start: time
    end: time


class ChoghadiyaPeriod(BaseModel):
    name: str
    start: time
    end: time
    session: Literal["day", "night"]


class MoonVisibilityResult(BaseModel):
    """Moon–Sun geometry at local sunset. Angles only; no visibility verdict."""

    date: date
    latitude: float
    longitude: float
    timezone: str
    sunset: time
    elongation_degrees: float = Field(ge=0, le=180)
    moon_altitude_degrees: float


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
    sunrise: time
    sunset: time
    moonrise: time
    moonset: time
    choghadiya: list[ChoghadiyaPeriod] = Field(min_length=16, max_length=16)
    rahu_kaal: TimeWindow
    yamaganda: TimeWindow
    gulika: TimeWindow
    abhijit_muhurta: TimeWindow
