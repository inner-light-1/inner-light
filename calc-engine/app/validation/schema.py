# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Reference-chart JSON contract for `python -m app.validation.run`.

Expected sections are sparse: only fields you include are compared. Extra
keys are ignored. Vedic expected is compared independently to both
`jyotish_api` and `pyhora`.
"""

from __future__ import annotations

from datetime import date as CivilDate
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ReferenceChart(BaseModel):
    """One birth moment plus optional expected values from astro.com / Prokerala."""

    model_config = {"extra": "ignore", "populate_by_name": True}

    id: str
    datetime_utc: datetime
    latitude: float
    longitude: float
    timezone: str = "UTC"
    panchang_date: CivilDate | None = Field(default=None, alias="date")
    house_system: str = "P"
    source: str | None = None
    expected: dict[str, Any] = Field(default_factory=dict)


class ReferenceFile(BaseModel):
    model_config = {"extra": "ignore"}

    charts: list[ReferenceChart]
