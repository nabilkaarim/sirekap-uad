import random
from datetime import date

from sqlmodel import Session

from app.models import CompetencyDevelopment, CompetencyType
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_competency_development(db: Session) -> CompetencyDevelopment:
    user = create_random_user(db)
    development = CompetencyDevelopment(
        activity_date=date.today(),
        activity_title=random_lower_string(),
        librarian_name=random_lower_string(),
        competency_type=random.choice(list(CompetencyType)),
        organizer=random_lower_string(),
        creator_id=user.id,
    )
    db.add(development)
    db.commit()
    db.refresh(development)
    return development
