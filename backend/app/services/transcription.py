"""
Speech-to-text transcription using faster-whisper (CTranslate2 implementation
of OpenAI Whisper) — fully open source, runs locally, no API key required.
"""
from functools import lru_cache
from typing import List, Dict

from app.config import settings


@lru_cache(maxsize=1)
def _get_model():
    from faster_whisper import WhisperModel

    return WhisperModel(
        settings.WHISPER_MODEL,
        device=settings.WHISPER_DEVICE,
        compute_type=settings.WHISPER_COMPUTE_TYPE,
    )


def transcribe_audio(file_path: str) -> Dict:
    """
    Transcribes an audio/video file to text.
    Returns full text plus timestamped segments (useful for the UI transcript view).
    """
    model = _get_model()

    segments_iter, info = model.transcribe(
        file_path,
        beam_size=5,
        vad_filter=True,
        vad_parameters=dict(min_silence_duration_ms=500),
    )

    segments: List[Dict] = []
    full_text_parts: List[str] = []

    for seg in segments_iter:
        text = seg.text.strip()
        if not text:
            continue
        segments.append(
            {
                "start": round(seg.start, 2),
                "end": round(seg.end, 2),
                "text": text,
            }
        )
        full_text_parts.append(text)

    return {
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "duration": round(info.duration, 2),
        "text": " ".join(full_text_parts),
        "segments": segments,
    }
