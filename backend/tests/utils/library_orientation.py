import random
from datetime import date

from sqlmodel import Session

from app.models import LibraryOrientation, OrientationMethod
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_library_orientation(db: Session) -> LibraryOrientation:
    user = create_random_user(db)
    orientation = LibraryOrientation(
        orientation_date=date.today(),
        orientation_title=random_lower_string(),
        method=random.choice(list(OrientationMethod)),
        speaker_name=random_lower_string(),
        number_of_participants=random.randint(1, 100),
        creator_id=user.id,
    )
    db.add(orientation)
    db.commit()
    db.refresh(orientation)
    return orientation
