# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light
# Uses Swiss Ephemeris under the AGPL option (Astrodienst AG).

from __future__ import annotations

from datetime import UTC, date, datetime, time, timedelta
from math import ceil
from typing import Any
from zoneinfo import ZoneInfo

import panchanga

from app.schemas.ephemeris import PlanetaryPositions
from app.schemas.panchang import (
    ChoghadiyaPeriod,
    MoonVisibilityResult,
    PanchangLimb,
    PanchangResult,
    TimeWindow,
)
from app.services.protocols import IEphemerisProvider
from app.services.timeutil import timezone_offset_hours

_JD_UNIX_EPOCH = 2440587.5

TITHI_NAMES: tuple[str, ...] = (
    "Prathama",
    "Dwitiya",
    "Tritiya",
    "Chaturthi",
    "Panchami",
    "Shashthi",
    "Saptami",
    "Ashtami",
    "Navami",
    "Dashami",
    "Ekadashi",
    "Dwadashi",
    "Trayodashi",
    "Chaturdashi",
    "Purnima",
    "Prathama",
    "Dwitiya",
    "Tritiya",
    "Chaturthi",
    "Panchami",
    "Shashthi",
    "Saptami",
    "Ashtami",
    "Navami",
    "Dashami",
    "Ekadashi",
    "Dwadashi",
    "Trayodashi",
    "Chaturdashi",
    "Amavasya",
)

NAKSHATRA_NAMES: tuple[str, ...] = (
    "Ashwini",
    "Bharani",
    "Krittika",
    "Rohini",
    "Mrigashira",
    "Ardra",
    "Punarvasu",
    "Pushya",
    "Ashlesha",
    "Magha",
    "Purva Phalguni",
    "Uttara Phalguni",
    "Hasta",
    "Chitra",
    "Swati",
    "Vishakha",
    "Anuradha",
    "Jyeshtha",
    "Mula",
    "Purva Ashadha",
    "Uttara Ashadha",
    "Shravana",
    "Dhanishta",
    "Shatabhisha",
    "Purva Bhadrapada",
    "Uttara Bhadrapada",
    "Revati",
)

YOGA_NAMES: tuple[str, ...] = (
    "Vishkambha",
    "Priti",
    "Ayushman",
    "Saubhagya",
    "Shobhana",
    "Atiganda",
    "Sukarman",
    "Dhriti",
    "Shula",
    "Ganda",
    "Vriddhi",
    "Dhruva",
    "Vyaghata",
    "Harshana",
    "Vajra",
    "Siddhi",
    "Vyatipata",
    "Variyan",
    "Parigha",
    "Shiva",
    "Siddha",
    "Sadhya",
    "Shubha",
    "Shukla",
    "Brahma",
    "Indra",
    "Vaidhriti",
)

KARANA_CYCLE: tuple[str, ...] = (
    "Bava",
    "Balava",
    "Kaulava",
    "Taitila",
    "Garaja",
    "Vanija",
    "Vishti",
)

VAARA_NAMES: tuple[str, ...] = (
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
)

# Gauri Choghadiya: day and night each have their own 7-name cycle and a
# separate per-weekday starting muhurta (not a continuation of the day cycle).
# drik-panchanga gauri_chogadiya() returns the 16 end-times only; names live here.
#
# Day starts with the weekday lord (Sun=Udveg … Sat=Kaal). Night uses a
# different cycle and starts with the 5th weekday-lord counting inclusive
# (Sun→Jupiter=Shubh, Mon→Venus=Chal, … Sat→Mercury=Labh). Same tables as
# PyHora jhora.const.gauri_choghadiya_{day,night}_table (0=Udveg … 6=Rog).
_DAY_CHOGHADIYA: tuple[str, ...] = (
    "Udveg",
    "Chal",
    "Labh",
    "Amrit",
    "Kaal",
    "Shubh",
    "Rog",
)
_NIGHT_CHOGHADIYA: tuple[str, ...] = (
    "Shubh",
    "Amrit",
    "Chal",
    "Rog",
    "Kaal",
    "Labh",
    "Udveg",
)
_DAY_START_INDEX: tuple[int, ...] = (0, 3, 6, 2, 5, 1, 4)
_NIGHT_START_INDEX: tuple[int, ...] = (0, 2, 4, 6, 1, 3, 5)


