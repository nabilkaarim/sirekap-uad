import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    ManuscriptType,
    Message,
    RepositoriesPublic,
    Repository,
    RepositoryCreate,
    RepositoryPublic,
    RepositorySearchField,
    RepositoryStatus,
    RepositoryUpdate,
)

router = APIRouter(prefix="/repositories", tags=["repositories"])


@router.get("/", response_model=RepositoriesPublic)
def read_repositories(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: RepositorySearchField = RepositorySearchField.title,
    study_program: str | None = None,
    manuscript_type: ManuscriptType | None = None,
    status: RepositoryStatus | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve repository entries. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            Repository.author_name
            if search_field is RepositorySearchField.author
            else Repository.manuscript_title
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if study_program:
        filters.append(col(Repository.study_program).ilike(f"%{study_program}%"))
    if manuscript_type is not None:
        filters.append(Repository.manuscript_type == manuscript_type)
    if status is not None:
        filters.append(Repository.status == status)
    if date_from is not None:
        filters.append(Repository.approval_date >= date_from)
    if date_to is not None:
        filters.append(Repository.approval_date <= date_to)

    count_statement = select(func.count()).select_from(Repository)
    statement = select(Repository)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(Repository.approval_date).desc(),
            col(Repository.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    entries = session.exec(statement).all()

    return RepositoriesPublic(
        data=[RepositoryPublic.model_validate(entry) for entry in entries],
        count=count,
    )


@router.get("/{id}", response_model=RepositoryPublic)
def read_repository(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a repository entry by ID.
    """
    entry = session.get(Repository, id)
    if not entry:
        raise HTTPException(status_code=404, detail="Repository entry not found")
    return RepositoryPublic.model_validate(entry)


@router.post("/", response_model=RepositoryPublic)
def create_repository(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    repository_in: RepositoryCreate,
) -> Any:
    """
    Create a new repository entry.
    """
    entry = Repository.model_validate(repository_in)
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return RepositoryPublic.model_validate(entry)


@router.patch("/{id}", response_model=RepositoryPublic)
def update_repository(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    repository_in: RepositoryUpdate,
) -> Any:
    """
    Update a repository entry. Any authenticated staff member can edit any record.
    """
    entry = session.get(Repository, id)
    if not entry:
        raise HTTPException(status_code=404, detail="Repository entry not found")
    update_dict = repository_in.model_dump(exclude_unset=True, exclude_none=True)
    entry.sqlmodel_update(update_dict)
    session.add(entry)
    session.commit()
    session.refresh(entry)
    return RepositoryPublic.model_validate(entry)


@router.delete("/{id}")
def delete_repository(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a repository entry. Any authenticated staff member can delete any record.
    """
    entry = session.get(Repository, id)
    if not entry:
        raise HTTPException(status_code=404, detail="Repository entry not found")
    session.delete(entry)
    session.commit()
    return Message(message="Repository entry deleted successfully")
