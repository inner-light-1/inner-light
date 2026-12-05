# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Ashta Koota / Guna Milan (36-point) from two Moon nakshatras and signs.

PyJHora (`jhora.horoscope.match.compatibility.Ashtakoota`) already implements
North-Indian Ashtakoota. ``Ashtakoota(boy_nak, boy_pada, girl_nak, girl_pada,
method='North').compatibility_score()`` returns a **list**, not a single total:

    varna, vasiya, gana, tara (nakshathra/dina), yoni, raasi_adhipathi
    (graha maitri), bahkut (bhakoot), naadi, compatibility_score (0–36),
    then extra South-Indian poruthams: mahendra, vedha, rajju, sthree dheerga.

``method='South'`` / Tamil path sums a different 10-porutham set. This module
does **not** import that AGPL class.

Cross-check before copying PyHora wholesale:
- Tara in PyHora awards 1.5 when count%9 is in {3,5,7} (Vipat/Pratyari/Vadha).
  Muhurta Chintamani's nine-tara cycle treats those three as the *inauspicious*
  taras (0) and the other six — including Janma — as 1.5. Same-nakshatra totals
  of 28/36 (GrahaGuru and the arithmetic 1+2+3+4+5+6+7+0) require Janma = 1.5.
- Varna in PyHora reuses ``vasiya_raasi_list``, which swaps earth/air versus the
  standard rashi-element map (Taurus = Vaishya, Gemini = Shudra).
- Nadi, Yoni, Gana membership lists and the 0/8 Nadi matrix match the usual
  North-Indian tables (Ishvaram, AstroZivi, Saravali).

Tables here follow Muhurta Chintamani / BPHS vivaha koota weights (1–8 = 36),
Saravali for Vashya groups and Gana points, and the standard 14-yoni matrix.
person_a is scored as the groom (vara), person_b as the bride (vadhu): Varna,
Vashya, Gana, Yoni, and Graha Maitri are directional.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from app.schemas.vedic import (
    GunaMilanMoon,
    GunaMilanResult,
    KootaScore,
)
from app.services.constants import ZODIAC_SIGNS
from vendor.vedic_jyotish.constants.nakshatras import (
    NAKSHATRA_NAMES,
    longitude_to_nakshatra,
    longitude_to_pada,
)
from vendor.vedic_jyotish.constants.rashis import RASHI_LORDS, longitude_to_rashi

# Canonical English names, index 0 = Ashwini (nakshatra 1).
_NAKSHATRA: tuple[str, ...] = tuple(NAKSHATRA_NAMES[i] for i in range(1, 28))

_NAKSHATRA_ALIASES: dict[str, str] = {
    "mrigshira": "Mrigashira",
    "mrigashirsha": "Mrigashira",
    "mrigasira": "Mrigashira",
    "jyestha": "Jyeshtha",
    "jyeshta": "Jyeshtha",
    "mula": "Moola",
    "satabhisha": "Shatabhisha",
    "shatabisha": "Shatabhisha",
    "dhanishta": "Dhanishtha",
    "poorva phalguni": "Purva Phalguni",
    "pubba": "Purva Phalguni",
    "uttara phalguni": "Uttara Phalguni",
    "uttara": "Uttara Phalguni",
    "poorva ashadha": "Purva Ashadha",
    "purvashadha": "Purva Ashadha",
    "uttarashadha": "Uttara Ashadha",
    "poorva bhadrapada": "Purva Bhadrapada",
    "uttara bhadrapada": "Uttara Bhadrapada",
}

# Adi / Madhya / Antya. Same 27-list as PyHora ``naadi_porutham`` bvk and as
# Ishvaram / AstroZivi. Not a simple 9-modulo of Adi-Madhya-Antya.
_NADI: tuple[str, ...] = (
    "Adi",
    "Madhya",
    "Antya",
    "Antya",
    "Madhya",
    "Adi",
    "Adi",
    "Madhya",
    "Antya",
    "Antya",
    "Madhya",
    "Adi",
    "Adi",
    "Madhya",
    "Antya",
    "Antya",
    "Madhya",
    "Adi",
    "Adi",
    "Madhya",
    "Antya",
    "Antya",
    "Madhya",
    "Adi",
    "Adi",
    "Madhya",
    "Antya",
)

