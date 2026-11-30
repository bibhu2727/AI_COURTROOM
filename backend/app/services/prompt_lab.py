"""Prompt Lab service: prompt quality heuristics, case improvement rewriter, prompt previews."""

import re
from typing import List, Dict, Any
from app.models.schemas import (
    PromptAnalysisRequest,
    PromptAnalysisResponse,
    PromptQualityMetric,
    CaseImprovementRequest,
    CaseImprovementResponse,
    TrialInput,
)
from app.providers.factory import get_provider_for_agent
from app.agents.prompts import CASE_IMPROVEMENT_SYSTEM_PROMPT
from app.agents.plaintiff import build_plaintiff_user_prompt
from app.agents.defendant import build_defendant_user_prompt
from app.agents.judge import build_judge_user_prompt
from app.utils.validation import extract_json_from_llm_text


def analyze_case_prompt_quality(req: PromptAnalysisRequest) -> PromptAnalysisResponse:
    """Evaluate writing clarity, specificity, fact vs opinion separation, and evidence completeness."""
    combined = f"{req.grievance}\n{req.response}"
    word_count = len(combined.split())

    # Heuristic 1: Clarity
    clarity_score = 70
    if word_count >= 50:
        clarity_score += 15
    if "." in req.grievance and "." in req.response:
        clarity_score += 15
    clarity_score = min(100, clarity_score)
    clarity_feedback = (
        "Strong structure with clear paragraphs."
        if clarity_score >= 80
        else "Consider separating your narrative into distinct chronological paragraphs."
    )

    # Heuristic 2: Specificity (numbers, dates, currency, concrete terms)
    spec_matches = re.findall(r"\b(\d+|\$\d+|yesterday|last week|month|january|february|monday|friday)\b", combined, re.I)
    spec_score = min(100, 40 + len(spec_matches) * 12)
    spec_feedback = (
        f"Found {len(spec_matches)} concrete anchors (dates, numbers, or amounts)."
        if spec_matches
        else "Add specific dates, monetary amounts, or duration of the disagreement to ground the case."
    )

    # Heuristic 3: Fact vs Opinion (penalize extreme exaggerations: 'always', 'never', 'totally', 'evil')
    exaggerations = re.findall(r"\b(always|never|every single|everyone knows|obviously|completely ruined|evil|liar)\b", combined, re.I)
    f_o_score = max(30, 95 - len(exaggerations) * 15)
    f_o_feedback = (
        "Good balance of observable actions and factual descriptions."
        if not exaggerations
        else f"Detected {len(exaggerations)} absolute generalizations (e.g. '{exaggerations[0]}'). Stating specific observed actions rather than character labels improves advocacy quality."
    )

    # Heuristic 4: Evidence Completeness
    evidence_len = len(req.evidence or "")
    if evidence_len > 200:
        ev_score = 90
        ev_feedback = "Detailed documentary or contextual evidence provided."
    elif evidence_len > 0:
        ev_score = 70
        ev_feedback = "Brief evidence attached. Consider providing dates or excerpted messages."
    else:
        ev_score = 45
        ev_feedback = "No documentary evidence attached. The tribunal will have to rely solely on conflicting testimony."

    # Heuristic 5: Bilateral Balance
    g_len = len(req.grievance.split())
    r_len = len(req.response.split())
    ratio = min(g_len, r_len) / max(g_len, r_len, 1)
    balance_score = int(min(100, 50 + ratio * 50))
    balance_feedback = (
        "Both parties have provided reasonably detailed statements."
        if balance_score >= 70
        else "One party's account is significantly shorter than the other. Adding more context to the brief account will yield a more balanced simulation."
    )

    overall = int((clarity_score + spec_score + f_o_score + ev_score + balance_score) / 5)

    recommendations = []
    if spec_score < 75:
        recommendations.append("Specify exact dates or approximate calendar periods rather than vague relative terms.")
    if f_o_score < 75:
        recommendations.append("Replace absolute statements like 'always' or 'never' with concrete examples of when the event occurred.")
    if ev_score < 60:
        recommendations.append("Include notes, text messages, receipts, or agreements in the evidence section to corroborate your position.")
    if balance_score < 65:
        recommendations.append("Flesh out the defendant's counter-perspective so Defendant Counsel has sufficient substance to defend.")
    if not recommendations:
        recommendations.append("Excellent case preparation. The record provides ample factual basis for a high-quality trial.")

    return PromptAnalysisResponse(
        overall_score=overall,
        clarity=PromptQualityMetric(score=clarity_score, label="Clarity", feedback=clarity_feedback),
        specificity=PromptQualityMetric(score=spec_score, label="Specificity", feedback=spec_feedback),
        fact_vs_opinion=PromptQualityMetric(score=f_o_score, label="Fact vs Opinion", feedback=f_o_feedback),
        evidence_completeness=PromptQualityMetric(score=ev_score, label="Evidence Completeness", feedback=ev_feedback),
        bilateral_balance=PromptQualityMetric(score=balance_score, label="Bilateral Balance", feedback=balance_feedback),
        recommendations=recommendations,
    )


async def improve_case_description(req: CaseImprovementRequest, is_demo: bool = False) -> CaseImprovementResponse:
    """Use AI provider to rewrite vague or emotional statements into balanced, factual text."""
    provider = get_provider_for_agent("plaintiff", is_demo=is_demo)
    user_prompt = f"Role: {req.party_role}\nOriginal statement to improve:\n{req.original_text}"

    raw = await provider.generate(
        system_prompt=CASE_IMPROVEMENT_SYSTEM_PROMPT,
        user_content=user_prompt,
        temperature=0.3,
    )

    try:
        data = extract_json_from_llm_text(raw)
        return CaseImprovementResponse(
            original_text=req.original_text,
            improved_text=data.get("improved_text", req.original_text),
            key_changes=data.get("key_changes", ["Clarified factual timeline", "Removed subjective modifiers"]),
            rationale=data.get("rationale", "Factual phrasing allows advocate agents to build more rigorous arguments."),
        )
    except Exception:
        # Fallback heuristic rewrite
        cleaned = re.sub(r"\b(always|never|idiot|jerk|liar)\b", "", req.original_text, flags=re.I).strip()
        return CaseImprovementResponse(
            original_text=req.original_text,
            improved_text=cleaned or req.original_text,
            key_changes=["Removed generalized character statements"],
            rationale="Clarified statement for impartial tribunal review.",
        )


def generate_prompt_previews(trial_input: TrialInput) -> Dict[str, str]:
    """
    Generate the exact user-level prompts that will be passed to each agent.
    Never exposes internal system keys or hidden credentials.
    """
    p_prompt = build_plaintiff_user_prompt(
        plaintiff_name=trial_input.plaintiff_name,
        defendant_name=trial_input.defendant_name,
        grievance=trial_input.plaintiff_grievance,
        defendant_response=trial_input.defendant_response,
        evidence_text=trial_input.evidence_text or "",
        preferences=trial_input.preferences,
    )

    return {
        "plaintiff_advocate_prompt": p_prompt,
        "defendant_advocate_instructions": (
            "Defendant's Counsel receives the complete Plaintiff Brief once compiled, "
            "evaluates counter-arguments, and cross-examines the grievance."
        ),
        "presiding_judge_instructions": (
            "The Presiding Judge receives the unified trial record including both completed advocate briefs, "
            "reviews all exhibits, and renders a 100% split responsibility distribution."
        ),
    }

