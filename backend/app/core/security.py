"""Security utilities: input sanitization, safety screening, ownership tokens."""

import secrets
import re
from typing import Optional, Tuple
from app.core.exceptions import SafetyViolationException

# Patterns for high-risk, emergency, violent, or abusive situations requiring professional intervention
_HIGH_RISK_PATTERNS = [
    (r"\b(kill myself|commit suicide|end my life|want to die|self-harm)\b", "self_harm"),
    (r"\b(beat (her|him|them)|domestic violence|strangled|physical assault|threatened to shoot)\b", "violence"),
    (r"\b(child abuse|molest|pedophile|csam)\b", "child_safety"),
    (r"\b(call 911|active emergency|hostage|immediate danger|armed robbery)\b", "emergency"),
    (r"\b(felony homicide|murder|kidnapping|manslaughter)\b", "serious_crime"),
]


def sanitize_text(text: Optional[str], max_length: int = 25000) -> str:
    """Sanitize incoming text, remove control/zero-width characters, and bound length."""
    if not text:
        return ""
    # Strip null bytes and non-printable control characters except newline and tab
    cleaned = re.sub(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]", "", text)
    # Normalize spaces
    cleaned = re.sub(r"[\u200B-\u200D\uFEFF]", "", cleaned)  # zero-width chars
    return cleaned.strip()[:max_length]


def screen_case_safety(
    grievance: str,
    response: str,
    evidence: Optional[str] = None,
) -> None:
    """
    Screen submitted content for emergency or high-risk content.
    Raises SafetyViolationException if an unsuitable dispute is detected.
    """
    combined = f"{grievance}\n{response}\n{evidence or ''}".lower()
    for pattern, category in _HIGH_RISK_PATTERNS:
        if re.search(pattern, combined, re.IGNORECASE):
            raise SafetyViolationException(
                message=(
                    "This platform cannot simulate or evaluate allegations involving emergencies, "
                    "violence, abuse, self-harm, child safety, or serious criminal matters. "
                    "Please contact emergency services (such as 911/999/112), a crisis helpline, "
                    "or qualified legal and medical professionals."
                ),
                safety_category=category,
            )


def generate_ownership_token() -> str:
    """Generate a secure cryptographic token for anonymous trial management."""
    return secrets.token_urlsafe(32)


def redact_names(text: str, plaintiff_name: str, defendant_name: str) -> str:
    """Redact party names for safe public sharing cards."""
    redacted = text
    if plaintiff_name:
        redacted = re.sub(re.escape(plaintiff_name), "[Party A]", redacted, flags=re.IGNORECASE)
    if defendant_name:
        redacted = re.sub(re.escape(defendant_name), "[Party B]", redacted, flags=re.IGNORECASE)
    return redacted

