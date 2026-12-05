# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Mangal / Kuja Dosha from a single D1 chart.

Upstream check (do not import AGPL here):
- Vendored vedic_jyotish (rsaisankalp/vedic-jyotish-api, MIT) has no Mangal/Kuja
  Dosha function. ``GRAHA_SANSKRIT`` only maps Mars → Mangala.
- PyJHora (AGPL) has ``jhora.horoscope.chart.dosha.manglik``: one reference
  per call (Lagna / Moon / Venus), default *excludes* the 1st house (Sanjay Rath),
  includes the 2nd, and applies B.V. Raman's 17 exceptions. This module does not
  wrap that function.

Placement is whole-sign houses counted from Lagna, Moon, and Venus separately.
Schools disagree on which of the three counts, so the three checks are never
collapsed into one yes/no.

BPHS 80.47 lists houses 1, 4, 7, 8, 12 from Lagna
(``लग्ने व्यये सुखे वापि सप्तमे चाऽष्टमे कुजे``) when Mars is
*śubhadṛgyogahīne* (devoid of benefic conjunction/aspect). House 2 is the later
/ South-Indian addition (eighth-from-7th); this engine includes it because that
is the list requested and the common modern consensus (e.g. Drik Panchang).
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Literal

from app.schemas.vedic import MangalDoshaCheck, MangalDoshaResult
from app.services.constants import ZODIAC_SIGNS
from app.services.dignity import dignity_for_rashi

# 1, 4, 7, 8, 12: BPHS 80.47. 2: later / South-Indian practice, not in that verse.
DOSHA_HOUSES: frozenset[int] = frozenset({1, 2, 4, 7, 8, 12})

# Jataka Chandrika: cara rāśi (Aries, Cancer, Libra, Capricorn).
_MOVABLE_SIGNS: frozenset[str] = frozenset({"Aries", "Cancer", "Libra", "Capricorn"})

# chatur, aṣṭa, vyaya, dvaye = 4, 8, 12, 2; lagna named separately. Not the 7th.
_JATAKA_CHANDRIKA_CHARA_HOUSES: frozenset[int] = frozenset({1, 2, 4, 8, 12})

# Muhurta Chintamani: 4th or 7th in Mesha / own signs, Karka, Makara.
_MUHURTA_CHINTAMANI_4_7_SIGNS: frozenset[str] = frozenset(
    {"Aries", "Scorpio", "Cancer", "Capricorn"}
)

_JUPITER_ASPECT_HOUSES: frozenset[int] = frozenset({5, 7, 9})
_MERCURY_ASPECT_HOUSES: frozenset[int] = frozenset({7})

_REQUIRED_GRAHAS: tuple[str, ...] = ("Mars", "Moon", "Venus", "Jupiter", "Mercury")
_Reference = Literal["lagna", "moon", "venus"]


def whole_sign_house(from_sign: str, to_sign: str) -> int:
    """1–12 count of ``to_sign`` from ``from_sign`` (whole-sign bhavas)."""
    start = _sign_index(from_sign)
    end = _sign_index(to_sign)
    return (end - start) % 12 + 1


def evaluate_mangal_dosha(
    *,
    lagna_sign: str,
    graha_signs: Mapping[str, str],
) -> MangalDoshaResult:
    """Return the three independent D1 checks. Never a single collapsed flag."""
    missing = [name for name in _REQUIRED_GRAHAS if name not in graha_signs]
    if missing:
        raise KeyError(f"mangal dosha needs graha signs for {missing}")
    signs = {name: graha_signs[name] for name in _REQUIRED_GRAHAS}
    mars = signs["Mars"]
    return MangalDoshaResult(
        house_counting="whole_sign",
        dosha_houses=(1, 2, 4, 7, 8, 12),
        from_lagna=_check("lagna", lagna_sign, mars, signs, lagna_sign),
        from_moon=_check("moon", signs["Moon"], mars, signs, lagna_sign),
        from_venus=_check("venus", signs["Venus"], mars, signs, lagna_sign),
    )


