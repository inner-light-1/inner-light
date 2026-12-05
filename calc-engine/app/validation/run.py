# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""CLI: compare every provider against a reference-chart JSON file.

python -m app.validation.run --reference-file charts.json --output report.md
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import UTC, date
from pathlib import Path
from typing import Any, TextIO

from app.core.config import get_settings
from app.schemas.vedic import DashaTimeline, KundliResult
from app.schemas.western import NatalChartResult
from app.services.factory import (
    create_ephemeris_provider,
    create_panchang_provider,
    create_vedic_provider,
    create_western_provider,
)
from app.validation.compare import ComparisonRow, compare_maps, error_row, flatten
from app.validation.report import render_report
from app.validation.schema import ReferenceChart, ReferenceFile


def _civil_date(chart: ReferenceChart) -> date:
    if chart.panchang_date is not None:
        return chart.panchang_date
    return chart.datetime_utc.date()


def _section(expected: dict[str, Any], name: str) -> dict[str, Any]:
    raw = expected.get(name)
    if not isinstance(raw, dict):
        return {}
    return flatten(raw)


def _kundli_map(kundli: KundliResult) -> dict[str, Any]:
    payload = kundli.model_dump(exclude={"backend"})
    return flatten(payload)


def _dasha_map(timeline: DashaTimeline) -> dict[str, Any]:
    if not timeline.periods:
        return {}
    first = timeline.periods[0]
    return {
        "dasha.first_lord": first.lord,
        "dasha.first_start": first.start,
        "dasha.first_end": first.end,
        "dasha.first_duration_years": first.duration_years,
    }


def _western_map(natal: NatalChartResult) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "planets": natal.planets,
        "houses": {
            "system": natal.houses.system,
            "system_code": natal.houses.system_code,
            **{
                str(cusp.number): {"longitude": cusp.longitude, "sign": cusp.sign}
                for cusp in natal.houses.cusps
            },
        },
        "aspects": natal.aspects,
    }
    return flatten(payload)


def _run_chart(
    chart: ReferenceChart,
    ephemeris: Any,
    panchang: Any,
    vedic_backends: dict[str, Any],
    western: Any,
) -> list[ComparisonRow]:
    rows: list[ComparisonRow] = []
    expected = chart.expected if isinstance(chart.expected, dict) else {}
    when = chart.datetime_utc
    if when.tzinfo is None:
        when = when.replace(tzinfo=UTC)

    try:
        positions = ephemeris.get_planetary_positions(when, chart.latitude, chart.longitude)
        computed = flatten(positions)
        rows.extend(compare_maps(chart.id, "ephemeris", _section(expected, "ephemeris"), computed))
    except Exception as exc:
        rows.append(error_row(chart.id, "ephemeris", exc))

    try:
        panchang_result = panchang.get_panchang(
            _civil_date(chart),
            chart.latitude,
            chart.longitude,
            chart.timezone,
        )
        computed = flatten(panchang_result.model_dump(exclude={"choghadiya"}))
        panchang_expected = _section(expected, "panchang")
        panchang_main = {
            key: value
            for key, value in panchang_expected.items()
            if not key.startswith("choghadiya.")
        }
        rows.extend(compare_maps(chart.id, "panchang", panchang_main, computed))
        choghadiya_expected = expected.get("panchang")
        if isinstance(choghadiya_expected, dict) and "choghadiya" in choghadiya_expected:
            rows.extend(
                compare_maps(
                    chart.id,
                    "panchang",
                    flatten({"choghadiya": choghadiya_expected["choghadiya"]}),
                    flatten({"choghadiya": panchang_result.choghadiya}),
                )
            )
    except Exception as exc:
        rows.append(error_row(chart.id, "panchang", exc))

    vedic_expected = flatten(expected["vedic"]) if isinstance(expected.get("vedic"), dict) else {}
    for name, provider in vedic_backends.items():
        service = f"vedic:{name}"
        try:
            kundli = provider.get_kundli(when, chart.latitude, chart.longitude)
            dasha = provider.get_vimshottari_dasha(when, chart.latitude, chart.longitude)
            computed = {**_kundli_map(kundli), **_dasha_map(dasha)}
            rows.extend(compare_maps(chart.id, service, vedic_expected, computed))
        except Exception as exc:
            rows.append(error_row(chart.id, service, exc))

    try:
        natal = western.get_natal_chart(
            when,
            chart.latitude,
            chart.longitude,
            chart.house_system,
        )
        computed = _western_map(natal)
        rows.extend(compare_maps(chart.id, "western", _section(expected, "western"), computed))
    except Exception as exc:
        rows.append(error_row(chart.id, "western", exc))
    return rows


def load_reference(path: Path) -> ReferenceFile:
    payload = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(payload, list):
        payload = {"charts": payload}
    return ReferenceFile.model_validate(payload)


def run_validation(reference_path: Path) -> list[ComparisonRow]:
    settings = get_settings()
    reference = load_reference(reference_path)
    ephemeris = create_ephemeris_provider(settings.ephe_path, settings.node_mode)
    panchang = create_panchang_provider(ephemeris)
    western = create_western_provider(ephemeris)
    vedic_backends = {
        "jyotish_api": create_vedic_provider("jyotish_api", ephemeris),
        "pyhora": create_vedic_provider("pyhora", ephemeris),
    }
    rows: list[ComparisonRow] = []
    for chart in reference.charts:
        rows.extend(_run_chart(chart, ephemeris, panchang, vedic_backends, western))
    return rows


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python -m app.validation.run",
        description="Compare calc-engine providers against a reference-chart JSON file.",
    )
    parser.add_argument(
        "--reference-file",
        required=True,
        type=Path,
        help="JSON file of birth data + expected values (astro.com / Prokerala).",
    )
    parser.add_argument(
        "--output",
        required=True,
        type=Path,
        help="Markdown report path.",
    )
    return parser


def main(argv: list[str] | None = None, stdout: TextIO | None = None) -> int:
    args = build_parser().parse_args(argv)
    out = stdout or sys.stdout
    if not args.reference_file.is_file():
        out.write(f"reference file not found: {args.reference_file}\n")
        return 2
    rows = run_validation(args.reference_file)
    report = render_report(rows, str(args.reference_file))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(report, encoding="utf-8")
    out.write(f"Wrote {args.output} ({len(rows)} rows)\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
