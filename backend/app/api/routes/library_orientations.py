import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    LibraryOrientation,
    LibraryOrientationCreate,
    LibraryOrientationPublic,
    LibraryOrientationSearchField,
    LibraryOrientationsPublic,
    LibraryOrientationUpdate,
    Message,
    OrientationMethod,
    User,
)

router = APIRouter(prefix="/library-orientations", tags=["library_orientations"])


def _to_public(
    orientation: LibraryOrientation, creator: User | None
) -> LibraryOrientationPublic:
    public = LibraryOrientationPublic.model_validate(orientation)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=LibraryOrientationsPublic)
def read_library_orientations(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: LibraryOrientationSearchField = (
        LibraryOrientationSearchField.speaker_name
    ),
    method: OrientationMethod | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve library orientations. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            LibraryOrientation.orientation_title
            if search_field is LibraryOrientationSearchField.orientation_title
            else LibraryOrientation.speaker_name
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if method is not None:
        filters.append(LibraryOrientation.method == method)
    if date_from is not None:
        filters.append(LibraryOrientation.orientation_date >= date_from)
    if date_to is not None:
        filters.append(LibraryOrientation.orientation_date <= date_to)

    count_statement = select(func.count()).select_from(LibraryOrientation)
    statement = select(LibraryOrientation)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(LibraryOrientation.orientation_date).desc(),
            col(LibraryOrientation.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    orientations = session.exec(statement).all()

    creator_ids = {orientation.creator_id for orientation in orientations}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return LibraryOrientationsPublic(
        data=[
            _to_public(orientation, creators_by_id.get(orientation.creator_id))
            for orientation in orientations
        ],
        count=count,
    )


@router.get("/{id}", response_model=LibraryOrientationPublic)
def read_library_orientation(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a library orientation by ID.
    """
    orientation = session.get(LibraryOrientation, id)
    if not orientation:
        raise HTTPException(status_code=404, detail="Library orientation not found")
    return _to_public(orientation, session.get(User, orientation.creator_id))


@router.post("/", response_model=LibraryOrientationPublic)
def create_library_orientation(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    orientation_in: LibraryOrientationCreate,
) -> Any:
    """
    Create a new library orientation. The logged-in user is stored as the creator.
    """
    orientation = LibraryOrientation.model_validate(
        orientation_in, update={"creator_id": current_user.id}
    )
    session.add(orientation)
    session.commit()
    session.refresh(orientation)
    return _to_public(orientation, current_user)


@router.patch("/{id}", response_model=LibraryOrientationPublic)
def update_library_orientation(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    orientation_in: LibraryOrientationUpdate,
) -> Any:
    """
    Update a library orientation. Any authenticated staff member can edit any record.
    """
    orientation = session.get(LibraryOrientation, id)
    if not orientation:
        raise HTTPException(status_code=404, detail="Library orientation not found")

    update_dict = orientation_in.model_dump(exclude_unset=True, exclude_none=True)
    orientation.sqlmodel_update(update_dict)
    session.add(orientation)
    session.commit()
    session.refresh(orientation)
    return _to_public(orientation, session.get(User, orientation.creator_id))


@router.delete("/{id}")
def delete_library_orientation(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a library orientation. Any authenticated staff member can delete any record.
    """
    orientation = session.get(LibraryOrientation, id)
    if not orientation:
        raise HTTPException(status_code=404, detail="Library orientation not found")
    session.delete(orientation)
    session.commit()
    return Message(message="Library orientation deleted successfully")
