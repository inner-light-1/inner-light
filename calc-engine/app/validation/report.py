# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Markdown comparison report."""

from __future__ import annotations

from app.validation.compare import CATEGORICAL_MISMATCH, RUN_ERROR, ComparisonRow


def _cell(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ")


def render_report(rows: list[ComparisonRow], reference_path: str) -> str:
    ordered = sorted(rows, key=lambda row: (-row.delta, row.chart_id, row.service, row.field))
    errors = sum(1 for row in ordered if row.kind == "error")
    mismatches = sum(1 for row in ordered if row.delta > 0)
    max_delta = ordered[0].delta if ordered else 0.0
    lines = [
        "# Provider validation report",
        "",
        f"- Reference file: `{_cell(reference_path)}`",
        f"- Compared fields: **{len(ordered)}**",
        f"- Non-zero discrepancies: **{mismatches}**",
        f"- Provider errors: **{errors}**",
        f"- Largest delta: **{max_delta:.6f}** "
        f"(longitude/degree = degrees, time = minutes, datetime = days, "
        f"categorical mismatch = {CATEGORICAL_MISMATCH:.0f}, run error = {RUN_ERROR:.0f})",
        "",
        "Rows are sorted by largest discrepancy first.",
        "",
        "| rank | chart | service | field | expected | computed | delta | kind |",
        "| ---: | --- | --- | --- | --- | --- | ---: | --- |",
    ]
    for rank, row in enumerate(ordered, start=1):
        chart = _cell(row.chart_id)
        service = _cell(row.service)
        field = _cell(row.field)
        expected = _cell(row.expected)
        computed = _cell(row.computed)
        kind = _cell(row.kind)
        lines.append(
            f"| {rank} | {chart} | {service} | {field} | {expected} | "
            f"{computed} | {row.delta:.6f} | {kind} |"
        )
    if not ordered:
        lines.append("|  |  |  |  |  |  |  |  |")
        lines.append("")
        lines.append("_No expected fields were present in the reference file._")
    lines.append("")
    return "\n".join(lines)
