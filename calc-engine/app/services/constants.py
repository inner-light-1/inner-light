# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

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

VEDIC_PLANET_NAMES: tuple[str, ...] = (
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
    "Rahu",
    "Ketu",
)


def sign_from_longitude(longitude: float) -> str:
    index = int(longitude % 360.0 // 30.0) % 12
    return ZODIAC_SIGNS[index]


def rasi_from_longitude(longitude: float) -> int:
    return int(longitude % 360.0 // 30.0) % 12 + 1
