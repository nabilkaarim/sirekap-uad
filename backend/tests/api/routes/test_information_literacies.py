import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from tests.utils.information_literacy import create_random_information_literacy
from tests.utils.utils import random_lower_string

INFORMATION_LITERACIES_URL = f"{settings.API_V1_STR}/information-literacies"


def test_create_information_literacy(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "implementation_date": "2026-02-01",
        "training_type": "reguler",
        "method": "online",
        "material_type": "Penelusuran Literatur",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 30,
        "training_title": "Pelatihan Literasi Informasi",
    }
    response = client.post(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["implementation_date"] == data["implementation_date"]
    assert content["training_type"] == data["training_type"]
    assert content["method"] == data["method"]
    assert content["material_type"] == data["material_type"]
    assert content["speaker_name"] == data["speaker_name"]
    assert content["number_of_participants"] == data["number_of_participants"]
    assert content["training_title"] == data["training_title"]
    assert "id" in content
    assert "creator_id" in content
    assert content["creator_name"]


def test_create_information_literacy_invalid_training_type(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "implementation_date": "2026-02-01",
        "training_type": "insidental",
        "method": "online",
        "material_type": "Penelusuran Literatur",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 30,
        "training_title": "Pelatihan Literasi Informasi",
    }
    response = client.post(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_information_literacy_invalid_method(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "implementation_date": "2026-02-01",
        "training_type": "reguler",
        "method": "hybrid",
        "material_type": "Penelusuran Literatur",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 30,
        "training_title": "Pelatihan Literasi Informasi",
    }
    response = client.post(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_information_literacy_invalid_participants(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "implementation_date": "2026-02-01",
        "training_type": "request",
        "method": "offline",
        "material_type": "Penelusuran Literatur",
        "speaker_name": "Budi Santoso",
        "number_of_participants": 0,
        "training_title": "Pelatihan Literasi Informasi",
    }
    response = client.post(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_information_literacy(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    literacy = create_random_information_literacy(db)
    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/{literacy.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(literacy.id)
    assert content["training_title"] == literacy.training_title
    assert content["implementation_date"] == literacy.implementation_date.isoformat()
    assert content["training_type"] == literacy.training_type.value
    assert content["method"] == literacy.method.value
    assert content["material_type"] == literacy.material_type
    assert content["speaker_name"] == literacy.speaker_name
    assert content["number_of_participants"] == literacy.number_of_participants
    assert content["creator_id"] == str(literacy.creator_id)


def test_read_information_literacy_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Information literacy not found"


def test_read_information_literacies(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_information_literacy(db)
    create_random_information_literacy(db)
    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_information_literacies_filter_by_training_type(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    speaker_name = random_lower_string()
    for training_type in ("reguler", "request"):
        response = client.post(
            f"{INFORMATION_LITERACIES_URL}/",
            headers=superuser_token_headers,
            json={
                "implementation_date": "2026-02-01",
                "training_type": training_type,
                "method": "offline",
                "material_type": "Penelusuran Literatur",
                "speaker_name": speaker_name,
                "number_of_participants": 10,
                "training_title": "Pelatihan Literasi Informasi",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        params={
            "search": speaker_name,
            "search_field": "speaker_name",
            "training_type": "request",
        },
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["training_type"] == "request"


def test_read_information_literacies_filter_by_method(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    speaker_name = random_lower_string()
    for method in ("online", "offline"):
        response = client.post(
            f"{INFORMATION_LITERACIES_URL}/",
            headers=superuser_token_headers,
            json={
                "implementation_date": "2026-02-01",
                "training_type": "reguler",
                "method": method,
                "material_type": "Penelusuran Literatur",
                "speaker_name": speaker_name,
                "number_of_participants": 10,
                "training_title": "Pelatihan Literasi Informasi",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/",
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


def test_read_information_literacies_filter_by_date(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    speaker_name = random_lower_string()
    for implementation_date in ("2026-01-15", "2026-03-15"):
        response = client.post(
            f"{INFORMATION_LITERACIES_URL}/",
            headers=superuser_token_headers,
            json={
                "implementation_date": implementation_date,
                "training_type": "reguler",
                "method": "offline",
                "material_type": "Penelusuran Literatur",
                "speaker_name": speaker_name,
                "number_of_participants": 10,
                "training_title": "Pelatihan Literasi Informasi",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/",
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
    assert content["data"][0]["implementation_date"] == "2026-03-15"


def test_read_information_literacies_search_by_title(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    training_title = random_lower_string()
    response = client.post(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        json={
            "implementation_date": "2026-02-01",
            "training_type": "reguler",
            "method": "offline",
            "material_type": "Penelusuran Literatur",
            "speaker_name": "Budi Santoso",
            "number_of_participants": 10,
            "training_title": training_title,
        },
    )
    assert response.status_code == 200

    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/",
        headers=superuser_token_headers,
        params={"search": training_title, "search_field": "training_title"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["training_title"] == training_title


def test_update_information_literacy_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    literacy = create_random_information_literacy(db)
    data = {
        "training_title": "Updated Title",
        "material_type": "Manajemen Referensi",
        "method": "offline",
        "number_of_participants": 50,
    }
    response = client.patch(
        f"{INFORMATION_LITERACIES_URL}/{literacy.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(literacy.id)
    assert content["training_title"] == data["training_title"]
    assert content["material_type"] == data["material_type"]
    assert content["method"] == data["method"]
    assert content["number_of_participants"] == data["number_of_participants"]


def test_update_information_literacy_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{INFORMATION_LITERACIES_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"training_title": "Updated Title"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Information literacy not found"


def test_delete_information_literacy_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    literacy = create_random_information_literacy(db)
    response = client.delete(
        f"{INFORMATION_LITERACIES_URL}/{literacy.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Information literacy deleted successfully"

    response = client.get(
        f"{INFORMATION_LITERACIES_URL}/{literacy.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_information_literacy_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{INFORMATION_LITERACIES_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Information literacy not found"
