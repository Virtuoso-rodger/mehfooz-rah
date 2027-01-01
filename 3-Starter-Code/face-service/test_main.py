"""API tests. The face model is replaced with a fake so tests run in seconds."""

from fastapi.testclient import TestClient

import main
from verifier import cosine_distance

client = TestClient(main.app)
HEADERS = {"x-api-key": main.API_KEY}
JPEG = ("a.jpg", b"\xff\xd8fake", "image/jpeg")


def fake_compare(selfie, cnic):
    return {"match": True, "distance": 0.2, "threshold": 0.68, "embedding": [0.1, 0.2]}


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_rejects_missing_key():
    r = client.post("/verify", files={"selfie": JPEG, "cnic": JPEG})
    assert r.status_code == 422  # header required


def test_rejects_wrong_key():
    r = client.post("/verify", files={"selfie": JPEG, "cnic": JPEG}, headers={"x-api-key": "nope"})
    assert r.status_code == 401


def test_rejects_non_image():
    r = client.post("/verify", files={"selfie": ("a.pdf", b"%PDF", "application/pdf"), "cnic": JPEG}, headers=HEADERS)
    assert r.status_code == 415


def test_match(monkeypatch):
    monkeypatch.setattr(main, "compare_faces", fake_compare)
    r = client.post("/verify", files={"selfie": JPEG, "cnic": JPEG}, headers=HEADERS)
    assert r.status_code == 200
    assert r.json()["match"] is True


def test_cosine_distance():
    assert cosine_distance([1, 0], [1, 0]) == 0
    assert round(cosine_distance([1, 0], [0, 1]), 6) == 1
