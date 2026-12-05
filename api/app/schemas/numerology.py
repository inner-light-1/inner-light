# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date
from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

from app.schemas.safe_text import PostgresText

NumerologySystem = Literal["pythagorean", "chaldean"]


class LifePathRequest(BaseModel):
    birth_date: date


class LifePathResult(BaseModel):
    birth_date: date
    life_path: int
    system: NumerologySystem = "pythagorean"


class NumerologyProfileRequest(BaseModel):
    """Single name field. An everyday/preferred name would be a second Destiny
    and a request-schema change — it is not accepted here."""

    full_name: PostgresText = Field(min_length=1, max_length=200)
    birth_date: date
    target_date: date
    system: NumerologySystem = "pythagorean"


class PinnaclePeriod(BaseModel):
    number: int
    start_age: int = Field(ge=0)
    end_age: int | None = Field(default=None, ge=0)


class NumberQualities(BaseModel):
    """Computed number plus Cheiro / Lo Shu lookups. Nulls mean no published row."""

    value: int
    ruling_planet: str | None = None
    element: str | None = None
    friendly_numbers: list[int] = Field(default_factory=list)
    discordant_numbers: list[int] = Field(default_factory=list)
    auspicious_day: str | None = None


class LoShuCell(BaseModel):
    digit: int = Field(ge=1, le=9)
    count: int = Field(ge=0)
    void: bool

    @model_validator(mode="after")
    def void_matches_count(self) -> Self:
        if self.void != (self.count == 0):
            raise ValueError("void must be true exactly when count is 0")
        return self


class LoShuGrid(BaseModel):
    """Traditional Lo Shu 4-9-2 / 3-5-7 / 8-1-6 with birth-date digit counts."""

    rows: list[list[LoShuCell]]

    @model_validator(mode="after")
    def traditional_arrangement(self) -> Self:
        if len(self.rows) != 3 or any(len(row) != 3 for row in self.rows):
            raise ValueError("lo_shu_grid must be 3x3")
        digits = [cell.digit for row in self.rows for cell in row]
        if digits != [4, 9, 2, 3, 5, 7, 8, 1, 6]:
            raise ValueError("lo_shu_grid must use the traditional Lo Shu arrangement")
        return self


class NumerologyProfileResult(BaseModel):
    full_name: str
    birth_date: date
    target_date: date
    life_path: NumberQualities
    destiny: NumberQualities
    soul_urge: NumberQualities
    personality: NumberQualities
    personal_year: int
    personal_month: int
    personal_day: int
    maturity: NumberQualities
    karmic_lessons: list[int]
    hidden_passion: list[int]
    pinnacles: list[PinnaclePeriod]
    challenges: list[int] = Field(min_length=4, max_length=4)
    birth_day: NumberQualities
    lo_shu_grid: LoShuGrid
    system: NumerologySystem = "pythagorean"


class PersonalDayRequest(BaseModel):
    birth_date: date
    target_date: date


class PersonalDayResult(BaseModel):
    birth_date: date
    target_date: date
    personal_year: int
    personal_month: int
    personal_day: int
    system: NumerologySystem = "pythagorean"
