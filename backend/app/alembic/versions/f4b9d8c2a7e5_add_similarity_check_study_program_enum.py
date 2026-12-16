"""add similarity check study program enum

Revision ID: f4b9d8c2a7e5
Revises: e7c1a9b4d2f6
Create Date: 2026-12-16 11:30:00.000000

"""
import sqlalchemy as sa
import sqlmodel.sql.sqltypes
from alembic import op

# revision identifiers, used by Alembic.
revision = 'f4b9d8c2a7e5'
down_revision = 'e7c1a9b4d2f6'
branch_labels = None
depends_on = None

STUDY_PROGRAMS = [
    'Bahasa dan Sastra Arab',
    'Ilmu Hadis',
    'Pendidikan Agama Islam',
    'Perbankan Syariah',
    'Sastra Inggris',
    'Sastra Indonesia',
    'Ilmu Komunikasi',
    'Fisika',
    'Biologi',
    'Matematika',
    'Sistem Informasi',
    'Manajemen',
    'Ekonomi Pembangunan',
    'Akuntansi',
    'Bisnis Jasa Makanan',
    'Bimbingan dan Konseling',
    'Pendidikan Bahasa dan Sastra Indonesia',
    'Pendidikan Bahasa Inggris',
    'Pendidikan Matematika',
    'Pendidikan Fisika',
    'Pendidikan Biologi',
    'Pendidikan Guru Sekolah Dasar',
    'Pendidikan Guru PAUD',
    'Pendidikan Pancasila dan Kewarganegaraan',
    'Pendidikan Vokasional Teknologi Otomotif',
    'Pendidikan Vokasional Teknik Elektronika',
    'Informatika',
    'Teknik Industri',
    'Teknik Elektro',
    'Teknik Kimia',
    'Teknologi Pangan',
    'Hukum',
    'Psikologi',
    'Kesehatan Masyarakat',
    'Gizi',
    'Farmasi',
    'Kedokteran',
]

# Names previously entered as free text that map directly to an official name.
LEGACY_ALIASES = {
    'Teknik Informatika': 'Informatika',
    'Pend. Agama Islam': 'Pendidikan Agama Islam',
    'Pend. Agama Islam (Jogja)': 'Pendidikan Agama Islam',
    'Pend. Bahasa dan Sastra Indonesia': 'Pendidikan Bahasa dan Sastra Indonesia',
    'Pend. Bahasa Inggris': 'Pendidikan Bahasa Inggris',
    'Pend. Matematika': 'Pendidikan Matematika',
    'Pend. Fisika': 'Pendidikan Fisika',
    'Pend. Biologi': 'Pendidikan Biologi',
    'Pend. Guru Sekolah Dasar': 'Pendidikan Guru Sekolah Dasar',
    'Pend. Guru PAUD': 'Pendidikan Guru PAUD',
    'Pend. Pancasila dan Kewarganegaraan': (
        'Pendidikan Pancasila dan Kewarganegaraan'
    ),
    'Pend. Vokasional Teknologi Otomotif': (
        'Pendidikan Vokasional Teknologi Otomotif'
    ),
    'Pend. Vokasional Teknik Elektronika': (
        'Pendidikan Vokasional Teknik Elektronika'
    ),
    'Bimbingan dan Koseling': 'Bimbingan dan Konseling',
}


def upgrade():
    study_program = sa.Enum(*STUDY_PROGRAMS, name='studyprogram')
    study_program.create(op.get_bind(), checkfirst=True)

    for legacy_name, official_name in LEGACY_ALIASES.items():
        op.execute(
            sa.text(
                'UPDATE similaritycheck SET study_program = :official '
                'WHERE study_program = :legacy'
            ).bindparams(official=official_name, legacy=legacy_name)
        )

    op.alter_column(
        'similaritycheck',
        'study_program',
        existing_type=sqlmodel.sql.sqltypes.AutoString(length=255),
        type_=study_program,
        existing_nullable=False,
        postgresql_using='study_program::studyprogram',
    )


def downgrade():
    study_program = sa.Enum(*STUDY_PROGRAMS, name='studyprogram')
    op.alter_column(
        'similaritycheck',
        'study_program',
        existing_type=study_program,
        type_=sqlmodel.sql.sqltypes.AutoString(length=255),
        existing_nullable=False,
        postgresql_using='study_program::text',
    )
    op.execute('DROP TYPE IF EXISTS studyprogram')
