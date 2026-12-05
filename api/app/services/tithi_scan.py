# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Scan existing panchang days for a tithi (and optional paksha / clock).

No new astronomy: each civil day is the current GET /panchang calculation.
Tithi at sunrise is the limb already on the result; tithi at sunset or moonrise
is that limb until ``ends_at``, then the next name in the 30-tithi cycle.

``vrat=True`` uses a Smarta-style fasting day: the civil day whose sunrise
tithi is the target, or — if the target never covers a sunrise — the only day
on which it occurs after sunrise.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from datetime import date, time, timedelta

from app.schemas.common import PlaceInput
from app.schemas.panchang import PanchangResult
from app.schemas.tithi_scan import (
    MAX_SCAN_DAYS,
    ClockName,
    Paksha,
    TithiScanCondition,
    TithiScanMatch,
    TithiScanResult,
)
from app.services.panchang import PanchangService

# Same 30-name cycle as inner-light-calc-engine ``TITHI_NAMES`` (index 1 = Prathama).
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


def tithi_name(index: int) -> str:
    return TITHI_NAMES[(index - 1) % 30]


def paksha_for_index(index: int) -> Paksha:
    return "shukla" if ((index - 1) % 30) < 15 else "krishna"


def next_tithi_index(index: int) -> int:
    return index % 30 + 1


def normalize_tithi_name(name: str) -> str:
    return name.strip().casefold()


def _minutes(clock: time) -> float:
    return clock.hour * 60 + clock.minute + clock.second / 60 + clock.microsecond / 60_000_000


def tithi_end_minutes(sunrise: time, ends_at: time | None) -> float | None:
    """Minutes from midnight. After-midnight ends are +1440 (still this panchang day)."""
    if ends_at is None:
        return None
    end = _minutes(ends_at)
    if end < _minutes(sunrise):
        return end + 1440
    return end


def clock_minutes_on_panchang_day(sunrise: time, clock: time) -> float:
    minutes = _minutes(clock)
    if minutes < _minutes(sunrise):
        return minutes + 1440
    return minutes


def tithi_at_clock(result: PanchangResult, clock: time) -> tuple[int, str]:
    end = tithi_end_minutes(result.sunrise, result.tithi.ends_at)
    when = clock_minutes_on_panchang_day(result.sunrise, clock)
    if end is None or when < end:
        return result.tithi.index, result.tithi.name
    nxt = next_tithi_index(result.tithi.index)
    return nxt, tithi_name(nxt)


def tithi_at_named_clock(result: PanchangResult, at: ClockName) -> tuple[int, str]:
    clock = {"sunrise": result.sunrise, "sunset": result.sunset, "moonrise": result.moonrise}[at]
    if at == "sunrise":
        return result.tithi.index, result.tithi.name
    return tithi_at_clock(result, clock)


def tithi_matches(index: int, name: str, condition: TithiScanCondition) -> bool:
    if normalize_tithi_name(name) != normalize_tithi_name(condition.tithi):
        return False
    if condition.paksha is None:
        return True
    return paksha_for_index(index) == condition.paksha


def is_vrat_day(
    today: PanchangResult,
    tomorrow: PanchangResult,
    condition: TithiScanCondition,
) -> bool:
    """Smarta-style: target at sunrise, or the only civil day the target occurs."""
    if tithi_matches(today.tithi.index, today.tithi.name, condition):
        return True
    nxt = next_tithi_index(today.tithi.index)
    if not tithi_matches(nxt, tithi_name(nxt), condition):
        return False
    if today.tithi.ends_at is None:
        return False
    return not tithi_matches(tomorrow.tithi.index, tomorrow.tithi.name, condition)


def result_matches(
    today: PanchangResult,
    condition: TithiScanCondition,
    tomorrow: PanchangResult | None,
) -> bool:
    if condition.vrat:
        if tomorrow is None:
            return False
        return is_vrat_day(today, tomorrow, condition)
    index, name = tithi_at_named_clock(today, condition.at)
    return tithi_matches(index, name, condition)


def _match_row(result: PanchangResult, condition: TithiScanCondition) -> TithiScanMatch:
    index, name = tithi_at_named_clock(result, condition.at)
    return TithiScanMatch(
        date=result.date,
        tithi=result.tithi,
        tithi_at_clock=name,
        tithi_at_clock_index=index,
        paksha=paksha_for_index(index),
        sunrise=result.sunrise,
        sunset=result.sunset,
        moonrise=result.moonrise,
    )


async def scan_tithi_range(
    fetch: Callable[[date], Awaitable[PanchangResult]],
    start: date,
    end: date,
    condition: TithiScanCondition,
) -> TithiScanResult:
    if end < start:
        raise ValueError("end date must be on or after start date")
    span = (end - start).days + 1
    if span > MAX_SCAN_DAYS:
        raise ValueError(f"date range cannot exceed {MAX_SCAN_DAYS} days")

    matches: list[TithiScanMatch] = []
    day = start
    lookahead: PanchangResult | None = None
    while day <= end:
        today = lookahead if lookahead is not None and lookahead.date == day else await fetch(day)
        lookahead = None
        tomorrow: PanchangResult | None = None
        if condition.vrat:
            tomorrow = await fetch(day + timedelta(days=1))
            lookahead = tomorrow
        if result_matches(today, condition, tomorrow):
            matches.append(_match_row(today, condition))
        day += timedelta(days=1)
    return TithiScanResult(start=start, end=end, matches=matches)


async def scan_panchang_tithi(
    service: PanchangService,
    place: PlaceInput,
    start: date,
    end: date,
    condition: TithiScanCondition,
) -> TithiScanResult:
    async def fetch(civil_date: date) -> PanchangResult:
        return await service.get_panchang(civil_date, place)

    return await scan_tithi_range(fetch, start, end, condition)
