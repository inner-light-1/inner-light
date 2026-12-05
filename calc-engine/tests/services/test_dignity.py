"""Sign-level dignity: vendored tables plus PyJHora with deep-degree off."""

from __future__ import annotations

from app.services.dignity import dignity_for_rashi, graha_dignity
from app.services.pyhora import is_planet_debilitated_in_sign, is_planet_exalted_in_sign
from vendor.vedic_jyotish.constants.grahas import DEBILITATION, EXALTATION, OWN_SIGNS
from vendor.vedic_jyotish.constants.rashis import longitude_to_rashi


def test_known_placements_match_vendor_tables() -> None:
    assert EXALTATION["Mercury"] == 6
    assert 6 in OWN_SIGNS["Mercury"]
    assert graha_dignity("Mercury", 165.0) == "exalted"
    assert dignity_for_rashi("Mercury", 6) == "exalted"

    for graha, longitude, expected in (
        ("Mercury", 165.0, "exalted"),
        ("Mercury", 151.0, "exalted"),
        ("Sun", 10.0, "exalted"),
        ("Sun", 190.0, "debilitated"),
        ("Moon", 33.0, "exalted"),
        ("Moon", 213.0, "debilitated"),
        ("Mars", 298.0, "exalted"),
        ("Mars", 118.0, "debilitated"),
        ("Venus", 357.0, "exalted"),
        ("Venus", 177.0, "debilitated"),
        ("Jupiter", 95.0, "exalted"),
        ("Saturn", 200.0, "exalted"),
        ("Saturn", 20.0, "debilitated"),
        ("Mercury", 75.0, "own_sign"),
        ("Sun", 125.0, "own_sign"),
        ("Mars", 15.0, "own_sign"),
        ("Sun", 45.0, None),
    ):
        rashi = longitude_to_rashi(longitude)
        assert graha_dignity(graha, longitude) == expected, (graha, longitude, rashi)
        if expected == "exalted":
            assert EXALTATION[graha] == rashi
        elif expected == "debilitated":
            assert DEBILITATION[graha] == rashi
        elif expected == "own_sign":
            assert rashi in OWN_SIGNS[graha]
            assert EXALTATION.get(graha) != rashi
            assert DEBILITATION.get(graha) != rashi


def test_exalted_and_debilitated_agree_with_pyhora_sign_level() -> None:
    """PyHora deep-degree default is off so Virgo Mercury matches sign-level tables."""
    cases = (
        ("Mercury", 6, True, False),
        ("Sun", 1, True, False),
        ("Sun", 7, False, True),
        ("Moon", 2, True, False),
        ("Moon", 8, False, True),
        ("Mars", 10, True, False),
        ("Venus", 12, True, False),
        ("Jupiter", 4, True, False),
        ("Saturn", 7, True, False),
        ("Saturn", 1, False, True),
    )
    for graha, rashi, exalted, debilitated in cases:
        ours = dignity_for_rashi(graha, rashi)
        if exalted:
            assert ours == "exalted"
        if debilitated:
            assert ours == "debilitated"
        assert is_planet_exalted_in_sign(graha, rashi) is exalted
        assert is_planet_debilitated_in_sign(graha, rashi) is debilitated
