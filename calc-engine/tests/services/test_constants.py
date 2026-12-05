from datetime import datetime
from zoneinfo import ZoneInfo

from app.schemas.common import MomentLocation
from app.services.constants import rasi_from_longitude, sign_from_longitude
from app.services.timeutil import decimal_hours, timezone_offset_hours


def test_sign_and_rasi() -> None:
    assert sign_from_longitude(0.0) == "Aries"
    assert sign_from_longitude(179.9) == "Virgo"
    assert sign_from_longitude(359.9) == "Pisces"
    assert rasi_from_longitude(0.0) == 1
    assert rasi_from_longitude(30.0) == 2


def test_timezone_offset_ist() -> None:
    when = datetime(2026, 1, 15, 12, 0, tzinfo=ZoneInfo("Asia/Kolkata"))
    assert timezone_offset_hours("Asia/Kolkata", when) == 5.5


def test_decimal_hours() -> None:
    query = MomentLocation(
        year=2026,
        month=1,
        day=1,
        hour=9,
        minute=30,
        latitude=0,
        longitude=0,
    )
    assert decimal_hours(query) == 9.5
