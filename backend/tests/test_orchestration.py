"""Tests for trial orchestration service, sequential events, and database persistence."""

import pytest
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.models.entities import Base
from app.models.schemas import TrialInput, TrialPreferences
from app.services.trial_orchestrator import TrialOrchestrator
from app.repositories.trial_repository import TrialRepository
from app.core.exceptions import SafetyViolationException


@pytest.fixture
async def test_db():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    session_factory = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    async with session_factory() as session:
        yield session
    await engine.dispose()


@pytest.mark.asyncio
async def test_full_trial_orchestration_and_events(test_db):
    trial_input = TrialInput(
        plaintiff_name="Taylor",
        defendant_name="Jordan",
        plaintiff_grievance="Jordan borrowed my DSLR camera and returned it with a cracked lens, refusing to pay repair costs.",
        defendant_response="The lens cap was already loose, and the crack was a pre-existing hairline fracture.",
        evidence_text="Photo timestamps taken prior to loan showing pristine condition, plus repair estimate of $250.",
        preferences=TrialPreferences(
            case_category="Borrowed property",
            advocate_style="Professional",
            judicial_style="Detailed analysis",
            trial_depth="Standard Trial",
        ),
    )

    events_recorded = []

    async def event_callback(event_name: str, data: dict):
        events_recorded.append((event_name, data["stage"]))

    orchestrator = TrialOrchestrator(db_session=test_db)
    response = await orchestrator.execute_trial(
        trial_input=trial_input,
        event_callback=event_callback,
    )

    # Verify response structure
    assert response.status == "COMPLETED"
    assert response.plaintiff_name == "Taylor"
    assert response.defendant_name == "Jordan"
    assert response.plaintiff_brief is not None
    assert response.defendant_brief is not None
    assert response.verdict is not None
    assert response.verdict.plaintiff_liability_pct + response.verdict.defendant_liability_pct == 100

    # Verify event sequence
    event_names = [e[0] for e in events_recorded]
    assert "trial_started" in event_names
    assert "case_validated" in event_names
    assert "plaintiff_started" in event_names
    assert "plaintiff_completed" in event_names
    assert "defendant_started" in event_names
    assert "defendant_completed" in event_names
    assert "judge_started" in event_names
    assert "judge_completed" in event_names
    assert "verdict_validated" in event_names
    assert "trial_archived" in event_names
    assert "trial_completed" in event_names

    # Verify DB archiving
    repo = TrialRepository(test_db)
    saved = await repo.get_trial_by_id(response.trial_id, owner_token=response.owner_token)
    assert saved is not None
    assert saved.verdict is not None
    assert saved.verdict.plaintiff_liability_pct == response.verdict.plaintiff_liability_pct


@pytest.mark.asyncio
async def test_safety_screening_blocks_violence(test_db):
    unsafe_input = TrialInput(
        plaintiff_name="Party A",
        defendant_name="Party B",
        plaintiff_grievance="Party B committed physical assault and domestic violence against me.",
        defendant_response="I deny it.",
        evidence_text="",
    )

    orchestrator = TrialOrchestrator(db_session=test_db)
    with pytest.raises(SafetyViolationException):
        await orchestrator.execute_trial(unsafe_input)

