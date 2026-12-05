# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""unique birth chart per profile and system

Revision ID: 20260909_0002
Revises: 20260907_0001
Create Date: 2026-09-09
"""

from collections.abc import Sequence

from alembic import op

revision: str = "20260909_0002"
down_revision: str | None = "20260907_0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        DELETE FROM birth_charts
        WHERE id IN (
            SELECT id FROM (
                SELECT
                    id,
                    ROW_NUMBER() OVER (
                        PARTITION BY profile_id, system
                        ORDER BY created_at ASC, id ASC
                    ) AS rn
                FROM birth_charts
            ) ranked
            WHERE rn > 1
        )
        """
    )
    op.create_unique_constraint(
        "uq_birth_charts_profile_id_system",
        "birth_charts",
        ["profile_id", "system"],
    )


def downgrade() -> None:
    op.drop_constraint("uq_birth_charts_profile_id_system", "birth_charts", type_="unique")
