import uuid
from datetime import UTC, date, datetime, time
from enum import StrEnum

from pydantic import AnyHttpUrl, EmailStr, ValidationInfo, field_validator
from sqlalchemy import Column
from sqlalchemy import Enum as SAEnum
from sqlmodel import Field, SQLModel


def get_datetime_utc() -> datetime:
    return datetime.now(UTC)


# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=128)


# Properties to receive via API on update, all are optional
class UserUpdate(SQLModel):
    email: EmailStr | None = Field(default=None, max_length=255)
    is_active: bool | None = None
    is_superuser: bool | None = None
    full_name: str | None = Field(default=None, max_length=255)
    password: str | None = Field(default=None, min_length=8, max_length=128)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    created_at: datetime | None = Field(default_factory=get_datetime_utc)


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID
    created_at: datetime | None = None


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


class StudyProgram(StrEnum):
    bahasa_dan_sastra_arab = "Bahasa dan Sastra Arab"
    ilmu_hadis = "Ilmu Hadis"
    pendidikan_agama_islam = "Pendidikan Agama Islam"
    perbankan_syariah = "Perbankan Syariah"
    sastra_inggris = "Sastra Inggris"
    sastra_indonesia = "Sastra Indonesia"
    ilmu_komunikasi = "Ilmu Komunikasi"
    fisika = "Fisika"
    biologi = "Biologi"
    matematika = "Matematika"
    sistem_informasi = "Sistem Informasi"
    manajemen = "Manajemen"
    ekonomi_pembangunan = "Ekonomi Pembangunan"
    akuntansi = "Akuntansi"
    bisnis_jasa_makanan = "Bisnis Jasa Makanan"
    bimbingan_dan_konseling = "Bimbingan dan Konseling"
    pendidikan_bahasa_dan_sastra_indonesia = "Pendidikan Bahasa dan Sastra Indonesia"
    pendidikan_bahasa_inggris = "Pendidikan Bahasa Inggris"
    pendidikan_matematika = "Pendidikan Matematika"
    pendidikan_fisika = "Pendidikan Fisika"
    pendidikan_biologi = "Pendidikan Biologi"
    pendidikan_guru_sekolah_dasar = "Pendidikan Guru Sekolah Dasar"
    pendidikan_guru_paud = "Pendidikan Guru PAUD"
    pendidikan_pancasila_dan_kewarganegaraan = (
        "Pendidikan Pancasila dan Kewarganegaraan"
    )
    pendidikan_vokasional_teknologi_otomotif = (
        "Pendidikan Vokasional Teknologi Otomotif"
    )
    pendidikan_vokasional_teknik_elektronika = (
        "Pendidikan Vokasional Teknik Elektronika"
    )
    informatika = "Informatika"
    teknik_industri = "Teknik Industri"
    teknik_elektro = "Teknik Elektro"
    teknik_kimia = "Teknik Kimia"
    teknologi_pangan = "Teknologi Pangan"
    hukum = "Hukum"
    psikologi = "Psikologi"
    kesehatan_masyarakat = "Kesehatan Masyarakat"
    gizi = "Gizi"
    farmasi = "Farmasi"
    kedokteran = "Kedokteran"


class SimilarityTool(StrEnum):
    turnitin = "turnitin"
    compilatio = "compilatio"


class SimilaritySearchField(StrEnum):
    requester = "requester"
    study_program = "study_program"


# Shared properties
class SimilarityCheckBase(SQLModel):
    check_date: date
    title: str = Field(min_length=1, max_length=255)
    requester_name: str = Field(min_length=1, max_length=255)
    study_program: StudyProgram
    tool: SimilarityTool
    similarity_percent: float = Field(ge=0, le=100)


# Properties to receive on similarity check creation
class SimilarityCheckCreate(SimilarityCheckBase):
    pass


