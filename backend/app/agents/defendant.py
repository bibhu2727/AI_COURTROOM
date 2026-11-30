"""Agent 02: Defendant Advocate execution logic."""

import time
from typing import Tuple
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from app.models.schemas import DefendantBrief, PlaintiffBrief, TrialPreferences
from app.agents.prompts import DEFENDANT_ADVOCATE_SYSTEM_PROMPT, build_locale_instructions
from app.providers.base import BaseAIProvider
from app.utils.validation import parse_and_validate_schema
from app.core.logging import logger


def build_defendant_user_prompt(
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    plaintiff_brief: PlaintiffBrief,
    preferences: TrialPreferences,
) -> str:
    plaintiff_arguments_formatted = "\n".join(f"- {arg}" for arg in plaintiff_brief.key_arguments)
    plaintiff_weaknesses_formatted = "\n".join(f"- {w}" for w in plaintiff_brief.defendant_weaknesses)

    return f"""### TRIAL RECORD FOR DEFENDANT'S COUNSEL

**Plaintiff Identity**: {plaintiff_name}
**Defendant Identity**: {defendant_name}
**Case Category**: {preferences.case_category}
**Advocate Presentation Style**: {preferences.advocate_style}
**Requested Trial Depth**: {preferences.trial_depth}

---
#### 1. ORIGINAL GRIEVANCE FROM PLAINTIFF:
{grievance}

---
#### 2. DEFENDANT'S DIRECT TESTIMONY & POSITION:
{defendant_response}

---
#### 3. SUBMITTED EVIDENCE:
{evidence_text if evidence_text.strip() else "[No documentary exhibits submitted.]"}

---
#### 4. FORMAL PLAINTIFF BRIEF FILED BY PLAINTIFF'S COUNSEL:
**Plaintiff Case Summary**:
{plaintiff_brief.case_summary}

**Plaintiff Key Arguments**:
{plaintiff_arguments_formatted}

**Alleged Weaknesses in Defense**:
{plaintiff_weaknesses_formatted}

**Plaintiff Closing Statement**:
{plaintiff_brief.closing_argument}

---
INSTRUCTIONS:
Dismantle the Plaintiff's claims, defend {defendant_name}, and output strictly as RAW JSON matching the DefendantBrief schema.{build_locale_instructions(preferences.jurisdiction_mode, preferences.language)}
"""


@retry(
    stop=stop_after_attempt(2),
    wait=wait_exponential(multiplier=1, min=1, max=3),
    retry=retry_if_exception_type(Exception),
    reraise=True,
)
async def execute_defendant_advocate(
    provider: BaseAIProvider,
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    plaintiff_brief: PlaintiffBrief,
    preferences: TrialPreferences,
) -> Tuple[DefendantBrief, int]:
    """Execute Agent 02 - Defendant Advocate. Returns (DefendantBrief, duration_ms)."""
    start_time = time.perf_counter()
    user_prompt = build_defendant_user_prompt(
        plaintiff_name=plaintiff_name,
        defendant_name=defendant_name,
        grievance=grievance,
        defendant_response=defendant_response,
        evidence_text=evidence_text,
        plaintiff_brief=plaintiff_brief,
        preferences=preferences,
    )

    logger.info(f"Executing Defendant Advocate with provider={provider.__class__.__name__}, model={provider.model_name}")
    raw_response = await provider.generate(
        system_prompt=DEFENDANT_ADVOCATE_SYSTEM_PROMPT,
        user_content=user_prompt,
        temperature=0.3,
    )

    try:
        brief = parse_and_validate_schema(raw_response, DefendantBrief)
    except Exception as exc:
        logger.warning(f"Defendant advocate parsing failed, attempting correction: {exc}")
        correction_prompt = f"Previous output was not valid JSON conforming to DefendantBrief schema: {raw_response}\n\nFix and return RAW JSON matching DefendantBrief schema:"
        corrected_raw = await provider.generate(
            system_prompt=DEFENDANT_ADVOCATE_SYSTEM_PROMPT,
            user_content=correction_prompt,
            temperature=0.1,
        )
        brief = parse_and_validate_schema(corrected_raw, DefendantBrief)

    duration_ms = int((time.perf_counter() - start_time) * 1000)
    return brief, duration_ms