# Muhurta: Deva / Manushya / Rakshasa. 0-based lists match PyHora ``_find_gana``.
_GANA: tuple[str, ...] = (
    "Deva",
    "Manushya",
    "Rakshasa",
    "Manushya",
    "Deva",
    "Manushya",
    "Deva",
    "Deva",
    "Rakshasa",
    "Rakshasa",
    "Manushya",
    "Manushya",
    "Deva",
    "Rakshasa",
    "Deva",
    "Rakshasa",
    "Deva",
    "Rakshasa",
    "Rakshasa",
    "Manushya",
    "Manushya",
    "Deva",
    "Rakshasa",
    "Rakshasa",
    "Manushya",
    "Manushya",
    "Deva",
)

_YONI: tuple[str, ...] = (
    "Horse",
    "Elephant",
    "Sheep",
    "Serpent",
    "Serpent",
    "Dog",
    "Cat",
    "Sheep",
    "Cat",
    "Rat",
    "Rat",
    "Cow",
    "Buffalo",
    "Tiger",
    "Buffalo",
    "Tiger",
    "Deer",
    "Deer",
    "Dog",
    "Monkey",
    "Mongoose",
    "Monkey",
    "Lion",
    "Horse",
    "Lion",
    "Cow",
    "Elephant",
)

# Bride row, groom column. Standard 14-yoni matrix (PyHora YoniArray / Muhurta).
_YONI_POINTS: tuple[tuple[float, ...], ...] = (
    (4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1),
    (2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0),
    (2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1),
    (3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2),
    (2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1),
    (2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1),
    (2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2),
    (1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1),
    (0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1),
    (1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1),
    (1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1),
    (3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2),
    (2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2),
    (1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4),
)

_YONI_INDEX: dict[str, int] = {
    "Horse": 0,
    "Elephant": 1,
    "Sheep": 2,
    "Serpent": 3,
    "Dog": 4,
    "Cat": 5,
    "Rat": 6,
    "Cow": 7,
    "Buffalo": 8,
    "Tiger": 9,
    "Deer": 10,
    "Monkey": 11,
    "Mongoose": 12,
    "Lion": 13,
}

# Bride row, groom column. Saravali (PyHora gana_array, "transposed in V3.1.1").
_GANA_POINTS: dict[tuple[str, str], float] = {
    ("Deva", "Deva"): 6,
    ("Deva", "Manushya"): 6,
    ("Deva", "Rakshasa"): 0,
    ("Manushya", "Deva"): 5,
    ("Manushya", "Manushya"): 6,
    ("Manushya", "Rakshasa"): 0,
    ("Rakshasa", "Deva"): 1,
    ("Rakshasa", "Manushya"): 0,
    ("Rakshasa", "Rakshasa"): 6,
}

# Fire Kshatriya, earth Vaishya, air Shudra, water Brahmin (Muhurta rashi-varna).
_VARNA: dict[str, str] = {
    "Aries": "Kshatriya",
    "Leo": "Kshatriya",
    "Sagittarius": "Kshatriya",
    "Taurus": "Vaishya",
    "Virgo": "Vaishya",
    "Capricorn": "Vaishya",
    "Gemini": "Shudra",
    "Libra": "Shudra",
    "Aquarius": "Shudra",
    "Cancer": "Brahmin",
    "Scorpio": "Brahmin",
    "Pisces": "Brahmin",
}
_VARNA_RANK: dict[str, int] = {"Brahmin": 0, "Kshatriya": 1, "Vaishya": 2, "Shudra": 3}

# Bride row, groom column. Saravali.de VasiyaArray (PyHora default, not AstroYogi).
_VASHYA_ORDER: tuple[str, ...] = (
    "chatushpada",
    "manava",
    "jalachara",
    "vanachara",
    "keeta",
)
_VASHYA_POINTS: tuple[tuple[float, ...], ...] = (
    (2.0, 0.5, 1.0, 0.0, 2.0),
    (0.5, 2.0, 0.0, 0.0, 0.0),
    (1.0, 0.0, 2.0, 2.0, 2.0),
    (0.0, 0.0, 2.0, 2.0, 0.0),
    (1.0, 0.0, 1.0, 0.0, 2.0),
)

