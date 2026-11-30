"""Routes for The Prompt Lab interactive experimentation simulator."""

from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    PromptAnalysisRequest,
    PromptAnalysisResponse,
    CaseImprovementRequest,
    CaseImprovementResponse,
    TrialInput,
)
from app.services.prompt_lab import (
    analyze_case_prompt_quality,
    improve_case_description,
    generate_prompt_previews,
)
from app.core.logging import logger

router = APIRouter(prefix="/prompt-lab", tags=["Prompt Lab"])


@router.post("/analyze", response_model=PromptAnalysisResponse)
async def analyze_prompt(request: PromptAnalysisRequest):
    """Analyze quality, clarity, specificity, and evidence balance of dispute descriptions."""
    try:
        return analyze_case_prompt_quality(request)
    except Exception as exc:
        logger.error(f"Prompt analysis failed: {exc}")
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/improve", response_model=CaseImprovementResponse)
async def improve_case(request: CaseImprovementRequest):
    """Rewrite vague or inflammatory text into factual, objective descriptions."""
    try:
        return await improve_case_description(request)
    except Exception as exc:
        logger.error(f"Case improvement failed: {exc}")
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/preview")
async def preview_prompts(trial_input: TrialInput):
    """Generate exact user-level prompts that will be passed to the independent agents."""
    return generate_prompt_previews(trial_input)

