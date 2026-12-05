"""Cheiro Book of Numbers lookups — table values only, no invented rows."""

from app.services.numerology_correspondences import correspondences_for, lookup_digit


def test_cheiro_chapter_i_planets_and_weekdays() -> None:
    """Cheiro, Book of Numbers, Chapter I planetary series and weekdays."""
    expected = {
        1: ("Sun", "Sunday"),
        2: ("Moon", "Monday"),
        3: ("Jupiter", "Thursday"),
        4: ("Uranus", "Sunday"),
        5: ("Mercury", "Wednesday"),
        6: ("Venus", "Friday"),
        7: ("Neptune", "Monday"),
        8: ("Saturn", "Saturday"),
        9: ("Mars", "Tuesday"),
    }
    for digit, (planet, day) in expected.items():
        row = correspondences_for(digit)
        assert row.ruling_planet == planet
        assert row.auspicious_day == day


def test_lo_shu_wuxing_elements() -> None:
    """Needham / Flying Star palace elements, not a Cheiro four-element table."""
    expected = {
        1: "Water",
        2: "Earth",
        3: "Wood",
        4: "Wood",
        5: "Earth",
        6: "Metal",
        7: "Metal",
        8: "Earth",
        9: "Fire",
    }
    for digit, element in expected.items():
        assert correspondences_for(digit).element == element


def test_cheiro_harmonic_and_named_discordant_numbers() -> None:
    """Harmonic lists from the 1–9 chapters; discordant only where Cheiro names 4/8 vs 9."""
    expected_friends = {
        1: (1, 2, 4, 7),
        2: (1, 2, 4, 7),
        3: (3, 6, 9),
        4: (1, 2, 4, 7),
        5: (5,),
        6: (3, 6, 9),
        7: (1, 2, 4, 7),
        8: (4, 8),
        9: (3, 6, 9),
    }
    expected_discordant = {
        1: (),
        2: (),
        3: (),
        4: (9,),
        5: (),
        6: (),
        7: (),
        8: (9,),
        9: (4, 8),
    }
    for digit in range(1, 10):
        row = correspondences_for(digit)
        assert row.friendly_numbers == expected_friends[digit]
        assert row.discordant_numbers == expected_discordant[digit]


def test_zero_has_no_invented_cheiro_row() -> None:
    row = correspondences_for(0)
    assert row.ruling_planet is None
    assert row.element is None
    assert row.friendly_numbers == ()
    assert row.discordant_numbers == ()
    assert row.auspicious_day is None


def test_master_numbers_use_cheiro_reduction() -> None:
    """Cheiro reduces 11→2, 22→4; 33 follows the same digit sum → 6."""
    assert lookup_digit(11) == 2
    assert lookup_digit(22) == 4
    assert lookup_digit(33) == 6
    assert correspondences_for(11) == correspondences_for(2)
    assert correspondences_for(22) == correspondences_for(4)
    assert correspondences_for(33) == correspondences_for(6)
