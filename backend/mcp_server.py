"""Official Model Context Protocol (MCP) server for AI COURTROOM.

Exposes:
- Tool: execute_trial
- Resource: courtroom://verdicts/{trial_id}
Supports both STDIO (local IDEs: Claude Desktop, Cursor) and Streamable HTTP.
"""

import asyncio
import json
import os
import sys
from typing import Optional
from mcp.server.mcpserver import MCPServer
from app.models.schemas import TrialInput, TrialPreferences
from app.services.trial_orchestrator import TrialOrchestrator
from app.models.database import async_session_factory, init_db
from app.repositories.trial_repository import TrialRepository
from app.core.logging import logger

mcp = MCPServer("AI Courtroom")


@mcp.tool(
    name="execute_trial",
    description=(
        "Run an interactive dispute simulation using three independently configured AI agents "
        "(Plaintiff Advocate, Defendant Advocate, Presiding Judge) and return a validated non-binding simulated verdict."
    ),
)
async def execute_trial(
    plaintiff_name: str,
    defendant_name: str,
    plaintiff_grievance: str,
    defendant_response: str,
    evidence_text: str = "",
    case_category: str = "Roommate conflict",
    advocate_style: str = "Professional",
) -> str:
    """Execute a complete simulated courtroom trial via the unified trial engine."""
    await init_db()
    async with async_session_factory() as session:
        orchestrator = TrialOrchestrator(db_session=session)
        trial_input = TrialInput(
            plaintiff_name=plaintiff_name,
            defendant_name=defendant_name,
            plaintiff_grievance=plaintiff_grievance,
            defendant_response=defendant_response,
            evidence_text=evidence_text,
            preferences=TrialPreferences(
                case_category=case_category,
                advocate_style=advocate_style,
            ),
        )
        response = await orchestrator.execute_trial(trial_input)
        return json.dumps(response.model_dump(), indent=2)


@mcp.resource("courtroom://verdicts/{trial_id}")
async def get_verdict_resource(trial_id: str) -> str:
    """Read an archived trial verdict by its unique trial ID."""
    await init_db()
    async with async_session_factory() as session:
        repo = TrialRepository(session)
        trial = await repo.get_trial_by_id(trial_id=trial_id, bypass_auth=True)
        if not trial or not trial.verdict:
            return json.dumps({"error": f"Verdict for trial '{trial_id}' not found."})

        verdict_dict = {
            "trial_id": trial.id,
            "status_stamp": trial.verdict.status_stamp,
            "plaintiff_name": trial.plaintiff_name,
            "defendant_name": trial.defendant_name,
            "plaintiff_liability_pct": trial.verdict.plaintiff_liability_pct,
            "defendant_liability_pct": trial.verdict.defendant_liability_pct,
            "identified_fallacies": json.loads(trial.verdict.identified_fallacies_json),
            "formal_charges_rendered": trial.verdict.formal_charges_rendered,
            "judicial_opinion_markdown": trial.verdict.judicial_opinion_markdown,
            "sentencing_and_restitution": json.loads(trial.verdict.sentencing_and_restitution_json),
            "created_at": trial.verdict.created_at.isoformat() + "Z",
        }
        return json.dumps(verdict_dict, indent=2)


if __name__ == "__main__":
    transport = sys.argv[1] if len(sys.argv) > 1 else "stdio"
    if transport == "http":
        import uvicorn
        logger.info("Starting MCP Server on Streamable HTTP transport...")
        app = mcp.streamable_http_app()
        uvicorn.run(app, host="0.0.0.0", port=8001)
    else:
        logger.info("Starting MCP Server on STDIO transport...")
        asyncio.run(mcp.run_stdio_async())

