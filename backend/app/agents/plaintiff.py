"""Agent 01: Plaintiff Advocate execution logic."""

import time
from typing import Tuple
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from app.models.schemas import PlaintiffBrief, TrialPreferences
from app.agents.prompts import PLAINTIFF_ADVOCATE_SYSTEM_PROMPT, build_locale_instructions
from app.providers.base import BaseAIProvider
from app.utils.validation import parse_and_validate_schema
from app.core.logging import logger
from app.core.exceptions import AICourtroomException


def build_plaintiff_user_prompt(
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    preferences: TrialPreferences,
) -> str:
    return f"""### DISPUTE RECORD FOR PLAINTIFF'S COUNSEL

**Plaintiff Identity**: {plaintiff_name}
**Defendant Identity**: {defendant_name}
**Case Category**: {preferences.case_category}
**Advocate Presentation Style**: {preferences.advocate_style}
**Requested Trial Depth**: {preferences.trial_depth}

---
#### 1. PLAINTIFF'S FORMAL GRIEVANCE:
{grievance}

---
#### 2. DEFENDANT'S SUMMARY POSITION (FOR ADVERSARIAL CONTEXT):
{defendant_response}

---
#### 3. SUBMITTED EVIDENCE AND EXHIBITS:
{evidence_text if evidence_text.strip() else "[No documentary exhibits submitted - proceed based on direct testimony.]"}

---
INSTRUCTIONS:
Construct the strongest partisan brief for {plaintiff_name} in accordance with your system mandate and output strictly as RAW JSON.{build_locale_instructions(preferences.jurisdiction_mode, preferences.language)}
"""


@retry(
    stop=stop_after_attempt(2),
    wait=wait_exponential(multiplier=1, min=1, max=3),
    retry=retry_if_exception_type(Exception),
    reraise=True,
)
async def execute_plaintiff_advocate(
    provider: BaseAIProvider,
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    preferences: TrialPreferences,
) -> Tuple[PlaintiffBrief, int]:
    """Execute Agent 01 - Plaintiff Advocate. Returns (PlaintiffBrief, duration_ms)."""
    start_time = time.perf_counter()
    user_prompt = build_plaintiff_user_prompt(
        plaintiff_name=plaintiff_name,
        defendant_name=defendant_name,
        grievance=grievance,
        defendant_response=defendant_response,
        evidence_text=evidence_text,
        preferences=preferences,
    )

    logger.info(f"Executing Plaintiff Advocate with provider={provider.__class__.__name__}, model={provider.model_name}")
    raw_response = await provider.generate(
        system_prompt=PLAINTIFF_ADVOCATE_SYSTEM_PROMPT,
        user_content=user_prompt,
        temperature=0.3,
    )

    try:
        brief = parse_and_validate_schema(raw_response, PlaintiffBrief)
    except Exception as exc:
        logger.warning(f"Plaintiff advocate parsing failed, attempting correction: {exc}")
        # Controlled single-attempt correction
        correction_prompt = f"Previous output was not valid JSON conforming to PlaintiffBrief schema: {raw_response}\n\nFix and return RAW JSON matching PlaintiffBrief schema:"
        corrected_raw = await provider.generate(
            system_prompt=PLAINTIFF_ADVOCATE_SYSTEM_PROMPT,
            user_content=correction_prompt,
            temperature=0.1,
        )
        brief = parse_and_validate_schema(corrected_raw, PlaintiffBrief)

    duration_ms = int((time.perf_counter() - start_time) * 1000)
    return brief, duration_ms

