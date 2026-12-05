"""Divisional (D9 Navamsha) calculations — upstream known-answers.

Dominique 1968-10-06 D1 longitudes and D9 signs are copied from
vedic-jyotish-api ``tests/test_cross_validation.py``
(``test_d9_against_deva_guru``), itself checked against Deva.guru.
"""

from __future__ import annotations

from vendor.vedic_jyotish.calculations.divisional import (
    _d1_sign,
    _d2_sign,
    _d9_sign,
    compute_divisional_chart,
)
from vendor.vedic_jyotish.constants.grahas import GRAHA_NAMES
from vendor.vedic_jyotish.constants.rashis import RASHI_NAMES

# D1 longitudes from Deva.guru (sign + degree → absolute sidereal longitude).
# Chart: A, Dominique (1968-10-06 17:35, France [48.5589, 3.2994], CET +1).
DEVA_D1_LONGITUDES = {
    "Lagna": 331.14,  # Pi 1°8'
    "Sun": 170.08,  # Vi 20°5'
    "Moon": 352.40,  # Pi 22°24'
    "Mars": 135.93,  # Le 15°56'
    "Mercury": 187.22,  # Li 7°13'
    "Jupiter": 148.91,  # Le 28°55'
    "Venus": 198.85,  # Li 18°51'
    "Saturn": 359.37,  # Pi 29°22'
    "Rahu": 345.78,  # Pi 15°47'
    "Ketu": 165.78,  # Vi 15°47'
}

DEVA_D9_SIGNS = {
    "Lagna": 4,  # Cancer
    "Sun": 4,  # Cancer
    "Moon": 10,  # Capricorn
    "Mars": 5,  # Leo
    "Mercury": 9,  # Sagittarius
    "Jupiter": 9,  # Sagittarius
    "Venus": 12,  # Pisces
    "Saturn": 12,  # Pisces
    "Rahu": 8,  # Scorpio
    "Ketu": 2,  # Taurus
}


def test_d1_same_as_rashi() -> None:
    assert _d1_sign(45.0) == 2
    assert _d1_sign(0.0) == 1
    assert _d1_sign(359.0) == 12


def test_d2_hora() -> None:
    assert _d2_sign(10.0) == 5
    assert _d2_sign(20.0) == 4
    assert _d2_sign(40.0) == 4
    assert _d2_sign(55.0) == 5


def test_d9_navamsa_boundaries() -> None:
    assert _d9_sign(0.0) == 1
    assert _d9_sign(3.5) == 2


def test_d9_against_deva_guru_dominique() -> None:
    for name, lon in DEVA_D1_LONGITUDES.items():
        our_d9 = _d9_sign(lon)
        expected = DEVA_D9_SIGNS[name]
        assert (
            our_d9 == expected
        ), f"D9 {name}: got {RASHI_NAMES[our_d9]}, expected {RASHI_NAMES[expected]}"


def test_d9_absolute_pada_method() -> None:
    import random

    random.seed(42)
    for _ in range(200):
        lon = random.uniform(0, 360)
        our_d9 = _d9_sign(lon)
        absolute_pada = int(lon / (360 / 108))
        expected = (absolute_pada % 12) + 1
        assert our_d9 == expected, (
            f"D9 mismatch at lon={lon:.4f}: ours={RASHI_NAMES[our_d9]}, "
            f"absolute_pada={RASHI_NAMES[expected]}"
        )


def test_d9_uses_caller_rahu_ketu_longitudes() -> None:
    """D9 must not invent Mean Node; it maps whatever Rahu/Ketu D1 longitudes we pass."""
    positions = {name: {"longitude": 0.0} for name in GRAHA_NAMES}
    positions["Rahu"] = {"longitude": DEVA_D1_LONGITUDES["Rahu"]}
    positions["Ketu"] = {"longitude": DEVA_D1_LONGITUDES["Ketu"]}
    chart = compute_divisional_chart(positions, DEVA_D1_LONGITUDES["Lagna"], "D9")
    by_name = {item["graha"]: item["rashi"] for item in chart["grahas"]}
    assert by_name["Rahu"] == DEVA_D9_SIGNS["Rahu"]
    assert by_name["Ketu"] == DEVA_D9_SIGNS["Ketu"]
    assert chart["lagna"]["rashi"] == DEVA_D9_SIGNS["Lagna"]


def test_navamsha_from_d1_english_signs_match_deva_guru() -> None:
    from app.services.constants import ZODIAC_SIGNS
    from app.services.vedic import navamsha_from_d1

    grahas = {name: lon for name, lon in DEVA_D1_LONGITUDES.items() if name != "Lagna"}
    d9 = navamsha_from_d1(grahas, DEVA_D1_LONGITUDES["Lagna"])
    assert d9.lagna.sign == ZODIAC_SIGNS[DEVA_D9_SIGNS["Lagna"] - 1]
    by_name = {item.name: item.sign for item in d9.grahas}
    for name, rashi in DEVA_D9_SIGNS.items():
        if name == "Lagna":
            continue
        assert by_name[name] == ZODIAC_SIGNS[rashi - 1]
