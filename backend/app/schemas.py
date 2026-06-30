from typing import List, Optional
from pydantic import BaseModel


class ActionItem(BaseModel):
    task: str
    owner: str = "Unassigned"
    due_date: str = "Not specified"
    priority: str = "Medium"


class MeetingNotes(BaseModel):
    title: str
    summary: str
    key_points: List[str] = []
    decisions: List[str] = []
    action_items: List[ActionItem] = []
    risks_or_open_questions: List[str] = []
    backend: Optional[str] = None


class TranscribeResponse(BaseModel):
    language: str
    language_probability: float
    duration: float
    text: str
    segments: List[dict]


class SummarizeRequest(BaseModel):
    text: str


class ProcessResponse(BaseModel):
    transcript: TranscribeResponse
    notes: MeetingNotes
