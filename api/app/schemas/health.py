# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Literal

from pydantic import BaseModel

HealthStatus = Literal["ok", "error"]


class DependencyHealth(BaseModel):
    """One dependency. ``detail`` is set when ``status`` is ``error``."""

    status: HealthStatus
    detail: str | None = None


class HealthReport(BaseModel):
    status: HealthStatus
    database: DependencyHealth
    redis: DependencyHealth
    calc_engine: DependencyHealth
