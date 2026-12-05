# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from app.schemas.civil_time import CivilTime
from app.schemas.common import PlaceInput
from app.schemas.panchang import PanchangLimb

ClockName = Literal["sunrise", "sunset", "moonrise"]
Paksha = Literal["shukla", "krishna"]
MAX_SCAN_DAYS = 120


class TithiScanCondition(BaseModel):
    tithi: str = Field(min_length=1, max_length=40)
    paksha: Paksha | None = None
    at: ClockName = Field(
        default="sunrise",
        description="Clock used when vrat is false. Ignored for vrat-day matching.",
    )
    vrat: bool = Field(
        default=False,
        description="If true, pick the Smarta-style fasting civil day for this tithi.",
    )


class TithiScanRequest(BaseModel):
    start: date
    end: date
    tithi: str = Field(min_length=1, max_length=40)
    paksha: Paksha | None = None
    at: ClockName = "sunrise"
    vrat: bool = False
    place: PlaceInput

    @model_validator(mode="after")
    def range_order(self) -> "TithiScanRequest":
        if self.end < self.start:
            raise ValueError("end date must be on or after start date")
        if (self.end - self.start).days + 1 > MAX_SCAN_DAYS:
            raise ValueError(f"date range cannot exceed {MAX_SCAN_DAYS} days")
        return self

    def condition(self) -> TithiScanCondition:
        return TithiScanCondition(
            tithi=self.tithi,
            paksha=self.paksha,
            at=self.at,
            vrat=self.vrat,
        )


class TithiScanMatch(BaseModel):
    date: date
    tithi: PanchangLimb
    tithi_at_clock: str
    tithi_at_clock_index: int
    paksha: Paksha
    sunrise: CivilTime
    sunset: CivilTime
    moonrise: CivilTime


class TithiScanResult(BaseModel):
    start: date
    end: date
    matches: list[TithiScanMatch]
