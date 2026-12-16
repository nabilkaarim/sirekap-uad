import random
from datetime import date

from sqlmodel import Session

from app import crud
from app.models import (
    SimilarityCheck,
    SimilarityCheckCreate,
    SimilarityTool,
    StudyProgram,
)
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_similarity_check(db: Session) -> SimilarityCheck:
    user = create_random_user(db)
    check_in = SimilarityCheckCreate(
        check_date=date.today(),
        title=random_lower_string(),
        requester_name=random_lower_string(),
        study_program=StudyProgram.informatika,
        tool=random.choice(list(SimilarityTool)),
        similarity_percent=round(random.uniform(0, 100), 2),
    )
    return crud.create_similarity_check(
        session=db, check_in=check_in, checker_id=user.id
    )
