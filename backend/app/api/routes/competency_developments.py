import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    CompetencyDevelopment,
    CompetencyDevelopmentCreate,
    CompetencyDevelopmentPublic,
    CompetencyDevelopmentsPublic,
    CompetencyDevelopmentUpdate,
    CompetencySearchField,
    CompetencyType,
    Message,
    User,
)

router = APIRouter(prefix="/competency-developments", tags=["competency_developments"])


def _to_public(
    development: CompetencyDevelopment, creator: User | None
) -> CompetencyDevelopmentPublic:
    public = CompetencyDevelopmentPublic.model_validate(development)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=CompetencyDevelopmentsPublic)
def read_competency_developments(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: CompetencySearchField = CompetencySearchField.librarian_name,
    competency_type: CompetencyType | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve librarian competency development records. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            CompetencyDevelopment.organizer
            if search_field is CompetencySearchField.organizer
            else CompetencyDevelopment.librarian_name
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if competency_type is not None:
        filters.append(CompetencyDevelopment.competency_type == competency_type)
    if date_from is not None:
        filters.append(CompetencyDevelopment.activity_date >= date_from)
    if date_to is not None:
        filters.append(CompetencyDevelopment.activity_date <= date_to)

    count_statement = select(func.count()).select_from(CompetencyDevelopment)
    statement = select(CompetencyDevelopment)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(CompetencyDevelopment.activity_date).desc(),
            col(CompetencyDevelopment.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    developments = session.exec(statement).all()

    creator_ids = {development.creator_id for development in developments}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return CompetencyDevelopmentsPublic(
        data=[
            _to_public(development, creators_by_id.get(development.creator_id))
            for development in developments
        ],
        count=count,
    )


@router.get("/{id}", response_model=CompetencyDevelopmentPublic)
def read_competency_development(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a competency development record by ID.
    """
    development = session.get(CompetencyDevelopment, id)
    if not development:
        raise HTTPException(status_code=404, detail="Competency development not found")
    return _to_public(development, session.get(User, development.creator_id))


@router.post("/", response_model=CompetencyDevelopmentPublic)
def create_competency_development(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    development_in: CompetencyDevelopmentCreate,
) -> Any:
    """
    Create a new competency development record. The logged-in user is stored as the creator.
    """
    development = CompetencyDevelopment.model_validate(
        development_in, update={"creator_id": current_user.id}
    )
    session.add(development)
    session.commit()
    session.refresh(development)
    return _to_public(development, current_user)


@router.patch("/{id}", response_model=CompetencyDevelopmentPublic)
def update_competency_development(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    development_in: CompetencyDevelopmentUpdate,
) -> Any:
    """
    Update a competency development record. Any authenticated staff member can edit any record.
    """
    development = session.get(CompetencyDevelopment, id)
    if not development:
        raise HTTPException(status_code=404, detail="Competency development not found")

    update_dict = development_in.model_dump(exclude_unset=True, exclude_none=True)
    development.sqlmodel_update(update_dict)
    session.add(development)
    session.commit()
    session.refresh(development)
    return _to_public(development, session.get(User, development.creator_id))


@router.delete("/{id}")
def delete_competency_development(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a competency development record. Any authenticated staff member can delete any record.
    """
    development = session.get(CompetencyDevelopment, id)
    if not development:
        raise HTTPException(status_code=404, detail="Competency development not found")
    session.delete(development)
    session.commit()
    return Message(message="Competency development deleted successfully")
