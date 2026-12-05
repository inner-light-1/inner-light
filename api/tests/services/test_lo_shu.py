"""Hand-counted Lo Shu grids from DD-MM-YYYY digits only."""

from datetime import date

from app.services.lo_shu import LO_SHU_ROWS, birth_date_digit_counts, lo_shu_grid


def test_traditional_lo_shu_arrangement() -> None:
    """Needham, Science and Civilisation in China, Vol. 3 — 4 9 2 / 3 5 7 / 8 1 6."""
    assert LO_SHU_ROWS == ((4, 9, 2), (3, 5, 7), (8, 1, 6))
    for row in LO_SHU_ROWS:
        assert sum(row) == 15
    for col in zip(*LO_SHU_ROWS, strict=True):
        assert sum(col) == 15
    assert LO_SHU_ROWS[0][0] + LO_SHU_ROWS[1][1] + LO_SHU_ROWS[2][2] == 15
    assert LO_SHU_ROWS[0][2] + LO_SHU_ROWS[1][1] + LO_SHU_ROWS[2][0] == 15


def test_july_15_1990_digit_counts() -> None:
    """15-07-1990 → 1,5,0,7,1,9,9,0. Zeros dropped. Two 1s, one 5, one 7, two 9s.

    Same civil date as the John Doe fixture; method as on numerologycalc.org.
    """
    counts = birth_date_digit_counts(date(1990, 7, 15))
    assert counts == {
        1: 2,
        2: 0,
        3: 0,
        4: 0,
        5: 1,
        6: 0,
        7: 1,
        8: 0,
        9: 2,
    }


def test_august_15_1982_digit_counts() -> None:
    """15-08-1982 → 1,5,0,8,1,9,8,2. AstroMedha, “Lo Shu Grid Explained.”"""
    counts = birth_date_digit_counts(date(1982, 8, 15))
    assert counts == {
        1: 2,
        2: 1,
        3: 0,
        4: 0,
        5: 1,
        6: 0,
        7: 0,
        8: 2,
        9: 1,
    }


def test_july_15_1990_grid_voids() -> None:
    grid = lo_shu_grid(date(1990, 7, 15))
    assert [[(cell.digit, cell.count, cell.void) for cell in row] for row in grid] == [
        [(4, 0, True), (9, 2, False), (2, 0, True)],
        [(3, 0, True), (5, 1, False), (7, 1, False)],
        [(8, 0, True), (1, 2, False), (6, 0, True)],
    ]


def test_august_15_1982_grid_voids() -> None:
    grid = lo_shu_grid(date(1982, 8, 15))
    assert [[(cell.digit, cell.count, cell.void) for cell in row] for row in grid] == [
        [(4, 0, True), (9, 1, False), (2, 1, False)],
        [(3, 0, True), (5, 1, False), (7, 0, True)],
        [(8, 2, False), (1, 2, False), (6, 0, True)],
    ]


def test_lo_shu_ignores_name_and_zero_padding_does_not_create_digits() -> None:
    """5 July 1990 is 05-07-1990: zeros add no palaces. Digits 5, 7, 1, 9, 9."""
    counts = birth_date_digit_counts(date(1990, 7, 5))
    assert counts == {
        1: 1,
        2: 0,
        3: 0,
        4: 0,
        5: 1,
        6: 0,
        7: 1,
        8: 0,
        9: 2,
    }


def test_october_14_1994_digit_counts() -> None:
    """14-10-1994 → 1,4,1,0,1,9,9,4."""
    counts = birth_date_digit_counts(date(1994, 10, 14))
    assert counts == {
        1: 3,
        2: 0,
        3: 0,
        4: 2,
        5: 0,
        6: 0,
        7: 0,
        8: 0,
        9: 2,
    }
