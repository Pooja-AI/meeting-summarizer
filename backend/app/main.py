from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import meeting

app = FastAPI(
    title="Meeting Notes Summarizer API",
    description="Transcribes meeting audio, cleans the text, and generates structured "
    "summaries and action items using an open-source LLM (Ollama / local transformers).",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meeting.router)


@app.get("/")
async def root():
    return {
        "service": "meeting-notes-summarizer",
        "status": "running",
        "docs": "/docs",
    }
