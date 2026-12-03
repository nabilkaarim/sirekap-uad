import uuid
from datetime import UTC, date, datetime
from enum import StrEnum

from pydantic import EmailStr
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


class SimilarityTool(StrEnum):
    turnitin = "turnitin"
    compilatio = "compilatio"


# Shared properties
class SimilarityCheckBase(SQLModel):
    check_date: date
    requester_name: str = Field(min_length=1, max_length=255)
    study_program: str = Field(min_length=1, max_length=255)
    tool: SimilarityTool
    similarity_percent: float = Field(ge=0, le=100)


# Properties to receive on similarity check creation
class SimilarityCheckCreate(SimilarityCheckBase):
    pass


# Properties to receive on similarity check update
class SimilarityCheckUpdate(SQLModel):
    check_date: date | None = None
    requester_name: str | None = Field(default=None, min_length=1, max_length=255)
    study_program: str | None = Field(default=None, min_length=1, max_length=255)
    tool: SimilarityTool | None = None
    similarity_percent: float | None = Field(default=None, ge=0, le=100)


# Database model, database table inferred from class name
class SimilarityCheck(SimilarityCheckBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    checker_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    created_at: datetime | None = Field(default_factory=get_datetime_utc)


# Properties to return via API, id is always required
class SimilarityCheckPublic(SimilarityCheckBase):
    id: uuid.UUID
    checker_id: uuid.UUID
    checker_name: str | None = None
    created_at: datetime | None = None


class SimilarityChecksPublic(SQLModel):
    data: list[SimilarityCheckPublic]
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
