# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Combined chart request/response for the composition facade."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.astrology import NatalChartResult
from app.schemas.common import BirthEventRequest
from app.schemas.vedic import KundliResult

ChartSystem = Literal["western", "vedic", "both"]


class ChartRequest(BirthEventRequest):
    system: ChartSystem = Field(
        description='Which chart(s) to compute: "western", "vedic", or "both".'
    )


class CombinedChartResult(BaseModel):
    western: NatalChartResult | None = None
    vedic: KundliResult | None = None
