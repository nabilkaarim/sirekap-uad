from fastapi import APIRouter

from app.api.routes import (
    competency_developments,
    functional_positions,
    information_literacies,
    librarian_certifications,
    library_orientations,
    login,
    private,
    repositories,
    room_reservations,
    similarity_checks,
    users,
    utils,
)
from app.core.config import settings

api_router = APIRouter()
api_router.include_router(competency_developments.router)
api_router.include_router(functional_positions.router)
api_router.include_router(information_literacies.router)
api_router.include_router(librarian_certifications.router)
api_router.include_router(library_orientations.router)
api_router.include_router(login.router)
api_router.include_router(users.router)
api_router.include_router(utils.router)
api_router.include_router(similarity_checks.router)
api_router.include_router(repositories.router)
api_router.include_router(room_reservations.router)


if settings.FASTAPI_ENV == "development":
    api_router.include_router(private.router)
