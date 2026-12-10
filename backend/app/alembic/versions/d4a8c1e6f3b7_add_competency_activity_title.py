"""add competency development activity title

Revision ID: d4a8c1e6f3b7
Revises: c6f8a2d4e9b1
Create Date: 2026-12-10 16:30:00.000000

"""
import sqlalchemy as sa
import sqlmodel.sql.sqltypes
from alembic import op


# revision identifiers, used by Alembic.
revision = 'd4a8c1e6f3b7'
down_revision = 'c6f8a2d4e9b1'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        'competencydevelopment',
        sa.Column(
            'activity_title',
            sqlmodel.sql.sqltypes.AutoString(length=255),
            nullable=False,
            server_default='',
        ),
    )
    op.alter_column('competencydevelopment', 'activity_title', server_default=None)


def downgrade():
    op.drop_column('competencydevelopment', 'activity_title')