def _sign_index(sign: str) -> int:
    try:
        return ZODIAC_SIGNS.index(sign)
    except ValueError as exc:
        raise ValueError(f"unknown sign {sign!r}") from exc


def _rashi(sign: str) -> int:
    return _sign_index(sign) + 1


def _conjunct_or_aspects(
    aspector_sign: str, target_sign: str, aspect_houses: frozenset[int]
) -> bool:
    if aspector_sign == target_sign:
        return True
    return whole_sign_house(aspector_sign, target_sign) in aspect_houses


def _cancellation_rules(
    *,
    house: int,
    mars_sign: str,
    signs: Mapping[str, str],
    lagna_sign: str,
) -> list[str]:
    rules: list[str] = []
    mars_rashi = _rashi(mars_sign)
    dignity = dignity_for_rashi("Mars", mars_rashi)

    # Sage Garga, commonly printed: "nīco vā uccagato vāpi kuja-doṣo na vidyate"
    # — Kuja Dosha is not considered when Mars is debilitated or exalted.
    if dignity == "exalted":
        rules.append("mars_exalted")
    if dignity == "debilitated":
        rules.append("mars_debilitated")

    # Jataka Parijata: "sthāna paṃcako doṣāḥ kujasya guruṇāthavā /
    # budhena saha saṃsthityā dṛṣṭevā naiva saṃbhavet"
    # — dosha in the afflicted houses is cancelled when Mars is joined or
    # aspected by Jupiter or by Mercury. Jupiter aspects 5th, 7th, 9th;
    # Mercury the 7th. Conjunction = same rashi. BPHS 80.47's
    # śubhadṛgyogahīne is the same idea for a benefic (Guru).
    if _conjunct_or_aspects(signs["Jupiter"], mars_sign, _JUPITER_ASPECT_HOUSES):
        rules.append("jupiter_conjunction_or_aspect")
    if _conjunct_or_aspects(signs["Mercury"], mars_sign, _MERCURY_ASPECT_HOUSES):
        rules.append("mercury_conjunction_or_aspect")

    # Muhurta Chintamani: "catuḥ saptamako bhaumo meṣa karkāṭakālau |
    # yathā rāśiṃ śubhaḥ prokto kujāt doṣo na vidyate"
    # — Mars in the 4th or 7th in Aries, Cancer, or Capricorn does not give
    # the dosha. English commentaries of the same verse also include Scorpio
    # as Mars's other own sign.
    if house in {4, 7} and mars_sign in _MUHURTA_CHINTAMANI_4_7_SIGNS:
        rules.append("muhurta_chintamani_4_or_7_exempt_sign")

    # Jataka Chandrika: "cara rāśi gato bhaumaḥ catur āṣṭa vyaye dvaye |
    # lagna pāpa vināśasyāt cāre pāpo viśeṣataḥ"
    # — Mars in a movable sign in 1st, 2nd, 4th, 8th, or 12th. The 7th is
    # not in this verse (the 4th/7th pair is Muhurta Chintamani above).
    if house in _JATAKA_CHANDRIKA_CHARA_HOUSES and mars_sign in _MOVABLE_SIGNS:
        rules.append("jataka_chandrika_movable_sign")

    # "ravi indū kṣetra jātānāṃ kuja doṣo na vidyate" — natives with Lagna in
    # the Sun's sign (Leo) or the Moon's sign (Cancer) are exempt.
    if lagna_sign in {"Cancer", "Leo"}:
        rules.append("lagna_in_cancer_or_leo")

    return rules


def _check(
    reference: _Reference,
    from_sign: str,
    mars_sign: str,
    signs: Mapping[str, str],
    lagna_sign: str,
) -> MangalDoshaCheck:
    house = whole_sign_house(from_sign, mars_sign)
    present = house in DOSHA_HOUSES
    rules = (
        _cancellation_rules(
            house=house,
            mars_sign=mars_sign,
            signs=signs,
            lagna_sign=lagna_sign,
        )
        if present
        else []
    )
    return MangalDoshaCheck(
        reference=reference,
        house_from_reference=house,
        dosha_present=present,
        cancellation_applied=bool(rules),
        cancellation_rules=rules,
    )
