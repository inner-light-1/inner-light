#!/usr/bin/env python3
"""Generate the 2027 sky calendar rows in data/sky-events.json.

Sources:
  * Planetary stations: data/sky/sky-events-2026-2028.json (Swiss Ephemeris, Moshier).
  * New/full moons, equinoxes/solstices, eclipses: computed here with swisseph
    (FLG_MOSEPH, geocentric apparent, tropical).
  * Hindu festivals: tithi rules for New Delhi (amanta months, Lahiri ayanamsa).
  * Eid / Ramadan: Umm al-Qura-style rule at Mecca (conjunction before sunset and
    moonset after sunset on the evening of conjunction). Estimates only.

Events dated before GEN_START are kept from the existing file; everything from
GEN_START onward is regenerated, so the script is idempotent.

Usage (from inner-light-frontend):
  python scripts/gen-sky-events-2027.py
  # or: poetry -C ../inner-light-calc-engine run python scripts/gen-sky-events-2027.py
"""

from __future__ import annotations

import json
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import swisseph as swe

ROOT = Path(__file__).resolve().parents[1]
OUT_PATH = ROOT / "data" / "sky-events.json"
STATIONS_PATH = ROOT / "data" / "sky" / "sky-events-2026-2028.json"

UPDATED = "2026-12-05"
PRIMARY_YEAR = 2027
GEN_START = datetime(2026, 12, 1, tzinfo=timezone.utc)
GEN_END = datetime(2028, 1, 1, tzinfo=timezone.utc)

CALENDAR_HREF = "/astrology/2027-calendar"
ECLIPSE_HREF = "/blog/eclipses-2027-dates-visibility"
MERCURY_HREF = "/blog/mercury-retrograde-2027"

FLAGS = swe.FLG_MOSEPH
SID_FLAGS = swe.FLG_MOSEPH | swe.FLG_SIDEREAL

ZONES = {
    "usEastern": ZoneInfo("America/New_York"),
    "usPacific": ZoneInfo("America/Los_Angeles"),
    "uk": ZoneInfo("Europe/London"),
    "australiaEastern": ZoneInfo("Australia/Sydney"),
}
IST = ZoneInfo("Asia/Kolkata")
MECCA_TZ = ZoneInfo("Asia/Riyadh")
DELHI = (77.2090, 28.6139, 216.0)
MECCA = (39.8262, 21.4225, 277.0)

SIGNS = [
    "aries", "taurus", "gemini", "cancer", "leo", "virgo",
    "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces",
]
AMANTA_MONTHS = [
    "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
    "Ashvina", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna",
]
FULL_MOON_NAMES = {
    1: "Wolf Moon", 2: "Snow Moon", 3: "Worm Moon", 4: "Pink Moon", 5: "Flower Moon",
    6: "Strawberry Moon", 7: "Buck Moon", 8: "Sturgeon Moon", 9: "Corn Moon",
    10: "Hunter's Moon", 11: "Beaver Moon", 12: "Cold Moon",
}


# --------------------------------------------------------------------------- time


def jd_from_dt(dt: datetime) -> float:
    dt = dt.astimezone(timezone.utc)
    hours = dt.hour + dt.minute / 60 + dt.second / 3600 + dt.microsecond / 3.6e9
    return swe.julday(dt.year, dt.month, dt.day, hours)


def dt_from_jd(jd: float) -> datetime:
    y, m, d, h = swe.revjul(jd)
    return datetime(y, m, d, tzinfo=timezone.utc) + timedelta(hours=h)


def round_minute(dt: datetime) -> datetime:
    return (dt + timedelta(seconds=30)).replace(second=0, microsecond=0)


