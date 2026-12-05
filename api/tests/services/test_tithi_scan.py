"""Tithi-scan matcher. Recorded 2026 Delhi limbs are from GET /panchang.

Published civil dates used to validate the matcher (not taken from the scan):
- Diwali / Kartik Amavasya: Sunday 8 November 2026
  (Drik-style published calendars; Shubh Panchang; PanchangBodh).
- Karwa Chauth: Thursday 29 October 2026 (Drik Panchang festival page).
- Papankusha Ekadashi: Thursday 22 October 2026 (AstroSage / PanchangBodh Delhi).
- Prabodhini / Devutthana Ekadashi: Friday 20 November 2026 (Drik Panchang).
"""

from __future__ import annotations

from datetime import date, time

from app.schemas.panchang import ChoghadiyaPeriod, PanchangLimb, PanchangResult, TimeWindow
from app.schemas.tithi_scan import TithiScanCondition
from app.services.tithi_scan import result_matches, tithi_at_named_clock

_WINDOW = TimeWindow(start=time(12, 0), end=time(12, 48))
_CHOGHADIYA = [
    ChoghadiyaPeriod(
        name="Udveg",
        start=time(6, 0),
        end=time(7, 30),
        session="day" if i < 8 else "night",
    )
    for i in range(16)
]


def _day(
    civil: date,
    *,
    index: int,
    name: str,
    ends_at: time,
    sunrise: time,
    sunset: time,
    moonrise: time,
) -> PanchangResult:
    return PanchangResult(
        date=civil,
        latitude=28.6328027,
        longitude=77.2197713,
        timezone="Asia/Kolkata",
        tithi=PanchangLimb(index=index, name=name, ends_at=ends_at),
        nakshatra=PanchangLimb(index=1, name="Ashwini"),
        yoga=PanchangLimb(index=1, name="Vishkambha"),
        karana=PanchangLimb(index=1, name="Kimstughna"),
        vaara=PanchangLimb(index=1, name="Sunday"),
        sunrise=sunrise,
        sunset=sunset,
        moonrise=moonrise,
        moonset=time(6, 0),
        choghadiya=_CHOGHADIYA,
        rahu_kaal=_WINDOW,
        yamaganda=_WINDOW,
        gulika=_WINDOW,
        abhijit_muhurta=_WINDOW,
    )


# Live GET /api/v1/panchang for Delhi (28.6328027, 77.2197713) on these dates.
NOV_7 = _day(
    date(2026, 11, 7),
    index=28,
    name="Trayodashi",
    ends_at=time(10, 48, 23),
    sunrise=time(6, 37, 7),
    sunset=time(17, 32, 7),
    moonrise=time(4, 38, 28),
)
NOV_8 = _day(
    date(2026, 11, 8),
    index=29,
    name="Chaturdashi",
    ends_at=time(11, 28, 22),
    sunrise=time(6, 37, 52),
    sunset=time(17, 31, 29),
    moonrise=time(5, 36, 32),
)
NOV_9 = _day(
    date(2026, 11, 9),
    index=30,
    name="Amavasya",
    ends_at=time(12, 32, 6),
    sunrise=time(6, 38, 38),
    sunset=time(17, 30, 53),
    moonrise=time(6, 35, 7),
)
OCT_28 = _day(
    date(2026, 10, 28),
    index=18,
    name="Tritiya",
    ends_at=time(1, 7, 12),
    sunrise=time(6, 29, 54),
    sunset=time(17, 39, 34),
    moonrise=time(19, 11, 14),
)
OCT_29 = _day(
    date(2026, 10, 29),
    index=19,
    name="Chaturthi",
    ends_at=time(22, 10, 38),
    sunrise=time(6, 30, 36),
    sunset=time(17, 38, 44),
    moonrise=time(20, 11, 48),
)
OCT_21 = _day(
    date(2026, 10, 21),
    index=10,
    name="Dashami",
    ends_at=time(14, 12, 23),
    sunrise=time(6, 25, 16),
    sunset=time(17, 45, 55),
    moonrise=time(14, 50, 38),
)
OCT_22 = _day(
    date(2026, 10, 22),
    index=11,
    name="Ekadashi",
    ends_at=time(14, 48, 35),
    sunrise=time(6, 25, 55),
    sunset=time(17, 44, 57),
    moonrise=time(15, 20, 55),
)
NOV_19 = _day(
    date(2026, 11, 19),
    index=9,
    name="Navami",
    ends_at=time(7, 6, 38),
    sunrise=time(6, 46, 28),
    sunset=time(17, 26, 10),
    moonrise=time(13, 47, 52),
)
NOV_20 = _day(
    date(2026, 11, 20),
    index=10,
    name="Dashami",
    ends_at=time(7, 16, 5),
    sunrise=time(6, 47, 16),
    sunset=time(17, 25, 51),
    moonrise=time(14, 17, 40),
)
NOV_21 = _day(
    date(2026, 11, 21),
    index=12,
    name="Dwadashi",
    ends_at=time(4, 56, 59),
    sunrise=time(6, 48, 3),
    sunset=time(17, 25, 32),
    moonrise=time(14, 49, 32),
)


def test_diwali_is_amavasya_at_sunset_8_november() -> None:
    condition = TithiScanCondition(tithi="Amavasya", at="sunset")
    assert tithi_at_named_clock(NOV_8, "sunset") == (30, "Amavasya")
    assert result_matches(NOV_8, condition, None)
    assert not result_matches(NOV_7, condition, None)
    assert not result_matches(NOV_9, condition, None)


def test_karwa_chauth_is_krishna_chaturthi_at_moonrise_29_october() -> None:
    condition = TithiScanCondition(tithi="Chaturthi", paksha="krishna", at="moonrise")
    assert tithi_at_named_clock(OCT_29, "moonrise") == (19, "Chaturthi")
    assert result_matches(OCT_29, condition, None)
    assert not result_matches(OCT_28, condition, None)


def test_papankusha_ekadashi_vrat_is_22_october() -> None:
    condition = TithiScanCondition(tithi="Ekadashi", vrat=True)
    assert result_matches(OCT_22, condition, _day(
        date(2026, 10, 23),
        index=12,
        name="Dwadashi",
        ends_at=time(14, 36, 25),
        sunrise=time(6, 26, 34),
        sunset=time(17, 44, 1),
        moonrise=time(15, 50, 56),
    ))
    assert not result_matches(OCT_21, condition, OCT_22)


def test_prabodhini_ekadashi_vrat_is_20_november() -> None:
    condition = TithiScanCondition(tithi="Ekadashi", vrat=True)
    assert result_matches(NOV_20, condition, NOV_21)
    assert not result_matches(NOV_19, condition, NOV_20)
    assert not result_matches(NOV_21, condition, NOV_21)
