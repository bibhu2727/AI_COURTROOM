"""User trial history route with owner-token authorization scope."""

import json
from typing import Optional, List
from fastapi import APIRouter, Depends, Header, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.database import get_db
from app.repositories.trial_repository import TrialRepository

router = APIRouter(prefix="/history", tags=["History"])


@router.get("")
async def get_trial_history(
    x_owner_token: Optional[str] = Header(None, alias="X-Trial-Owner-Token"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    """
    Return archived trials matching the requesting user's anonymous ownership token,
    plus accessible demo trials. Never publicly exposes private trials without the token.
    """
    repo = TrialRepository(db)
    trials = await repo.list_user_history(owner_token=x_owner_token, limit=limit, offset=offset)

    items = []
    for t in trials:
        v_info = None
        if t.verdict:
            v_info = {
                "plaintiff_liability_pct": t.verdict.plaintiff_liability_pct,
                "defendant_liability_pct": t.verdict.defendant_liability_pct,
                "status_stamp": t.verdict.status_stamp,
                "charges": t.verdict.formal_charges_rendered,
            }

        items.append({
            "trial_id": t.id,
            "created_at": t.created_at.isoformat() + "Z",
            "plaintiff_name": t.plaintiff_name,
            "defendant_name": t.defendant_name,
            "case_category": t.case_category,
            "status": t.status,
            "is_demo": t.is_demo,
            "verdict": v_info,
        })

    return {"trials": items, "count": len(items)}

