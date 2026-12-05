# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Map planetary longitudes into natal/kundli display rows (no houses)."""

from __future__ import annotations

from app.schemas.astrology import NatalPlanet, PlanetaryPositions
from app.schemas.vedic import GrahaPosition
from app.services.dignity import graha_dignity
from app.services.lords import nakshatra_lord_from_longitude, rashi_lord_from_longitude

UNKNOWN_TIME_NOTE = (
    "Birth time unknown: ascendant and houses are omitted because they require "
    "a clock time. Sun and Moon signs (and other planetary signs) are computed "
    "at the start of the civil birth date in the birth timezone — not at a "
    "guessed time such as noon."
)

POSITIONS_UNKNOWN_TIME_NOTE = (
    "Birth time unknown: positions are computed at local midnight on the birth "
    "date, not at a real birth time. Sun and outer-planet positions are reliable; "
    "Moon position may be off by several degrees without an exact time."
)

ZODIAC_SIGNS: tuple[str, ...] = (
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
)

_POSITION_GRAHAS: tuple[tuple[str, str], ...] = (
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


def sign_from_longitude(longitude: float) -> str:
    return ZODIAC_SIGNS[int(longitude % 360.0 // 30.0)]


def planets_from_positions(positions: PlanetaryPositions, *, sidereal: bool) -> list[NatalPlanet]:
    payload = positions.model_dump()
    planets: list[NatalPlanet] = []
    for name, field in _POSITION_GRAHAS:
        lon = float(payload[field]["sidereal" if sidereal else "tropical"])
        planets.append(
            NatalPlanet(
                name=name,
                sign=sign_from_longitude(lon),
                degree=lon % 30.0,
                longitude=lon % 360.0,
                house=None,
                retrograde=False,
                rashi_lord=rashi_lord_from_longitude(lon),
                nakshatra_lord=nakshatra_lord_from_longitude(lon),
            )
        )
    return planets


def grahas_from_positions(positions: PlanetaryPositions) -> list[GrahaPosition]:
    payload = positions.model_dump()
    grahas: list[GrahaPosition] = []
    for name, field in _POSITION_GRAHAS:
        lon = float(payload[field]["sidereal"]) % 360.0
        grahas.append(
            GrahaPosition(
                name=name,
                sign=sign_from_longitude(lon),
                degree=lon % 30.0,
                longitude=lon,
                house=None,
                retrograde=name in {"Rahu", "Ketu"},
                nakshatra=None,
                pada=None,
                rashi_lord=rashi_lord_from_longitude(lon),
                nakshatra_lord=nakshatra_lord_from_longitude(lon),
                dignity=graha_dignity(name, lon),
            )
        )
    return grahas
