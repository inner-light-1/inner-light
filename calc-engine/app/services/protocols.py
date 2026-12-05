# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from datetime import date, datetime
from typing import Protocol

from app.schemas.ephemeris import PlanetaryPositions
from app.schemas.panchang import MoonVisibilityResult, PanchangResult
from app.schemas.vedic import DashaTimeline, GunaMilanResult, KundliResult
from app.schemas.western import NatalChartResult, SynastryResult, WesternChartQuery


class IEphemerisProvider(Protocol):
    def get_planetary_positions(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> PlanetaryPositions: ...

    def moon_sun_at_horizon(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> tuple[float, float]:
        """Geocentric-topocentric elongation (0–180°) and apparent Moon altitude."""
        ...


class IWesternProvider(Protocol):
    def get_natal_chart(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
        house_system: str = "P",
    ) -> NatalChartResult: ...

    def get_synastry(
        self,
        chart_a: WesternChartQuery,
        chart_b: WesternChartQuery,
    ) -> SynastryResult: ...


class IPanchangProvider(Protocol):
    def get_panchang(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult: ...

    def get_moon_visibility(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult: ...


class IVedicProvider(Protocol):
    def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult: ...

    def get_vimshottari_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline: ...

    def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult: ...
