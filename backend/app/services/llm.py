"""
LLM orchestration for summarization + structured action-item extraction.

Runs entirely on Hugging Face `transformers` — no Ollama, no external API,
no API key. Default model is an open-weight instruction-tuned LLM
(mistralai/Mistral-7B-Instruct-v0.3) capable of following a JSON schema.
Swap models freely via the LLM_MODEL env var (e.g. a smaller model like
Qwen/Qwen2.5-3B-Instruct or microsoft/Phi-3-mini-4k-instruct for CPU-only boxes).

A lightweight summarization-only fallback (facebook/bart-large-cnn) plus a
regex heuristic for action items is used automatically if the primary
instruct model fails to load (e.g. insufficient RAM/VRAM), so the endpoint
still degrades gracefully instead of erroring out.
"""
import json
import re
from functools import lru_cache
from typing import Dict, List

from app.config import settings
from app.services.text_cleaning import chunk_text

SYSTEM_PROMPT = """You are an expert executive assistant who turns raw meeting transcripts \
into clear, structured meeting notes. You always respond with strict, valid JSON and nothing else \
(no markdown fences, no commentary, no text before or after the JSON object).

The JSON schema you must return:
{
  "title": "short descriptive meeting title",
  "summary": "a concise 3-6 sentence executive summary of the meeting",
  "key_points": ["bullet point", "bullet point", ...],
  "decisions": ["decision made", ...],
  "action_items": [
    {"task": "string", "owner": "string or 'Unassigned'", "due_date": "string or 'Not specified'", "priority": "High|Medium|Low"}
  ],
  "risks_or_open_questions": ["string", ...]
}

Rules:
- Infer owners/due dates only if explicitly stated or strongly implied; otherwise use 'Unassigned' / 'Not specified'.
- Keep summary and bullets free of filler words.
- If a section has nothing relevant, return an empty array for it.
- Output ONLY the JSON object, nothing else.
"""


# ---------------------------------------------------------------------------
# Primary backend: open-weight instruct LLM via transformers
# ---------------------------------------------------------------------------

@lru_cache(maxsize=1)
def _get_instruct_pipeline():
    """
    Lazily loads the instruct LLM + tokenizer once per process.
    Uses 4-bit quantization automatically when bitsandbytes + a GPU are
    available, otherwise falls back to standard fp32/fp16 CPU inference.
    """
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline

    model_id = settings.LLM_MODEL
    tokenizer = AutoTokenizer.from_pretrained(model_id)

    model_kwargs = {}
    device_map = "auto" if torch.cuda.is_available() else None

    if torch.cuda.is_available():
        model_kwargs["torch_dtype"] = torch.float16
        if settings.LLM_LOAD_IN_4BIT:
            from transformers import BitsAndBytesConfig

            model_kwargs["quantization_config"] = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_compute_dtype=torch.float16,
                bnb_4bit_quant_type="nf4",
            )
    else:
        model_kwargs["torch_dtype"] = torch.float32

    model = AutoModelForCausalLM.from_pretrained(
        model_id, device_map=device_map, **model_kwargs
    )

    if not torch.cuda.is_available():
        model.to("cpu")

    return pipeline(
        "text-generation",
        model=model,
        tokenizer=tokenizer,
        max_new_tokens=settings.LLM_MAX_NEW_TOKENS,
        do_sample=False,
        temperature=None,
        top_p=None,
        return_full_text=False,
    )


def _extract_json(raw: str) -> Dict:
    raw = raw.strip()
    raw = re.sub(r"^```(json)?", "", raw).strip()
    raw = re.sub(r"```$", "", raw).strip()
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match:
        raw = match.group(0)
    return json.loads(raw)


def _chat(pipe, tokenizer, system: str, user: str) -> str:
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]
    prompt = tokenizer.apply_chat_template(
        messages, tokenize=False, add_generation_prompt=True
    )
    output = pipe(prompt)
    return output[0]["generated_text"]


def _summarize_with_instruct_model(transcript: str) -> Dict:
    pipe = _get_instruct_pipeline()
    tokenizer = pipe.tokenizer

    chunks = chunk_text(transcript, max_chars=6000)

    if len(chunks) == 1:
        raw = _chat(pipe, tokenizer, SYSTEM_PROMPT, f"Meeting transcript:\n\n{chunks[0]}")
        return _extract_json(raw)

    # Map step: summarize each chunk briefly
    partials: List[str] = []
    for i, chunk in enumerate(chunks):
        raw = _chat(
            pipe,
            tokenizer,
            "Summarize this meeting transcript segment in 4-8 plain-text bullet points, "
            "capturing topics discussed, decisions, and any action items mentioned.",
            chunk,
        )
        partials.append(f"--- Segment {i + 1} ---\n{raw}")

    # Reduce step: combine into final structured JSON
    combined = "\n\n".join(partials)
    raw = _chat(
        pipe,
        tokenizer,
        SYSTEM_PROMPT,
        f"Here are segment-level notes from one long meeting. Combine them into the "
        f"final structured JSON meeting notes:\n\n{combined}",
    )
    return _extract_json(raw)


# ---------------------------------------------------------------------------
# Fallback backend: summarization-only pipeline + regex heuristics
# ---------------------------------------------------------------------------

@lru_cache(maxsize=1)
def _get_hf_summarizer():
    from transformers import pipeline

    return pipeline("summarization", model=settings.HF_SUMMARY_MODEL)


def _heuristic_action_items(transcript: str) -> List[Dict]:
    cues = re.compile(
        r"([A-Z][a-z]+ (?:will|needs to|should|has to|is going to)\s[^.!?]{3,120}[.!?])"
        r"|(action item[:\s]+[^.!?]{3,120}[.!?])",
        re.IGNORECASE,
    )
    items = []
    for m in cues.finditer(transcript):
        text = (m.group(1) or m.group(2)).strip()
        owner_match = re.match(r"([A-Z][a-z]+)", text)
        items.append(
            {
                "task": text,
                "owner": owner_match.group(1) if owner_match else "Unassigned",
                "due_date": "Not specified",
                "priority": "Medium",
            }
        )
    return items[:15]


def _summarize_with_hf_fallback(transcript: str) -> Dict:
    summarizer = _get_hf_summarizer()
    chunks = chunk_text(transcript, max_chars=3500)

    summary_parts = []
    for chunk in chunks:
        out = summarizer(chunk, max_length=180, min_length=40, do_sample=False)
        summary_parts.append(out[0]["summary_text"])

    summary = " ".join(summary_parts)
    key_points = [s.strip() for s in re.split(r"(?<=[.!?])\s+", summary) if s.strip()]

    return {
        "title": "Meeting Summary",
        "summary": summary,
        "key_points": key_points,
        "decisions": [],
        "action_items": _heuristic_action_items(transcript),
        "risks_or_open_questions": [],
    }


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------

def generate_meeting_notes(transcript: str) -> Dict:
    """
    Produces structured meeting notes from a cleaned transcript using a local
    open-weight instruct LLM (Hugging Face transformers). Falls back to a
    lighter summarization-only pipeline if the instruct model can't be loaded
    or generation fails for any reason.
    """
    if not transcript or not transcript.strip():
        raise ValueError("Transcript is empty")

    try:
        result = _summarize_with_instruct_model(transcript)
        result["_backend"] = f"transformers:{settings.LLM_MODEL}"
        return result
    except Exception as e:
        result = _summarize_with_hf_fallback(transcript)
        result["_backend"] = f"huggingface-fallback:{settings.HF_SUMMARY_MODEL} (primary error: {e})"
        return result
