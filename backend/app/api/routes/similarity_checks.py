import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlalchemy import String, cast
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    SimilarityCheck,
    SimilarityCheckCreate,
    SimilarityCheckPublic,
    SimilarityChecksPublic,
    SimilarityCheckUpdate,
    SimilaritySearchField,
    SimilarityTool,
    User,
)

router = APIRouter(prefix="/similarity-checks", tags=["similarity_checks"])


def _to_public(check: SimilarityCheck, checker: User | None) -> SimilarityCheckPublic:
    public = SimilarityCheckPublic.model_validate(check)
    if checker is not None:
        public.checker_name = checker.full_name or checker.email
    return public


@router.get("/", response_model=SimilarityChecksPublic)
def read_similarity_checks(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: SimilaritySearchField = SimilaritySearchField.requester,
    study_program: str | None = None,
    tool: SimilarityTool | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve similarity checks. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            cast(SimilarityCheck.study_program, String)
            if search_field is SimilaritySearchField.study_program
            else col(SimilarityCheck.requester_name)
        )
        filters.append(search_column.ilike(f"%{search}%"))
    if study_program:
        filters.append(
            cast(SimilarityCheck.study_program, String).ilike(f"%{study_program}%")
        )
    if tool is not None:
        filters.append(SimilarityCheck.tool == tool)
    if date_from is not None:
        filters.append(SimilarityCheck.check_date >= date_from)
    if date_to is not None:
        filters.append(SimilarityCheck.check_date <= date_to)

    count_statement = select(func.count()).select_from(SimilarityCheck)
    statement = select(SimilarityCheck)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(SimilarityCheck.check_date).desc(),
            col(SimilarityCheck.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    checks = session.exec(statement).all()

    checker_ids = {check.checker_id for check in checks}
    checkers = (
        session.exec(select(User).where(col(User.id).in_(checker_ids))).all()
        if checker_ids
        else []
    )
    checkers_by_id = {checker.id: checker for checker in checkers}

    return SimilarityChecksPublic(
        data=[
            _to_public(check, checkers_by_id.get(check.checker_id)) for check in checks
        ],
        count=count,
    )


@router.get("/{id}", response_model=SimilarityCheckPublic)
def read_similarity_check(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a similarity check by ID.
    """
    check = session.get(SimilarityCheck, id)
    if not check:
        raise HTTPException(status_code=404, detail="Similarity check not found")
    return _to_public(check, session.get(User, check.checker_id))


@router.post("/", response_model=SimilarityCheckPublic)
def create_similarity_check(
    *, session: SessionDep, current_user: CurrentUser, check_in: SimilarityCheckCreate
) -> Any:
    """
    Create a new similarity check. The logged-in user is stored as the checker.
    """
    check = SimilarityCheck.model_validate(
        check_in, update={"checker_id": current_user.id}
    )
    session.add(check)
    session.commit()
    session.refresh(check)
    return _to_public(check, current_user)


@router.patch("/{id}", response_model=SimilarityCheckPublic)
def update_similarity_check(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    check_in: SimilarityCheckUpdate,
) -> Any:
    """
    Update a similarity check. Any authenticated staff member can edit any record.
    """
    check = session.get(SimilarityCheck, id)
    if not check:
        raise HTTPException(status_code=404, detail="Similarity check not found")
    update_dict = check_in.model_dump(exclude_unset=True)
    check.sqlmodel_update(update_dict)
    session.add(check)
    session.commit()
    session.refresh(check)
    return _to_public(check, session.get(User, check.checker_id))


@router.delete("/{id}")
def delete_similarity_check(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a similarity check. Any authenticated staff member can delete any record.
    """
    check = session.get(SimilarityCheck, id)
    if not check:
        raise HTTPException(status_code=404, detail="Similarity check not found")
    session.delete(check)
    session.commit()
    return Message(message="Similarity check deleted successfully")
