"""Tests for immutable session state and validated state transitions."""

import pytest
from app.models.session_state import ImmutableTrialSessionState, TrialStage
from app.models.schemas import PlaintiffBrief, DefendantBrief


def test_session_state_is_frozen():
    state = ImmutableTrialSessionState(
        trial_id="TR-TEST-1",
        plaintiff_name="Alice",
        defendant_name="Bob",
        plaintiff_grievance="Bob owes rent",
        defendant_response="I paid my share",
        evidence_text="Bank receipts",
        created_at="2026-11-11T12:00:00Z",
        current_stage=TrialStage.CASE_SUBMITTED,
    )

    with pytest.raises(Exception):
        state.current_stage = TrialStage.CASE_VALIDATION  # type: ignore


def test_valid_state_transitions():
    state = ImmutableTrialSessionState(
        trial_id="TR-TEST-1",
        plaintiff_name="Alice",
        defendant_name="Bob",
        plaintiff_grievance="Bob owes rent",
        defendant_response="I paid my share",
        evidence_text="Bank receipts",
        created_at="2026-11-11T12:00:00Z",
        current_stage=TrialStage.CASE_SUBMITTED,
    )

    # Valid step
    s2 = state.transition_to(TrialStage.CASE_VALIDATION)
    assert s2.current_stage == TrialStage.CASE_VALIDATION
    assert state.current_stage == TrialStage.CASE_SUBMITTED  # Original state unchanged

    # Invalid jump: Cannot jump directly from CASE_VALIDATION to JUDGE_STARTED
    with pytest.raises(ValueError, match="Invalid state transition"):
        s2.transition_to(TrialStage.JUDGE_STARTED)


def test_defendant_cannot_start_before_plaintiff_brief():
    state = ImmutableTrialSessionState(
        trial_id="TR-TEST-1",
        plaintiff_name="Alice",
        defendant_name="Bob",
        plaintiff_grievance="Bob owes rent",
        defendant_response="I paid my share",
        evidence_text="",
        created_at="2026-11-11T12:00:00Z",
        current_stage=TrialStage.PLAINTIFF_ADVOCATE_COMPLETED,
        plaintiff_brief=None,  # Missing brief
    )

    with pytest.raises(ValueError, match="Defendant advocate cannot start before plaintiff brief"):
        state.transition_to(TrialStage.DEFENDANT_ADVOCATE_STARTED)

