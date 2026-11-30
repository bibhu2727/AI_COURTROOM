"""JSON repair, schema validation, and recovery utilities for model outputs."""

import json
import re
from typing import Any, Dict, Optional, Type, TypeVar
from pydantic import BaseModel, ValidationError
from app.core.logging import logger

T = TypeVar("T", bound=BaseModel)


def extract_json_from_llm_text(text: str) -> Dict[str, Any]:
    """
    Extract JSON dictionary from raw model text.
    Handles markdown code fences (```json ... ```) or bare JSON.
    """
    if not text:
        raise ValueError("Empty response received from model.")

    # Remove code blocks if present
    cleaned = text.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", cleaned)
    if match:
        cleaned = match.group(1).strip()

    # Sometimes models include text before or after JSON brackets
    first_brace = cleaned.find("{")
    last_brace = cleaned.rfind("}")
    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        cleaned = cleaned[first_brace : last_brace + 1]

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        logger.error(f"Failed to parse JSON from response: {exc}. Raw snippet: {cleaned[:200]}")
        raise ValueError(f"Model response was not valid JSON: {exc}")


def parse_and_validate_schema(text: str, schema_class: Type[T]) -> T:
    """Extract JSON and validate against a Pydantic schema."""
    data = extract_json_from_llm_text(text)
    return schema_class.model_validate(data)


def repair_verdict_percentages(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Safely normalize plaintiff and defendant liability percentages to integers summing to 100.
    """
    p = data.get("plaintiff_liability_pct", 50)
    d = data.get("defendant_liability_pct", 50)

    try:
        p_val = int(round(float(p)))
        d_val = int(round(float(d)))
    except (ValueError, TypeError):
        p_val, d_val = 50, 50

    total = p_val + d_val
    if total == 0:
        p_val, d_val = 50, 50
    elif total != 100:
        p_val = int(round((p_val / total) * 100))
        d_val = 100 - p_val

    data["plaintiff_liability_pct"] = max(0, min(100, p_val))
    data["defendant_liability_pct"] = max(0, min(100, d_val))
    return data

