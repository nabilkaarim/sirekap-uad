import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from tests.utils.functional_position import create_random_functional_position
from tests.utils.utils import random_lower_string

FUNCTIONAL_POSITIONS_URL = f"{settings.API_V1_STR}/functional-positions"


def test_create_functional_position(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "librarian_name": "Budi Santoso",
        "status_jabfung": "staff",
        "location": "kampus_1",
    }
    response = client.post(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["librarian_name"] == data["librarian_name"]
    assert content["status_jabfung"] == data["status_jabfung"]
    assert content["location"] == data["location"]
    assert "id" in content
    assert "creator_id" in content
    assert content["creator_name"]


def test_create_functional_position_invalid_status(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "librarian_name": "Budi Santoso",
        "status_jabfung": "manager",
        "location": "kampus_1",
    }
    response = client.post(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_functional_position_invalid_location(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "librarian_name": "Budi Santoso",
        "status_jabfung": "staff",
        "location": "kampus_9",
    }
    response = client.post(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_functional_position(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    position = create_random_functional_position(db)
    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/{position.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(position.id)
    assert content["librarian_name"] == position.librarian_name
    assert content["status_jabfung"] == position.status_jabfung.value
    assert content["location"] == position.location.value
    assert content["creator_id"] == str(position.creator_id)


def test_read_functional_position_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Functional position not found"


def test_read_functional_positions(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_functional_position(db)
    create_random_functional_position(db)
    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_functional_positions_filter_by_status(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    for status_jabfung in ("staff", "kepala_unit"):
        response = client.post(
            f"{FUNCTIONAL_POSITIONS_URL}/",
            headers=superuser_token_headers,
            json={
                "librarian_name": librarian_name,
                "status_jabfung": status_jabfung,
                "location": "kampus_2",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        params={"search": librarian_name, "status_jabfung": "kepala_unit"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["status_jabfung"] == "kepala_unit"


def test_read_functional_positions_search_by_name(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    response = client.post(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        json={
            "librarian_name": librarian_name,
            "status_jabfung": "staff",
            "location": "kampus_3",
        },
    )
    assert response.status_code == 200

    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/",
        headers=superuser_token_headers,
        params={"search": librarian_name},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["librarian_name"] == librarian_name


def test_update_functional_position_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    position = create_random_functional_position(db)
    data = {
        "librarian_name": "Siti Aminah",
        "status_jabfung": "kepala_unit",
        "location": "kampus_4_timur",
    }
    response = client.patch(
        f"{FUNCTIONAL_POSITIONS_URL}/{position.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(position.id)
    assert content["librarian_name"] == data["librarian_name"]
    assert content["status_jabfung"] == data["status_jabfung"]
    assert content["location"] == data["location"]


def test_update_functional_position_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{FUNCTIONAL_POSITIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"librarian_name": "Siti Aminah"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Functional position not found"


def test_delete_functional_position_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    position = create_random_functional_position(db)
    response = client.delete(
        f"{FUNCTIONAL_POSITIONS_URL}/{position.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Functional position deleted successfully"

    response = client.get(
        f"{FUNCTIONAL_POSITIONS_URL}/{position.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_functional_position_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{FUNCTIONAL_POSITIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Functional position not found"
