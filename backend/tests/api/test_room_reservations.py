import uuid

from fastapi.testclient import TestClient

from app.core.config import settings
from tests.utils.utils import random_lower_string


def _reservation_data(**overrides: object) -> dict[str, object]:
    data: dict[str, object] = {
        "room_name": "Ruang Literasi",
        "reserver_name": "Budi Santoso",
        "organization": "BEM UAD",
        "reservation_date": "2026-12-08",
        "start_time": "09:00:00",
        "end_time": "10:00:00",
    }
    data.update(overrides)
    return data


def test_create_read_update_delete_room_reservation(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    data = _reservation_data()
    url = f"{settings.API_V1_STR}/room-reservations/"

    response = client.post(url, headers=normal_user_token_headers, json=data)
    assert response.status_code == 200, response.text
    created = response.json()
    assert created["room_name"] == data["room_name"]
    assert created["reserver_name"] == data["reserver_name"]
    assert created["organization"] == data["organization"]
    assert created["reservation_date"] == data["reservation_date"]
    assert created["start_time"] == data["start_time"]
    assert created["end_time"] == data["end_time"]
    assert created["creator_name"]

    response = client.get(url, headers=normal_user_token_headers)
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["count"] >= 1
    assert any(item["id"] == created["id"] for item in payload["data"])

    response = client.get(f"{url}{created['id']}", headers=normal_user_token_headers)
    assert response.status_code == 200, response.text
    assert response.json()["id"] == created["id"]

    response = client.patch(
        f"{url}{created['id']}",
        headers=normal_user_token_headers,
        json={"reserver_name": "Updated Name", "end_time": "11:00:00"},
    )
    assert response.status_code == 200, response.text
    updated = response.json()
    assert updated["reserver_name"] == "Updated Name"
    assert updated["end_time"] == "11:00:00"

    response = client.delete(f"{url}{created['id']}", headers=normal_user_token_headers)
    assert response.status_code == 200, response.text
    assert response.json()["message"] == "Room reservation deleted successfully"


def test_create_room_reservation_invalid_time_range(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    response = client.post(
        f"{settings.API_V1_STR}/room-reservations/",
        headers=normal_user_token_headers,
        json=_reservation_data(start_time="10:00:00", end_time="09:00:00"),
    )
    assert response.status_code == 422


def test_update_room_reservation_invalid_time_range(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    response = client.post(
        f"{settings.API_V1_STR}/room-reservations/",
        headers=normal_user_token_headers,
        json=_reservation_data(),
    )
    assert response.status_code == 200, response.text
    created = response.json()

    response = client.patch(
        f"{settings.API_V1_STR}/room-reservations/{created['id']}",
        headers=normal_user_token_headers,
        json={"end_time": "08:00:00"},
    )
    assert response.status_code == 422


def test_read_room_reservations_filter_by_room_and_date(
    client: TestClient, normal_user_token_headers: dict[str, str]
) -> None:
    url = f"{settings.API_V1_STR}/room-reservations/"
    reserver_name = random_lower_string()
    for room_name, reservation_date in (
        ("Ruang Literasi", "2026-01-15"),
        ("Ruang Rapat", "2026-03-15"),
    ):
        response = client.post(
            url,
            headers=normal_user_token_headers,
            json=_reservation_data(
                reserver_name=reserver_name,
                room_name=room_name,
                reservation_date=reservation_date,
            ),
        )
        assert response.status_code == 200, response.text

    response = client.get(
        url,
        headers=normal_user_token_headers,
        params={"room_name": "Ruang Rapat"},
    )
    assert response.status_code == 200, response.text
    content = response.json()
    assert content["count"] >= 1
    assert all(item["room_name"] == "Ruang Rapat" for item in content["data"])

    response = client.get(
        url,
        headers=normal_user_token_headers,
        params={"date_from": "2026-02-01", "search": reserver_name},
    )
    assert response.status_code == 200, response.text
    content = response.json()
    assert content["count"] == 1
    assert content["data"][0]["reservation_date"] == "2026-03-15"


def test_read_room_reservation_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.get(
        f"{settings.API_V1_STR}/room-reservations/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Room reservation not found"


def test_delete_room_reservation_not_found(
    client: TestClient, superuser_token_headers: dict[str, str]
) -> None:
    response = client.delete(
        f"{settings.API_V1_STR}/room-reservations/{uuid.uuid4()}",
        headers=superuser_token_headers,
    )
    assert response.status_code == 404
    assert response.json()["detail"] == "Room reservation not found"
