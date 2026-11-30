"""Central immutable Pydantic session state and validated state transitions."""

from enum import Enum
from typing import Optional, Dict, Any, List
from datetime import datetime, timezone
from pydantic import BaseModel, ConfigDict, Field
from app.models.schemas import (
    PlaintiffBrief,
    DefendantBrief,
    JudgeVerdict,
    TrialPreferences,
)


class TrialStage(str, Enum):
    CASE_SUBMITTED = "CASE_SUBMITTED"
    CASE_VALIDATION = "CASE_VALIDATION"
    PLAINTIFF_ADVOCATE_STARTED = "PLAINTIFF_ADVOCATE_STARTED"
    PLAINTIFF_ADVOCATE_COMPLETED = "PLAINTIFF_ADVOCATE_COMPLETED"
    DEFENDANT_ADVOCATE_STARTED = "DEFENDANT_ADVOCATE_STARTED"
    DEFENDANT_ADVOCATE_COMPLETED = "DEFENDANT_ADVOCATE_COMPLETED"
    JUDGE_STARTED = "JUDGE_STARTED"
    JUDGE_COMPLETED = "JUDGE_COMPLETED"
    VERDICT_VALIDATION = "VERDICT_VALIDATION"
    DATABASE_ARCHIVING = "DATABASE_ARCHIVING"
    TRIAL_COMPLETED = "TRIAL_COMPLETED"
    TRIAL_FAILED = "TRIAL_FAILED"


# Valid sequential state transitions
ALLOWED_TRANSITIONS: Dict[TrialStage, List[TrialStage]] = {
    TrialStage.CASE_SUBMITTED: [TrialStage.CASE_VALIDATION, TrialStage.TRIAL_FAILED],
    TrialStage.CASE_VALIDATION: [TrialStage.PLAINTIFF_ADVOCATE_STARTED, TrialStage.TRIAL_FAILED],
    TrialStage.PLAINTIFF_ADVOCATE_STARTED: [TrialStage.PLAINTIFF_ADVOCATE_COMPLETED, TrialStage.TRIAL_FAILED],
    TrialStage.PLAINTIFF_ADVOCATE_COMPLETED: [TrialStage.DEFENDANT_ADVOCATE_STARTED, TrialStage.TRIAL_FAILED],
    TrialStage.DEFENDANT_ADVOCATE_STARTED: [TrialStage.DEFENDANT_ADVOCATE_COMPLETED, TrialStage.TRIAL_FAILED],
    TrialStage.DEFENDANT_ADVOCATE_COMPLETED: [TrialStage.JUDGE_STARTED, TrialStage.TRIAL_FAILED],
    TrialStage.JUDGE_STARTED: [TrialStage.JUDGE_COMPLETED, TrialStage.TRIAL_FAILED],
    TrialStage.JUDGE_COMPLETED: [TrialStage.VERDICT_VALIDATION, TrialStage.TRIAL_FAILED],
    TrialStage.VERDICT_VALIDATION: [TrialStage.DATABASE_ARCHIVING, TrialStage.TRIAL_FAILED],
    TrialStage.DATABASE_ARCHIVING: [TrialStage.TRIAL_COMPLETED, TrialStage.TRIAL_FAILED],
    TrialStage.TRIAL_COMPLETED: [],
    TrialStage.TRIAL_FAILED: [],
}


class ImmutableTrialSessionState(BaseModel):
    """
    Central immutable session state.
    Enforces ConfigDict(frozen=True, extra="forbid") and strict sequential transition verification.
    """
    model_config = ConfigDict(frozen=True, extra="forbid")

    # Mandatory fields
    trial_id: str
    plaintiff_name: str
    defendant_name: str
    plaintiff_grievance: str
    defendant_response: str
    evidence_text: str
    created_at: str
    current_stage: TrialStage

    # Preferences and optional inputs
    case_category: Optional[str] = None
    preferred_resolution: Optional[str] = None
    language: str = "en"
    output_detail: Optional[str] = None
    advocate_presentation_style: Optional[str] = None
    additional_user_context: Optional[str] = None
    is_demo: bool = False

    # Agent outputs accumulated across transitions
    plaintiff_brief: Optional[PlaintiffBrief] = None
    defendant_brief: Optional[DefendantBrief] = None
    verdict: Optional[JudgeVerdict] = None

    # Execution telemetry
    execution_metadata: Dict[str, Any] = Field(default_factory=dict)
    stage_timestamps: Dict[str, str] = Field(default_factory=dict)
    error_message: Optional[str] = None

    def transition_to(
        self,
        next_stage: TrialStage,
        **updates: Any,
    ) -> "ImmutableTrialSessionState":
        """
        Produce a new immutable state instance after verifying validity of the state transition.
        """
        allowed = ALLOWED_TRANSITIONS.get(self.current_stage, [])
        if next_stage not in allowed:
            raise ValueError(
                f"Invalid state transition: Cannot transition from {self.current_stage.value} "
                f"to {next_stage.value}. Allowed transitions: {[s.value for s in allowed]}"
            )

        # Enforce prerequisite agent results
        if next_stage == TrialStage.DEFENDANT_ADVOCATE_STARTED and not self.plaintiff_brief and "plaintiff_brief" not in updates:
            raise ValueError("Defendant advocate cannot start before plaintiff brief is completed.")

        if next_stage == TrialStage.JUDGE_STARTED:
            has_plaintiff = self.plaintiff_brief or "plaintiff_brief" in updates
            has_defendant = self.defendant_brief or "defendant_brief" in updates
            if not (has_plaintiff and has_defendant):
                raise ValueError("Presiding judge cannot start before both plaintiff and defendant briefs are available.")

        # Copy existing fields and apply updates
        data = self.model_dump()
        data["current_stage"] = next_stage
        
        # Track timestamp of transition
        iso_now = datetime.now(timezone.utc).isoformat()
        new_timestamps = dict(self.stage_timestamps)
        new_timestamps[next_stage.value] = iso_now
        data["stage_timestamps"] = new_timestamps

        for key, val in updates.items():
            data[key] = val

        return ImmutableTrialSessionState(**data)