# Bride lord row, groom lord column. Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn.
_MAITRI_POINTS: tuple[tuple[float, ...], ...] = (
    (5.0, 5.0, 5.0, 4.0, 5.0, 0.0, 0.0),
    (5.0, 5.0, 4.0, 1.0, 4.0, 0.5, 0.5),
    (5.0, 4.0, 5.0, 0.5, 5.0, 3.0, 0.5),
    (4.0, 1.0, 0.5, 5.0, 0.5, 5.0, 4.0),
    (5.0, 4.0, 5.0, 0.5, 5.0, 0.5, 3.0),
    (0.0, 0.5, 3.0, 5.0, 0.5, 5.0, 5.0),
    (0.0, 0.5, 0.5, 4.0, 3.0, 5.0, 5.0),
)
_PLANET_INDEX: dict[str, int] = {
    "Sun": 0,
    "Moon": 1,
    "Mars": 2,
    "Mercury": 3,
    "Jupiter": 4,
    "Venus": 5,
    "Saturn": 6,
}

_BHAKOOT_DOSHA_DISTANCES: frozenset[int] = frozenset({2, 5, 6, 8, 9, 12})
_TARA_MALEFIC: frozenset[int] = frozenset({3, 5, 7})


@dataclass(frozen=True)
class MoonKey:
    nakshatra: str
    sign: str
    pada: int
    degree_in_sign: float | None = None


def moon_key_from_longitude(sidereal_longitude: float) -> MoonKey:
    lon = sidereal_longitude % 360.0
    return MoonKey(
        nakshatra=NAKSHATRA_NAMES[longitude_to_nakshatra(lon)],
        sign=ZODIAC_SIGNS[longitude_to_rashi(lon) - 1],
        pada=longitude_to_pada(lon),
        degree_in_sign=lon % 30.0,
    )


def evaluate_guna_milan(
    person_a: MoonKey,
    person_b: MoonKey,
    *,
    backend: str = "jyotish_api",
) -> GunaMilanResult:
    """person_a = grooms's Moon, person_b = bride's Moon (directional kootas)."""
    groom = _placement(person_a)
    bride = _placement(person_b)
    kootas = (
        _varna(bride, groom),
        _vashya(bride, groom),
        _tara(groom.nakshatra, bride.nakshatra),
        _yoni(bride, groom),
        _graha_maitri(bride, groom),
        _gana(bride, groom),
        _bhakoot(bride, groom),
        _nadi(bride, groom),
    )
    nadi = kootas[-1]
    nadi_dosha = nadi.obtained == 0
    return GunaMilanResult(
        person_a=groom,
        person_b=bride,
        kootas=list(kootas),
        total=sum(item.obtained for item in kootas),
        maximum=36,
        nadi_dosha=nadi_dosha,
        nadi_dosha_note=(
            "Same Nadi (Adi, Madhya, or Antya). Classical practice treats this as "
            "Nadi Dosha — a dealbreaker for many schools even when the Sarva Guna "
            "total is high. Score is the raw Nadi koota (0); cancellations such as "
            "same-star/different-sign are not auto-applied."
            if nadi_dosha
            else "Different Nadis; Nadi Dosha is not present on the raw table."
        ),
        backend=backend,
    )


def _nakshatra_index(name: str) -> int:
    canonical = _canonical_nakshatra(name)
    return _NAKSHATRA.index(canonical)


def _canonical_nakshatra(name: str) -> str:
    stripped = name.strip()
    if stripped in _NAKSHATRA:
        return stripped
    alias = _NAKSHATRA_ALIASES.get(stripped.lower())
    if alias is not None:
        return alias
    raise ValueError(f"unknown nakshatra {name!r}")


def _placement(key: MoonKey) -> GunaMilanMoon:
    if key.sign not in ZODIAC_SIGNS:
        raise ValueError(f"unknown sign {key.sign!r}")
    index = _nakshatra_index(key.nakshatra)
    return GunaMilanMoon(
        nakshatra=_NAKSHATRA[index],
        sign=key.sign,
        pada=key.pada,
        nadi=_NADI[index],
        gana=_GANA[index],
        yoni=_YONI[index],
        varna=_VARNA[key.sign],
        vashya=_vashya_category(key.sign, key.degree_in_sign),
        rashi_lord=RASHI_LORDS[ZODIAC_SIGNS.index(key.sign) + 1],
    )


