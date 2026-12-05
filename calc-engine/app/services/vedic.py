# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Jyotish-API-backed Vedic provider and shared D1 assembly helpers.

Graha longitudes come from IEphemerisProvider (Lahiri; Rahu/Ketu follow
``NODE_MODE``). House cusps come from SwissEphemerisProvider.get_sidereal_house_cusps
(equal houses). Vendored vedic-jyotish-api helpers map longitude → rashi /
nakshatra / pada / Navamsha / Vimshottari dasha. They do not import Swiss
Ephemeris. D9 is computed from those same D1 longitudes so D1 and D9 share
the configured node convention.
"""

from __future__ import annotations

from datetime import UTC, datetime

from app.schemas.ephemeris import PlanetaryPositions
from app.schemas.vedic import (
    Bhava,
    DashaPeriod,
    DashaTimeline,
    DivisionalChart,
    DivisionalLagna,
    DivisionalPlacement,
    GrahaPosition,
    GunaMilanResult,
    KundliResult,
    Lagna,
)
from app.services.constants import ZODIAC_SIGNS
from app.services.dignity import graha_dignity
from app.services.guna_milan import evaluate_guna_milan, moon_key_from_longitude
from app.services.lords import nakshatra_lord_from_longitude, rashi_lord_from_longitude
from app.services.mangal_dosha import evaluate_mangal_dosha
from app.services.protocols import IEphemerisProvider
from vendor.vedic_jyotish.calculations.bhavas import compute_bhavas, get_house_for_longitude
from vendor.vedic_jyotish.calculations.dasha import compute_mahadasha
from vendor.vedic_jyotish.calculations.divisional import compute_divisional_chart
from vendor.vedic_jyotish.constants.nakshatras import (
    NAKSHATRA_NAMES,
    longitude_to_nakshatra,
    longitude_to_pada,
)
from vendor.vedic_jyotish.constants.rashis import RASHI_LORDS, longitude_to_rashi

GRAHA_FIELDS: tuple[tuple[str, str], ...] = (
    ("Sun", "sun"),
    ("Moon", "moon"),
    ("Mars", "mars"),
    ("Mercury", "mercury"),
    ("Jupiter", "jupiter"),
    ("Venus", "venus"),
    ("Saturn", "saturn"),
    ("Rahu", "rahu"),
    ("Ketu", "ketu"),
)

NODES = frozenset({"Rahu", "Ketu"})


def _require_aware_utc(datetime_utc: datetime) -> datetime:
    if datetime_utc.tzinfo is None:
        raise ValueError("datetime_utc must be timezone-aware UTC")
    return datetime_utc.astimezone(UTC)


def english_sign_from_rashi(rashi: int) -> str:
    return ZODIAC_SIGNS[(rashi - 1) % 12]


def english_sign(longitude: float) -> str:
    return english_sign_from_rashi(longitude_to_rashi(longitude))


def navamsha_from_d1(
    graha_longitudes: dict[str, float],
    lagna_longitude: float,
) -> DivisionalChart:
    """D9 signs from the same D1 longitudes (including configured Rahu/Ketu)."""
    positions = {name: {"longitude": lon % 360.0} for name, lon in graha_longitudes.items()}
    raw = compute_divisional_chart(positions, lagna_longitude % 360.0, "D9")
    return DivisionalChart(
        lagna=DivisionalLagna(sign=english_sign_from_rashi(int(raw["lagna"]["rashi"]))),
        grahas=[
            DivisionalPlacement(
                name=str(item["graha"]),
                sign=english_sign_from_rashi(int(item["rashi"])),
            )
            for item in raw["grahas"]
        ],
    )


def nakshatra_name(longitude: float) -> str:
    return NAKSHATRA_NAMES[longitude_to_nakshatra(longitude)]


def equal_house_cusps(lagna_longitude: float) -> list[float]:
    return [(lagna_longitude + i * 30.0) % 360.0 for i in range(12)]


def assemble_kundli(
    graha_longitudes: dict[str, float],
    lagna_longitude: float,
    cusps: list[float],
    retrograde: dict[str, bool],
    backend: str,
) -> KundliResult:
    lagna = Lagna(
        sign=english_sign(lagna_longitude),
        degree=lagna_longitude % 30.0,
        longitude=lagna_longitude % 360.0,
        nakshatra=nakshatra_name(lagna_longitude),
        pada=longitude_to_pada(lagna_longitude),
    )
    grahas: list[GrahaPosition] = []
    for name, _field in GRAHA_FIELDS:
        lon = graha_longitudes[name] % 360.0
        grahas.append(
            GrahaPosition(
                name=name,
                sign=english_sign(lon),
                degree=lon % 30.0,
                longitude=lon,
                house=get_house_for_longitude(lon, cusps),
                retrograde=retrograde.get(name, name in NODES),
                nakshatra=nakshatra_name(lon),
                pada=longitude_to_pada(lon),
                rashi_lord=rashi_lord_from_longitude(lon),
                nakshatra_lord=nakshatra_lord_from_longitude(lon),
                dignity=graha_dignity(name, lon),
            )
        )
    raw_bhavas = compute_bhavas(cusps, lagna_longitude)
    bhavas = [
        Bhava(
            house=item["house"],
            cusp_longitude=cusps[item["house"] - 1] % 360.0,
            sign=english_sign(cusps[item["house"] - 1]),
            lord=item["lord"],
        )
        for item in raw_bhavas
    ]
    if len(bhavas) != 12:
        bhavas = [
            Bhava(
                house=i + 1,
                cusp_longitude=cusps[i] % 360.0,
                sign=english_sign(cusps[i]),
                lord=RASHI_LORDS[longitude_to_rashi(cusps[i])],
            )
            for i in range(12)
        ]
    return KundliResult(
        lagna=lagna,
        grahas=grahas,
        bhavas=bhavas,
        d9=navamsha_from_d1(graha_longitudes, lagna_longitude),
        mangal_dosha=evaluate_mangal_dosha(
            lagna_sign=lagna.sign,
            graha_signs={graha.name: graha.sign for graha in grahas},
        ),
        backend=backend,
    )


def graha_longitudes_from_ephemeris(positions: PlanetaryPositions) -> dict[str, float]:
    payload = positions.model_dump()
    return {name: float(payload[field]["sidereal"]) for name, field in GRAHA_FIELDS}


def _parse_iso(value: str) -> datetime:
    parsed = datetime.fromisoformat(value)
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=UTC)
    return parsed.astimezone(UTC)


def _dasha_period(item: dict[str, object]) -> DashaPeriod:
    return DashaPeriod(
        lord=str(item["lord"]),
        start=_parse_iso(str(item["start"])),
        end=_parse_iso(str(item["end"])),
        duration_years=float(str(item["duration_years"])),
    )


def _nested_periods(item: dict[str, object], key: str) -> list[DashaPeriod]:
    nested = item.get(key)
    if not isinstance(nested, list):
        return []
    periods: list[DashaPeriod] = []
    for child in nested:
        if isinstance(child, dict):
            periods.append(_dasha_period(child))
    return periods


def dasha_from_vendor(raw: list[dict[str, object]], backend: str) -> DashaTimeline:
    periods: list[DashaPeriod] = []
    for item in raw:
        antars: list[DashaPeriod] = []
        nested_obj = item.get("antardasha")
        nested_list: list[object] = nested_obj if isinstance(nested_obj, list) else []
        for sub in nested_list:
            if not isinstance(sub, dict):
                continue
            antar = _dasha_period(sub)
            antar.pratyantardasha = _nested_periods(sub, "pratyantardasha")
            antars.append(antar)
        maha = _dasha_period(item)
        maha.antardasha = antars
        periods.append(maha)
    return DashaTimeline(system="vimshottari", periods=periods, backend=backend)


class JyotishApiVedicProvider:
    """IVedicProvider using vendored vedic-jyotish-api mapping + our ephemeris."""

    def __init__(self, ephemeris: IEphemerisProvider) -> None:
        self._ephemeris = ephemeris

    def _house_cusps(
        self, datetime_utc: datetime, latitude: float, longitude: float
    ) -> tuple[list[float], float]:
        getter = getattr(self._ephemeris, "get_sidereal_house_cusps", None)
        if not callable(getter):
            raise TypeError(
                "JyotishApiVedicProvider needs an ephemeris with get_sidereal_house_cusps "
                "(SwissEphemerisProvider). IEphemerisProvider is unchanged."
            )
        return getter(datetime_utc, latitude, longitude)

    def get_kundli(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> KundliResult:
        when = _require_aware_utc(datetime_utc)
        positions = self._ephemeris.get_planetary_positions(when, latitude, longitude)
        cusps, lagna_longitude = self._house_cusps(when, latitude, longitude)
        retrograde = {name: name in NODES for name, _field in GRAHA_FIELDS}
        return assemble_kundli(
            graha_longitudes_from_ephemeris(positions),
            lagna_longitude,
            cusps,
            retrograde,
            backend="jyotish_api",
        )

    def get_vimshottari_dasha(
        self,
        datetime_utc: datetime,
        latitude: float,
        longitude: float,
    ) -> DashaTimeline:
        when = _require_aware_utc(datetime_utc)
        moon = self._ephemeris.get_planetary_positions(when, latitude, longitude).moon.sidereal
        raw = compute_mahadasha(moon, when, levels=3)
        return dasha_from_vendor(raw, backend="jyotish_api")

    def get_guna_milan(
        self,
        datetime_utc_a: datetime,
        latitude_a: float,
        longitude_a: float,
        datetime_utc_b: datetime,
        latitude_b: float,
        longitude_b: float,
    ) -> GunaMilanResult:
        moon_a = self._ephemeris.get_planetary_positions(
            _require_aware_utc(datetime_utc_a), latitude_a, longitude_a
        ).moon.sidereal
        moon_b = self._ephemeris.get_planetary_positions(
            _require_aware_utc(datetime_utc_b), latitude_b, longitude_b
        ).moon.sidereal
        return evaluate_guna_milan(
            moon_key_from_longitude(moon_a),
            moon_key_from_longitude(moon_b),
            backend="jyotish_api",
        )
