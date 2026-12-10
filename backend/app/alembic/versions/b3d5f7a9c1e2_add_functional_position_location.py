"""add functional position location

Revision ID: b3d5f7a9c1e2
Revises: 9c7e4b2a6d10
Create Date: 2026-12-10 15:30:00.000000

"""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = 'b3d5f7a9c1e2'
down_revision = '9c7e4b2a6d10'
branch_labels = None
depends_on = None

LOCATION_VALUES = (
    'kampus_1',
    'kampus_2',
    'kampus_3',
    'kedokteran',
    'kampus_4_timur',
    'kampus_4_barat',
)


def upgrade():
    bind = op.get_bind()
    postgresql.ENUM(*LOCATION_VALUES, name='librarylocation').create(
        bind, checkfirst=True
    )
    op.add_column(
        'functionalposition',
        sa.Column(
            'location',
            postgresql.ENUM(
                *LOCATION_VALUES, name='librarylocation', create_type=False
            ),
            nullable=False,
            server_default='kampus_1',
        ),
    )
    op.alter_column('functionalposition', 'location', server_default=None)


def downgrade():
    op.drop_column('functionalposition', 'location')
    op.execute("DROP TYPE IF EXISTS librarylocation")
