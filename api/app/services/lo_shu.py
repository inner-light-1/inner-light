# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Lo Shu birth-date grid — digit counts only, no name.

The 3×3 arrangement is the classical Chinese Lo Shu magic square
(Needham, *Science and Civilisation in China*, Vol. 3, Cambridge University
Press, 1959; every row, column, and diagonal sums to 15):

    4 9 2
    3 5 7
    8 1 6

Western Lo Shu numerology counts each digit 1–9 in the civil birth date
written DD-MM-YYYY. 0 has no palace and is skipped. Name letters are not
counted. Indian “driver/conductor” extra digits are not added.

Worked counts used as tests:
- 15 July 1990 (15-07-1990): digits 1,5,0,7,1,9,9,0 → two 1s, one 5, one 7,
  two 9s; void 2, 3, 4, 6, 8. Same date as the John Doe fixture in this repo;
  the 1–9 tally is the method shown for this date on numerologycalc.org.
- 15 August 1982 (15-08-1982): digits 1,5,0,8,1,9,8,2 → two 1s, one 2, one 5,
  two 8s, one 9; void 3, 4, 6, 7. AstroMedha, “Lo Shu Grid Explained.”
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

# Traditional Lo Shu (洛书) reading order, top row first.
LO_SHU_ROWS: tuple[tuple[int, int, int], ...] = (
    (4, 9, 2),
    (3, 5, 7),
    (8, 1, 6),
)


@dataclass(frozen=True)
class LoShuCell:
    digit: int
    count: int
    void: bool


def birth_date_digit_counts(birth_date: date) -> dict[int, int]:
    """How many times each digit 1–9 appears in DD-MM-YYYY. Zeros omitted."""
    written = f"{birth_date.day:02d}{birth_date.month:02d}{birth_date.year:04d}"
    counts = {n: 0 for n in range(1, 10)}
    for char in written:
        digit = int(char)
        if digit:
            counts[digit] += 1
    return counts


def lo_shu_grid(birth_date: date) -> list[list[LoShuCell]]:
    """3×3 Lo Shu palaces with birth-date counts; ``void`` when count is 0."""
    counts = birth_date_digit_counts(birth_date)
    return [
        [LoShuCell(digit=digit, count=counts[digit], void=counts[digit] == 0) for digit in row]
        for row in LO_SHU_ROWS
    ]
