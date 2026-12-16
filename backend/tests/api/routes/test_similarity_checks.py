import uuid

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.core.config import settings
from app.models import SimilarityTool, StudyProgram
from tests.utils.similarity_check import create_random_similarity_check


def test_create_similarity_check(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "check_date": "2026-02-01",
        "title": "Cek Plagiarisme Skripsi",
        "requester_name": "Budi Santoso",
        "study_program": "Informatika",
        "tool": "turnitin",
        "similarity_percent": 12.5,
    }
    response = client.post(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["title"] == data["title"]
    assert content["requester_name"] == data["requester_name"]
    assert content["study_program"] == data["study_program"]
    assert content["tool"] == data["tool"]
    assert content["similarity_percent"] == data["similarity_percent"]
    assert content["check_date"] == data["check_date"]
    assert "id" in content
    assert "checker_id" in content
    assert content["checker_name"]


def test_create_similarity_check_invalid_percent(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "check_date": "2026-02-01",
        "title": "Cek Plagiarisme Skripsi",
        "requester_name": "Budi Santoso",
        "study_program": "Informatika",
        "tool": "turnitin",
        "similarity_percent": 150,
    }
    response = client.post(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_similarity_check_invalid_tool(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "check_date": "2026-02-01",
        "title": "Cek Plagiarisme Skripsi",
        "requester_name": "Budi Santoso",
        "study_program": "Informatika",
        "tool": "grammarly",
        "similarity_percent": 12.5,
    }
    response = client.post(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_create_similarity_check_invalid_study_program(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    data = {
        "check_date": "2026-02-01",
        "title": "Cek Plagiarisme Skripsi",
        "requester_name": "Budi Santoso",
        "study_program": "Teknik Informatika",
        "tool": "turnitin",
        "similarity_percent": 12.5,
    }
    response = client.post(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        json=data,
    )
    assert response.status_code == 422


def test_read_similarity_check(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    check = create_random_similarity_check(db)
    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/{check.id}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["id"] == str(check.id)
    assert content["title"] == check.title
    assert content["requester_name"] == check.requester_name
    assert content["study_program"] == check.study_program
    tool_value = (
        check.tool.value if isinstance(check.tool, SimilarityTool) else check.tool
    )
    assert content["tool"] == tool_value


def test_read_similarity_check_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Similarity check not found"


def test_read_similarity_checks(
    client: TestClient, superuser_token_headers: dict[str, str], db: Session
) -> None:
    create_random_similarity_check(db)
    create_random_similarity_check(db)
    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 2
    assert len(content["data"]) >= 2


def test_read_similarity_checks_filter_by_tool(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    study_program = StudyProgram.hukum
    for tool in ("turnitin", "compilatio"):
        client.post(
            f"{settings.API_V1_STR}/similarity-checks/",
            headers=superuser_token_headers,
            json={
                "check_date": "2026-02-01",
                "title": "Cek Plagiarisme",
                "requester_name": "Budi Santoso",
                "study_program": study_program,
                "tool": tool,
                "similarity_percent": 10,
            },
        )

    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        params={"study_program": study_program, "tool": "turnitin"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 1
    assert all(item["tool"] == "turnitin" for item in content["data"])
    assert all(
        item["study_program"] == study_program for item in content["data"]
    )


def test_read_similarity_checks_filter_by_date(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    study_program = StudyProgram.psikologi
    for check_date in ("2026-01-15", "2026-03-15"):
        client.post(
            f"{settings.API_V1_STR}/similarity-checks/",
            headers=superuser_token_headers,
            json={
                "check_date": check_date,
                "title": "Cek Plagiarisme",
                "requester_name": "Budi Santoso",
                "study_program": study_program,
                "tool": "turnitin",
                "similarity_percent": 10,
            },
        )

    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/",
        headers=superuser_token_headers,
        params={"study_program": study_program, "date_from": "2026-02-01"},
    )
    assert response.status_code == 200
    content = response.json()
    assert content["count"] >= 1
    assert all(
        item["study_program"] == study_program for item in content["data"]
    )
    assert all(
        item["check_date"] >= "2026-02-01" for item in content["data"]
    )


def test_update_similarity_check_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    check = create_random_similarity_check(db)
    data = {
        "title": "Judul Baru",
        "requester_name": "Updated Name",
        "similarity_percent": 5.0,
    }
    response = client.patch(
        f"{settings.API_V1_STR}/similarity-checks/{check.id}",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200
    content = response.json()
    assert content["title"] == data["title"]
    assert content["requester_name"] == data["requester_name"]
    assert content["similarity_percent"] == data["similarity_percent"]
    assert content["id"] == str(check.id)


def test_update_similarity_check_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.patch(
        f"{settings.API_V1_STR}/similarity-checks/{uuid.uuid4()}",
        headers=superuser_token_headers,
        json={"requester_name": "Updated Name"},
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Similarity check not found"


def test_delete_similarity_check_by_normal_user(
    client: TestClient, normal_user_token_headers: dict[str, str], db: Session
) -> None:
    check = create_random_similarity_check(db)
    response = client.delete(
        f"{settings.API_V1_STR}/similarity-checks/{check.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200
    assert response.json()["message"] == "Similarity check deleted successfully"

    response = client.get(
        f"{settings.API_V1_STR}/similarity-checks/{check.id}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 404


def test_delete_similarity_check_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{settings.API_V1_STR}/similarity-checks/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Similarity check not found"
