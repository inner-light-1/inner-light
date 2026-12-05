from datetime import UTC, datetime
from pathlib import Path

from pytest import MonkeyPatch

from app.validation.compare import (
    CATEGORICAL_MISMATCH,
    circ_delta,
    compare_maps,
    flatten,
    score_delta,
)
from app.validation.report import render_report
from app.validation.schema import ReferenceFile


def test_circ_delta_wraps() -> None:
    assert circ_delta(359.0, 1.0, 360.0) == 2.0


def test_flatten_named_list() -> None:
    flat = flatten(
        {
            "grahas": [
                {"name": "Sun", "longitude": 10.0, "sign": "Aries"},
            ]
        }
    )
    assert flat["grahas.Sun.longitude"] == 10.0
    assert flat["grahas.Sun.sign"] == "Aries"


def test_score_longitude_and_sign() -> None:
    delta, kind = score_delta("grahas.Sun.longitude", 10.0, 12.5)
    assert kind == "longitude_deg"
    assert delta == 2.5
    cat, cat_kind = score_delta("grahas.Sun.sign", "Aries", "Taurus")
    assert cat_kind == "categorical"
    assert cat == CATEGORICAL_MISMATCH


def test_compare_and_report_sorts_by_delta() -> None:
    rows = compare_maps(
        "demo",
        "ephemeris",
        {"sun.tropical": 100.0, "sun.sign": "Leo"},
        {"sun.tropical": 101.0, "sun.sign": "Leo"},
    )
    report = render_report(rows, "charts.json")
    assert "sun.tropical" in report
    assert "Largest delta" in report
    assert rows[0].delta == 1.0


def test_reference_file_accepts_list_payload() -> None:
    payload = {
        "charts": [
            {
                "id": "x",
                "datetime_utc": "2000-01-01T12:00:00Z",
                "latitude": 0,
                "longitude": 0,
                "expected": {"ephemeris": {"sun": {"tropical": 1}}},
            }
        ]
    }
    parsed = ReferenceFile.model_validate(payload)
    assert parsed.charts[0].id == "x"
    assert parsed.charts[0].datetime_utc == datetime(2000, 1, 1, 12, 0, tzinfo=UTC)


def test_cli_writes_report(tmp_path: Path, monkeypatch: MonkeyPatch) -> None:
    from app.validation import run as run_mod
    from app.validation.compare import ComparisonRow

    reference = tmp_path / "charts.json"
    reference.write_text('{"charts": []}', encoding="utf-8")
    output = tmp_path / "out" / "report.md"

    def fake_run(_path: Path) -> list[ComparisonRow]:
        return [
            ComparisonRow(
                chart_id="demo",
                service="ephemeris",
                field="sun.tropical",
                expected="1.000000",
                computed="2.000000",
                delta=1.0,
                kind="longitude_deg",
            )
        ]

    monkeypatch.setattr(run_mod, "run_validation", fake_run)
    code = run_mod.main(["--reference-file", str(reference), "--output", str(output)])
    assert code == 0
    text = output.read_text(encoding="utf-8")
    assert "sun.tropical" in text
    assert "1.000000" in text
