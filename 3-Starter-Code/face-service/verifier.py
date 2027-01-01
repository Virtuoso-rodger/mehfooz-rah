"""Face comparison with DeepFace (ArcFace model).

Kept separate from main.py so the model can be swapped for InsightFace
without touching the API, and so tests can replace it with a fake.
"""

import io

import numpy as np
from PIL import Image

MODEL = "ArcFace"
METRIC = "cosine"
THRESHOLD = 0.68  # DeepFace's default cosine threshold for ArcFace; tune on your own test photos


def _to_array(data: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(data)).convert("RGB")
    return np.array(img)[:, :, ::-1]  # RGB -> BGR, as DeepFace expects


def _embed(data: bytes) -> list[float]:
    from deepface import DeepFace  # imported here so the API starts fast and tests need no model

    faces = DeepFace.represent(_to_array(data), model_name=MODEL, enforce_detection=False)
    if not faces or faces[0].get("face_confidence", 1) == 0:
        raise ValueError("No face found in the image")
    return faces[0]["embedding"]


def cosine_distance(a: list[float], b: list[float]) -> float:
    a, b = np.asarray(a), np.asarray(b)
    return float(1 - np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))


def compare_faces(selfie: bytes, cnic: bytes) -> dict:
    e1, e2 = _embed(selfie), _embed(cnic)
    d = cosine_distance(e1, e2)
    return {"match": d <= THRESHOLD, "distance": round(d, 4), "threshold": THRESHOLD, "embedding": e1}