def julian_day_ut_to_datetime(jd_ut: float) -> datetime:
    seconds = (jd_ut - _JD_UNIX_EPOCH) * 86400.0
    return datetime(1970, 1, 1, tzinfo=UTC) + timedelta(seconds=seconds)


def tithi_name(index: int) -> str:
    return TITHI_NAMES[(index - 1) % 30]


def nakshatra_name(index: int) -> str:
    return NAKSHATRA_NAMES[(index - 1) % 27]


def yoga_name(index: int) -> str:
    return YOGA_NAMES[(index - 1) % 27]


def karana_name(index: int) -> str:
    if index == 1:
        return "Kimstughna"
    if index >= 58:
        return ("Shakuni", "Chatushpada", "Naga")[index - 58]
    return KARANA_CYCLE[(index - 2) % 7]


def _as_index(value: Any) -> int:
    if isinstance(value, list | tuple) and value:
        return int(value[0])
    return int(value)


def _as_end_time(value: Any) -> time | None:
    if isinstance(value, list | tuple) and len(value) > 1:
        return _to_time(value[1])
    return None


def _to_time(value: Any) -> time:
    if isinstance(value, time):
        return value
    if isinstance(value, list | tuple) and len(value) >= 2:
        hours = int(value[0])
        minutes = int(value[1])
        seconds = int(value[2]) if len(value) > 2 else 0
        hours, minutes, seconds = _normalize_hms(hours, minutes, seconds)
        return time(hour=hours, minute=minutes, second=seconds)
    if isinstance(value, int | float):
        total = float(value)
        if total < 0:
            total %= 24.0
        hours = int(total)
        minutes = int((total - hours) * 60)
        seconds = int(round(((total - hours) * 60 - minutes) * 60))
        hours, minutes, seconds = _normalize_hms(hours, minutes, seconds)
        return time(hour=hours, minute=minutes, second=seconds)
    raise TypeError(f"Cannot convert {value!r} to time")


def _normalize_hms(hours: int, minutes: int, seconds: int) -> tuple[int, int, int]:
    """Wrap a civil clock into 00:00:00–23:59:59.

    drik ``to_dms`` uses ``int()`` toward zero, so a time a few minutes before
    local midnight arrives as negative minutes and seconds (``[0, -18, -59]``).
    ``hours %= 24`` does not borrow those fields, and ``datetime.time`` then
    raises ``ValueError``. Fold the whole clock into seconds first.
    """
    total = hours * 3600 + minutes * 60 + seconds
    total %= 24 * 3600
    hours, rem = divmod(total, 3600)
    minutes, seconds = divmod(rem, 60)
    return int(hours), int(minutes), int(seconds)


def _karana_at_sunrise(jd: float, place: Any) -> list[Any]:
    """Karana in force at local sunrise, and when it ends.

    ``panchanga.karana`` takes ``sunrise()[0]``, which is already the local
    Julian day (UT plus the offset), then adds the offset again when it
    converts the end to a clock. Tithi subtracts the offset first. The extra
    shift is ``tz`` hours. On Pacific Standard Time (UTC−8) that pushes the
    end before local midnight, ``to_dms`` emits negative minutes, and
    ``datetime.time`` raises. The calc-engine turns that into HTTP 422.
    """
    tz = float(place.timezone)
    rise = panchanga.sunrise(jd, place)[0] - tz / 24.0
    moon_phase = panchanga.lunar_phase(rise)
    index = ceil(moon_phase / 6)
    degrees_left = index * 6 - moon_phase
    offsets = (0.25, 0.5, 0.75, 1.0)
    relative_motion = [
        ((panchanga.lunar_longitude(rise + t) - panchanga.lunar_longitude(rise)) % 360)
        - ((panchanga.solar_longitude(rise + t) - panchanga.solar_longitude(rise)) % 360)
        for t in offsets
    ]
    approx_end = panchanga.inverse_lagrange(offsets, relative_motion, degrees_left)
    ends = (rise + approx_end - jd) * 24 + tz
    return [int(index), panchanga.to_dms(ends)]


