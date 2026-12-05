"""Gauri Choghadiya weekday start table (date-independent) and one live case."""

from __future__ import annotations

import sys
from datetime import date

import pytest

from app.services.ephemeris import SwissEphemerisProvider
from app.services.panchang import DrikPanchangProvider, _choghadiya_name

# Classical Gauri Choghadiya starting muhurta (weekday 0 = Sunday).
# Day: weekday lord. Night: 5th weekday-lord counting inclusive.
# Same as PyHora jhora.const.gauri_choghadiya_{day,night}_table.
_DAY_START = ("Udveg", "Amrit", "Rog", "Labh", "Shubh", "Chal", "Kaal")
_NIGHT_START = ("Shubh", "Chal", "Kaal", "Udveg", "Amrit", "Rog", "Labh")
_DAY_CYCLE = ("Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog")
_NIGHT_CYCLE = ("Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg")
_WEEKDAYS = ("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")

# PyHora type ids: 0=Udveg, 1=Chal, 2=Labh, 3=Amrit, 4=Kaal, 5=Shubh, 6=Rog
_PYHORA_TYPE_NAME = ("Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog")


def test_choghadiya_weekday_starts_match_classical_table() -> None:
    for weekday, day_start, night_start in zip(range(7), _DAY_START, _NIGHT_START, strict=True):
        assert _choghadiya_name(weekday, 0, "day") == day_start, _WEEKDAYS[weekday]
        assert _choghadiya_name(weekday, 0, "night") == night_start, _WEEKDAYS[weekday]
        day_index = _DAY_CYCLE.index(day_start)
        night_index = _NIGHT_CYCLE.index(night_start)
        for slot in range(8):
            assert _choghadiya_name(weekday, slot, "day") == _DAY_CYCLE[(day_index + slot) % 7]
            assert (
                _choghadiya_name(weekday, slot, "night") == _NIGHT_CYCLE[(night_index + slot) % 7]
            )


def test_choghadiya_tables_match_pyhora_const() -> None:
    # Load PyHora through the service wrapper (AGPL isolation); do not import jhora here.
    from app.services.pyhora import PyHoraVedicProvider

    assert PyHoraVedicProvider is not None
    jhora = sys.modules.get("jhora")
    if jhora is None or getattr(jhora, "__il_stub__", False):
        pytest.skip("Real PyHora (jhora.const) is required for this cross-check.")
    const = getattr(jhora, "const", None) or sys.modules.get("jhora.const")
    if const is None or not hasattr(const, "gauri_choghadiya_night_table"):
        pytest.skip("jhora.const Gauri tables are not available.")

    for weekday in range(7):
        day_row = const.gauri_choghadiya_day_table[weekday]
        night_row = const.gauri_choghadiya_night_table[weekday]
        for slot in range(8):
            assert _choghadiya_name(weekday, slot, "day") == _PYHORA_TYPE_NAME[day_row[slot]]
            assert _choghadiya_name(weekday, slot, "night") == _PYHORA_TYPE_NAME[night_row[slot]]


def _require_real_panchanga() -> None:
    module = sys.modules.get("panchanga")
    if module is None or getattr(module, "__il_stub__", False):
        pytest.fail("Real drik-panchanga (import panchanga) is required.")


def test_nashik_thursday_2026_09_10_night_starts_amrit() -> None:
    _require_real_panchanga()
    result = DrikPanchangProvider(SwissEphemerisProvider()).get_panchang(
        date(2026, 9, 10),
        19.9975,
        73.7898,
        "Asia/Kolkata",
    )
    assert result.vaara.name == "Thursday"
    day = [item.name for item in result.choghadiya if item.session == "day"]
    night = [item.name for item in result.choghadiya if item.session == "night"]
    assert day == [
        "Shubh",
        "Rog",
        "Udveg",
        "Chal",
        "Labh",
        "Amrit",
        "Kaal",
        "Shubh",
    ]
    assert night == [
        "Amrit",
        "Chal",
        "Rog",
        "Kaal",
        "Labh",
        "Udveg",
        "Shubh",
        "Amrit",
    ]


def test_rise_flags_use_swiss_apparent_default() -> None:
    _require_real_panchanga()
    DrikPanchangProvider(SwissEphemerisProvider())
    module = sys.modules["panchanga"]
    assert module._rise_flags == 0