def iso_utc(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:00.000Z")


def human_dt(dt: datetime, tz: ZoneInfo) -> str:
    local = dt.astimezone(tz)
    hour = local.hour % 12 or 12
    ampm = "AM" if local.hour < 12 else "PM"
    return f"{local:%a} {local.day} {local:%b %Y}, {hour}:{local:%M} {ampm} {local.tzname()}"


def long_date(dt: datetime | date) -> str:
    return f"{dt.day} {dt:%B %Y}"


def zones_for(dt: datetime) -> dict[str, str]:
    return {key: human_dt(dt, tz) for key, tz in ZONES.items()}


def date_zones(day: date, note: str) -> dict[str, str]:
    label = f"{day:%a} {day.day} {day:%b %Y} ({note})"
    return {key: label for key in ZONES}


# ------------------------------------------------------------------ astronomy core


def lon(jd: float, body: int, flags: int = FLAGS) -> float:
    return swe.calc_ut(jd, body, flags)[0][0]


def elongation(jd: float) -> float:
    return (lon(jd, swe.MOON) - lon(jd, swe.SUN)) % 360.0


def sign_of(longitude: float) -> str:
    return SIGNS[int(longitude // 30) % 12]


def find_crossings(func, target: float, start_jd: float, end_jd: float, step: float) -> list[float]:
    """Roots of an increasing angle func(jd) passing `target` (degrees, mod 360)."""

    def g(jd: float) -> float:
        return (func(jd) - target + 180.0) % 360.0 - 180.0

    roots: list[float] = []
    a, ga = start_jd, g(start_jd)
    while a < end_jd:
        b = a + step
        gb = g(b)
        if ga < 0 <= gb and gb - ga < 90:
            lo, hi = a, b
            for _ in range(60):
                mid = (lo + hi) / 2
                if g(mid) < 0:
                    lo = mid
                else:
                    hi = mid
            roots.append((lo + hi) / 2)
        a, ga = b, gb
    return roots


def sunrise(day: date, geopos, tz: ZoneInfo) -> float:
    local_midnight = datetime(day.year, day.month, day.day, tzinfo=tz)
    return swe.rise_trans(jd_from_dt(local_midnight), swe.SUN, swe.CALC_RISE, geopos, 0, 0, FLAGS)[1][0]


def sunset(day: date, geopos, tz: ZoneInfo) -> float:
    local_midnight = datetime(day.year, day.month, day.day, tzinfo=tz)
    return swe.rise_trans(jd_from_dt(local_midnight), swe.SUN, swe.CALC_SET, geopos, 0, 0, FLAGS)[1][0]


def moonset_after(jd: float, geopos) -> float:
    return swe.rise_trans(jd, swe.MOON, swe.CALC_SET, geopos, 0, 0, FLAGS)[1][0]


# ---------------------------------------------------------------------- stations


def station_events() -> list[dict]:
    catalog = json.loads(STATIONS_PATH.read_text(encoding="utf8"))
    stations = sorted(catalog["stations"], key=lambda s: s["utc"])
    events: list[dict] = []
    for index, station in enumerate(stations):
        when = datetime.strptime(station["utc"], "%Y-%m-%dT%H:%MZ").replace(tzinfo=timezone.utc)
        if not (GEN_START <= when < GEN_END):
            continue
        planet = station["planet"]
        name = planet.capitalize()
        retro = station["event"] == "stations retrograde"
        position = f"{station['degree']}°{station['minute']:02d}′ {station['sign']}"
        counterpart = next(
            (s for s in stations[index + 1 :] if s["planet"] == planet and s["event"] != station["event"]),
            None,
        )
        follow = ""
        if counterpart:
            other = datetime.strptime(counterpart["utc"], "%Y-%m-%dT%H:%MZ")
            follow = (
                f" It turns direct on {long_date(other)} at {counterpart['degree']}°{counterpart['minute']:02d}′ {counterpart['sign']}."
                if retro
                else f" Next retrograde station: {long_date(other)}."
            )
        events.append(
            {
                "id": f"{planet}-{'rx' if retro else 'direct'}-{when:%Y-%m-%d}",
                "kind": "retrograde",
                "title": f"{name} stations {'retrograde' if retro else 'direct'}",
                "summary": (
                    f"{name} stations {'retrograde' if retro else 'direct'} at {position} on "
                    f"{long_date(when)} at {when:%H:%M} UTC.{follow}"
                ),
                "startsAt": iso_utc(when),
                "href": MERCURY_HREF if planet == "mercury" and when.year == 2027 else "/astrology/retrogrades-today",
                "zones": zones_for(when),
                "bodySign": station["sign"].lower(),
            }
        )
    return events


# ------------------------------------------------------------------- moon phases


def moon_phase_jds(start_jd: float, end_jd: float) -> tuple[list[float], list[float]]:
    return (
        find_crossings(elongation, 0.0, start_jd, end_jd, 1.0),
        find_crossings(elongation, 180.0, start_jd, end_jd, 1.0),
    )


def full_moon_names(full_dts: list[datetime], sept_equinox: datetime) -> dict[datetime, str]:
    names = {dt: FULL_MOON_NAMES[dt.month] for dt in full_dts}
    seen: dict[tuple[int, int], int] = {}
    for dt in full_dts:
        key = (dt.year, dt.month)
        seen[key] = seen.get(key, 0) + 1
        if seen[key] == 2:
            names[dt] = "Blue Moon"
    harvest = min(full_dts, key=lambda dt: abs(dt - sept_equinox))
    names[harvest] = "Harvest Moon"
    later = [dt for dt in full_dts if dt > harvest]
    if later:
        names[later[0]] = "Hunter's Moon"
        if harvest.month == 10 and later[0].month == 11:
            for dt in full_dts:
                if dt.year == harvest.year and dt.month == 9:
                    names[dt] = "Corn Moon"
    return names


def moon_events(new_jds: list[float], full_jds: list[float], sept_equinox: datetime) -> list[dict]:
    events: list[dict] = []
    for jd in new_jds:
        when = round_minute(dt_from_jd(jd))
        if not (GEN_START <= when < GEN_END):
            continue
        sign = sign_of(lon(jd, swe.MOON))
        events.append(
            {
                "id": f"new-moon-{when:%Y-%m-%d}",
                "kind": "moon",
                "title": f"New Moon in {sign.capitalize()}",
                "summary": f"New Moon in {sign.capitalize()} on {long_date(when)} at {when:%H:%M} UTC.",
                "startsAt": iso_utc(when),
                "href": "/astrology/moon-phase",
                "zones": zones_for(when),
                "bodySign": sign,
            }
        )
    full_dts = [round_minute(dt_from_jd(jd)) for jd in full_jds]
    names = full_moon_names(full_dts, sept_equinox)
    for jd, when in zip(full_jds, full_dts):
        if not (GEN_START <= when < GEN_END):
            continue
        sign = sign_of(lon(jd, swe.MOON))
        events.append(
            {
                "id": f"full-moon-{when:%Y-%m-%d}",
                "kind": "moon",
                "title": f"Full Moon in {sign.capitalize()} ({names[when]})",
                "summary": (
                    f"Full Moon ({names[when]}) in {sign.capitalize()} on {long_date(when)} at "
                    f"{when:%H:%M} UTC."
                ),
                "startsAt": iso_utc(when),
                "href": "/astrology/moon-phase",
                "zones": zones_for(when),
                "bodySign": sign,
            }
        )
    return events


# ------------------------------------------------------- equinoxes and solstices

SEASONS = [
    (0.0, "march-equinox", "March equinox", "The Sun reaches 0° Aries: spring begins in the Northern Hemisphere and autumn in the Southern."),
    (90.0, "june-solstice", "June solstice", "The Sun reaches 0° Cancer: longest day in the Northern Hemisphere, shortest in the Southern."),
    (180.0, "september-equinox", "September equinox", "The Sun reaches 0° Libra: autumn begins in the Northern Hemisphere and spring in the Southern."),
    (270.0, "december-solstice", "December solstice", "The Sun reaches 0° Capricorn: shortest day in the Northern Hemisphere, longest in the Southern."),
]


def season_events(start_jd: float, end_jd: float) -> tuple[list[dict], datetime]:
    events: list[dict] = []
    sept_equinox = None
    for target, slug, title, blurb in SEASONS:
        for jd in find_crossings(lambda j: lon(j, swe.SUN), target, start_jd, end_jd, 1.0):
            when = round_minute(dt_from_jd(jd))
            if slug == "september-equinox" and when.year == PRIMARY_YEAR:
                sept_equinox = when
            if not (GEN_START <= when < GEN_END):
                continue
            events.append(
                {
                    "id": f"{slug}-{when.year}",
                    "kind": "other",
                    "title": f"{title} {when.year}",
                    "summary": f"{blurb} Exact moment: {long_date(when)} at {when:%H:%M} UTC.",
                    "startsAt": iso_utc(when),
                    "href": f"{CALENDAR_HREF}#{slug}-{when.year}",
                    "zones": zones_for(when),
                    "bodySign": sign_of(target + 0.01),
                }
            )
    assert sept_equinox is not None
    return events, sept_equinox


# ---------------------------------------------------------------------- eclipses


def solar_kind(flag: int) -> str:
    if flag & swe.ECL_ANNULAR_TOTAL:
        return "Hybrid"
    if flag & swe.ECL_TOTAL:
        return "Total"
    if flag & swe.ECL_ANNULAR:
        return "Annular"
    return "Partial"


def lunar_kind(flag: int) -> str:
    if flag & swe.ECL_TOTAL:
        return "Total"
    if flag & swe.ECL_PARTIAL:
        return "Partial"
    return "Penumbral"


def eclipse_events(start_jd: float, end_jd: float) -> list[dict]:
    events: list[dict] = []
    jd = start_jd
    while True:
        flag, tret = swe.sol_eclipse_when_glob(jd, FLAGS, 0, False)
        if tret[0] >= end_jd:
            break
        jd = tret[0] + 1
        when = round_minute(dt_from_jd(tret[0]))
        if not (GEN_START <= when < GEN_END):
            continue
        kind = solar_kind(flag)
        begin = dt_from_jd(tret[2])
        end = dt_from_jd(tret[3])
        _, geopos, attr = swe.sol_eclipse_where(tret[0], FLAGS)
        sign = sign_of(lon(tret[0], swe.SUN))
        lat = f"{abs(geopos[1]):.1f}°{'N' if geopos[1] >= 0 else 'S'}"
        lng = f"{abs(geopos[0]):.1f}°{'E' if geopos[0] >= 0 else 'W'}"
        events.append(
            {
                "id": f"solar-eclipse-{kind.lower()}-{when:%Y-%m-%d}",
                "kind": "eclipse",
                "title": f"{kind} solar eclipse in {sign.capitalize()}",
                "summary": (
                    f"{kind} solar eclipse on {long_date(when)}. Greatest eclipse at {when:%H:%M} UTC "
                    f"near {lat} {lng} (magnitude {attr[0]:.3f}); partial phases worldwide "
                    f"{begin:%H:%M}–{end:%H:%M} UTC."
                ),
                "startsAt": iso_utc(when),
                "endsAt": iso_utc(round_minute(end)),
                "href": ECLIPSE_HREF,
                "zones": zones_for(when),
                "bodySign": sign,
            }
        )
    jd = start_jd
    while True:
        flag, tret = swe.lun_eclipse_when(jd, FLAGS, 0, False)
        if tret[0] >= end_jd:
            break
        jd = tret[0] + 1
        when = round_minute(dt_from_jd(tret[0]))
        if not (GEN_START <= when < GEN_END):
            continue
        kind = lunar_kind(flag)
        p1 = dt_from_jd(tret[6])
        p4 = dt_from_jd(tret[7])
        attr = swe.lun_eclipse_how(tret[0], (0, 0, 0), FLAGS)[1]
        sign = sign_of(lon(tret[0], swe.MOON))
        magnitude = (
            f"umbral magnitude {attr[0]:.3f}" if attr[0] > 0 else f"penumbral magnitude {attr[1]:.3f}"
        )
        events.append(
            {
                "id": f"lunar-eclipse-{kind.lower()}-{when:%Y-%m-%d}",
                "kind": "eclipse",
                "title": f"{kind} lunar eclipse in {sign.capitalize()}",
                "summary": (
                    f"{kind} lunar eclipse on {long_date(when)}. Greatest eclipse at {when:%H:%M} UTC "
                    f"({magnitude}); penumbral phase {p1:%H:%M}–{p4:%H:%M} UTC."
                ),
                "startsAt": iso_utc(when),
                "endsAt": iso_utc(round_minute(p4)),
                "href": ECLIPSE_HREF,
                "zones": zones_for(when),
                "bodySign": sign,
            }
        )
    return events


# -------------------------------------------------------------- Hindu festivals


def tithi_at(jd: float) -> int:
    return int(elongation(jd) // 12) + 1


def sidereal_sun(jd: float) -> float:
    return lon(jd, swe.SUN, SID_FLAGS)


def amanta_months(new_jds: list[float]) -> list[dict]:
    """Consecutive new moons → named amanta months (adhika when no sankranti inside)."""
    months: list[dict] = []
    for start, end in zip(new_jds, new_jds[1:]):
        s_sign = int(sidereal_sun(start) // 30)
        e_sign = int(sidereal_sun(end) // 30)
        months.append(
            {
                "name": AMANTA_MONTHS[(s_sign + 1) % 12],
                "adhika": s_sign == e_sign,
                "start": start,
                "end": end,
            }
        )
    return months


def nija_month(months: list[dict], name: str, year: int) -> dict:
    for month in months:
        if month["name"] == name and not month["adhika"] and dt_from_jd(month["end"]).year == year:
            return month
    raise LookupError(f"no {name} month ending in {year}")


def delhi_clock(day: date, clock: str) -> float:
    rise = sunrise(day, DELHI, IST)
    sset = sunset(day, DELHI, IST)
    if clock == "sunrise":
        return rise
    if clock == "sunset":
        return sset
    if clock == "aparahna":
        return rise + 0.7 * (sset - rise)
    if clock == "nishita":
        next_rise = sunrise(day + timedelta(days=1), DELHI, IST)
        return (sset + next_rise) / 2
    raise ValueError(clock)


def festival_day(month: dict, tithi: int, clock: str) -> date:
    """First civil day (Delhi) whose `clock` instant falls in `tithi` inside `month`."""
    first = dt_from_jd(month["start"]).astimezone(IST).date() - timedelta(days=1)
    last = dt_from_jd(month["end"]).astimezone(IST).date() + timedelta(days=1)
    day = first
    while day <= last:
        jd = delhi_clock(day, clock)
        if month["start"] <= jd < month["end"] and tithi_at(jd) == tithi:
            return day
        day += timedelta(days=1)
    # Kshaya tithi never touches the clock: use the civil day it begins on.
    day = first
    while day <= last:
        rise = sunrise(day, DELHI, IST)
        nxt = sunrise(day + timedelta(days=1), DELHI, IST)
        if month["start"] < nxt <= month["end"] and tithi_at(rise) % 30 + 1 == tithi:
            return day
        day += timedelta(days=1)
    raise LookupError(f"tithi {tithi} not found in {month['name']}")


def makar_sankranti(year: int) -> date:
    start = jd_from_dt(datetime(year, 1, 1, tzinfo=timezone.utc))
    jd = find_crossings(sidereal_sun, 270.0, start, start + 40, 1.0)[0]
    local = dt_from_jd(jd).astimezone(IST)
    day = local.date()
    if jd > sunset(day, DELHI, IST):
        day += timedelta(days=1)
    return day


def all_day(day: date) -> str:
    return f"{day.isoformat()}T00:00:00.000Z"


def end_of_day(day: date) -> str:
    return f"{day.isoformat()}T23:59:59.000Z"


def hindu_festival_events(months: list[dict], year: int) -> list[dict]:
    magha = nija_month(months, "Magha", year)
    phalguna = nija_month(months, "Phalguna", year)
    ashvina = nija_month(months, "Ashvina", year)

    sankranti = makar_sankranti(year)
    shivaratri = festival_day(magha, 29, "nishita")
    holika = festival_day(phalguna, 15, "sunset")
    holi = holika + timedelta(days=1)
    navratri = festival_day(ashvina, 1, "sunrise")
    dussehra = festival_day(ashvina, 10, "aparahna")
    diwali = festival_day(ashvina, 30, "sunset")

    note = "Delhi panchang"
    method = "Computed for New Delhi; check your city panchang, as diaspora dates can shift by a day."
    rows = [
        ("makar-sankranti", "Makar Sankranti", sankranti, None,
         f"The Sun enters sidereal Capricorn (Lahiri); punya kaal falls on {long_date(sankranti)}. {method}"),
        ("maha-shivaratri", "Maha Shivaratri", shivaratri, None,
         f"Phalguna Krishna Chaturdashi prevails at nishita (midnight) on {long_date(shivaratri)}. {method}"),
        ("holi", "Holi", holi, None,
         f"Holika Dahan on the evening of {long_date(holika)} (Phalguna Purnima at sunset), Rangwali Holi on {long_date(holi)}. {method}"),
        ("navratri", "Sharad Navratri begins", navratri, dussehra - timedelta(days=1),
         f"Ashvina Shukla Pratipada falls on {long_date(navratri)}: Ghatasthapana day. Navratri runs to Dussehra. {method}"),
        ("dussehra", "Dussehra (Vijayadashami)", dussehra, None,
         f"Ashvina Shukla Dashami prevails in the afternoon (aparahna) of {long_date(dussehra)}. {method}"),
        ("diwali", "Diwali (Lakshmi Puja)", diwali, None,
         f"Kartika Amavasya prevails at sunset (pradosh) on {long_date(diwali)}, the Lakshmi Puja evening. {method}"),
    ]
    events = []
    for slug, title, day, end, summary in rows:
        event = {
            "id": f"{slug}-{year}",
            "kind": "festival",
            "title": f"{title} {year}",
            "summary": summary,
            "startsAt": all_day(day),
            "href": "/festivals",
            "zones": date_zones(day, note),
        }
        if end:
            event["endsAt"] = end_of_day(end)
        events.append(event)
    return events


# ------------------------------------------------------------------- Islamic dates


def umm_al_qura_day_one(conjunction_jd: float) -> date:
    """Day 1 of the month that begins after this conjunction (Mecca civil date)."""
    day = dt_from_jd(conjunction_jd).astimezone(MECCA_TZ).date()
    sset = sunset(day, MECCA, MECCA_TZ)
    if conjunction_jd < sset and moonset_after(sset - 0.2, MECCA) > sset:
        return day + timedelta(days=1)
    return day + timedelta(days=2)


def islamic_events(new_jds: list[float], year: int) -> list[dict]:
    # Ramadan 1448 AH follows the conjunction of 6 February 2027.
    anchor = jd_from_dt(datetime(year, 2, 6, 12, tzinfo=timezone.utc))
    ramadan_index = min(range(len(new_jds)), key=lambda i: abs(new_jds[i] - anchor))
    ramadan = umm_al_qura_day_one(new_jds[ramadan_index])
    fitr = umm_al_qura_day_one(new_jds[ramadan_index + 1])
    adha = umm_al_qura_day_one(new_jds[ramadan_index + 3]) + timedelta(days=9)
    note = "expected"
    method = "Umm al-Qura-style astronomical estimate for Mecca; local moon sighting can move it by a day."
    return [
        {
            "id": f"ramadan-begins-{year}",
            "kind": "festival",
            "title": f"Ramadan {year} begins",
            "summary": f"First fast of Ramadan 1448 expected on {long_date(ramadan)}. {method}",
            "startsAt": all_day(ramadan),
            "endsAt": end_of_day(fitr - timedelta(days=1)),
            "href": "/festivals",
            "zones": date_zones(ramadan, note),
        },
        {
            "id": f"eid-al-fitr-{year}",
            "kind": "festival",
            "title": f"Eid al-Fitr {year}",
            "summary": f"Eid al-Fitr (1 Shawwal 1448) expected on {long_date(fitr)}. {method}",
            "startsAt": all_day(fitr),
            "href": "/festivals",
            "zones": date_zones(fitr, note),
        },
        {
            "id": f"eid-al-adha-{year}",
            "kind": "festival",
            "title": f"Eid al-Adha {year}",
            "summary": f"Eid al-Adha (10 Dhu al-Hijjah 1448) expected on {long_date(adha)}. {method}",
            "startsAt": all_day(adha),
            "href": "/festivals",
            "zones": date_zones(adha, note),
        },
    ]


# ------------------------------------------------------------------- cross-check


def cross_check_moons(events: list[dict]) -> float:
    catalog = json.loads(STATIONS_PATH.read_text(encoding="utf8"))
    reference = {
        (p["phase"], p["utc"][:10]): datetime.strptime(p["utc"], "%Y-%m-%dT%H:%MZ").replace(tzinfo=timezone.utc)
        for p in catalog["moon_phases"]
        if p["phase"] in ("New Moon", "Full Moon")
    }
    worst = 0.0
    for event in events:
        if event["kind"] != "moon":
            continue
        phase = "New Moon" if event["id"].startswith("new-") else "Full Moon"
        ref = reference.get((phase, event["startsAt"][:10]))
        if ref is None:
            continue
        ours = datetime.strptime(event["startsAt"], "%Y-%m-%dT%H:%M:00.000Z").replace(tzinfo=timezone.utc)
        worst = max(worst, abs((ours - ref).total_seconds()) / 60)
    return worst


# -------------------------------------------------------------------------- main


def main() -> int:
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    start_jd = jd_from_dt(GEN_START - timedelta(days=60))
    end_jd = jd_from_dt(GEN_END + timedelta(days=60))

    new_jds, full_jds = moon_phase_jds(start_jd, end_jd)
    seasons, sept_equinox = season_events(start_jd, end_jd)
    months = amanta_months(new_jds)

    generated = [
        *station_events(),
        *moon_events(new_jds, full_jds, sept_equinox),
        *seasons,
        *eclipse_events(jd_from_dt(GEN_START), jd_from_dt(GEN_END)),
        *hindu_festival_events(months, PRIMARY_YEAR),
        *islamic_events(new_jds, PRIMARY_YEAR),
    ]
    ids = [e["id"] for e in generated]
    duplicates = {i for i in ids if ids.count(i) > 1}
    if duplicates:
        raise SystemExit(f"duplicate ids: {sorted(duplicates)}")

    existing = json.loads(OUT_PATH.read_text(encoding="utf8")) if OUT_PATH.exists() else {"events": []}
    cutoff = iso_utc(GEN_START)
    kept = [e for e in existing.get("events", []) if e["startsAt"] < cutoff and e["id"] not in set(ids)]
    events = sorted([*kept, *generated], key=lambda e: (e["startsAt"], e["id"]))

    OUT_PATH.write_text(
        json.dumps({"updated": UPDATED, "year": PRIMARY_YEAR, "events": events}, ensure_ascii=False, indent=2)
        + "\n",
        encoding="utf8",
    )

    year_rows = [e for e in events if e["startsAt"].startswith(str(PRIMARY_YEAR))]
    counts: dict[str, int] = {}
    for event in year_rows:
        counts[event["kind"]] = counts.get(event["kind"], 0) + 1
    print(f"wrote {OUT_PATH.relative_to(ROOT)}: {len(events)} events ({len(kept)} kept from before {cutoff[:10]})")
    print(f"{PRIMARY_YEAR}: {len(year_rows)} rows {json.dumps(counts, sort_keys=True)}")
    print(f"moon phases vs catalog: max diff {cross_check_moons(generated):.1f} min")
    for event in year_rows:
        if event["kind"] in ("eclipse", "festival", "other"):
            print(f"  {event['startsAt']}  {event['title']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
