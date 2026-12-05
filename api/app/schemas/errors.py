# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

from typing import Any

from pydantic import BaseModel, Field


class ErrorBody(BaseModel):
    code: str
    message: str
    retryable: bool
    details: list[Any] = Field(default_factory=list)


class ErrorResponse(BaseModel):
    """Single JSON error envelope used by every exception handler."""

    error: ErrorBody
