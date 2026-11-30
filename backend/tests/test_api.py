"""Tests for FastAPI HTTP endpoints."""

import pytest
from httpx import AsyncClient, ASGITransport
from main import app
from app.models.database import init_db


@pytest.fixture(autouse=True)
async def setup_db():
    await init_db()


@pytest.mark.asyncio
async def test_health_and_system_status():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.get("/api/v1/health")
        assert resp.status_code == 200
        assert resp.json()["status"] == "healthy"

        status_resp = await ac.get("/api/v1/system/status")
        assert status_resp.status_code == 200
        data = status_resp.json()
        assert "agents" in data
        assert len(data["agents"]) == 3
        # Ensure API keys are NOT exposed
        for ag in data["agents"]:
            assert "api_key" not in ag


@pytest.mark.asyncio
async def test_sync_trial_execution_endpoint():
    payload = {
        "plaintiff_name": "Maya",
        "defendant_name": "Liam",
        "plaintiff_grievance": "Liam lost my rare book that I loaned him for a semester class.",
        "defendant_response": "I misplaced it during a dorm relocation, but offered to buy an identical edition.",
        "evidence_text": "Receipt from 2021 showing purchase value of $120.",
        "preferences": {
            "case_category": "Borrowed property",
            "advocate_style": "Professional",
            "judicial_style": "Detailed analysis",
            "trial_depth": "Standard Trial",
        },
    }

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post("/api/v1/trial/execute", json=payload)
        assert resp.status_code == 200
        data = resp.json()
        assert data["trial_id"].startswith("TR-")
        assert data["verdict"]["plaintiff_liability_pct"] + data["verdict"]["defendant_liability_pct"] == 100
        assert "owner_token" in data

        # Test retrieving the verdict using the trial ID
        trial_id = data["trial_id"]
        token = data["owner_token"]
        v_resp = await ac.get(f"/api/v1/trials/{trial_id}/verdict", headers={"X-Trial-Owner-Token": token})
        assert v_resp.status_code == 200
        assert v_resp.json()["plaintiff_liability_pct"] == data["verdict"]["plaintiff_liability_pct"]


@pytest.mark.asyncio
async def test_prompt_lab_analyzer_endpoint():
    payload = {
        "grievance": "He always takes my food from the fridge and never replaces anything ever!",
        "response": "I only took milk once and replaced it two days later.",
        "evidence": "Fridge photo with label.",
    }
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        resp = await ac.post("/api/v1/prompt-lab/analyze", json=payload)
        assert resp.status_code == 200
        data = resp.json()
        assert "overall_score" in data
        assert "recommendations" in data
        assert len(data["recommendations"]) > 0

