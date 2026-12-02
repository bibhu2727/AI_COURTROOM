"""Async SQLAlchemy repository for storing, retrieving, and managing trials."""

import hashlib
import json
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy import select, desc, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.entities import (
    TrialEntity,
    AgentExecutionEntity,
    VerdictEntity,
    PreferenceEntity,
)
from app.models.schemas import (
    TrialInput,
    PlaintiffBrief,
    DefendantBrief,
    JudgeVerdict,
)


def _hash_token(token: Optional[str]) -> Optional[str]:
    if not token:
        return None
    return hashlib.sha256(token.encode()).hexdigest()


class TrialRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_trial_record(
        self,
        trial_id: str,
        trial_input: TrialInput,
        plaintiff_brief: PlaintiffBrief,
        defendant_brief: DefendantBrief,
        verdict: JudgeVerdict,
        executions_info: List[Dict[str, Any]],
        owner_token: Optional[str] = None,
    ) -> TrialEntity:
        """Persist completed trial, agent executions, verdict, and preferences in a single transaction."""
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        token_hash = _hash_token(owner_token)

        trial = TrialEntity(
            id=trial_id,
            owner_token_hash=token_hash,
            plaintiff_name=trial_input.plaintiff_name,
            defendant_name=trial_input.defendant_name,
            plaintiff_grievance=trial_input.plaintiff_grievance,
            defendant_response=trial_input.defendant_response,
            evidence_text=trial_input.evidence_text or "",
            case_category=trial_input.preferences.case_category,
            approximate_date=trial_input.approximate_date,
            desired_resolution=trial_input.desired_resolution,
            status="COMPLETED",
            is_demo=trial_input.is_demo,
            created_at=now,
            completed_at=now,
        )
        self.session.add(trial)

        # Preferences
        pref = PreferenceEntity(
            trial_id=trial_id,
            case_category=trial_input.preferences.case_category,
            advocate_style=trial_input.preferences.advocate_style,
            judicial_style=trial_input.preferences.judicial_style,
            trial_depth=trial_input.preferences.trial_depth,
            evidence_options=trial_input.preferences.evidence_options,
            output_preferences=trial_input.preferences.output_preferences,
        )
        self.session.add(pref)

        # Agent executions
        for ex in executions_info:
            execution = AgentExecutionEntity(
                trial_id=trial_id,
                agent_role=ex["role"],
                provider_name=ex["provider"],
                model_name=ex["model"],
                brief_data=json.dumps(ex["data"]),
                duration_ms=ex.get("duration_ms", 0),
                created_at=now,
            )
            self.session.add(execution)

        # Status stamp determination
        p_pct = verdict.plaintiff_liability_pct
        d_pct = verdict.defendant_liability_pct
        if abs(p_pct - d_pct) <= 15:
            stamp = "SHARED RESPONSIBILITY"
        elif d_pct > p_pct:
            stamp = "PRIMARY RESPONSIBILITY (DEFENDANT)"
        elif p_pct > d_pct:
            stamp = "PRIMARY RESPONSIBILITY (PLAINTIFF)"
        else:
            stamp = "MEDIATION RECOMMENDED"

        # Verdict
        verdict_entity = VerdictEntity(
            trial_id=trial_id,
            plaintiff_liability_pct=verdict.plaintiff_liability_pct,
            defendant_liability_pct=verdict.defendant_liability_pct,
            identified_fallacies_json=json.dumps(verdict.identified_fallacies),
            formal_charges_rendered=verdict.formal_charges_rendered,
            judicial_opinion_markdown=verdict.judicial_opinion_markdown,
            sentencing_and_restitution_json=json.dumps(verdict.sentencing_and_restitution),
            status_stamp=stamp,
            created_at=now,
        )
        self.session.add(verdict_entity)

        await self.session.commit()
        await self.session.refresh(trial)
        return trial

    async def get_trial_by_id(
        self,
        trial_id: str,
        owner_token: Optional[str] = None,
        bypass_auth: bool = False,
    ) -> Optional[TrialEntity]:
        stmt = (
            select(TrialEntity)
            .where(TrialEntity.id == trial_id)
            .options(
                selectinload(TrialEntity.executions),
                selectinload(TrialEntity.verdict),
                selectinload(TrialEntity.preference),
            )
        )
        result = await self.session.execute(stmt)
        trial = result.scalar_one_or_none()
        if not trial:
            return None

        # Verify ownership token if set on the record and not public demo/bypassed
        if not bypass_auth and not trial.is_demo and trial.owner_token_hash:
            if not owner_token or _hash_token(owner_token) != trial.owner_token_hash:
                # Return limited preview or None
                return None

        return trial

    async def list_user_history(
        self,
        owner_token: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> List[TrialEntity]:
        stmt = select(TrialEntity).options(
            selectinload(TrialEntity.verdict),
            selectinload(TrialEntity.preference),
        )
        if owner_token:
            token_hash = _hash_token(owner_token)
            stmt = stmt.where(
                (TrialEntity.owner_token_hash == token_hash) | (TrialEntity.is_demo == True)
            )
        else:
            # If no token provided, show public demos only
            stmt = stmt.where(TrialEntity.is_demo == True)

        stmt = stmt.order_by(desc(TrialEntity.created_at)).limit(limit).offset(offset)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def delete_trial(self, trial_id: str, owner_token: Optional[str]) -> bool:
        trial = await self.get_trial_by_id(trial_id, owner_token=owner_token, bypass_auth=False)
        if not trial:
            return False
        await self.session.delete(trial)
        await self.session.commit()
        return True
