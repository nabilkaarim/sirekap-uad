import random
from datetime import date

from sqlmodel import Session

from app.models import InformationLiteracy, OrientationMethod, TrainingType
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_information_literacy(db: Session) -> InformationLiteracy:
    user = create_random_user(db)
    literacy = InformationLiteracy(
        implementation_date=date.today(),
        training_type=random.choice(list(TrainingType)),
        method=random.choice(list(OrientationMethod)),
        material_type=random_lower_string(),
        speaker_name=random_lower_string(),
        number_of_participants=random.randint(1, 100),
        training_title=random_lower_string(),
        creator_id=user.id,
    )
    db.add(literacy)
    db.commit()
    db.refresh(literacy)
    return literacy
