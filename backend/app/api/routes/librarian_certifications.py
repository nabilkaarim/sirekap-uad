import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    CertificationSearchField,
    CertificationStatus,
    LibrarianCertification,
    LibrarianCertificationCreate,
    LibrarianCertificationPublic,
    LibrarianCertificationsPublic,
    LibrarianCertificationUpdate,
    Message,
    User,
)

router = APIRouter(
    prefix="/librarian-certifications", tags=["librarian_certifications"]
)


def _to_public(
    certification: LibrarianCertification, creator: User | None
) -> LibrarianCertificationPublic:
    public = LibrarianCertificationPublic.model_validate(certification)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=LibrarianCertificationsPublic)
def read_librarian_certifications(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: CertificationSearchField = CertificationSearchField.librarian_name,
    status: CertificationStatus | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve librarian certification records. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            LibrarianCertification.cluster
            if search_field is CertificationSearchField.cluster
            else LibrarianCertification.librarian_name
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if status is not None:
        filters.append(LibrarianCertification.status == status)
    if date_from is not None:
        filters.append(LibrarianCertification.certification_date >= date_from)
    if date_to is not None:
        filters.append(LibrarianCertification.certification_date <= date_to)

    count_statement = select(func.count()).select_from(LibrarianCertification)
    statement = select(LibrarianCertification)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(LibrarianCertification.certification_date).desc(),
            col(LibrarianCertification.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    certifications = session.exec(statement).all()

    creator_ids = {certification.creator_id for certification in certifications}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return LibrarianCertificationsPublic(
        data=[
            _to_public(certification, creators_by_id.get(certification.creator_id))
            for certification in certifications
        ],
        count=count,
    )


@router.get("/{id}", response_model=LibrarianCertificationPublic)
def read_librarian_certification(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a librarian certification record by ID.
    """
    certification = session.get(LibrarianCertification, id)
    if not certification:
        raise HTTPException(status_code=404, detail="Librarian certification not found")
    return _to_public(certification, session.get(User, certification.creator_id))


@router.post("/", response_model=LibrarianCertificationPublic)
def create_librarian_certification(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    certification_in: LibrarianCertificationCreate,
) -> Any:
    """
    Create a new librarian certification record. The logged-in user is stored as the creator.
    """
    certification = LibrarianCertification.model_validate(
        certification_in, update={"creator_id": current_user.id}
    )
    session.add(certification)
    session.commit()
    session.refresh(certification)
    return _to_public(certification, current_user)


@router.patch("/{id}", response_model=LibrarianCertificationPublic)
def update_librarian_certification(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    certification_in: LibrarianCertificationUpdate,
) -> Any:
    """
    Update a librarian certification record. Any authenticated staff member can edit any record.
    """
    certification = session.get(LibrarianCertification, id)
    if not certification:
        raise HTTPException(status_code=404, detail="Librarian certification not found")

    update_dict = certification_in.model_dump(exclude_unset=True, exclude_none=True)
    certification.sqlmodel_update(update_dict)
    session.add(certification)
    session.commit()
    session.refresh(certification)
    return _to_public(certification, session.get(User, certification.creator_id))


@router.delete("/{id}")
def delete_librarian_certification(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a librarian certification record. Any authenticated staff member can delete any record.
    """
    certification = session.get(LibrarianCertification, id)
    if not certification:
        raise HTTPException(status_code=404, detail="Librarian certification not found")
    session.delete(certification)
    session.commit()
    return Message(message="Librarian certification deleted successfully")
