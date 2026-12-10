import uuid
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    FunctionalPosition,
    FunctionalPositionCreate,
    FunctionalPositionPublic,
    FunctionalPositionsPublic,
    FunctionalPositionUpdate,
    JabfungStatus,
    Message,
    User,
)

router = APIRouter(prefix="/functional-positions", tags=["functional_positions"])


def _to_public(
    position: FunctionalPosition, creator: User | None
) -> FunctionalPositionPublic:
    public = FunctionalPositionPublic.model_validate(position)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=FunctionalPositionsPublic)
def read_functional_positions(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    status_jabfung: JabfungStatus | None = None,
) -> Any:
    """
    Retrieve functional position records. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        filters.append(col(FunctionalPosition.librarian_name).ilike(f"%{search}%"))
    if status_jabfung is not None:
        filters.append(FunctionalPosition.status_jabfung == status_jabfung)

    count_statement = select(func.count()).select_from(FunctionalPosition)
    statement = select(FunctionalPosition)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(FunctionalPosition.librarian_name).asc(),
            col(FunctionalPosition.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    positions = session.exec(statement).all()

    creator_ids = {position.creator_id for position in positions}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return FunctionalPositionsPublic(
        data=[
            _to_public(position, creators_by_id.get(position.creator_id))
            for position in positions
        ],
        count=count,
    )


@router.get("/{id}", response_model=FunctionalPositionPublic)
def read_functional_position(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a functional position record by ID.
    """
    position = session.get(FunctionalPosition, id)
    if not position:
        raise HTTPException(status_code=404, detail="Functional position not found")
    return _to_public(position, session.get(User, position.creator_id))


@router.post("/", response_model=FunctionalPositionPublic)
def create_functional_position(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    position_in: FunctionalPositionCreate,
) -> Any:
    """
    Create a new functional position record. The logged-in user is stored as the creator.
    """
    position = FunctionalPosition.model_validate(
        position_in, update={"creator_id": current_user.id}
    )
    session.add(position)
    session.commit()
    session.refresh(position)
    return _to_public(position, current_user)


@router.patch("/{id}", response_model=FunctionalPositionPublic)
def update_functional_position(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    position_in: FunctionalPositionUpdate,
) -> Any:
    """
    Update a functional position record. Any authenticated staff member can edit any record.
    """
    position = session.get(FunctionalPosition, id)
    if not position:
        raise HTTPException(status_code=404, detail="Functional position not found")

    update_dict = position_in.model_dump(exclude_unset=True, exclude_none=True)
    position.sqlmodel_update(update_dict)
    session.add(position)
    session.commit()
    session.refresh(position)
    return _to_public(position, session.get(User, position.creator_id))


@router.delete("/{id}")
def delete_functional_position(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a functional position record. Any authenticated staff member can delete any record.
    """
    position = session.get(FunctionalPosition, id)
    if not position:
        raise HTTPException(status_code=404, detail="Functional position not found")
    session.delete(position)
    session.commit()
    return Message(message="Functional position deleted successfully")
