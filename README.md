# Minutes — Meeting Notes Summarizer & Action Item Generator

An end-to-end, fully open-source pipeline that turns raw meeting audio (or pasted
notes) into a clean structured summary, key points, decisions, and an action-item
list with owners/due dates/priority — no paid APIs required.

```
Audio Upload → faster-whisper (speech-to-text) → text cleaning → open-source LLM
(Ollama, e.g. Llama 3.1 / Mistral / Qwen2.5) → structured JSON notes → React UI
```

## Project structure

```
meeting-summarizer/
├── backend/                  FastAPI service
│   ├── app/
│   │   ├── main.py           App entrypoint, CORS, router mounting
│   │   ├── config.py         Env-driven settings
│   │   ├── schemas.py        Pydantic response models
│   │   ├── routers/
│   │   │   └── meeting.py    /api/transcribe, /api/summarize, /api/process
│   │   └── services/
│   │       ├── transcription.py   faster-whisper wrapper
│   │       ├── text_cleaning.py   filler-word removal, chunking
│   │       └── llm.py             Ollama (primary) / HF transformers (fallback)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/                 React + Vite UI ("tape deck" themed)
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── ReelHeader.jsx
│   │       ├── UploadPanel.jsx
│   │       ├── NotesView.jsx
│   │       ├── TranscriptView.jsx
│   │       └── ActionItems.jsx
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml        Full stack: backend + frontend
```

## Why this stack

- **Speech-to-text:** [faster-whisper](https://github.com/SYSTRAN/faster-whisper) — an
  open-source, CTranslate2-accelerated reimplementation of OpenAI's Whisper. Runs
  fully on CPU or GPU, no API key.
- **Summarization / action items:** an open-weight instruction-tuned LLM run
  **directly via Hugging Face `transformers`** — no Ollama, no external API, no
  API key. Default model is
  [`mistralai/Mistral-7B-Instruct-v0.3`](https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.3),
  chosen for its strong instruction-following and reliable JSON output. The
  backend prompts it to return strict JSON matching a fixed schema (summary,
  key points, decisions, action items, risks), and auto-uses 4-bit quantization
  on GPU to keep memory usage low. Swap to any other chat-template model with
  one env var — good alternatives:
  - `Qwen/Qwen2.5-7B-Instruct` — strong general performance
  - `Qwen/Qwen2.5-3B-Instruct` — lighter, CPU-friendlier
  - `microsoft/Phi-3-mini-4k-instruct` — smallest footprint, good for CPU-only boxes
- **Fallback:** if the primary instruct model can't be loaded (e.g. not enough
  RAM/VRAM, or first-download issues), the backend automatically falls back to
  a lightweight summarization-only pipeline (`facebook/bart-large-cnn`) plus a
  regex heuristic for action items, so the app still works end-to-end.
- **API:** FastAPI — async, typed, auto-generated docs at `/docs`.
- **UI:** React (Vite, no framework lock-in) with a distinctive tape-deck/control-room
  visual identity — animated reels & waveform while processing, tape-counter style
  timestamps on the transcript, and a punch-card layout for action items.

## Local development (no Docker)

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# Install ffmpeg (required by whisper for audio decoding)
# macOS: brew install ffmpeg | Ubuntu: sudo apt install ffmpeg

# Mistral-7B-Instruct is a gated model on Hugging Face — request access (free,
# instant) at https://huggingface.co/mistralai/Mistral-7B-Instruct-v0.3, then:
huggingface-cli login
# (or set HUGGING_FACE_HUB_TOKEN in .env)

# To skip the gate entirely, use an ungated model instead, e.g. in .env:
#   LLM_MODEL=Qwen/Qwen2.5-3B-Instruct

uvicorn app.main:app --reload --port 8000
```

The first request will download the model (a few GB) and cache it under
`~/.cache/huggingface` — subsequent requests reuse the cache and are fast.

API docs available at `http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:5173` (Vite proxies `/api` to `localhost:8000`).

## Docker deployment (recommended for a demo / server)

```bash
# if using the default gated Mistral model, export your HF token first:
export HUGGING_FACE_HUB_TOKEN=hf_xxxxxxxxxxxx

docker compose up --build -d
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000/docs`

The model downloads on first request and is cached in the `hf_cache` volume, so
restarts are fast. To run on a smaller/CPU-only box, set `LLM_MODEL` to a lighter,
ungated model such as `Qwen/Qwen2.5-3B-Instruct` or
`microsoft/Phi-3-mini-4k-instruct`, and `WHISPER_MODEL` to `tiny` or `base`.

## API reference

| Endpoint           | Method | Body                          | Returns                                  |
|---------------------|--------|--------------------------------|-------------------------------------------|
| `/api/transcribe`   | POST   | `multipart/form-data: file`    | transcript text + timestamped segments    |
| `/api/summarize`    | POST   | `{ "text": "..." }`            | structured meeting notes (JSON)           |
| `/api/process`      | POST   | `multipart/form-data: file`    | full pipeline: transcript + notes         |
| `/api/health`       | GET    | —                               | `{ "status": "ok" }`                      |

Example structured notes response:

```json
{
  "title": "Q3 Roadmap Sync",
  "summary": "The team aligned on Q3 priorities, agreeing to ship the billing rework before the analytics dashboard...",
  "key_points": ["Billing rework is the top priority for Q3", "..."],
  "decisions": ["Analytics dashboard postponed to Q4"],
  "action_items": [
    { "task": "Draft billing rework spec", "owner": "Priya", "due_date": "Friday", "priority": "High" }
  ],
  "risks_or_open_questions": ["Unclear if design has bandwidth before Q3 starts"],
  "_backend": "transformers:mistralai/Mistral-7B-Instruct-v0.3"
}
```

## Extending this project

- Swap `LLM_MODEL` for a larger open model (e.g. `Qwen/Qwen2.5-32B-Instruct` on a
  GPU server) for higher-quality summaries, or a smaller one for CPU-only boxes.
- Add authentication + a database (Postgres) to persist meeting history per user.
- Add a calendar/Slack integration to auto-post action items after each meeting.
- Add speaker diarization (e.g. `pyannote.audio`) to attribute transcript lines to
  specific speakers.
- Use [LlamaIndex](https://www.llamaindex.ai/) on top of this backend if you later
  want retrieval over a library of past meetings (e.g. "what did we decide about
  billing last month?") — it composes cleanly with the existing transformers-based
  LLM since LlamaIndex is an orchestration layer, not a model itself.
