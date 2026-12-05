"""Hand-verified Pythagorean values.

Compound method: reduce month, day, and year separately, then reduce the sum.
Vowels are A E I O U (Y is a consonant, value 7).

John Doe 1990-07-15
  J1 O6 H8 N5  D4 O6 E5
  destiny 1+6+8+5+4+6+5 = 35 -> 8
  soul O O E = 6+6+5 = 17 -> 8
  personality J H N D = 1+8+5+4 = 18 -> 9
  life path month 7 + day 15->6 + year 1990->1 = 14 -> 5

Jade
  J1 A1 D4 E5 = 11 (master destiny)

Aia
  vowels A I A = 1+9+1 = 11 (master soul urge)

Ch
  C3 H8 = 11, no vowels (personality 11, soul 0)

1998-01-01
  1 + 1 + 1998->27->9 = 11 (master life path)

1988-12-29
  12->3 + 29->11 + 1988->26->8 = 22 (master life path)

2009-11-11
  11 + 11 + 2009->11 = 33 (master life path)
"""

from datetime import date
from inspect import getsource

import pytest

from app.services import numerology as num
from app.services.numerology import (
    birth_day_number,
    destiny_number,
    four_challenges,
    four_pinnacles,
    hidden_passion_number,
    karmic_lessons,
    life_path_number,
    maturity_number,
    personal_day_number,
    personal_month_number,
    personal_year_number,
    personality_number,
    reduce_number,
    soul_urge_number,
)

JOHN = "John Doe"
JOHN_BIRTH = date(1990, 7, 15)
TARGET = date(2024, 1, 1)


def test_reduce_number_is_the_only_digit_summer() -> None:
    source = getsource(num)
    assert source.count("sum(int(digit) for digit in str(") == 1
    public = (
        life_path_number,
        destiny_number,
        soul_urge_number,
        personality_number,
        personal_year_number,
        personal_month_number,
        personal_day_number,
        maturity_number,
        birth_day_number,
        four_challenges,
        four_pinnacles,
    )
    for fn in public:
        assert "reduce_number(" in getsource(fn)
    for fn in (karmic_lessons, hidden_passion_number):
        source = getsource(fn)
        assert "reduce_number(" not in source
        assert "sum(int(digit)" not in source


@pytest.mark.parametrize(
    ("value", "keep_master", "expected"),
    [
        (0, True, 0),
        (9, True, 9),
        (10, True, 1),
        (11, True, 11),
        (22, True, 22),
        (33, True, 33),
        (11, False, 2),
        (22, False, 4),
        (33, False, 6),
        (35, True, 8),
        (19, True, 1),
        (1990, True, 1),
        (15, True, 6),
        (-14, True, 5),
    ],
)
def test_reduce_number(value: int, keep_master: bool, expected: int) -> None:
    assert reduce_number(value, keep_master=keep_master) == expected


@pytest.mark.parametrize(
    ("birth", "expected"),
    [
        (JOHN_BIRTH, 5),
        (date(1815, 12, 10), 1),  # Ada Lovelace: 12->3 + 10->1 + 1815->6 = 10 -> 1
        (date(1998, 1, 1), 11),
        (date(1988, 12, 29), 22),
        (date(2009, 11, 11), 33),
        (date(1983, 8, 29), 22),  # 8 + 11 + 1983->3 = 22
    ],
)
def test_life_path_number(birth: date, expected: int) -> None:
    assert life_path_number(birth) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        (JOHN, 8),
        ("Jade", 11),
        ("Ada Lovelace", 9),
        ("Rhythm", 11),  # 9+8+7+2+8+4 = 38 -> 11
        ("123", 0),
        ("...", 0),
    ],
)
def test_destiny_number(name: str, expected: int) -> None:
    assert destiny_number(name) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        (JOHN, 8),
        ("Aia", 11),
        ("Ch", 0),
        ("Rhythm", 0),
        ("Glynn", 0),
        ("Ada Lovelace", 1),  # A A O E A E = 1+1+6+5+1+5 = 19 -> 1
    ],
)
def test_soul_urge_number(name: str, expected: int) -> None:
    assert soul_urge_number(name) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        (JOHN, 9),
        ("Ch", 11),
        ("Rhythm", 11),
        ("Jade", 5),  # J D = 1+4 = 5
        ("Glynn", 9),  # 7+3+7+5+5 = 27 -> 9
    ],
)
def test_personality_number(name: str, expected: int) -> None:
    assert personality_number(name) == expected


def test_personal_cycles_john_doe_new_year_2024() -> None:
    # year 2024 -> 8; 7 + 6 + 8 = 21 -> 3
    assert personal_year_number(JOHN_BIRTH, TARGET) == 3
    # January: 3 + 1 = 4
    assert personal_month_number(JOHN_BIRTH, TARGET) == 4
    # day 1: 4 + 1 = 5
    assert personal_day_number(JOHN_BIRTH, TARGET) == 5


