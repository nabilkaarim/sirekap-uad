import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from app.models import OrientationMethod
from tests.utils.library_orientation import create_random_library_orientation
from tests.utils.utils import random_lower_string

LIBRARY_ORIENTATIONS_URL = f"{settings.API_V1_STR}/library-orientations"


def test_create_library_orientation(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "orientation_date": "2026-02-01",
        "orientation_title": "Library Tour",
        "method": "online",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 30,
    }
    response = client.post(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["orientation_date"] == data["orientation_date"]
    assert content["orientation_title"] == data["orientation_title"]
    assert content["method"] == data["method"]
    assert content["speaker_name"] == data["speaker_name"]
    assert content["number_of_participants"] == data["number_of_participants"]
    assert "id" in content
    assert "creator_id" in content
    assert content["creator_name"]


def test_create_library_orientation_invalid_method(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "orientation_date": "2026-02-01",
        "orientation_title": "Library Tour",
        "method": "hybrid",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 30,
    }
    response = client.post(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_library_orientation_invalid_participants(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "orientation_date": "2026-02-01",
        "orientation_title": "Library Tour",
        "method": "offline",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 0,
    }
    response = client.post(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_library_orientation(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    orientation = create_random_library_orientation(db)
    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/{orientation.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(orientation.id)
    assert content["orientation_title"] == orientation.orientation_title
    assert content["orientation_date"] == orientation.orientation_date.isoformat()
    assert content["speaker_name"] == orientation.speaker_name
    assert content["number_of_participants"] == orientation.number_of_participants
    method_value = (
        orientation.method.value
        if isinstance(orientation.method, OrientationMethod)
        else orientation.method
    )
    assert content["method"] == method_value
    assert content["creator_id"] == str(orientation.creator_id)


def test_read_library_orientation_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Library orientation not found"


def test_read_library_orientations(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_library_orientation(db)
    create_random_library_orientation(db)
    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_library_orientations_filter_by_method(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    speaker_name = random_lower_string()
    for method in ("online", "offline"):
        response = client.post(
            f"{LIBRARY_ORIENTATIONS_URL}/",
            headers=superuser_token_headers,
            json={
                "orientation_date": "2026-02-01",
                "orientation_title": "Library Tour",
                "method": method,
                "speaker_name": speaker_name,
                "number_of_participants": 10,
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        params={
            "search": speaker_name,
            "search_field": "speaker_name",
            "method": "online",
        },
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["method"] == "online"


def test_read_library_orientations_filter_by_date(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    speaker_name = random_lower_string()
    for orientation_date in ("2026-01-15", "2026-03-15"):
        response = client.post(
            f"{LIBRARY_ORIENTATIONS_URL}/",
            headers=superuser_token_headers,
            json={
                "orientation_date": orientation_date,
                "orientation_title": "Library Tour",
                "method": "offline",
                "speaker_name": speaker_name,
                "number_of_participants": 10,
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        params={
            "search": speaker_name,
            "search_field": "speaker_name",
            "date_from": "2026-02-01",
        },
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["orientation_date"] == "2026-03-15"


def test_read_library_orientations_search_by_title(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    orientation_title = random_lower_string()
    response = client.post(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        json={
            "orientation_date": "2026-02-01",
            "orientation_title": orientation_title,
            "method": "offline",
            "speaker_name": "Budi Santoso",
            "number_of_participants": 10,
        },
    )
    assert response.status_code == 200

    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/",
        headers=superuser_token_headers,
        params={"search": orientation_title, "search_field": "orientation_title"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["orientation_title"] == orientation_title


def test_update_library_orientation_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    orientation = create_random_library_orientation(db)
    data = {
        "orientation_title": "Updated Title",
        "method": "offline",
        "number_of_participants": 50,
    }
    response = client.patch(
        f"{LIBRARY_ORIENTATIONS_URL}/{orientation.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(orientation.id)
    assert content["orientation_title"] == data["orientation_title"]
    assert content["method"] == data["method"]
    assert content["number_of_participants"] == data["number_of_participants"]


def test_update_library_orientation_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{LIBRARY_ORIENTATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"orientation_title": "Updated Title"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Library orientation not found"


def test_delete_library_orientation_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    orientation = create_random_library_orientation(db)
    response = client.delete(
        f"{LIBRARY_ORIENTATIONS_URL}/{orientation.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Library orientation deleted successfully"

    response = client.get(
        f"{LIBRARY_ORIENTATIONS_URL}/{orientation.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_library_orientation_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{LIBRARY_ORIENTATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Library orientation not found"
