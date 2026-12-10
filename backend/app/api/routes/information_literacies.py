import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    InformationLiteraciesPublic,
    InformationLiteracy,
    InformationLiteracyCreate,
    InformationLiteracyPublic,
    InformationLiteracySearchField,
    InformationLiteracyUpdate,
    Message,
    OrientationMethod,
    TrainingType,
    User,
)

router = APIRouter(prefix="/information-literacies", tags=["information_literacies"])


def _to_public(
    literacy: InformationLiteracy, creator: User | None
) -> InformationLiteracyPublic:
    public = InformationLiteracyPublic.model_validate(literacy)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=InformationLiteraciesPublic)
def read_information_literacies(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: InformationLiteracySearchField = (
        InformationLiteracySearchField.speaker_name
    ),
    training_type: TrainingType | None = None,
    method: OrientationMethod | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve information literacy records. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            InformationLiteracy.training_title
            if search_field is InformationLiteracySearchField.training_title
            else InformationLiteracy.speaker_name
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if training_type is not None:
        filters.append(InformationLiteracy.training_type == training_type)
    if method is not None:
        filters.append(InformationLiteracy.method == method)
    if date_from is not None:
        filters.append(InformationLiteracy.implementation_date >= date_from)
    if date_to is not None:
        filters.append(InformationLiteracy.implementation_date <= date_to)

    count_statement = select(func.count()).select_from(InformationLiteracy)
    statement = select(InformationLiteracy)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(InformationLiteracy.implementation_date).desc(),
            col(InformationLiteracy.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    literacies = session.exec(statement).all()

    creator_ids = {literacy.creator_id for literacy in literacies}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return InformationLiteraciesPublic(
        data=[
            _to_public(literacy, creators_by_id.get(literacy.creator_id))
            for literacy in literacies
        ],
        count=count,
    )


@router.get("/{id}", response_model=InformationLiteracyPublic)
def read_information_literacy(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get an information literacy record by ID.
    """
    literacy = session.get(InformationLiteracy, id)
    if not literacy:
        raise HTTPException(status_code=404, detail="Information literacy not found")
    return _to_public(literacy, session.get(User, literacy.creator_id))


@router.post("/", response_model=InformationLiteracyPublic)
def create_information_literacy(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    literacy_in: InformationLiteracyCreate,
) -> Any:
    """
    Create a new information literacy record. The logged-in user is stored as the creator.
    """
    literacy = InformationLiteracy.model_validate(
        literacy_in, update={"creator_id": current_user.id}
    )
    session.add(literacy)
    session.commit()
    session.refresh(literacy)
    return _to_public(literacy, current_user)


@router.patch("/{id}", response_model=InformationLiteracyPublic)
def update_information_literacy(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    literacy_in: InformationLiteracyUpdate,
) -> Any:
    """
    Update an information literacy record. Any authenticated staff member can edit any record.
    """
    literacy = session.get(InformationLiteracy, id)
    if not literacy:
        raise HTTPException(status_code=404, detail="Information literacy not found")

    update_dict = literacy_in.model_dump(exclude_unset=True, exclude_none=True)
    literacy.sqlmodel_update(update_dict)
    session.add(literacy)
    session.commit()
    session.refresh(literacy)
    return _to_public(literacy, session.get(User, literacy.creator_id))


@router.delete("/{id}")
def delete_information_literacy(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete an information literacy record. Any authenticated staff member can delete any record.
    """
    literacy = session.get(InformationLiteracy, id)
    if not literacy:
        raise HTTPException(status_code=404, detail="Information literacy not found")
    session.delete(literacy)
    session.commit()
    return Message(message="Information literacy deleted successfully")
