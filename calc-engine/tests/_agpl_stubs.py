"""Install lightweight stubs when AGPL calculation libraries are not installed.

Production code still imports the real packages from app/services/ only.
"""

from __future__ import annotations

import sys
from types import ModuleType, SimpleNamespace
from typing import Any


def _missing(name: str) -> bool:
    try:
        __import__(name)
    except ImportError:
        return True
    return False


def _module(name: str) -> ModuleType:
    existing = sys.modules.get(name)
    if isinstance(existing, ModuleType):
        return existing
    module = ModuleType(name)
    sys.modules[name] = module
    parent_name, _, child = name.rpartition(".")
    if parent_name:
        parent = _module(parent_name)
        setattr(parent, child, module)
    return module


def _install_swisseph() -> None:
    if not _missing("swisseph"):
        return
    swe = _module("swisseph")
    swe.__il_stub__ = True  # type: ignore[attr-defined]
    names = {
        "SUN": 0,
        "MOON": 1,
        "MERCURY": 2,
        "VENUS": 3,
        "MARS": 4,
        "JUPITER": 5,
        "SATURN": 6,
        "URANUS": 7,
        "NEPTUNE": 8,
        "PLUTO": 9,
        "TRUE_NODE": 11,
        "MEAN_NODE": 10,
        "GREG_CAL": 1,
        "SIDM_LAHIRI": 1,
        "FLG_SWIEPH": 2,
        "FLG_SIDEREAL": 64 * 1024,
        "FLG_TOPOCTR": 32768,
        "ECL2HOR": 0,
        "EQU2HOR": 1,
    }
    for key, value in names.items():
        setattr(swe, key, value)

    def utc_to_jd(*_args: Any) -> tuple[float, float]:
        return (2450000.0, 2450000.5)

    def calc_ut(_jd: float, body: int, _flags: int = 0) -> tuple[tuple[float, ...], int]:
        return ((float(body) * 12.0, 0.0, 1.0, 0.1, 0.0, 0.0), 0)

    def houses(*_args: Any) -> tuple[list[float], list[float]]:
        return [0.0] + [float(i * 30) for i in range(12)], [15.0, 285.0]

    def houses_ex(*_args: Any, **_kwargs: Any) -> tuple[list[float], list[float]]:
        return [0.0] + [float(i * 30) for i in range(12)], [15.0, 285.0]

    swe.set_ephe_path = lambda _path: None  # type: ignore[attr-defined]
    swe.set_sid_mode = lambda *_a, **_k: None  # type: ignore[attr-defined]
    swe.set_topo = lambda *_a, **_k: None  # type: ignore[attr-defined]
    swe.get_ayanamsa_ut = lambda _jd: 23.85  # type: ignore[attr-defined]
    swe.utc_to_jd = utc_to_jd  # type: ignore[attr-defined]
    swe.calc_ut = calc_ut  # type: ignore[attr-defined]
    swe.azalt = lambda *_a, **_k: (180.0, 5.0, 5.0)  # type: ignore[attr-defined]
    swe.houses = houses  # type: ignore[attr-defined]
    swe.houses_ex = houses_ex  # type: ignore[attr-defined]


def _install_kerykeion() -> None:
    if not _missing("kerykeion"):
        return
    module = _module("kerykeion")
    module.__il_stub__ = True  # type: ignore[attr-defined]

    house_names = (
        "First_House",
        "Second_House",
        "Third_House",
        "Fourth_House",
        "Fifth_House",
        "Sixth_House",
        "Seventh_House",
        "Eighth_House",
        "Ninth_House",
        "Tenth_House",
        "Eleventh_House",
        "Twelfth_House",
    )

    class AstrologicalSubject:
        def __init__(self, **_kwargs: Any) -> None:
            sun = SimpleNamespace(
                name="Sun",
                abs_pos=112.5,
                house="Tenth_House",
                retrograde=False,
            )
            moon = SimpleNamespace(
                name="Moon",
                abs_pos=200.0,
                house="First_House",
                retrograde=False,
            )
            self.sun = sun
            self.moon = moon
            for index, attr in enumerate(
                (
                    "first_house",
                    "second_house",
                    "third_house",
                    "fourth_house",
                    "fifth_house",
                    "sixth_house",
                    "seventh_house",
                    "eighth_house",
                    "ninth_house",
                    "tenth_house",
                    "eleventh_house",
                    "twelfth_house",
                )
            ):
                setattr(
                    self,
                    attr,
                    SimpleNamespace(name=house_names[index], abs_pos=float(index * 30)),
                )

    class NatalAspects:
        def __init__(self, _subject: Any, **_kwargs: Any) -> None:
            self.relevant_aspects = [
                SimpleNamespace(
                    p1_name="Sun",
                    p2_name="Moon",
                    aspect="square",
                    orbit=2.5,
                    aspect_degrees=90,
                )
            ]

    class SynastryAspects:
        def __init__(self, _a: Any, _b: Any, **_kwargs: Any) -> None:
            self.relevant_aspects = [
                SimpleNamespace(
                    p1_name="Sun",
                    p2_name="Moon",
                    aspect="trine",
                    orbit=1.0,
                    aspect_degrees=120,
                )
            ]

    module.AstrologicalSubject = AstrologicalSubject  # type: ignore[attr-defined]
    module.NatalAspects = NatalAspects  # type: ignore[attr-defined]
    module.SynastryAspects = SynastryAspects  # type: ignore[attr-defined]


