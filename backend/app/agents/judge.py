"""Agent 03: Presiding Judge execution logic and strict verdict validation."""

import time
from typing import Tuple
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from app.models.schemas import (
    JudgeVerdict,
    PlaintiffBrief,
    DefendantBrief,
    TrialPreferences,
)
from app.agents.prompts import PRESIDING_JUDGE_SYSTEM_PROMPT, build_locale_instructions
from app.providers.base import BaseAIProvider
from app.utils.validation import extract_json_from_llm_text, repair_verdict_percentages
from app.core.logging import logger
from app.core.exceptions import VerdictValidationError


def build_judge_user_prompt(
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    plaintiff_brief: PlaintiffBrief,
    defendant_brief: DefendantBrief,
    preferences: TrialPreferences,
) -> str:
    return f"""### COMPLETE TRIAL RECORD FOR THE PRESIDING JUDGE

**Plaintiff**: {plaintiff_name}
**Defendant**: {defendant_name}
**Dispute Category**: {preferences.case_category}
**Judicial Style Requested**: {preferences.judicial_style}
**Trial Depth**: {preferences.trial_depth}

---
#### I. PRIMARY FILINGS
**Plaintiff Grievance**:
{grievance}

**Defendant Direct Response**:
{defendant_response}

**Documentary Exhibits & Evidence**:
{evidence_text if evidence_text.strip() else "[No documentary exhibits filed - parties rely on testimonial evidence.]"}

---
#### II. ADVOCATE BRIEFS
**A. Brief of Plaintiff's Counsel**:
- Summary: {plaintiff_brief.case_summary}
- Key Arguments:
{chr(10).join(f"  * {a}" for a in plaintiff_brief.key_arguments)}
- Alleged Opposing Flaws:
{chr(10).join(f"  * {w}" for w in plaintiff_brief.defendant_weaknesses)}
- Closing Speech: {plaintiff_brief.closing_argument}

**B. Brief of Defendant's Counsel**:
- Summary: {defendant_brief.defense_summary}
- Counter-Arguments:
{chr(10).join(f"  * {c}" for c in defendant_brief.counter_arguments)}
- Alleged Weaknesses in Plaintiff Case:
{chr(10).join(f"  * {w}" for w in defendant_brief.plaintiff_weaknesses)}
- Alternative Explanations:
{chr(10).join(f"  * {alt}" for alt in defendant_brief.alternative_interpretations)}
- Closing Speech: {defendant_brief.closing_argument}

---
MANDATE:
Deliver your independent, neutral ruling. Allocate simulated responsibility totaling EXACTLY 100%.
Return RAW JSON ONLY matching the required six-field JudgeVerdict schema.{build_locale_instructions(preferences.jurisdiction_mode, preferences.language)}
"""


async def _parse_and_validate_verdict(raw_text: str) -> JudgeVerdict:
    """Extract and validate JudgeVerdict schema, applying safe repair if percentages slightly drifted."""
    data = extract_json_from_llm_text(raw_text)
    data = repair_verdict_percentages(data)
    return JudgeVerdict.model_validate(data)


@retry(
    stop=stop_after_attempt(2),
    wait=wait_exponential(multiplier=1, min=1, max=3),
    retry=retry_if_exception_type(Exception),
    reraise=True,
)
async def execute_presiding_judge(
    provider: BaseAIProvider,
    plaintiff_name: str,
    defendant_name: str,
    grievance: str,
    defendant_response: str,
    evidence_text: str,
    plaintiff_brief: PlaintiffBrief,
    defendant_brief: DefendantBrief,
    preferences: TrialPreferences,
) -> Tuple[JudgeVerdict, int]:
    """Execute Agent 03 - Presiding Judge. Returns (JudgeVerdict, duration_ms)."""
    start_time = time.perf_counter()
    user_prompt = build_judge_user_prompt(
        plaintiff_name=plaintiff_name,
        defendant_name=defendant_name,
        grievance=grievance,
        defendant_response=defendant_response,
        evidence_text=evidence_text,
        plaintiff_brief=plaintiff_brief,
        defendant_brief=defendant_brief,
        preferences=preferences,
    )

    logger.info(f"Executing Presiding Judge with provider={provider.__class__.__name__}, model={provider.model_name}")
    raw_response = await provider.generate(
        system_prompt=PRESIDING_JUDGE_SYSTEM_PROMPT,
        user_content=user_prompt,
        temperature=0.2,
    )

    try:
        verdict = await _parse_and_validate_verdict(raw_response)
    except Exception as exc:
        logger.warning(f"Judge verdict initial parsing failed: {exc}. Attempting controlled correction...")
        correction_prompt = (
            f"The previous output failed validation: {exc}\n"
            f"Previous output snippet: {raw_response[:300]}\n\n"
            "Please return RAW JSON with EXACTLY the six required fields: "
            "plaintiff_liability_pct (0-100 integer), defendant_liability_pct (0-100 integer, summing to 100), "
            "identified_fallacies (list of str), formal_charges_rendered (str), "
            "judicial_opinion_markdown (str), sentencing_and_restitution (list of str). No other fields."
        )
        corrected_raw = await provider.generate(
            system_prompt=PRESIDING_JUDGE_SYSTEM_PROMPT,
            user_content=correction_prompt,
            temperature=0.1,
        )
        try:
            verdict = await _parse_and_validate_verdict(corrected_raw)
        except Exception as final_exc:
            logger.error(f"Correction attempt failed: {final_exc}")
            raise VerdictValidationError(f"Could not produce valid verdict from model output: {final_exc}")

    duration_ms = int((time.perf_counter() - start_time) * 1000)
    return verdict, duration_ms

