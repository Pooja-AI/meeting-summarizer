import re


FILLER_WORDS = [
    r"\bum+\b", r"\buh+\b", r"\ber+\b", r"\bhmm+\b", r"\byou know\b",
    r"\blike,?\s+like\b", r"\bi mean\b", r"\bsort of\b", r"\bkind of\b",
]

FILLER_REGEX = re.compile("|".join(FILLER_WORDS), re.IGNORECASE)


def clean_transcript(raw_text: str) -> str:
    """
    Cleans a raw transcript before it goes to the LLM:
    - strips filler words
    - collapses repeated whitespace
    - fixes spacing around punctuation
    - de-duplicates immediately repeated words (common ASR artifact)
    """
    if not raw_text:
        return ""

    text = FILLER_REGEX.sub("", raw_text)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\s+([,.!?])", r"\1", text)

    # collapse "the the", "is is", etc.
    text = re.sub(r"\b(\w+)( \1\b)+", r"\1", text, flags=re.IGNORECASE)

    return text


def chunk_text(text: str, max_chars: int = 6000) -> list:
    """Splits long transcripts into LLM-friendly chunks on sentence boundaries."""
    if len(text) <= max_chars:
        return [text]

    sentences = re.split(r"(?<=[.!?])\s+", text)
    chunks, current = [], ""

    for sentence in sentences:
        if len(current) + len(sentence) + 1 > max_chars:
            chunks.append(current.strip())
            current = sentence
        else:
            current += " " + sentence

    if current.strip():
        chunks.append(current.strip())

    return chunks
