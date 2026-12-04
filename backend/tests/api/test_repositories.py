from fastapi.testclient import TestClient

from app.core.config import settings


def test_create_read_update_delete_repository(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    data = {
        "approval_date": "2026-12-04",
        "manuscript_title": "Test Manuscript",
        "author_name": "Test Author",
        "study_program": "Informatika",
        "manuscript_type": "skripsi",
        "status": "approve",
        "file_url": "https://example.com/manuscript.pdf",
    }
    repository_url = f"{settings.API_V1_STR}/repositories/"

    response = client.post(
        repository_url,
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 200, response.text
    created = response.json()
    assert created["manuscript_title"] == data["manuscript_title"]
    assert created["author_name"] == data["author_name"]
    assert created["manuscript_type"] == data["manuscript_type"]
    assert created["status"] == data["status"]
    assert created["file_url"] == data["file_url"]

    response = client.get(repository_url, headers=normal_user_token_headers)
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["count"] >= 1
    assert any(item["id"] == created["id"] for item in payload["data"])

    response = client.patch(
        f"{repository_url}{created['id']}",
        headers=normal_user_token_headers,
        json={"status": "return", "manuscript_title": "Updated Manuscript"},
    )
    assert response.status_code == 200, response.text
    updated = response.json()
    assert updated["status"] == "return"
    assert updated["manuscript_title"] == "Updated Manuscript"

    response = client.delete(
        f"{repository_url}{created['id']}",
        headers=normal_user_token_headers,
    )
    assert response.status_code == 200, response.text
    assert response.json()["message"] == "Repository entry deleted successfully"


def test_repository_file_url_is_required(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    data = {
        "approval_date": "2026-12-04",
        "manuscript_title": "Missing File",
        "author_name": "Test Author",
        "study_program": "Informatika",
        "manuscript_type": "skripsi",
        "status": "approve",
    }
    response = client.post(
        f"{settings.API_V1_STR}/repositories/",
        headers=normal_user_token_headers,
        json=data,
    )
    assert response.status_code == 422
