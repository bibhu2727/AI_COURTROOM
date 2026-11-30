"""Safe evidence text parsing, extraction, and size bounding."""

from typing import Optional
from app.core.security import sanitize_text
from app.core.config import settings


def process_raw_evidence(
    text: Optional[str],
    file_content: Optional[str] = None,
    filename: Optional[str] = None,
) -> str:
    """
    Combine and safely sanitize evidence text and uploaded document contents.
    Never executes uploaded code; treats everything as untrusted raw string.
    """
    parts = []
    if text and text.strip():
        parts.append(text.strip())

    if file_content and file_content.strip():
        source_label = f"--- ATTACHED EVIDENCE ({filename or 'DOCUMENT'}) ---"
        parts.append(f"{source_label}\n{file_content.strip()}")

    combined = "\n\n".join(parts)
    return sanitize_text(combined, max_length=settings.MAX_EVIDENCE_LENGTH)

