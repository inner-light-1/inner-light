# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""
Compute 2026 Diwali-season festival civil dates for every almanac city.

Rules (documented on site pages; one consistent choice when sources differ):
- dhanteras: Krishna Trayodashi present during Pradosh (sunset + 3 muhurtas)
- naraka-chaturdashi: Chaturdashi present in [moonrise, sunrise] abhyang window
- diwali: Amavasya present during Pradosh
- govardhan-puja: Pratipada (Prathama) present during Pratahkala (first fifth of day)
- bhai-dooj: Dwitiya present during Aparahna (fourth fifth of day)
- dussehra: Dashami present during Aparahna (kept for city tables)

Reads: ../frontend/scripts/.tmp-almanac-cities.json
Writes:
  ../frontend/src/features/guides/content/festival-observances-2026.json
  ../frontend/src/features/panchang/data/city-month-samples-2026.json
"""

from __future__ import annotations

import json
import sys
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT.parent / "frontend"
CITIES_PATH = FRONTEND / "scripts" / ".tmp-almanac-cities.json"
OUT_FESTIVALS = FRONTEND / "src" / "features" / "guides" / "content" / "festival-observances-2026.json"
OUT_MONTHS = FRONTEND / "src" / "features" / "panchang" / "data" / "city-month-samples-2026.json"

sys.path.insert(0, str(ROOT))

from app.services.ephemeris import SwissEphemerisProvider  # noqa: E402
from app.services.panchang import DrikPanchangProvider  # noqa: E402

YEAR = 2026
MUHURTA_MIN = 48
PRADOSH_MUHURTAS = 3

# Narrow windows so earlier fortnight matches (e.g. Ashwin Trayodashi) are ignored.
SCAN_BY_FESTIVAL: dict[str, tuple[date, date]] = {
    "dussehra": (date(YEAR, 10, 15), date(YEAR, 10, 25)),
    "dhanteras": (date(YEAR, 11, 1), date(YEAR, 11, 12)),
    "naraka-chaturdashi": (date(YEAR, 11, 1), date(YEAR, 11, 12)),
    "diwali": (date(YEAR, 11, 1), date(YEAR, 11, 12)),
    "govardhan-puja": (date(YEAR, 11, 1), date(YEAR, 11, 14)),
    "bhai-dooj": (date(YEAR, 11, 1), date(YEAR, 11, 16)),
}
SCAN_START = min(start for start, _ in SCAN_BY_FESTIVAL.values())
SCAN_END = max(end for _, end in SCAN_BY_FESTIVAL.values())


@dataclass
class DayLimb:
    d: date
    tithi: str
    ends: time | None
    sunrise: time
    sunset: time
    moonrise: time | None


def to_min(t: time) -> int:
    return t.hour * 60 + t.minute + t.second // 60


def add_minutes(t: time, minutes: int) -> time:
    total = to_min(t) + minutes
    total %= 24 * 60
    return time(hour=total // 60, minute=total % 60)


def ends_instant(day: DayLimb) -> datetime | None:
    """Map time-only ends_at onto a real local instant relative to sunrise."""
    if day.ends is None:
        return None
    tz = ZoneInfo("UTC")  # placeholder; caller attaches tz when formatting
    # If ends_at is at or before sunrise, it falls on the next civil morning.
    if to_min(day.ends) <= to_min(day.sunrise):
        return datetime.combine(day.d + timedelta(days=1), day.ends)
    return datetime.combine(day.d, day.ends)


def tithi_spans(day: DayLimb, prev: DayLimb | None) -> tuple[datetime, datetime] | None:
    if day.ends is None:
        return None
    end = ends_instant(day)
    if end is None:
        return None
    if prev and prev.ends is not None:
        start = ends_instant(prev)
        if start is None:
            return None
        # prev.ends is start of current sunrise tithi
        return start, end
    return datetime.combine(day.d, time(0, 0)), end


def overlaps(a0: datetime, a1: datetime, b0: datetime, b1: datetime) -> bool:
    return a0 < b1 and b0 < a1


def window_day_fraction(day: DayLimb, start_fifth: int, end_fifth: int) -> tuple[datetime, datetime]:
    """Fifths of daytime: 0-based start inclusive, end exclusive (0..5)."""
    day_len = to_min(day.sunset) - to_min(day.sunrise)
    if day_len <= 0:
        day_len += 24 * 60
    part = day_len / 5.0
    start = datetime.combine(day.d, day.sunrise) + timedelta(minutes=part * start_fifth)
    end = datetime.combine(day.d, day.sunrise) + timedelta(minutes=part * end_fifth)
    return start, end


def pradosh_window(day: DayLimb, next_sunrise: time | None) -> tuple[datetime, datetime]:
    start = datetime.combine(day.d, day.sunset)
    # Prefer 3 muhurtas; clamp to night length when known.
    duration = PRADOSH_MUHURTAS * MUHURTA_MIN
    if next_sunrise is not None:
        night = to_min(next_sunrise) + 24 * 60 - to_min(day.sunset)
        if 0 < night < 24 * 60:
            duration = min(duration, max(int(night * 3 / 8), MUHURTA_MIN))
    end = start + timedelta(minutes=duration)
    return start, end


def abhyang_window(day: DayLimb, prev: DayLimb | None) -> tuple[datetime, datetime] | None:
    """Moonrise to sunrise while preparing the morning bath on civil day D."""
    sunrise_dt = datetime.combine(day.d, day.sunrise)
    moon = day.moonrise
    if moon is not None and to_min(moon) < to_min(day.sunrise):
        moon_dt = datetime.combine(day.d, moon)
    elif prev and prev.moonrise is not None and to_min(prev.moonrise) >= to_min(prev.sunset):
        moon_dt = datetime.combine(prev.d, prev.moonrise)
    elif moon is not None:
        moon_dt = datetime.combine(day.d - timedelta(days=1), moon)
    else:
        moon_dt = sunrise_dt - timedelta(minutes=96)
    if moon_dt >= sunrise_dt:
        moon_dt = sunrise_dt - timedelta(minutes=48)
    return moon_dt, sunrise_dt


def all_tithi_spans(days: list[DayLimb], want: str) -> list[tuple[datetime, datetime]]:
    spans: list[tuple[datetime, datetime]] = []
    for i, day in enumerate(days):
        if day.tithi != want:
            continue
        prev = days[i - 1] if i > 0 else None
        span = tithi_spans(day, prev)
        if span:
            spans.append(span)
    return spans


def tithi_active_at(days: list[DayLimb], want: str, instant: datetime) -> bool:
    return any(span[0] <= instant < span[1] for span in all_tithi_spans(days, want))


def tithi_overlaps_window(days: list[DayLimb], want: str, win0: datetime, win1: datetime) -> bool:
    return any(overlaps(span[0], span[1], win0, win1) for span in all_tithi_spans(days, want))


def tithi_span_near(days: list[DayLimb], want: str, around: date) -> tuple[datetime, datetime] | None:
    """Prefer the tithi span closest to the observance civil day."""
    spans = all_tithi_spans(days, want)
    if not spans:
        return None
    target = datetime.combine(around, time(12, 0))
    return min(spans, key=lambda span: abs((span[0] - target).total_seconds()))


def observe(
    days: list[DayLimb],
    want: str,
    kind: str,
    window: tuple[date, date],
) -> date | None:
    start, end = window
    candidates: list[tuple[date, float]] = []
    for i, day in enumerate(days):
        if day.d < start or day.d > end:
            continue
        nxt = days[i + 1] if i + 1 < len(days) else None
        prev = days[i - 1] if i > 0 else None
        if kind == "pradosh":
            win0, win1 = pradosh_window(day, nxt.sunrise if nxt else None)
            # Pradosh vyapini: sought tithi must cover sunset (start of Pradosh).
            if tithi_active_at(days, want, win0):
                return day.d
            continue
        if kind == "aparahna":
            win0, win1 = window_day_fraction(day, 3, 4)
            # Prefer the day where the tithi is already running at Aparahna start
            # (matches DrikPanchang when Dwitiya begins mid-Aparahna on the prior day).
            if tithi_active_at(days, want, win0):
                return day.d
            continue
        if kind == "pratahkala":
            win0, win1 = window_day_fraction(day, 0, 1)
            if tithi_active_at(days, want, win0):
                return day.d
            continue
        if kind == "abhyang":
            ab = abhyang_window(day, prev)
            if not ab:
                continue
            win0, win1 = ab
            # Bath window: Chaturdashi must cover some part of moonrise-to-sunrise.
            if tithi_overlaps_window(days, want, win0, win1):
                best = 0.0
                for span in all_tithi_spans(days, want):
                    if not overlaps(span[0], span[1], win0, win1):
                        continue
                    overlap = (min(span[1], win1) - max(span[0], win0)).total_seconds()
                    best = max(best, overlap)
                candidates.append((day.d, best))
            continue
    if candidates:
        candidates.sort(key=lambda row: (-row[1], row[0]))
        return candidates[0][0]
    return None


RULES = {
    "dhanteras": {
        "tithi": "Trayodashi",
        "kind": "pradosh",
        "rule": "Trayodashi present during Pradosh (after sunset)",
    },
    "naraka-chaturdashi": {
        "tithi": "Chaturdashi",
        "kind": "abhyang",
        "rule": "Chaturdashi present in the pre-sunrise abhyang snan window",
    },
    "diwali": {
        "tithi": "Amavasya",
        "kind": "pradosh",
        "rule": "Amavasya present during Pradosh (after sunset)",
    },
    "govardhan-puja": {
        "tithi": "Prathama",
        "kind": "pratahkala",
        "rule": "Pratipada present during Pratahkala (first fifth of the day)",
    },
    "bhai-dooj": {
        "tithi": "Dwitiya",
        "kind": "aparahna",
        "rule": "Dwitiya present during Aparahna (fourth fifth of the day)",
    },
    "dussehra": {
        "tithi": "Dashami",
        "kind": "aparahna",
        "rule": "Dashami present during Aparahna (fourth fifth of the day)",
    },
}


def load_days(provider: DrikPanchangProvider, lat: float, lon: float, tz: str) -> list[DayLimb]:
    out: list[DayLimb] = []
    d = SCAN_START
    while d <= SCAN_END:
        try:
            r = provider.get_panchang(d, lat, lon, tz)
            out.append(
                DayLimb(
                    d=d,
                    tithi=r.tithi.name,
                    ends=r.tithi.ends_at,
                    sunrise=r.sunrise,
                    sunset=r.sunset,
                    moonrise=r.moonrise,
                )
            )
        except Exception as exc:  # noqa: BLE001
            print(f"  skip {d}: {exc}")
        d += timedelta(days=1)
    return out


def format_pradosh_label(sunset: time) -> str:
    end = add_minutes(sunset, PRADOSH_MUHURTAS * MUHURTA_MIN)
    return f"Sunset {sunset.strftime('%H:%M')}; Pradosh to {end.strftime('%H:%M')}"


def main() -> None:
    if not CITIES_PATH.exists():
        raise SystemExit(f"Missing {CITIES_PATH}; run frontend scripts/export-almanac-cities.ts first")

    cities = json.loads(CITIES_PATH.read_text(encoding="utf-8"))
    provider = DrikPanchangProvider(SwissEphemerisProvider())

    festivals_out: dict[str, dict] = {
        "meta": {
            "year": YEAR,
            "engine": "inner-light-calc-engine DrikPanchangProvider",
            "ayanamsha": "lahiri",
            "rules": {k: v["rule"] for k, v in RULES.items()},
            "note": (
                "One consistent classical rule per festival. "
                "Dhanteras and Diwali use Pradosh vyapini; "
                "Bhai Dooj and Dussehra use Aparahna; "
                "Govardhan uses Pratahkala Pratipada; "
                "Naraka Chaturdashi uses abhyang snan before sunrise."
            ),
        },
        "byFestival": {},
    }
    months_out: dict[str, dict] = {"year": YEAR, "cities": {}}

    expected = {
        ("dhanteras", "delhi"): "2026-11-06",
        ("dhanteras", "new-york"): "2026-11-06",
        ("diwali", "delhi"): "2026-11-08",
        ("diwali", "new-york"): "2026-11-08",
        ("naraka-chaturdashi", "delhi"): "2026-11-08",
        ("naraka-chaturdashi", "new-york"): "2026-11-07",
        ("govardhan-puja", "delhi"): "2026-11-10",
        ("govardhan-puja", "new-york"): "2026-11-09",
        ("bhai-dooj", "delhi"): "2026-11-11",
        ("bhai-dooj", "new-york"): "2026-11-10",
    }

    for i, city in enumerate(cities):
        slug = city["slug"]
        print(f"[{i + 1}/{len(cities)}] {slug}", flush=True)
        days = load_days(provider, city["latitude"], city["longitude"], city["timezone"])
        if not days:
            raise SystemExit(f"No panchang days for {slug}")

        city_fest: dict[str, dict] = {}
        for fid, spec in RULES.items():
            obs = observe(days, spec["tithi"], spec["kind"], SCAN_BY_FESTIVAL[fid])
            if obs is None:
                raise SystemExit(f"{slug}: no date for {fid}")
            span = tithi_span_near(days, spec["tithi"], obs)
            tithi_start = span[0].strftime("%Y-%m-%dT%H:%M:%S") if span else ""
            tithi_end = span[1].strftime("%Y-%m-%dT%H:%M:%S") if span else ""
            day = next(d for d in days if d.d == obs)
            city_fest[fid] = {
                "date": obs.isoformat(),
                "rule": spec["rule"],
                "tithiStart": tithi_start,
                "tithiEnd": tithi_end,
                "sunset": day.sunset.strftime("%H:%M:%S"),
                "sunrise": day.sunrise.strftime("%H:%M:%S"),
                "pradoshWindow": format_pradosh_label(day.sunset),
            }
            key = (fid, slug)
            if key in expected and city_fest[fid]["date"] != expected[key]:
                raise SystemExit(
                    f"Expected {fid} {slug}={expected[key]} got {city_fest[fid]['date']}"
                )

        festivals_out.setdefault("byCity", {})[slug] = city_fest

        # Mid-month samples
        month_rows = []
        for month in range(1, 13):
            d = date(YEAR, month, 15)
            r = provider.get_panchang(d, city["latitude"], city["longitude"], city["timezone"])
            day_len = to_min(r.sunset) - to_min(r.sunrise)
            if day_len <= 0:
                day_len += 24 * 60
            rahu = max(day_len // 8, 1)
            month_rows.append(
                {
                    "month": d.strftime("%b"),
                    "date": d.isoformat(),
                    "sunrise": r.sunrise.strftime("%H:%M"),
                    "sunset": r.sunset.strftime("%H:%M"),
                    "dayLength": f"{day_len // 60} h {day_len % 60:02d} min",
                    "rahuLength": f"{rahu // 60} h {rahu % 60:02d} min",
                }
            )
        months_out["cities"][slug] = month_rows

    # Index by festival for quick Delhi headline lookups
    for fid in RULES:
        festivals_out["byFestival"][fid] = {
            slug: festivals_out["byCity"][slug][fid]
            for slug in festivals_out["byCity"]
        }

    OUT_FESTIVALS.parent.mkdir(parents=True, exist_ok=True)
    OUT_MONTHS.parent.mkdir(parents=True, exist_ok=True)
    OUT_FESTIVALS.write_text(json.dumps(festivals_out, indent=2) + "\n", encoding="utf-8")
    OUT_MONTHS.write_text(json.dumps(months_out, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_FESTIVALS}")
    print(f"Wrote {OUT_MONTHS}")


if __name__ == "__main__":
    main()