def _vashya_category(sign: str, degree_in_sign: float | None) -> str:
    # Saravali / Muhurta: Sagittarius and Capricorn split at 15°.
    if sign in {"Aries", "Taurus"}:
        return "chatushpada"
    if sign in {"Gemini", "Virgo", "Libra", "Aquarius"}:
        return "manava"
    if sign in {"Cancer", "Pisces"}:
        return "jalachara"
    if sign == "Leo":
        return "vanachara"
    if sign == "Scorpio":
        return "keeta"
    if sign == "Sagittarius":
        if degree_in_sign is None:
            return "manava"
        return "manava" if degree_in_sign < 15.0 else "chatushpada"
    if sign == "Capricorn":
        if degree_in_sign is None:
            return "jalachara"
        return "chatushpada" if degree_in_sign < 15.0 else "jalachara"
    raise ValueError(f"unknown sign {sign!r}")


KootaName = Literal[
    "varna",
    "vashya",
    "tara",
    "yoni",
    "graha_maitri",
    "gana",
    "bhakoot",
    "nadi",
]


def _koota(name: KootaName, obtained: float, maximum: float, detail: str) -> KootaScore:
    return KootaScore(name=name, obtained=obtained, maximum=maximum, detail=detail)


def _varna(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    # Groom varna equal or higher than bride (Brahmin highest). Muhurta Chintamani.
    obtained = 1.0 if _VARNA_RANK[groom.varna] <= _VARNA_RANK[bride.varna] else 0.0
    return _koota(
        "varna",
        obtained,
        1,
        f"bride {bride.varna}, groom {groom.varna}",
    )


def _vashya(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    row = _VASHYA_ORDER.index(bride.vashya)
    col = _VASHYA_ORDER.index(groom.vashya)
    return _koota(
        "vashya",
        _VASHYA_POINTS[row][col],
        2,
        f"bride {bride.vashya}, groom {groom.vashya}",
    )


def _count_nakshatras(from_name: str, to_name: str) -> int:
    start = _nakshatra_index(from_name)
    end = _nakshatra_index(to_name)
    return (end - start) % 27 + 1


def _tara_half(from_name: str, to_name: str) -> float:
    # Remainder 1–9 of the inclusive count. 3 Vipat, 5 Pratyari, 7 Vadha = 0;
    # Janma/Sampat/Kshema/Sadhaka/Mitra/Atimitra = 1.5. Muhurta Chintamani.
    remainder = _count_nakshatras(from_name, to_name) % 9
    if remainder == 0:
        remainder = 9
    return 0.0 if remainder in _TARA_MALEFIC else 1.5


def _tara(groom_nak: str, bride_nak: str) -> KootaScore:
    from_bride = _tara_half(bride_nak, groom_nak)
    from_groom = _tara_half(groom_nak, bride_nak)
    return _koota(
        "tara",
        from_bride + from_groom,
        3,
        f"from bride {from_bride}, from groom {from_groom}",
    )


def _yoni(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    row = _YONI_INDEX[bride.yoni]
    col = _YONI_INDEX[groom.yoni]
    return _koota("yoni", _YONI_POINTS[row][col], 4, f"bride {bride.yoni}, groom {groom.yoni}")


def _graha_maitri(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    row = _PLANET_INDEX[bride.rashi_lord]
    col = _PLANET_INDEX[groom.rashi_lord]
    return _koota(
        "graha_maitri",
        _MAITRI_POINTS[row][col],
        5,
        f"bride lord {bride.rashi_lord}, groom lord {groom.rashi_lord}",
    )


def _gana(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    return _koota(
        "gana",
        _GANA_POINTS[(bride.gana, groom.gana)],
        6,
        f"bride {bride.gana}, groom {groom.gana}",
    )


def _bhakoot(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    # 2/12, 5/9, 6/8 from bride's Moon sign = 0; else 7. Muhurta Chintamani.
    distance = (ZODIAC_SIGNS.index(groom.sign) - ZODIAC_SIGNS.index(bride.sign)) % 12 + 1
    obtained = 0.0 if distance in _BHAKOOT_DOSHA_DISTANCES else 7.0
    return _koota(
        "bhakoot",
        obtained,
        7,
        f"bride {bride.sign}, groom {groom.sign}, distance {distance}",
    )


def _nadi(bride: GunaMilanMoon, groom: GunaMilanMoon) -> KootaScore:
    obtained = 0.0 if bride.nadi == groom.nadi else 8.0
    return _koota("nadi", obtained, 8, f"bride {bride.nadi}, groom {groom.nadi}")