def _install_jhora() -> None:
    if not _missing("jhora"):
        return
    drik = _module("jhora.panchanga.drik")
    charts = _module("jhora.horoscope.chart.charts")
    vimsottari = _module("jhora.horoscope.dhasa.graha.vimsottari")
    const = _module("jhora.const")
    utils = _module("jhora.utils")

    class Place:
        def __init__(self, name: str, lat: float, lon: float, tz: float) -> None:
            self.name = name
            self.lat = lat
            self.lon = lon
            self.tz = tz
            self.timezone = tz

    class Date:
        def __init__(self, year: int, month: int, day: int) -> None:
            self.year = year
            self.month = month
            self.day = day

    const._SUN = 0  # type: ignore[attr-defined]
    const._MOON = 1  # type: ignore[attr-defined]
    const._MARS = 2  # type: ignore[attr-defined]
    const._MERCURY = 3  # type: ignore[attr-defined]
    const._JUPITER = 4  # type: ignore[attr-defined]
    const._VENUS = 5  # type: ignore[attr-defined]
    const._SATURN = 6  # type: ignore[attr-defined]
    const._RAHU = 7  # type: ignore[attr-defined]
    const._KETU = 8  # type: ignore[attr-defined]
    const.MAHA_DHASA_DEPTH = SimpleNamespace(MAHA_DHASA_ONLY=1, ANTARA=2)  # type: ignore[attr-defined]

    drik.Place = Place  # type: ignore[attr-defined]
    drik.Date = Date  # type: ignore[attr-defined]
    drik.gregorian_to_jd = lambda _date: 2450000.0  # type: ignore[attr-defined]
    drik.set_ayanamsa_mode = lambda _name: None  # type: ignore[attr-defined]
    drik.ascendant = lambda _jd, _place: (0, 25.0)  # type: ignore[attr-defined]
    drik.sidereal_longitude = lambda _jd, planet: (90.0 + float(planet) * 10.0) % 360.0  # type: ignore[attr-defined]
    drik.planetary_positions = lambda _jd, _place: [  # type: ignore[attr-defined]
        [i, 10.0, i % 12] for i in range(9)
    ]
    drik.planets_in_retrograde = lambda _jd, _place: [7, 8]  # type: ignore[attr-defined]
    charts.rasi_chart = lambda _jd, _place: [  # type: ignore[attr-defined]
        [0, [3, 12.5]],
        [1, [4, 1.0]],
    ]
    utils.jd_to_gregorian = lambda _jd: (2000, 1, 1, 12.0)  # type: ignore[attr-defined]

    # Sign-level (0-based Aries=0). Matches jhora.const house_strengths of 4 (uccham)
    # or 0 (neecham) for the seven grahas; Rahu/Ketu omitted from dignity tests.
    _EXALT_HOUSE = {0: 0, 1: 1, 2: 9, 3: 5, 4: 3, 5: 11, 6: 6}
    _DEBIL_HOUSE = {planet: (house + 6) % 12 for planet, house in _EXALT_HOUSE.items()}

    def is_planet_in_exalation(
        planet: int,
        planet_house: int,
        planet_positions: Any = None,
        enforce_deep_exaltation: bool = True,
    ) -> bool:
        del planet_positions, enforce_deep_exaltation
        return planet_house == _EXALT_HOUSE.get(planet)

    def is_planet_in_debilitation(
        planet: int,
        planet_house: int,
        planet_positions: Any = None,
        enforce_deep_debilitation: bool = True,
    ) -> bool:
        del planet_positions, enforce_deep_debilitation
        return planet_house == _DEBIL_HOUSE.get(planet)

    utils.is_planet_in_exalation = is_planet_in_exalation  # type: ignore[attr-defined]
    utils.is_planet_in_debilitation = is_planet_in_debilitation  # type: ignore[attr-defined]

    def get_dhasa_bhukthi(_jd: float, _place: Any, **_kwargs: Any) -> tuple[Any, list[Any]]:
        return (
            (7, 0, 0, 0),
            [
                [(8, 8), (2000, 1, 1, 12.0), 0.8],
                [(8, 5), (2000, 9, 1, 12.0), 1.2],
                [(5, 5), (2007, 1, 1, 12.0), 3.0],
            ],
        )

    vimsottari.get_dhasa_bhukthi = get_dhasa_bhukthi  # type: ignore[attr-defined]
    sys.modules["jhora"].__il_stub__ = True  # type: ignore[attr-defined]


