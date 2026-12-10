import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from tests.utils.competency_development import create_random_competency_development
from tests.utils.utils import random_lower_string

COMPETENCY_DEVELOPMENTS_URL = f"{settings.API_V1_STR}/competency-developments"


def test_create_competency_development(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "activity_date": "2026-02-01",
        "activity_title": "Workshop Literasi Digital",
        "librarian_name": "Budi Santoso",
        "competency_type": "workshop",
        "organizer": "Perpustakaan UAD",
    }
    response = client.post(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["activity_date"] == data["activity_date"]
    assert content["activity_title"] == data["activity_title"]
    assert content["librarian_name"] == data["librarian_name"]
    assert content["competency_type"] == data["competency_type"]
    assert content["organizer"] == data["organizer"]
    assert "id" in content
    assert "creator_id" in content
    assert content["creator_name"]


def test_create_competency_development_invalid_type(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "activity_date": "2026-02-01",
        "activity_title": "Workshop Literasi Digital",
        "librarian_name": "Budi Santoso",
        "competency_type": "pelatihan",
        "organizer": "Perpustakaan UAD",
    }
    response = client.post(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_competency_development(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    development = create_random_competency_development(db)
    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{development.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(development.id)
    assert content["activity_date"] == development.activity_date.isoformat()
    assert content["activity_title"] == development.activity_title
    assert content["librarian_name"] == development.librarian_name
    assert content["competency_type"] == development.competency_type.value
    assert content["organizer"] == development.organizer
    assert content["creator_id"] == str(development.creator_id)


def test_read_competency_development_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Competency development not found"


def test_read_competency_developments(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_competency_development(db)
    create_random_competency_development(db)
    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_competency_developments_filter_by_type(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    for competency_type in ("workshop", "seminar"):
        response = client.post(
            f"{COMPETENCY_DEVELOPMENTS_URL}/",
            headers=superuser_token_headers,
            json={
                "activity_date": "2026-02-01",
                "activity_title": "Bimtek Aplikasi Perpustakaan",
                "librarian_name": librarian_name,
                "competency_type": competency_type,
                "organizer": "Perpustakaan UAD",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        params={
            "search": librarian_name,
            "search_field": "librarian_name",
            "competency_type": "seminar",
        },
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["competency_type"] == "seminar"


def test_read_competency_developments_filter_by_date(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    for activity_date in ("2026-01-15", "2026-03-15"):
        response = client.post(
            f"{COMPETENCY_DEVELOPMENTS_URL}/",
            headers=superuser_token_headers,
            json={
                "activity_date": activity_date,
                "activity_title": "Seminar Perpustakaan",
                "librarian_name": librarian_name,
                "competency_type": "bimtek",
                "organizer": "Perpustakaan UAD",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        params={"search": librarian_name, "date_from": "2026-02-01"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["activity_date"] == "2026-03-15"


def test_read_competency_developments_search_by_organizer(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    organizer = random_lower_string()
    response = client.post(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        json={
            "activity_date": "2026-02-01",
            "activity_title": "Workshop Literasi Digital",
            "librarian_name": "Budi Santoso",
            "competency_type": "workshop",
            "organizer": organizer,
        },
    )
    assert response.status_code == 200

    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/",
        headers=superuser_token_headers,
        params={"search": organizer, "search_field": "organizer"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["organizer"] == organizer


def test_update_competency_development_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    development = create_random_competency_development(db)
    data = {
        "activity_title": "Seminar Nasional Perpustakaan",
        "librarian_name": "Siti Aminah",
        "competency_type": "seminar",
        "organizer": "Universitas Ahmad Dahlan",
    }
    response = client.patch(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{development.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(development.id)
    assert content["activity_title"] == data["activity_title"]
    assert content["librarian_name"] == data["librarian_name"]
    assert content["competency_type"] == data["competency_type"]
    assert content["organizer"] == data["organizer"]


def test_update_competency_development_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"librarian_name": "Siti Aminah"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Competency development not found"


def test_delete_competency_development_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    development = create_random_competency_development(db)
    response = client.delete(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{development.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Competency development deleted successfully"

    response = client.get(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{development.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_competency_development_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{COMPETENCY_DEVELOPMENTS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Competency development not found"
