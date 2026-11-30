"""Tests for MCP server tools and resources."""

import pytest
import json
from mcp_server import execute_trial, get_verdict_resource
from app.models.database import init_db


@pytest.fixture(autouse=True)
async def setup_db():
    await init_db()


@pytest.mark.asyncio
async def test_mcp_execute_trial_tool():
    result_json = await execute_trial(
        plaintiff_name="Sarah",
        defendant_name="David",
        plaintiff_grievance="David failed to contribute his half of the security deposit return.",
        defendant_response="The landlord withheld deductions specifically due to Sarah's pet damage.",
        evidence_text="Landlord move-out inspection itemization.",
    )
    data = json.loads(result_json)
    assert "trial_id" in data
    assert data["status"] == "COMPLETED"
    assert data["verdict"]["plaintiff_liability_pct"] + data["verdict"]["defendant_liability_pct"] == 100

    # Test MCP resource reading the saved verdict
    trial_id = data["trial_id"]
    resource_json = await get_verdict_resource(trial_id)
    res_data = json.loads(resource_json)
    assert res_data["trial_id"] == trial_id
    assert res_data["plaintiff_liability_pct"] == data["verdict"]["plaintiff_liability_pct"]

