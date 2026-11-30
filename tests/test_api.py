import requests

BASE_URL = "http://127.0.0.1:8001"


def test_root_and_health():
    root_res = requests.get(f"{BASE_URL}/", timeout=5)
    assert root_res.status_code == 200
    assert root_res.json().get("message") == "CineSync API is running"

    health_res = requests.get(f"{BASE_URL}/health", timeout=5)
    assert health_res.status_code == 200
    assert health_res.json().get("status") == "ok"


def test_list_shows_and_seats():
    shows_res = requests.get(f"{BASE_URL}/shows", timeout=5)
    assert shows_res.status_code == 200
    shows = shows_res.json()
    assert isinstance(shows, list) and len(shows) >= 1

    first_show_id = shows[0]["show_id"]
    seats_res = requests.get(f"{BASE_URL}/shows/{first_show_id}/seats", timeout=5)
    assert seats_res.status_code == 200
    assert isinstance(seats_res.json(), list) and len(seats_res.json()) > 0


def test_lock_already_locked_seat_returns_400():
    # Seat 1 on show 1 is already locked/booked; locking it again should return 400
    res = requests.post(
        f"{BASE_URL}/lock-seat",
        json={"user_id": 2, "show_id": 1, "seat_ids": [1]},
        timeout=5,
    )
    assert res.status_code == 400
