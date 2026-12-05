# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""String constraints that Postgres UTF-8 text columns can store."""

from __future__ import annotations

from typing import Annotated

from pydantic import AfterValidator


def require_postgres_text(value: str) -> str:
    """Reject NUL and code points that cannot be encoded as UTF-8.

    asyncpg/Postgres raise ``DataError`` for ``\\x00`` and unpaired surrogates.
    That is a client input problem, not a retryable database outage.
    """
    if "\x00" in value:
        raise ValueError("must not contain NUL bytes")
    try:
        value.encode("utf-8")
    except UnicodeEncodeError as exc:
        raise ValueError("must be valid UTF-8") from exc
    return value


PostgresText = Annotated[str, AfterValidator(require_postgres_text)]