def test_personal_year_can_be_master() -> None:
    # 1998-01-01 in year 2009: 1 + 1 + 11 = 13 -> 4
    # 11/11 birth in 2009: 11 + 11 + 11 = 33
    assert personal_year_number(date(2009, 11, 11), date(2009, 6, 1)) == 33


def test_personal_month_and_day_chain_through_year() -> None:
    birth = date(2009, 11, 11)
    target = date(2009, 11, 11)
    year = personal_year_number(birth, target)
    assert year == 33
    # 33 + month 11 = 44 -> 8
    assert personal_month_number(birth, target) == 8
    # 8 + day 11 = 19 -> 1
    assert personal_day_number(birth, target) == 1


@pytest.mark.parametrize(
    ("life_path", "destiny", "expected"),
    [
        # numerologist.com: Life Path + Expression, then reduce.
        (7, 5, 3),  # 12 → 3
        (11, 8, 1),  # 19 → 10 → 1
        (9, 9, 9),  # 18 → 9
        (6, 9, 6),  # 15 → 6
    ],
)
def test_maturity_number_published_examples(
    life_path: int, destiny: int, expected: int
) -> None:
    assert maturity_number(life_path, destiny) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        # numerologist.com Inclusion Table — MARY ANN JONES
        # M4 A1 R9 Y7 A1 N5  N5 J1 O6 N5 E5 S1; missing 2, 3, 8
        ("MARY ANN JONES", [2, 3, 8]),
        ("Mary Ann Jones", [2, 3, 8]),
        # Quora worked Inclusion Table — SARAH JANE DOE; missing 2, 3, 7
        ("SARAH JANE DOE", [2, 3, 7]),
    ],
)
def test_karmic_lessons_published_examples(name: str, expected: list[int]) -> None:
    assert karmic_lessons(name) == expected


@pytest.mark.parametrize(
    ("name", "expected"),
    [
        # numerologist.com: 1 and 5 each appear four times in MARY ANN JONES
        ("MARY ANN JONES", [1, 5]),
        ("Mary Ann Jones", [1, 5]),
        # Quora: 1 appears five times in SARAH JANE DOE
        ("SARAH JANE DOE", [1]),
    ],
)
def test_hidden_passion_published_examples(name: str, expected: list[int]) -> None:
    assert hidden_passion_number(name) == expected


def test_birth_day_number_reduces_the_calendar_day() -> None:
    assert birth_day_number(date(1994, 10, 14)) == 5
    assert birth_day_number(date(1990, 7, 15)) == 6
    assert birth_day_number(date(1998, 11, 11)) == 11
    assert birth_day_number(date(1988, 12, 22)) == 22


def test_four_challenges_pairs_like_pinnacles() -> None:
    """May 15, 1949: month 5, day 6, year 5. July 16, 1985: month 7, day 7, year 5."""
    assert four_challenges(date(1949, 5, 15)) == (1, 1, 0, 0)
    assert four_challenges(date(1985, 7, 16)) == (0, 2, 2, 2)


def test_four_pinnacles_decoz_may_15_1949() -> None:
    """Hans Decoz worked chart, worldnumerology.com — May 15, 1949.

    Month 5, day 15→6, year 1949→5. Life Path 5+6+5=16→7; first cycle
    ends at 36−7=29. P1=5+6=11, P2=6+5=11, P3=11+11=22, P4=5+5=10→1.
    Ages 0–29, 30–38, 39–47, 48 onward.
    """
    assert [p._asdict() for p in four_pinnacles(date(1949, 5, 15))] == [
        {"number": 11, "start_age": 0, "end_age": 29},
        {"number": 11, "start_age": 30, "end_age": 38},
        {"number": 22, "start_age": 39, "end_age": 47},
        {"number": 1, "start_age": 48, "end_age": None},
    ]


def test_four_pinnacles_numerologist_july_16_1985() -> None:
    """numerologist.com pinnacle walkthrough — July 16, 1985.

    Month 7, day 16→7, year 1985→5. Life Path 19→1; first cycle ends at
    36−1=35. P1=14→5, P2=12→3, P3=8, P4=12→3. Ages 0–35, 36–44, 45–53, 54+.
    """
    assert [p._asdict() for p in four_pinnacles(date(1985, 7, 16))] == [
        {"number": 5, "start_age": 0, "end_age": 35},
        {"number": 3, "start_age": 36, "end_age": 44},
        {"number": 8, "start_age": 45, "end_age": 53},
        {"number": 3, "start_age": 54, "end_age": None},
    ]


def test_four_pinnacles_decoz_november_5_first_number() -> None:
    """Decoz: November 5 first pinnacle is 11+5=16→7 (year-independent P1)."""
    assert four_pinnacles(date(1949, 11, 5))[0].number == 7
