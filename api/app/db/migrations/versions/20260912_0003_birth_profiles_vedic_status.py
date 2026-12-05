# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Inner Light

"""add birth_profiles.vedic_status

Revision ID: 20260912_0003
Revises: 20260909_0002
Create Date: 2026-09-12
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "20260912_0003"
down_revision: str | None = "20260909_0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "birth_profiles",
        sa.Column(
            "vedic_status",
            sa.String(length=16),
            nullable=False,
            server_default="pending",
        ),
    )
    op.create_check_constraint(
        "ck_birth_profiles_vedic_status",
        "birth_profiles",
        "vedic_status IN ('pending', 'ready', 'failed')",
    )
    op.execute(
        """
        UPDATE birth_profiles AS p
        SET vedic_status = 'ready'
        WHERE EXISTS (
            SELECT 1 FROM birth_charts AS c
            WHERE c.profile_id = p.id AND c.system = 'vedic'
        )
        """
    )


def downgrade() -> None:
    op.drop_constraint("ck_birth_profiles_vedic_status", "birth_profiles", type_="check")
    op.drop_column("birth_profiles", "vedic_status")
