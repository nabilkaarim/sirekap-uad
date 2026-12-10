import random

from sqlmodel import Session

from app.models import FunctionalPosition, JabfungStatus, LibraryLocation
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_functional_position(db: Session) -> FunctionalPosition:
    user = create_random_user(db)
    position = FunctionalPosition(
        librarian_name=random_lower_string(),
        status_jabfung=random.choice(list(JabfungStatus)),
        location=random.choice(list(LibraryLocation)),
        creator_id=user.id,
    )
    db.add(position)
    db.commit()
    db.refresh(position)
    return position