def _window(raw: Any) -> TimeWindow:
    if not isinstance(raw, list | tuple) or len(raw) < 2:
        raise ValueError(f"Expected a start/end pair, got {raw!r}")
    return TimeWindow(start=_to_time(raw[0]), end=_to_time(raw[1]))


def _choghadiya_name(weekday: int, slot: int, session: str) -> str:
    if session == "day":
        start = _DAY_START_INDEX[weekday]
        cycle = _DAY_CHOGHADIYA
    else:
        start = _NIGHT_START_INDEX[weekday]
        cycle = _NIGHT_CHOGHADIYA
    return cycle[(start + slot) % 7]


class DrikPanchangProvider:
    """IPanchangProvider backed by drik-panchanga, using IEphemerisProvider for longitudes."""

    def __init__(self, ephemeris: IEphemerisProvider) -> None:
        self._ephemeris = ephemeris
        self._lat = 0.0
        self._lon = 0.0
        self._positions_cache: dict[float, PlanetaryPositions] = {}
        self._bind_ephemeris_hooks()

    def _bind_ephemeris_hooks(self) -> None:
        # Keep Swiss Ephemeris in Lahiri mode used by SwissEphemerisProvider.
        panchanga.set_ayanamsa_mode = lambda: None
        panchanga.reset_ayanamsa_mode = lambda: None
        panchanga.set_chosen_ayanamsa("lahiri")
        panchanga.solar_longitude = lambda jd: self._positions_at_jd(jd).sun.sidereal
        panchanga.lunar_longitude = lambda jd: self._positions_at_jd(jd).moon.sidereal
        # Apparent civil rise/set: Swiss default (upper limb + refraction ≈ −0.833°).
        # drik-panchanga ships BIT_DISC_CENTER|BIT_NO_REFRACTION (geometric Hindu rising).
        panchanga._rise_flags = 0

    def _positions_at_jd(self, jd_ut: float) -> PlanetaryPositions:
        key = round(float(jd_ut), 8)
        cached = self._positions_cache.get(key)
        if cached is None:
            cached = self._ephemeris.get_planetary_positions(
                julian_day_ut_to_datetime(float(jd_ut)),
                self._lat,
                self._lon,
            )
            self._positions_cache[key] = cached
        return cached

    def get_panchang(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> PanchangResult:
        self._lat = latitude
        self._lon = longitude
        self._positions_cache = {}
        noon = datetime(date.year, date.month, date.day, 12, 0, tzinfo=ZoneInfo(timezone))
        tz_hours = timezone_offset_hours(timezone, noon)
        place = panchanga.Place(latitude, longitude, tz_hours)
        jd = panchanga.gregorian_to_jd(panchanga.Date(date.year, date.month, date.day))

        tithi_raw = panchanga.tithi(jd, place)
        nak_raw = panchanga.nakshatra(jd, place)
        yoga_raw = panchanga.yoga(jd, place)
        karana_raw = _karana_at_sunrise(jd, place)
        vaara_index = int(panchanga.vaara(jd))
        sunrise = _to_time(panchanga.sunrise(jd, place)[1])
        sunset = _to_time(panchanga.sunset(jd, place)[1])
        moonrise = _to_time(panchanga.moonrise(jd, place))
        moonset = _to_time(panchanga.moonset(jd, place))
        choghadiya = self._choghadiya(jd, place, vaara_index, sunrise, sunset)

        tithi_index = _as_index(tithi_raw)
        nak_index = _as_index(nak_raw)
        yoga_index = _as_index(yoga_raw)
        karana_index = _as_index(karana_raw)
        return PanchangResult(
            date=date,
            latitude=latitude,
            longitude=longitude,
            timezone=timezone,
            tithi=PanchangLimb(
                index=tithi_index, name=tithi_name(tithi_index), ends_at=_as_end_time(tithi_raw)
            ),
            nakshatra=PanchangLimb(
                index=nak_index, name=nakshatra_name(nak_index), ends_at=_as_end_time(nak_raw)
            ),
            yoga=PanchangLimb(
                index=yoga_index, name=yoga_name(yoga_index), ends_at=_as_end_time(yoga_raw)
            ),
            karana=PanchangLimb(
                index=karana_index,
                name=karana_name(karana_index),
                ends_at=_as_end_time(karana_raw),
            ),
            vaara=PanchangLimb(index=vaara_index, name=VAARA_NAMES[vaara_index]),
            sunrise=sunrise,
            sunset=sunset,
            moonrise=moonrise,
            moonset=moonset,
            choghadiya=choghadiya,
            rahu_kaal=_window(panchanga.rahu_kalam(jd, place)),
            yamaganda=_window(panchanga.yamaganda_kalam(jd, place)),
            gulika=_window(panchanga.gulika_kalam(jd, place)),
            abhijit_muhurta=_window(panchanga.abhijit_muhurta(jd, place)),
        )

    def get_moon_visibility(
        self,
        date: date,
        latitude: float,
        longitude: float,
        timezone: str,
    ) -> MoonVisibilityResult:
        self._lat = latitude
        self._lon = longitude
        self._positions_cache = {}
        noon = datetime(date.year, date.month, date.day, 12, 0, tzinfo=ZoneInfo(timezone))
        tz_hours = timezone_offset_hours(timezone, noon)
        place = panchanga.Place(latitude, longitude, tz_hours)
        jd = panchanga.gregorian_to_jd(panchanga.Date(date.year, date.month, date.day))
        sunset = _to_time(panchanga.sunset(jd, place)[1])
        when_local = datetime.combine(date, sunset, tzinfo=ZoneInfo(timezone))
        elongation, altitude = self._ephemeris.moon_sun_at_horizon(
            when_local.astimezone(UTC),
            latitude,
            longitude,
        )
        return MoonVisibilityResult(
            date=date,
            latitude=latitude,
            longitude=longitude,
            timezone=timezone,
            sunset=sunset,
            elongation_degrees=elongation,
            moon_altitude_degrees=altitude,
        )

    def _choghadiya(
        self,
        jd: float,
        place: Any,
        weekday: int,
        sunrise: time,
        sunset: time,
    ) -> list[ChoghadiyaPeriod]:
        ends = panchanga.gauri_chogadiya(jd, place)
        if not isinstance(ends, list | tuple) or len(ends) < 16:
            raise RuntimeError(f"gauri_chogadiya returned unexpected value: {ends!r}")
        day_ends = [_to_time(item) for item in ends[:8]]
        night_ends = [_to_time(item) for item in ends[8:16]]
        periods: list[ChoghadiyaPeriod] = []
        day_starts = [sunrise, *day_ends[:-1]]
        for slot, (start, end) in enumerate(zip(day_starts, day_ends, strict=True)):
            periods.append(
                ChoghadiyaPeriod(
                    name=_choghadiya_name(weekday, slot, "day"),
                    start=start,
                    end=end,
                    session="day",
                )
            )
        night_starts = [sunset, *night_ends[:-1]]
        for slot, (start, end) in enumerate(zip(night_starts, night_ends, strict=True)):
            periods.append(
                ChoghadiyaPeriod(
                    name=_choghadiya_name(weekday, slot, "night"),
                    start=start,
                    end=end,
                    session="night",
                )
            )
        return periods


def tithi_index_from_longitudes(sun_sidereal: float, moon_sidereal: float) -> int:
    phase = (moon_sidereal - sun_sidereal) % 360.0
    index = int(ceil(phase / 12.0))
    return 30 if index == 0 else index
