"""Mehfooz Rah face verification service (Increment 3 skeleton).

Called once per driver at onboarding (UC-03). The phone runs the liveness
check with MediaPipe first; this service only compares the selfie frame with
the CNIC photo and returns an embedding. Photos are never stored.
"""

import os

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from pydantic import BaseModel

from verifier import compare_faces

API_KEY = os.environ.get("FACE_API_KEY", "dev-key")  # set a real key on Render/Railway
MAX_BYTES = 5 * 1024 * 1024

app = FastAPI(title="Mehfooz Rah Face Service", version="0.1.0")


class VerifyResult(BaseModel):
    match: bool
    distance: float
    threshold: float
    embedding: list[float]


def check_key(x_api_key: str = Header(...)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")


async def read_image(upload: UploadFile) -> bytes:
    if upload.content_type not in ("image/jpeg", "image/png"):
        raise HTTPException(status_code=415, detail=f"{upload.filename}: only JPEG or PNG")
    data = await upload.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"{upload.filename}: larger than 5 MB")
    return data


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/verify", response_model=VerifyResult, dependencies=[Depends(check_key)])
async def verify(selfie: UploadFile = File(...), cnic: UploadFile = File(...)):
    selfie_bytes = await read_image(selfie)
    cnic_bytes = await read_image(cnic)
    try:
        result = compare_faces(selfie_bytes, cnic_bytes)
    except ValueError as e:  # no face found in one of the images
        raise HTTPException(status_code=422, detail=str(e))
    return result
