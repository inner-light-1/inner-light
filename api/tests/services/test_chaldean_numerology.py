"""Hand-verified Cheiro / Chaldean name numbers.

Letter chart (Cheiro, Book of Numbers): 1=A I J Q Y; 2=B K R; 3=C G L S;
4=D M T; 5=E H N X; 6=U V W; 7=O Z; 8=F P. No letter is 9.

Name numbers reduce to a single digit. Compound 11 and 22 are not kept as
Pythagorean master numbers (11→2, 22→4). Published worked examples:

John
  J1 O7 H5 N5 = 18 → 9
  (Chaldean Alphabet, babynamenumerologye.com)

John Smith
  JOHN 18→9; SMITH S3 M4 I1 T4 H5 = 17→8; 9+8 = 17 → 8
  Full letter sum 18+17 = 35 → 8
  (Cheiro method as given on free-numerology.org / astroccult.net)
  vowels O+I = 7+1 = 8; consonants 1+5+5+3+4+4+5 = 27 → 9
  (AstroTales Chaldean name guide, same name)

CHEIRO
  C3 H5 E5 I1 R2 O7 = 23 → 5
  (widely cited Cheiro self-example; DiAstrologer compound-number article)

Edward Michael Jones
  EDWARD 22→4; MICHAEL 22→4; JONES 21→3; 4+4+3 = 11 → 2
  (cheironumerology.com worked reading — 11 is reduced, not retained)

John Marx
  JOHN 18→9; MARX M4 A1 R2 X5 = 12→3; 9+3 = 12 → 3
  (jcchaudhry.com Chaldean chart walkthrough)
"""

from inspect import getsource

import pytest

from app.services.numerology import (
    CHALDEAN_LETTER_VALUES,
    chaldean_destiny_number,
    chaldean_name_number,
    chaldean_personality_number,
    chaldean_soul_urge_number,
    reduce_number,
)


def test_chaldean_functions_use_reduce_number_without_masters() -> None:
    assert "chaldean_name_number(" in getsource(chaldean_destiny_number)
    for fn in (
        chaldean_name_number,
        chaldean_soul_urge_number,
        chaldean_personality_number,
    ):
        source = getsource(fn)
        assert "reduce_number(" in source
        assert "keep_master=False" in source


def test_chaldean_chart_has_no_letter_nine() -> None:
    assert set(CHALDEAN_LETTER_VALUES) == set("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    assert 9 not in CHALDEAN_LETTER_VALUES.values()
    assert max(CHALDEAN_LETTER_VALUES.values()) == 8
    assert min(CHALDEAN_LETTER_VALUES.values()) == 1


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        ("John", 9),
        ("John Smith", 8),
        ("CHEIRO", 5),
        ("Cheiro", 5),
        ("Edward Michael Jones", 2),
        ("John Marx", 3),
    ],
)
def test_chaldean_name_number_published_examples(name: str, expected: int) -> None:
    assert chaldean_name_number(name) == expected
    assert chaldean_destiny_number(name) == expected
    assert chaldean_name_number(name) == reduce_number(
        sum(
            CHALDEAN_LETTER_VALUES[char] for char in name.upper() if char in CHALDEAN_LETTER_VALUES
        ),
        keep_master=False,
    )


def test_chaldean_does_not_retain_compound_eleven_as_master() -> None:
    # cheironumerology.com: Edward Michael Jones name number is 2, not 11.
    assert chaldean_name_number("Edward Michael Jones") == 2
    assert reduce_number(11, keep_master=True) == 11


def test_chaldean_john_smith_soul_and_personality() -> None:
    assert chaldean_soul_urge_number("John Smith") == 8
    assert chaldean_personality_number("John Smith") == 9
