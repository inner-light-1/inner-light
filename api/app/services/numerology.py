# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Pythagorean numerology — pure functions, no I/O.

Reduced numbers go through ``reduce_number`` so master numbers (11, 22, 33)
and digit-summing live in one place. Letter-frequency numbers (karmic lessons,
hidden passion) count Pythagorean values 1–9 and do not reduce.
"""

from collections.abc import Iterator
from datetime import date
from typing import NamedTuple

_PYTHAGOREAN: dict[str, int] = {
    "A": 1,
    "B": 2,
    "C": 3,
    "D": 4,
    "E": 5,
    "F": 6,
    "G": 7,
    "H": 8,
    "I": 9,
    "J": 1,
    "K": 2,
    "L": 3,
    "M": 4,
    "N": 5,
    "O": 6,
    "P": 7,
    "Q": 8,
    "R": 9,
    "S": 1,
    "T": 2,
    "U": 3,
    "V": 4,
    "W": 5,
    "X": 6,
    "Y": 7,
    "Z": 8,
}
_VOWELS = frozenset("AEIOU")
_MASTER = frozenset({11, 22, 33})


def reduce_number(n: int, keep_master: bool = True) -> int:
    """Repeatedly sum digits. Master numbers 11/22/33 stop when ``keep_master``."""
    value = abs(n)
    while value > 9:
        if keep_master and value in _MASTER:
            return value
        value = sum(int(digit) for digit in str(value))
    return value


def life_path_number(birth_date: date) -> int:
    return reduce_number(
        reduce_number(birth_date.month)
        + reduce_number(birth_date.day)
        + reduce_number(birth_date.year)
    )


def destiny_number(full_name: str) -> int:
    return reduce_number(_letter_value_sum(full_name))


def soul_urge_number(full_name: str) -> int:
    return reduce_number(_letter_value_sum(full_name, kind="vowels"))


def personality_number(full_name: str) -> int:
    return reduce_number(_letter_value_sum(full_name, kind="consonants"))


def personal_year_number(birth_date: date, target_date: date) -> int:
    return reduce_number(
        reduce_number(birth_date.month)
        + reduce_number(birth_date.day)
        + reduce_number(target_date.year)
    )


def personal_month_number(birth_date: date, target_date: date) -> int:
    return reduce_number(
        personal_year_number(birth_date, target_date) + reduce_number(target_date.month)
    )


def personal_day_number(birth_date: date, target_date: date) -> int:
    return reduce_number(
        personal_month_number(birth_date, target_date) + reduce_number(target_date.day)
    )


def _iter_letter_values(text: str, kind: str = "all") -> Iterator[int]:
    for char in text.upper():
        value = _PYTHAGOREAN.get(char)
        if value is None:
            continue
        is_vowel = char in _VOWELS
        if kind == "vowels" and not is_vowel:
            continue
        if kind == "consonants" and is_vowel:
            continue
        yield value


def _letter_value_sum(text: str, kind: str = "all") -> int:
    return sum(_iter_letter_values(text, kind))


def maturity_number(life_path: int, destiny: int) -> int:
    """Life Path + Destiny/Expression, reduced; masters 11/22/33 kept."""
    return reduce_number(life_path + destiny)


def karmic_lessons(full_name: str) -> list[int]:
    """Pythagorean letter-values 1–9 that never appear in the name, sorted."""
    present = set(_iter_letter_values(full_name))
    return [digit for digit in range(1, 10) if digit not in present]


def hidden_passion_number(full_name: str) -> list[int]:
    """Most frequent Pythagorean letter-value(s) in the name, sorted.

    Ties are all returned — Decoz notes there can be more than one Hidden Passion.
    """
    counts: dict[int, int] = {}
    for value in _iter_letter_values(full_name):
        counts[value] = counts.get(value, 0) + 1
    if not counts:
        return []
    top = max(counts.values())
    return [digit for digit in range(1, 10) if counts.get(digit) == top]


class Pinnacle(NamedTuple):
    number: int
    start_age: int
    end_age: int | None


def birth_day_number(birth_date: date) -> int:
    """Mulank / psychic number: the calendar day reduced, masters kept."""
    return reduce_number(birth_date.day)


def four_challenges(birth_date: date) -> tuple[int, int, int, int]:
    """Four Pythagorean challenges (Decoz / Heline), paired like the pinnacles.

    Month, day, and year are reduced first (masters kept). Each challenge is
    the absolute difference of a pair, then reduced to a single digit. 0 is a
    real result — no remaining challenge in that pair.
    """
    month = reduce_number(birth_date.month)
    day = reduce_number(birth_date.day)
    year = reduce_number(birth_date.year)
    first = reduce_number(abs(month - day), keep_master=False)
    second = reduce_number(abs(day - year), keep_master=False)
    third = reduce_number(abs(first - second), keep_master=False)
    fourth = reduce_number(abs(month - year), keep_master=False)
    return (first, second, third, fourth)


def four_pinnacles(birth_date: date) -> list[Pinnacle]:
    """Four classical pinnacles (Decoz / Heline).

    Numbers: P1 = month+day, P2 = day+year, P3 = P1+P2, P4 = month+year,
    each reduced with masters kept. First cycle ends at age 36 minus the
    Life Path reduced to a single digit; the next two last 9 years each.
    """
    month = reduce_number(birth_date.month)
    day = reduce_number(birth_date.day)
    year = reduce_number(birth_date.year)
    first = reduce_number(month + day)
    second = reduce_number(day + year)
    third = reduce_number(first + second)
    fourth = reduce_number(month + year)
    first_end = 36 - reduce_number(life_path_number(birth_date), keep_master=False)
    second_start = first_end + 1
    second_end = second_start + 8
    third_start = second_end + 1
    third_end = third_start + 8
    fourth_start = third_end + 1
    return [
        Pinnacle(first, 0, first_end),
        Pinnacle(second, second_start, second_end),
        Pinnacle(third, third_start, third_end),
        Pinnacle(fourth, fourth_start, None),
    ]


# Cheiro's Chaldean chart (Book of Numbers): values 1–8 only. 9 is not assigned
# to any letter. Name numbers reduce to a single digit; 11 and 22 are compound
# totals that reduce (11→2, 22→4), not Pythagorean master numbers.
CHALDEAN_LETTER_VALUES: dict[str, int] = {
    "A": 1,
    "B": 2,
    "C": 3,
    "D": 4,
    "E": 5,
    "F": 8,
    "G": 3,
    "H": 5,
    "I": 1,
    "J": 1,
    "K": 2,
    "L": 3,
    "M": 4,
    "N": 5,
    "O": 7,
    "P": 8,
    "Q": 1,
    "R": 2,
    "S": 3,
    "T": 4,
    "U": 6,
    "V": 6,
    "W": 6,
    "X": 5,
    "Y": 1,
    "Z": 7,
}


def chaldean_name_number(full_name: str) -> int:
    return reduce_number(_chaldean_letter_value_sum(full_name), keep_master=False)


def chaldean_destiny_number(full_name: str) -> int:
    return chaldean_name_number(full_name)


def chaldean_soul_urge_number(full_name: str) -> int:
    return reduce_number(
        _chaldean_letter_value_sum(full_name, kind="vowels"),
        keep_master=False,
    )


def chaldean_personality_number(full_name: str) -> int:
    return reduce_number(
        _chaldean_letter_value_sum(full_name, kind="consonants"),
        keep_master=False,
    )


def _chaldean_letter_value_sum(text: str, kind: str = "all") -> int:
    total = 0
    for char in text.upper():
        value = CHALDEAN_LETTER_VALUES.get(char)
        if value is None:
            continue
        is_vowel = char in _VOWELS
        if kind == "vowels" and not is_vowel:
            continue
        if kind == "consonants" and is_vowel:
            continue
        total += value
    return total
