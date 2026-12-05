# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""Flatten computed/expected values and score discrepancies."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time
from typing import Any

from pydantic import BaseModel

CATEGORICAL_MISMATCH = 1000.0
RUN_ERROR = 10000.0

_CIRCULAR_360 = frozenset({"tropical", "sidereal", "longitude", "cusp_longitude"})
_CIRCULAR_30 = frozenset({"degree"})
_TIME_KEYS = frozenset(
    {
        "sunrise",
        "sunset",
        "moonrise",
        "moonset",
        "ends_at",
        "start",
        "end",
    }
)


@dataclass(frozen=True)
class ComparisonRow:
    chart_id: str
    service: str
    field: str
    expected: str
    computed: str
    delta: float
    kind: str


def circ_delta(left: float, right: float, modulus: float) -> float:
    delta = abs((left - right) % modulus)
    return min(delta, modulus - delta)


def flatten(value: Any, prefix: str = "") -> dict[str, Any]:
    """Turn nested dicts/models/lists into dotted paths."""
    if isinstance(value, BaseModel):
        value = value.model_dump()
    if isinstance(value, dict):
        out: dict[str, Any] = {}
        for key, child in value.items():
            path = f"{prefix}.{key}" if prefix else str(key)
            out.update(flatten(child, path))
        return out
    if isinstance(value, list | tuple):
        out = {}
        for index, child in enumerate(value):
            name = _list_item_key(child, index)
            path = f"{prefix}.{name}" if prefix else str(name)
            out.update(flatten(child, path))
        return out
    if prefix:
        return {prefix: value}
    return {}


def _list_item_key(item: Any, index: int) -> str:
    if isinstance(item, BaseModel):
        item = item.model_dump()
    if isinstance(item, dict):
        if "name" in item and item["name"] not in (None, ""):
            return str(item["name"]).replace(" ", "_")
        if "house" in item and item["house"] is not None:
            return str(item["house"])
        if "number" in item and item["number"] is not None:
            return str(item["number"])
    return str(index)


def format_value(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float):
        return f"{value:.6f}"
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, time):
        return value.isoformat(timespec="seconds")
    if isinstance(value, date):
        return value.isoformat()
    return str(value)


def _as_float(value: Any) -> float | None:
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, int | float):
        return float(value)
    if isinstance(value, str):
        try:
            return float(value.strip())
        except ValueError:
            return None
    return None


def _as_time_minutes(value: Any) -> float | None:
    if isinstance(value, time):
        return value.hour * 60.0 + value.minute + value.second / 60.0
    if isinstance(value, datetime):
        return value.hour * 60.0 + value.minute + value.second / 60.0
    if isinstance(value, str) and value:
        text = value.strip()
        try:
            parsed = time.fromisoformat(text)
            return parsed.hour * 60.0 + parsed.minute + parsed.second / 60.0
        except ValueError:
            try:
                parsed_dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
                return parsed_dt.hour * 60.0 + parsed_dt.minute + parsed_dt.second / 60.0
            except ValueError:
                return None
    return None


def _as_datetime(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return value
    if isinstance(value, str) and value:
        try:
            return datetime.fromisoformat(value.replace("Z", "+00:00"))
        except ValueError:
            return None
    return None


def _leaf_name(field: str) -> str:
    return field.rsplit(".", 1)[-1]


def score_delta(field: str, expected: Any, computed: Any) -> tuple[float, str]:
    if computed is None:
        return RUN_ERROR, "missing"
    leaf = _leaf_name(field)

    if leaf in _CIRCULAR_360:
        left, right = _as_float(expected), _as_float(computed)
        if left is not None and right is not None:
            return circ_delta(left, right, 360.0), "longitude_deg"

    if leaf in _CIRCULAR_30:
        left, right = _as_float(expected), _as_float(computed)
        if left is not None and right is not None:
            return circ_delta(left, right, 30.0), "degree_in_sign"

    if leaf in {"lahiri_ayanamsha", "orb", "angle", "duration_years"}:
        left, right = _as_float(expected), _as_float(computed)
        if left is not None and right is not None:
            return abs(left - right), "linear"

    if leaf in _TIME_KEYS and "dasha" not in field:
        left_m, right_m = _as_time_minutes(expected), _as_time_minutes(computed)
        if left_m is not None and right_m is not None:
            return circ_delta(left_m, right_m, 1440.0), "minutes"

    left_dt, right_dt = _as_datetime(expected), _as_datetime(computed)
    if left_dt is not None and right_dt is not None:
        days = abs((left_dt - right_dt).total_seconds()) / 86400.0
        return days, "days"

    left_n, right_n = _as_float(expected), _as_float(computed)
    if left_n is not None and right_n is not None:
        return abs(left_n - right_n), "linear"

    if format_value(expected).casefold() == format_value(computed).casefold():
        return 0.0, "categorical"
    return CATEGORICAL_MISMATCH, "categorical"


def compare_maps(
    chart_id: str,
    service: str,
    expected: dict[str, Any],
    computed: dict[str, Any],
) -> list[ComparisonRow]:
    rows: list[ComparisonRow] = []
    for field, want in expected.items():
        got = computed.get(field)
        delta, kind = score_delta(field, want, got)
        rows.append(
            ComparisonRow(
                chart_id=chart_id,
                service=service,
                field=field,
                expected=format_value(want),
                computed=format_value(got) if field in computed else "(missing)",
                delta=delta,
                kind=kind,
            )
        )
    return rows


def error_row(chart_id: str, service: str, exc: BaseException) -> ComparisonRow:
    return ComparisonRow(
        chart_id=chart_id,
        service=service,
        field="(run)",
        expected="ok",
        computed=f"{type(exc).__name__}: {exc}",
        delta=RUN_ERROR,
        kind="error",
    )
