# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Fixed 1–9 correspondences for already-computed numerology numbers.

Planet, fortunate weekday, and harmonic numbers come from Cheiro
(Count Louis Hamon), *Cheiro's Book of Numbers* (first published 1926;
reprints include Herbert Jenkins, London, and D. B. Taraporevala, Bombay).
Chapter I lists the planetary series and the weekday numbers. The chapter
for each single number 1–9 gives the people they “get on well with” /
interchangeable numbers, and the fortunate days. Nothing here is invented
to fill a gap: where Cheiro does not name an opposition, ``discordant_numbers``
is empty.

Cheiro does not assign Fire/Earth/Air/Water to 1–9. ``element`` is the
five-phase (wuxing) palace of the same digit in the Lo Shu / Later Heaven
map — Needham, *Science and Civilisation in China*, Vol. 3 (Cambridge
University Press, 1959), and the standard Flying Star palace–element table
(e.g. Stephen Skinner, *Flying Star Feng Shui*, 2002): 1 Water, 2 Earth,
3 Wood, 4 Wood, 5 Earth, 6 Metal, 7 Metal, 8 Earth, 9 Fire.

Master numbers 11, 22, 33 keep their computed value on the profile; the
lookup key is Cheiro's reduction (11→2, 22→4, 33→6). Number 0 (no vowels
in a soul urge) has no Cheiro row.
"""

from __future__ import annotations

from typing import NamedTuple

from app.services.numerology import reduce_number


class NumberCorrespondence(NamedTuple):
    ruling_planet: str | None
    element: str | None
    friendly_numbers: tuple[int, ...]
    discordant_numbers: tuple[int, ...]
    auspicious_day: str | None


# Cheiro, Book of Numbers, Chapter I: “The Planetary Significance of Numbers
# and Their Relation to the Days of the Week.”
#   1 Sun, 2 Moon, 3 Jupiter, 4 Uranus (negative/mental Sun), 5 Mercury,
#   6 Venus, 7 Neptune (negative/mental Moon), 8 Saturn, 9 Mars.
# Weekdays in that same chapter: Sunday 1 and 4, Monday 2 and 7, Tuesday 9,
# Wednesday 5, Thursday 3, Friday 6, Saturday 8. ``auspicious_day`` is that
# single weekday, not the longer fortunate-day lists in later chapters.
#
# Harmonic (“get on well with” / interchangeable) numbers, from the 1–9
# chapters. Own number is included because Cheiro treats “your own number”
# as a fortunate vibration throughout.
#   1: get on well with 2, 4, 7
#   2: interchangeable 1, 4, 7
#   3: own number or under the 6 and 9
#   4: interchangeable 1, 2, 7 (the extra “attracted to 8” sentence is not
#      mixed in; Cheiro later calls 4-and-8 a fatalistic house combination)
#   5: “best friends are those born under their own number”; he also says
#      they make friends with almost any number — that is not a 1–9 list
#   6: especially 3, 6, 9
#   7: interchangeable 1, 2, 4
#   8: “the only number that is interchangeable with the 8” is 4
#   9: series of 3, 6, or 9
#
# Discordant numbers: Cheiro does not publish a complete enemies table.
# He does say numbers 4 and 8 are “so antagonistic in their qualities to
# the 9 (Mars).” Only that opposition is listed. Number 5 has none named.
_CHEIRO: dict[int, NumberCorrespondence] = {
    1: NumberCorrespondence("Sun", "Water", (1, 2, 4, 7), (), "Sunday"),
    2: NumberCorrespondence("Moon", "Earth", (1, 2, 4, 7), (), "Monday"),
    3: NumberCorrespondence("Jupiter", "Wood", (3, 6, 9), (), "Thursday"),
    4: NumberCorrespondence("Uranus", "Wood", (1, 2, 4, 7), (9,), "Sunday"),
    5: NumberCorrespondence("Mercury", "Earth", (5,), (), "Wednesday"),
    6: NumberCorrespondence("Venus", "Metal", (3, 6, 9), (), "Friday"),
    7: NumberCorrespondence("Neptune", "Metal", (1, 2, 4, 7), (), "Monday"),
    8: NumberCorrespondence("Saturn", "Earth", (4, 8), (9,), "Saturday"),
    9: NumberCorrespondence("Mars", "Fire", (3, 6, 9), (4, 8), "Tuesday"),
}

_EMPTY = NumberCorrespondence(None, None, (), (), None)


def lookup_digit(value: int) -> int | None:
    """Single digit Cheiro uses for planetary qualities, or None if none."""
    if value <= 0:
        return None
    if 1 <= value <= 9:
        return value
    return reduce_number(value, keep_master=False)


def correspondences_for(value: int) -> NumberCorrespondence:
    """Table row for ``value``. Masters reduce; 0 / unknown return blanks."""
    key = lookup_digit(value)
    if key is None:
        return _EMPTY
    return _CHEIRO[key]
