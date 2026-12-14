import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from tests.utils.librarian_certification import create_random_librarian_certification
from tests.utils.utils import random_lower_string

CERTIFICATIONS_URL = f"{settings.API_V1_STR}/librarian-certifications"


def test_create_librarian_certification(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "librarian_name": "Budi Santoso",
        "certification_date": "2026-02-01",
        "cluster": "Klaster 1",
        "status": "lulus",
    }
    response = client.post(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["librarian_name"] == data["librarian_name"]
    assert content["certification_date"] == data["certification_date"]
    assert content["cluster"] == data["cluster"]
    assert content["status"] == data["status"]
    assert "id" in content
    assert "creator_id" in content
    assert content["creator_name"]


def test_create_librarian_certification_invalid_status(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "librarian_name": "Budi Santoso",
        "certification_date": "2026-02-01",
        "cluster": "Klaster 1",
        "status": "pending",
    }
    response = client.post(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_librarian_certification(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    certification = create_random_librarian_certification(db)
    response = client.get(
        f"{CERTIFICATIONS_URL}/{certification.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(certification.id)
    assert content["librarian_name"] == certification.librarian_name
    assert content["certification_date"] == certification.certification_date.isoformat()
    assert content["cluster"] == certification.cluster
    assert content["status"] == certification.status.value
    assert content["creator_id"] == str(certification.creator_id)


def test_read_librarian_certification_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{CERTIFICATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Librarian certification not found"


def test_read_librarian_certifications(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_librarian_certification(db)
    create_random_librarian_certification(db)
    response = client.get(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_librarian_certifications_filter_by_status(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    for status in ("lulus", "belum_lulus"):
        response = client.post(
            f"{CERTIFICATIONS_URL}/",
            headers=superuser_token_headers,
            json={
                "librarian_name": librarian_name,
                "certification_date": "2026-02-01",
                "cluster": "Klaster 1",
                "status": status,
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        params={
            "search": librarian_name,
            "search_field": "librarian_name",
            "status": "belum_lulus",
        },
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["status"] == "belum_lulus"


def test_read_librarian_certifications_filter_by_date(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    librarian_name = random_lower_string()
    for certification_date in ("2026-01-15", "2026-03-15"):
        response = client.post(
            f"{CERTIFICATIONS_URL}/",
            headers=superuser_token_headers,
            json={
                "librarian_name": librarian_name,
                "certification_date": certification_date,
                "cluster": "Klaster 2",
                "status": "lulus",
            },
        )
        assert response.status_code == 200

    response = client.get(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        params={"search": librarian_name, "date_from": "2026-02-01"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["certification_date"] == "2026-03-15"


def test_read_librarian_certifications_search_by_cluster(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    cluster = random_lower_string()
    response = client.post(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        json={
            "librarian_name": "Budi Santoso",
            "certification_date": "2026-02-01",
            "cluster": cluster,
            "status": "lulus",
        },
    )
    assert response.status_code == 200

    response = client.get(
        f"{CERTIFICATIONS_URL}/",
        headers=superuser_token_headers,
        params={"search": cluster, "search_field": "cluster"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["cluster"] == cluster


def test_update_librarian_certification_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    certification = create_random_librarian_certification(db)
    data = {
        "librarian_name": "Siti Aminah",
        "certification_date": "2026-03-10",
        "cluster": "Klaster 3",
        "status": "belum_lulus",
    }
    response = client.patch(
        f"{CERTIFICATIONS_URL}/{certification.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(certification.id)
    assert content["librarian_name"] == data["librarian_name"]
    assert content["certification_date"] == data["certification_date"]
    assert content["cluster"] == data["cluster"]
    assert content["status"] == data["status"]


def test_update_librarian_certification_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{CERTIFICATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"librarian_name": "Siti Aminah"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Librarian certification not found"


def test_delete_librarian_certification_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    certification = create_random_librarian_certification(db)
    response = client.delete(
        f"{CERTIFICATIONS_URL}/{certification.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Librarian certification deleted successfully"

    response = client.get(
        f"{CERTIFICATIONS_URL}/{certification.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_librarian_certification_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{CERTIFICATIONS_URL}/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Librarian certification not found"