def _install_panchanga() -> None:
    if not _missing("panchanga"):
        return
    from collections import namedtuple

    module = _module("panchanga")
    module.__il_stub__ = True  # type: ignore[attr-defined]
    module.Place = namedtuple("Place", ["latitude", "longitude", "timezone"])  # type: ignore[attr-defined]
    module.Date = namedtuple("Date", ["year", "month", "day"])  # type: ignore[attr-defined]
    module.set_chosen_ayanamsa = lambda _name: None  # type: ignore[attr-defined]
    module.set_ayanamsa_mode = lambda: None  # type: ignore[attr-defined]
    module.reset_ayanamsa_mode = lambda: None  # type: ignore[attr-defined]
    module.gregorian_to_jd = lambda _date: 2460670.5  # type: ignore[attr-defined]
    module.tithi = lambda *_a: [12, [20, 16, 0]]  # type: ignore[attr-defined]
    module.nakshatra = lambda *_a: [18, [5, 47, 0]]  # type: ignore[attr-defined]
    module.yoga = lambda *_a: [11, [20, 37, 0]]  # type: ignore[attr-defined]
    module.karana = lambda *_a: [4, [7, 7, 0]]  # type: ignore[attr-defined]
    module.vaara = lambda *_a: 4  # type: ignore[attr-defined]
    module.sunrise = lambda *_a: [2460670.8, [6, 49, 0]]  # type: ignore[attr-defined]
    module.sunset = lambda *_a: [2460671.3, [18, 8, 0]]  # type: ignore[attr-defined]
    module.moonrise = lambda *_a: [18, 30, 0]  # type: ignore[attr-defined]
    module.moonset = lambda *_a: [6, 45, 0]  # type: ignore[attr-defined]
    module.rahu_kalam = lambda *_a: [[13, 53, 0], [15, 18, 0]]  # type: ignore[attr-defined]
    module.yamaganda_kalam = lambda *_a: [[6, 49, 0], [8, 14, 0]]  # type: ignore[attr-defined]
    module.gulika_kalam = lambda *_a: [[9, 39, 0], [11, 4, 0]]  # type: ignore[attr-defined]
    module.abhijit_muhurta = lambda *_a: [12.1, 12.85]  # type: ignore[attr-defined]
    module.gauri_chogadiya = lambda *_a: [  # type: ignore[attr-defined]
        [8, 14, 0],
        [9, 39, 0],
        [11, 4, 0],
        [12, 29, 0],
        [13, 53, 0],
        [15, 18, 0],
        [16, 43, 0],
        [18, 8, 0],
        [19, 41, 0],
        [21, 14, 0],
        [22, 47, 0],
        [0, 20, 0],
        [1, 53, 0],
        [3, 26, 0],
        [4, 59, 0],
        [6, 32, 0],
    ]
    module.solar_longitude = lambda _jd: 270.0  # type: ignore[attr-defined]
    module.lunar_longitude = lambda _jd: 250.0  # type: ignore[attr-defined]


def install_agpl_stubs() -> None:
    _install_swisseph()
    _install_kerykeion()
    _install_jhora()
    _install_panchanga()
