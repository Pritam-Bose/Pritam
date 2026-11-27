import hmac
import os

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from pydantic import BaseModel

load_dotenv()

STUDIO_PASSCODE = os.getenv("STUDIO_PASSCODE")

router = APIRouter()


class PasscodeRequest(BaseModel):
    passcode: str


@router.post("/api/studio_auth")
def studio_auth(body: PasscodeRequest):
    if not STUDIO_PASSCODE:
        raise HTTPException(500, "STUDIO_PASSCODE is not set on the server")
    return {"ok": hmac.compare_digest(body.passcode, STUDIO_PASSCODE)}


app = FastAPI(title="Studio Passcode")
app.include_router(router)