"""FastAPI routes for executing and streaming AI trials, retrieving records, and deletion."""

import asyncio
import json
from typing import Optional
from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from sse_starlette.sse import EventSourceResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.database import get_db
from app.models.schemas import TrialInput, TrialExecuteResponse
from app.services.trial_orchestrator import TrialOrchestrator
from app.repositories.trial_repository import TrialRepository
from app.core.exceptions import SafetyViolationException, AICourtroomException
from app.core.logging import logger

router = APIRouter(prefix="/trials", tags=["Trials"])


@router.post("/execute", response_model=TrialExecuteResponse)
async def execute_trial_sync(
    trial_input: TrialInput,
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
    db: AsyncSession = Depends(get_db),
):
    """Synchronous trial execution returning the complete Pydantic-validated verdict and briefs."""
    orchestrator = TrialOrchestrator(db_session=db)
    try:
        response = await orchestrator.execute_trial(
            trial_input=trial_input,
            owner_token=x_owner_token,
        )
        return response
    except SafetyViolationException as sve:
        raise HTTPException(
            status_code=422,
            detail={"error": "SAFETY_INTERVENTION", "message": sve.message, "category": sve.safety_category},
        )
    except Exception as exc:
        logger.error(f"Trial execution error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/stream")
async def stream_trial_execution(
    trial_input: TrialInput,
    request: Request,
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
):
    """
    Server-Sent Events (SSE) streaming execution returning genuine sequential trial-stage events.
    Both streaming and synchronous routes use the identical TrialOrchestrator service.
    """
    from app.models.database import async_session_factory
    event_queue: asyncio.Queue = asyncio.Queue()

    async def event_callback(event_name: str, payload: dict):
        await event_queue.put({"event": event_name, "data": json.dumps(payload)})

    async def runner():
        try:
            async with async_session_factory() as stream_db:
                orchestrator = TrialOrchestrator(db_session=stream_db)
                await orchestrator.execute_trial(
                    trial_input=trial_input,
                    owner_token=x_owner_token,
                    event_callback=event_callback,
                )
        except SafetyViolationException as sve:
            await event_queue.put({
                "event": "trial_failed",
                "data": json.dumps({
                    "error": "SAFETY_INTERVENTION",
                    "message": sve.message,
                    "category": sve.safety_category,
                }),
            })
        except Exception as exc:
            logger.error(f"Trial streaming orchestrator error: {exc}", exc_info=True)
            await event_queue.put({
                "event": "trial_failed",
                "data": json.dumps({"error": "EXECUTION_ERROR", "message": str(exc)}),
            })
        finally:
            await event_queue.put(None)  # Sentinel to close generator

    async def event_generator():
        # Start background task to run trial orchestration
        task = asyncio.create_task(runner())
        while True:
            if await request.is_disconnected():
                logger.info("Client disconnected from trial stream.")
                task.cancel()
                break

            item = await event_queue.get()
            if item is None:
                break
            yield item

    return EventSourceResponse(event_generator())


@router.get("/{trial_id}")
async def get_trial_details(
    trial_id: str,
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve full trial details if user is authorized or trial is a public demo."""
    repo = TrialRepository(db)
    trial = await repo.get_trial_by_id(trial_id=trial_id, owner_token=x_owner_token)
    if not trial:
        raise HTTPException(status_code=404, detail="Trial not found or access denied.")

    # Reconstruct data
    p_brief = None
    d_brief = None
    for ex in trial.executions:
        if ex.agent_role == "plaintiff_advocate":
            p_brief = json.loads(ex.brief_data)
        elif ex.agent_role == "defendant_advocate":
            d_brief = json.loads(ex.brief_data)

    verdict_data = None
    if trial.verdict:
        verdict_data = {
            "plaintiff_liability_pct": trial.verdict.plaintiff_liability_pct,
            "defendant_liability_pct": trial.verdict.defendant_liability_pct,
            "identified_fallacies": json.loads(trial.verdict.identified_fallacies_json),
            "formal_charges_rendered": trial.verdict.formal_charges_rendered,
            "judicial_opinion_markdown": trial.verdict.judicial_opinion_markdown,
            "sentencing_and_restitution": json.loads(trial.verdict.sentencing_and_restitution_json),
            "status_stamp": trial.verdict.status_stamp,
        }

    pref_data = {
        "case_category": trial.case_category,
        "advocate_style": trial.preference.advocate_style if trial.preference else "Professional",
        "judicial_style": trial.preference.judicial_style if trial.preference else "Detailed analysis",
        "trial_depth": trial.preference.trial_depth if trial.preference else "Standard Trial",
        "evidence_options": trial.preference.evidence_options if trial.preference else "",
        "output_preferences": trial.preference.output_preferences if trial.preference else "",
    }

    return {
        "trial_id": trial.id,
        "status": trial.status,
        "created_at": trial.created_at.isoformat() + "Z",
        "completed_at": trial.completed_at.isoformat() + "Z" if trial.completed_at else None,
        "plaintiff_name": trial.plaintiff_name,
        "defendant_name": trial.defendant_name,
        "plaintiff_grievance": trial.plaintiff_grievance,
        "defendant_response": trial.defendant_response,
        "evidence_text": trial.evidence_text,
        "is_demo": trial.is_demo,
        "preferences": pref_data,
        "plaintiff_brief": p_brief,
        "defendant_brief": d_brief,
        "verdict": verdict_data,
    }


@router.get("/{trial_id}/verdict")
async def get_trial_verdict_only(
    trial_id: str,
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve only the structured verdict for a trial."""
    trial_res = await get_trial_details(trial_id, x_owner_token=x_owner_token, db=db)
    if not trial_res.get("verdict"):
        raise HTTPException(status_code=404, detail="Verdict not yet rendered or trial unavailable.")
    return trial_res["verdict"]


@router.delete("/{trial_id}")
async def delete_trial_record(
    trial_id: str,
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
    db: AsyncSession = Depends(get_db),
):
    """Allow user to permanently delete their trial record in compliance with data privacy."""
    repo = TrialRepository(db)
    success = await repo.delete_trial(trial_id=trial_id, owner_token=x_owner_token)
    if not success:
        raise HTTPException(status_code=404, detail="Trial not found or unauthorized to delete.")
    return {"status": "DELETED", "trial_id": trial_id}

