"""add similarity check title

Revision ID: e7c1a9b4d2f6
Revises: b8e0c2d4f6a1
Create Date: 2026-12-15 16:00:00.000000

"""

import sqlalchemy as sa
import sqlmodel.sql.sqltypes
from alembic import op

# revision identifiers, used by Alembic.
revision = "e7c1a9b4d2f6"
down_revision = "b8e0c2d4f6a1"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "similaritycheck",
        sa.Column(
            "title",
            sqlmodel.sql.sqltypes.AutoString(length=255),
            nullable=False,
            server_default="",
        ),
    )
    op.execute("UPDATE similaritycheck SET title = 'Tanpa judul' WHERE title = ''")
    op.alter_column("similaritycheck", "title", server_default=None)


def downgrade():
    op.drop_column("similaritycheck", "title")
