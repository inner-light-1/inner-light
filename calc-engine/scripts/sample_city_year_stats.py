# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Sample day-length / sunrise / Rahu Kaal ranges for almanac cities (2026)."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.services.ephemeris import SwissEphemerisProvider  # noqa: E402
from app.services.panchang import DrikPanchangProvider  # noqa: E402

YEAR = 2026
DATES = [date(YEAR, month, 15) for month in range(1, 13)]
PROVIDER = DrikPanchangProvider(SwissEphemerisProvider())


def minutes(t) -> float:
    return t.hour * 60 + t.minute + t.second / 60


def fmt_clock(t) -> str:
    h = t.hour
    m = t.minute
    period = "PM" if h >= 12 else "AM"
    h12 = 12 if h % 12 == 0 else h % 12
    return f"{h12}:{m:02d} {period}"


def fmt_hours(mins: float) -> str:
    """Format a minute span; 60 minutes rolls into the next hour (2 h 0 min)."""
    if mins < 0 or mins != mins:  # NaN
        return "0 h 0 min"
    total = int(round(mins))
    h = total // 60
    m = total % 60
    return f"{h} h {m} min"


def sample(city: dict) -> dict | None:
    provider = PROVIDER
    shortest = float("inf")
    longest = 0.0
    earliest = None
    latest = None
    min_rahu = float("inf")
    max_rahu = 0.0
    count = 0
    for d in DATES:
        try:
            row = provider.get_panchang(d, city["latitude"], city["longitude"], city["timezone"])
        except Exception as exc:  # noqa: BLE001 — sample script continues on edge dates
            print(f"  skip {city['slug']} {d}: {exc}", flush=True)
            continue
        count += 1
        day_len = minutes(row.sunset) - minutes(row.sunrise)
        if 0 < day_len < shortest:
            shortest = day_len
        if day_len > longest:
            longest = day_len
        if earliest is None or minutes(row.sunrise) < minutes(earliest):
            earliest = row.sunrise
        if latest is None or minutes(row.sunrise) > minutes(latest):
            latest = row.sunrise
        rahu = minutes(row.rahu_kaal.end) - minutes(row.rahu_kaal.start)
        if rahu < 0:
            rahu += 24 * 60
        if rahu < min_rahu:
            min_rahu = rahu
        if rahu > max_rahu:
            max_rahu = rahu
    if not count or earliest is None or latest is None:
        return None
    return {
        "year": YEAR,
        "sampleCount": count,
        "shortestDay": fmt_hours(shortest),
        "longestDay": fmt_hours(longest),
        "shortestDayMinutes": round(shortest, 1),
        "longestDayMinutes": round(longest, 1),
        "earliestSunrise": fmt_clock(earliest),
        "latestSunrise": fmt_clock(latest),
        "minRahu": fmt_hours(min_rahu),
        "maxRahu": fmt_hours(max_rahu),
        "minRahuMinutes": round(min_rahu, 1),
        "maxRahuMinutes": round(max_rahu, 1),
    }


def main() -> None:
    cities_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])
    cities = json.loads(cities_path.read_text(encoding="utf-8"))
    out: dict[str, dict] = {}
    for city in cities:
        slug = city["slug"]
        print(f"sampling {slug}...", flush=True)
        stats = sample(city)
        if stats:
            out[slug] = {**city, **stats}
        else:
            print(f"FAILED {slug}", flush=True)
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"wrote {out_path} ({len(out)} cities)", flush=True)


if __name__ == "__main__":
    main()
