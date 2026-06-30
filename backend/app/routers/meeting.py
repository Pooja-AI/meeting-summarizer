import os
import shutil
import uuid

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

from app.config import settings
from app.services.transcription import transcribe_audio
from app.services.text_cleaning import clean_transcript
from app.services.llm import generate_meeting_notes
from app.schemas import SummarizeRequest

router = APIRouter(prefix="/api", tags=["meeting"])

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".mp4", ".mov", ".webm", ".ogg", ".flac"}


def _save_upload(file: UploadFile) -> str:
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported file type '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}")

    dest_path = os.path.join(settings.UPLOAD_DIR, f"{uuid.uuid4().hex}{ext}")
    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return dest_path


@router.post("/transcribe")
async def transcribe_endpoint(file: UploadFile = File(...)):
    """Upload an audio/video file and get back a transcript with timestamps."""
    path = _save_upload(file)
    try:
        result = transcribe_audio(path)
        result["text"] = clean_transcript(result["text"])
        return JSONResponse(result)
    except Exception as e:
        raise HTTPException(500, f"Transcription failed: {e}")
    finally:
        if os.path.exists(path):
            os.remove(path)


@router.post("/summarize")
async def summarize_endpoint(payload: SummarizeRequest):
    """Summarize raw text (e.g. pasted notes or a transcript) into structured meeting notes."""
    cleaned = clean_transcript(payload.text)
    if not cleaned:
        raise HTTPException(400, "No text provided")
    try:
        notes = generate_meeting_notes(cleaned)
        return JSONResponse(notes)
    except Exception as e:
        raise HTTPException(500, f"Summarization failed: {e}")


@router.post("/process")
async def process_endpoint(file: UploadFile = File(...)):
    """Full pipeline: audio file -> transcript -> cleaned text -> structured meeting notes."""
    path = _save_upload(file)
    try:
        transcript_result = transcribe_audio(path)
        cleaned_text = clean_transcript(transcript_result["text"])
        transcript_result["text"] = cleaned_text

        notes = generate_meeting_notes(cleaned_text)

        return JSONResponse({"transcript": transcript_result, "notes": notes})
    except Exception as e:
        raise HTTPException(500, f"Pipeline failed: {e}")
    finally:
        if os.path.exists(path):
            os.remove(path)


@router.get("/health")
async def health():
    return {"status": "ok"}
