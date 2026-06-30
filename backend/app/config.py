import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    # Whisper model size: tiny, base, small, medium, large-v3
    WHISPER_MODEL: str = os.getenv("WHISPER_MODEL", "base")
    WHISPER_DEVICE: str = os.getenv("WHISPER_DEVICE", "cpu")  # cpu | cuda
    WHISPER_COMPUTE_TYPE: str = os.getenv("WHISPER_COMPUTE_TYPE", "int8")

    # Primary LLM: open-weight instruct model run directly via Hugging Face
    # transformers (no Ollama, no API key). Swap for any chat-template-compatible
    # instruct model, e.g.:
    #   - mistralai/Mistral-7B-Instruct-v0.3   (default, strong JSON-following)
    #   - Qwen/Qwen2.5-7B-Instruct
    #   - Qwen/Qwen2.5-3B-Instruct             (lighter, CPU-friendlier)
    #   - microsoft/Phi-3-mini-4k-instruct     (lightweight, CPU-friendly)
    LLM_MODEL: str = os.getenv("LLM_MODEL", "mistralai/Mistral-7B-Instruct-v0.3")
    LLM_MAX_NEW_TOKENS: int = int(os.getenv("LLM_MAX_NEW_TOKENS", "1024"))
    LLM_LOAD_IN_4BIT: bool = os.getenv("LLM_LOAD_IN_4BIT", "true").lower() == "true"

    # Fallback summarization-only model, used automatically if LLM_MODEL fails to load/run
    HF_SUMMARY_MODEL: str = os.getenv("HF_SUMMARY_MODEL", "facebook/bart-large-cnn")

    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "./uploads")
    MAX_UPLOAD_MB: int = int(os.getenv("MAX_UPLOAD_MB", "200"))

    CORS_ORIGINS: list = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")


settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