# Properties to receive on similarity check update
class SimilarityCheckUpdate(SQLModel):
    check_date: date | None = None
    title: str | None = Field(default=None, min_length=1, max_length=255)
    requester_name: str | None = Field(default=None, min_length=1, max_length=255)
    study_program: StudyProgram | None = None
    tool: SimilarityTool | None = None
    similarity_percent: float | None = Field(default=None, ge=0, le=100)


# Database model, database table inferred from class name
class SimilarityCheck(SimilarityCheckBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    checker_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    study_program: StudyProgram = Field(
        sa_column=Column(
            SAEnum(
                StudyProgram,
                name="studyprogram",
                values_callable=lambda enum_cls: [member.value for member in enum_cls],
            ),
            nullable=False,
        )
    )


# Properties to return via API, id is always required
class SimilarityCheckPublic(SimilarityCheckBase):
    id: uuid.UUID
    checker_id: uuid.UUID
    checker_name: str | None = None
    created_at: datetime | None = None


class SimilarityChecksPublic(SQLModel):
    data: list[SimilarityCheckPublic]
    count: int


class ManuscriptType(StrEnum):
    skripsi = "skripsi"
    thesis = "thesis"
    disertasi = "disertasi"


class RepositoryStatus(StrEnum):
    approve = "approve"
    returned = "return"
    retire = "retire"


class RepositorySearchField(StrEnum):
    title = "title"
    author = "author"


# Shared properties
class RepositoryBase(SQLModel):
    approval_date: date
    manuscript_title: str = Field(min_length=1, max_length=500)
    author_name: str = Field(min_length=1, max_length=255)
    study_program: str = Field(min_length=1, max_length=255)
    manuscript_type: ManuscriptType
    status: RepositoryStatus = RepositoryStatus.approve
    file_url: str = Field(min_length=1, max_length=2048)

    @field_validator("file_url")
    @classmethod
    def _validate_file_url(cls, value: str) -> str:
        return str(AnyHttpUrl(value))


# Properties to receive on repository creation
class RepositoryCreate(RepositoryBase):
    pass


# Properties to receive on repository update
class RepositoryUpdate(SQLModel):
    approval_date: date | None = None
    manuscript_title: str | None = Field(default=None, min_length=1, max_length=500)
    author_name: str | None = Field(default=None, min_length=1, max_length=255)
    study_program: str | None = Field(default=None, min_length=1, max_length=255)
    manuscript_type: ManuscriptType | None = None
    status: RepositoryStatus | None = None
    file_url: str | None = Field(default=None, min_length=1, max_length=2048)

    @field_validator("file_url")
    @classmethod
    def _validate_file_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return str(AnyHttpUrl(value))


# Database model, database table inferred from class name
class Repository(RepositoryBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    # Store the enum value ("return") instead of the Python member name
    # ("returned"), which is a Python keyword and cannot be a member name.
    status: RepositoryStatus = Field(
        default=RepositoryStatus.approve,
        sa_column=Column(
            SAEnum(
                RepositoryStatus,
                name="repositorystatus",
                values_callable=lambda enum_cls: [member.value for member in enum_cls],
            ),
            nullable=False,
        ),
    )


# Properties to return via API, id is always required
class RepositoryPublic(RepositoryBase):
    id: uuid.UUID
    created_at: datetime | None = None


class RepositoriesPublic(SQLModel):
    data: list[RepositoryPublic]
    count: int


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class RoomName(StrEnum):
    ruang_literasi = "Ruang Literasi"
    ruang_rapat = "Ruang Rapat"


class RoomReservationBase(SQLModel):
    room_name: RoomName = Field(
        sa_column=Column(
            SAEnum(
                RoomName,
                name="roomname",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )
    reserver_name: str = Field(min_length=1, max_length=255)
    organization: str = Field(min_length=1, max_length=255)
    reservation_date: date
    start_time: time
    end_time: time

    @field_validator("end_time")
    @classmethod
    def validate_end_time(cls, value: time, info: ValidationInfo) -> time:
        start_time = info.data.get("start_time")
        if start_time is not None and value <= start_time:
            raise ValueError("Jam selesai harus setelah jam mulai")
        return value


class RoomReservationCreate(RoomReservationBase):
    pass


class RoomReservationUpdate(SQLModel):
    room_name: RoomName | None = None
    reserver_name: str | None = Field(default=None, min_length=1, max_length=255)
    organization: str | None = Field(default=None, min_length=1, max_length=255)
    reservation_date: date | None = None
    start_time: time | None = None
    end_time: time | None = None


class RoomReservation(RoomReservationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)


class RoomReservationSearchField(StrEnum):
    reserver_name = "reserver_name"
    organization = "organization"


class RoomReservationPublic(RoomReservationBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class RoomReservationsPublic(SQLModel):
    data: list[RoomReservationPublic]
    count: int


class OrientationMethod(StrEnum):
    online = "online"
    offline = "offline"


class LibraryOrientationBase(SQLModel):
    orientation_date: date
    orientation_title: str = Field(min_length=1, max_length=255)
    method: OrientationMethod
    speaker_name: str = Field(min_length=1, max_length=255)
    number_of_participants: int = Field(ge=1)


class LibraryOrientationCreate(LibraryOrientationBase):
    pass


class LibraryOrientationUpdate(SQLModel):
    orientation_date: date | None = None
    orientation_title: str | None = Field(default=None, min_length=1, max_length=255)
    method: OrientationMethod | None = None
    speaker_name: str | None = Field(default=None, min_length=1, max_length=255)
    number_of_participants: int | None = Field(default=None, ge=1)


class LibraryOrientation(LibraryOrientationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    method: OrientationMethod = Field(
        sa_column=Column(
            SAEnum(
                OrientationMethod,
                name="orientationmethod",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )


class LibraryOrientationPublic(LibraryOrientationBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class LibraryOrientationsPublic(SQLModel):
    data: list[LibraryOrientationPublic]
    count: int


class LibraryOrientationSearchField(StrEnum):
    speaker_name = "speaker_name"
    orientation_title = "orientation_title"


class TrainingType(StrEnum):
    reguler = "reguler"
    request = "request"


class InformationLiteracyBase(SQLModel):
    implementation_date: date
    training_type: TrainingType
    method: OrientationMethod
    material_type: str = Field(min_length=1, max_length=255)
    speaker_name: str = Field(min_length=1, max_length=255)
    number_of_participants: int = Field(ge=1)
    training_title: str = Field(min_length=1, max_length=255)


class InformationLiteracyCreate(InformationLiteracyBase):
    pass


class InformationLiteracyUpdate(SQLModel):
    implementation_date: date | None = None
    training_type: TrainingType | None = None
    method: OrientationMethod | None = None
    material_type: str | None = Field(default=None, min_length=1, max_length=255)
    speaker_name: str | None = Field(default=None, min_length=1, max_length=255)
    number_of_participants: int | None = Field(default=None, ge=1)
    training_title: str | None = Field(default=None, min_length=1, max_length=255)


class InformationLiteracy(InformationLiteracyBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    training_type: TrainingType = Field(
        sa_column=Column(
            SAEnum(
                TrainingType,
                name="trainingtype",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )
    method: OrientationMethod = Field(
        sa_column=Column(
            SAEnum(
                OrientationMethod,
                name="orientationmethod",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )


class InformationLiteracySearchField(StrEnum):
    speaker_name = "speaker_name"
    training_title = "training_title"


class InformationLiteracyPublic(InformationLiteracyBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class InformationLiteraciesPublic(SQLModel):
    data: list[InformationLiteracyPublic]
    count: int


class JabfungStatus(StrEnum):
    staff = "staff"
    kepala_unit = "kepala_unit"


class LibraryLocation(StrEnum):
    kampus_1 = "kampus_1"
    kampus_2 = "kampus_2"
    kampus_3 = "kampus_3"
    kedokteran = "kedokteran"
    kampus_4_timur = "kampus_4_timur"
    kampus_4_barat = "kampus_4_barat"


class FunctionalPositionBase(SQLModel):
    librarian_name: str = Field(min_length=1, max_length=255)
    status_jabfung: JabfungStatus
    location: LibraryLocation


class FunctionalPositionCreate(FunctionalPositionBase):
    pass


class FunctionalPositionUpdate(SQLModel):
    librarian_name: str | None = Field(default=None, min_length=1, max_length=255)
    status_jabfung: JabfungStatus | None = None
    location: LibraryLocation | None = None


class FunctionalPosition(FunctionalPositionBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    status_jabfung: JabfungStatus = Field(
        sa_column=Column(
            SAEnum(
                JabfungStatus,
                name="jabfungstatus",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )
    location: LibraryLocation = Field(
        sa_column=Column(
            SAEnum(
                LibraryLocation,
                name="librarylocation",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )


class FunctionalPositionPublic(FunctionalPositionBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class FunctionalPositionsPublic(SQLModel):
    data: list[FunctionalPositionPublic]
    count: int


class CompetencyType(StrEnum):
    workshop = "workshop"
    seminar = "seminar"
    bimtek = "bimtek"
    lainnya = "lainnya"


class CompetencyDevelopmentBase(SQLModel):
    activity_date: date
    activity_title: str = Field(min_length=1, max_length=255)
    librarian_name: str = Field(min_length=1, max_length=255)
    competency_type: CompetencyType
    organizer: str = Field(min_length=1, max_length=255)


class CompetencyDevelopmentCreate(CompetencyDevelopmentBase):
    pass


class CompetencyDevelopmentUpdate(SQLModel):
    activity_date: date | None = None
    activity_title: str | None = Field(default=None, min_length=1, max_length=255)
    librarian_name: str | None = Field(default=None, min_length=1, max_length=255)
    competency_type: CompetencyType | None = None
    organizer: str | None = Field(default=None, min_length=1, max_length=255)


class CompetencyDevelopment(CompetencyDevelopmentBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    competency_type: CompetencyType = Field(
        sa_column=Column(
            SAEnum(
                CompetencyType,
                name="competencytype",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )


class CompetencySearchField(StrEnum):
    librarian_name = "librarian_name"
    organizer = "organizer"


class CompetencyDevelopmentPublic(CompetencyDevelopmentBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class CompetencyDevelopmentsPublic(SQLModel):
    data: list[CompetencyDevelopmentPublic]
    count: int


class CertificationStatus(StrEnum):
    lulus = "lulus"
    belum_lulus = "belum_lulus"


class CertificationSearchField(StrEnum):
    librarian_name = "librarian_name"
    cluster = "cluster"


class LibrarianCertificationBase(SQLModel):
    librarian_name: str = Field(min_length=1, max_length=255)
    certification_date: date
    cluster: str = Field(min_length=1, max_length=255)
    status: CertificationStatus


class LibrarianCertificationCreate(LibrarianCertificationBase):
    pass


class LibrarianCertificationUpdate(SQLModel):
    librarian_name: str | None = Field(default=None, min_length=1, max_length=255)
    certification_date: date | None = None
    cluster: str | None = Field(default=None, min_length=1, max_length=255)
    status: CertificationStatus | None = None


class LibrarianCertification(LibrarianCertificationBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    creator_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)
    status: CertificationStatus = Field(
        sa_column=Column(
            SAEnum(
                CertificationStatus,
                name="certificationstatus",
                values_callable=lambda cls: [m.value for m in cls],
            ),
            nullable=False,
        )
    )


class LibrarianCertificationPublic(LibrarianCertificationBase):
    id: uuid.UUID
    creator_id: uuid.UUID
    creator_name: str | None = None
    created_at: datetime | None = None


class LibrarianCertificationsPublic(SQLModel):
    data: list[LibrarianCertificationPublic]
    count: int
