# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Find Mercury 2027 stations (tropical) with Swiss Ephemeris speed zero-crossings."""

from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta

import swisseph as swe

SIGNS = [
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
]


def jd_of(when: datetime) -> float:
    result = swe.utc_to_jd(
        when.year, when.month, when.day, when.hour, when.minute, when.second, swe.GREG_CAL
    )
    return float(result[1])


def mercury(when: datetime) -> tuple[float, float]:
    jd = jd_of(when)
    result = swe.calc_ut(jd, swe.MERCURY, swe.FLG_SWIEPH | swe.FLG_SPEED | swe.FLG_MOSEPH)
    coords = result[0]
    return float(coords[0]) % 360.0, float(coords[3])


def sign_label(lon: float) -> str:
    sign = SIGNS[int(lon // 30) % 12]
    deg = lon % 30
    whole = int(deg)
    minutes = int(round((deg - whole) * 60))
    if minutes == 60:
        whole += 1
        minutes = 0
    if whole == 30:
        sign = SIGNS[(SIGNS.index(sign) + 1) % 12]
        whole = 0
    return f"{sign} {whole}°{minutes:02d}"


def find_stations(start: datetime, end: datetime) -> list[dict]:
    step = timedelta(hours=6)
    stations: list[dict] = []
    t = start
    prev_t = t
    _lon, prev_speed = mercury(t)
    t += step
    while t <= end:
        lon, speed = mercury(t)
        if prev_speed == 0 or (prev_speed < 0) != (speed < 0):
            lo, hi = prev_t, t
            for _ in range(40):
                mid = lo + (hi - lo) / 2
                _ml, ms = mercury(mid)
                if (ms < 0) == (prev_speed < 0):
                    lo = mid
                else:
                    hi = mid
            station = lo + (hi - lo) / 2
            slon, sspeed = mercury(station)
            kind = "retrograde" if prev_speed > 0 and sspeed <= 0 else "direct"
            # speed at exact zero is ~0; kind from the side we crossed
            if prev_speed > 0:
                kind = "retrograde"
            else:
                kind = "direct"
            stations.append(
                {
                    "kind": kind,
                    "utc": station.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "longitude": round(slon, 4),
                    "sign": sign_label(slon),
                }
            )
        prev_t, prev_speed = t, speed
        t += step
    return stations


def first_direct_crossing(start: datetime, end: datetime, target: float) -> datetime | None:
    """First time direct Mercury reaches target longitude, moving forward."""
    step = timedelta(hours=6)
    t = start
    prev_t = t
    prev_lon, prev_speed = mercury(t)
    t += step
    while t <= end:
        lon, speed = mercury(t)
        if prev_speed > 0 and speed > 0:
            # unwrap short arc
            delta = (lon - prev_lon + 540) % 360 - 180
            # did we pass target going forward?
            span_start = prev_lon
            # check if target is inside the forward arc
            forward = (target - span_start + 360) % 360
            if 0 <= forward <= (delta + 360) % 360 and forward <= abs(delta) + 0.01:
                lo, hi = prev_t, t
                for _ in range(40):
                    mid = lo + (hi - lo) / 2
                    ml, _ms = mercury(mid)
                    crossed = (target - span_start + 360) % 360
                    now = (ml - span_start + 360) % 360
                    if now < crossed:
                        lo = mid
                    else:
                        hi = mid
                return lo + (hi - lo) / 2
        prev_t, prev_lon, prev_speed = t, lon, speed
        t += step
    return None


def main() -> None:
    stations = find_stations(datetime(2027, 1, 1, tzinfo=UTC), datetime(2027, 12, 15, tzinfo=UTC))
    # pair rx then direct
    periods = []
    i = 0
    while i + 1 < len(stations):
        if stations[i]["kind"] != "retrograde":
            i += 1
            continue
        rx, direct = stations[i], stations[i + 1]
        rx_time = datetime.fromisoformat(rx["utc"].replace("Z", "+00:00"))
        direct_time = datetime.fromisoformat(direct["utc"].replace("Z", "+00:00"))
        # pre-shadow: direct motion reaches the direct-station degree before rx
        pre = first_direct_crossing(
            rx_time - timedelta(days=40),
            rx_time,
            direct["longitude"],
        )
        post = first_direct_crossing(
            direct_time,
            direct_time + timedelta(days=40),
            rx["longitude"],
        )
        periods.append(
            {
                "retrograde": rx,
                "direct": direct,
                "preShadow": pre.strftime("%Y-%m-%dT%H:%M:%SZ") if pre else None,
                "postShadow": post.strftime("%Y-%m-%dT%H:%M:%SZ") if post else None,
            }
        )
        i += 2
    # Sign boundary while retrograde: longitude crosses a 30 degree edge backward.
    for period in periods:
        rx_time = datetime.fromisoformat(period["retrograde"]["utc"].replace("Z", "+00:00"))
        direct_time = datetime.fromisoformat(period["direct"]["utc"].replace("Z", "+00:00"))
        t = rx_time
        prev_lon, _ = mercury(t)
        step = timedelta(hours=1)
        found = None
        while t < direct_time:
            t += step
            lon, _speed = mercury(t)
            prev_sign = int(prev_lon // 30)
            now_sign = int(lon // 30)
            if now_sign != prev_sign and found is None:
                lo, hi = t - step, t
                for _ in range(30):
                    mid = lo + (hi - lo) / 2
                    ml, _ms = mercury(mid)
                    if int(ml // 30) == prev_sign:
                        lo = mid
                    else:
                        hi = mid
                cross = lo + (hi - lo) / 2
                found = {
                    "utc": cross.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "into": SIGNS[int(mercury(cross)[0] // 30) % 12],
                }
            prev_lon = lon
        period["signBoundary"] = found
    print(json.dumps({"stations": stations, "periods": periods}, indent=2))


if __name__ == "__main__":
    main()
