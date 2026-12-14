import random
from datetime import date

from sqlmodel import Session

from app.models import CertificationStatus, LibrarianCertification
from tests.utils.user import create_random_user
from tests.utils.utils import random_lower_string


def create_random_librarian_certification(
    db: Session,
) -> LibrarianCertification:
    user = create_random_user(db)
    certification = LibrarianCertification(
        librarian_name=random_lower_string(),
        certification_date=date.today(),
        cluster=random_lower_string(),
        status=random.choice(list(CertificationStatus)),
        creator_id=user.id,
    )
    db.add(certification)
    db.commit()
    db.refresh(certification)
    return certification
