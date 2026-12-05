# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from pydantic import BaseModel, Field


class LocationCandidate(BaseModel):
    city: str
    region: str | None = None
    country: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    display_name: str | None = None


class LocationSearchResult(BaseModel):
    items: list[LocationCandidate]
