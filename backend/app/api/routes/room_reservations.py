import uuid
from datetime import date
from typing import Any

from fastapi import APIRouter, HTTPException
from sqlmodel import col, func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import (
    Message,
    RoomName,
    RoomReservation,
    RoomReservationCreate,
    RoomReservationPublic,
    RoomReservationSearchField,
    RoomReservationsPublic,
    RoomReservationUpdate,
    User,
)

router = APIRouter(prefix="/room-reservations", tags=["room_reservations"])


def _to_public(
    reservation: RoomReservation, creator: User | None
) -> RoomReservationPublic:
    public = RoomReservationPublic.model_validate(reservation)
    if creator is not None:
        public.creator_name = creator.full_name or creator.email
    return public


@router.get("/", response_model=RoomReservationsPublic)
def read_room_reservations(
    session: SessionDep,
    _current_user: CurrentUser,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    search_field: RoomReservationSearchField = (
        RoomReservationSearchField.reserver_name
    ),
    room_name: RoomName | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> Any:
    """
    Retrieve room reservations. Any authenticated staff member can read all records.
    """
    filters: list[Any] = []
    if search:
        search_column = (
            RoomReservation.organization
            if search_field is RoomReservationSearchField.organization
            else RoomReservation.reserver_name
        )
        filters.append(col(search_column).ilike(f"%{search}%"))
    if room_name is not None:
        filters.append(RoomReservation.room_name == room_name)
    if date_from is not None:
        filters.append(RoomReservation.reservation_date >= date_from)
    if date_to is not None:
        filters.append(RoomReservation.reservation_date <= date_to)

    count_statement = select(func.count()).select_from(RoomReservation)
    statement = select(RoomReservation)
    for condition in filters:
        count_statement = count_statement.where(condition)
        statement = statement.where(condition)

    count = session.exec(count_statement).one()
    statement = (
        statement.order_by(
            col(RoomReservation.reservation_date).desc(),
            col(RoomReservation.start_time).desc(),
            col(RoomReservation.created_at).desc(),
        )
        .offset(skip)
        .limit(limit)
    )
    reservations = session.exec(statement).all()

    creator_ids = {reservation.creator_id for reservation in reservations}
    creators = (
        session.exec(select(User).where(col(User.id).in_(creator_ids))).all()
        if creator_ids
        else []
    )
    creators_by_id = {creator.id: creator for creator in creators}

    return RoomReservationsPublic(
        data=[
            _to_public(reservation, creators_by_id.get(reservation.creator_id))
            for reservation in reservations
        ],
        count=count,
    )


@router.get("/{id}", response_model=RoomReservationPublic)
def read_room_reservation(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get a room reservation by ID.
    """
    reservation = session.get(RoomReservation, id)
    if not reservation:
        raise HTTPException(status_code=404, detail="Room reservation not found")
    return _to_public(reservation, session.get(User, reservation.creator_id))


@router.post("/", response_model=RoomReservationPublic)
def create_room_reservation(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    reservation_in: RoomReservationCreate,
) -> Any:
    """
    Create a new room reservation. The logged-in user is stored as the creator.
    """
    reservation = RoomReservation.model_validate(
        reservation_in, update={"creator_id": current_user.id}
    )
    session.add(reservation)
    session.commit()
    session.refresh(reservation)
    return _to_public(reservation, current_user)


@router.patch("/{id}", response_model=RoomReservationPublic)
def update_room_reservation(
    *,
    session: SessionDep,
    _current_user: CurrentUser,
    id: uuid.UUID,
    reservation_in: RoomReservationUpdate,
) -> Any:
    """
    Update a room reservation. Any authenticated staff member can edit any record.
    """
    reservation = session.get(RoomReservation, id)
    if not reservation:
        raise HTTPException(status_code=404, detail="Room reservation not found")

    update_dict = reservation_in.model_dump(exclude_unset=True, exclude_none=True)
    start_time = update_dict.get("start_time", reservation.start_time)
    end_time = update_dict.get("end_time", reservation.end_time)
    if end_time <= start_time:
        raise HTTPException(
            status_code=422, detail="Jam selesai harus setelah jam mulai"
        )

    reservation.sqlmodel_update(update_dict)
    session.add(reservation)
    session.commit()
    session.refresh(reservation)
    return _to_public(reservation, session.get(User, reservation.creator_id))


@router.delete("/{id}")
def delete_room_reservation(
    session: SessionDep, _current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a room reservation. Any authenticated staff member can delete any record.
    """
    reservation = session.get(RoomReservation, id)
    if not reservation:
        raise HTTPException(status_code=404, detail="Room reservation not found")
    session.delete(reservation)
    session.commit()
    return Message(message="Room reservation deleted successfully")
