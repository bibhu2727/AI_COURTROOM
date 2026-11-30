# AI COURTROOM
> **Three AI Minds. Two Sides. One Verdict.**

AI COURTROOM is an elite, consumer-facing multi-agent artificial intelligence dispute simulation platform. It allows two parties to submit opposing perspectives regarding an interpersonal disagreement and witness a digital simulated courtroom proceeding orchestrated across **three independent AI models**:

- **AI 01 — The Plaintiff's Counsel (Crimson):** Strongly represents the complainant in a partisan capacity.
- **AI 02 — The Defendant's Counsel (Muted Blue):** Cross-examines the plaintiff's brief, exposes assumptions, and defends the opposing party.
- **AI 03 — The Presiding Judge (Brass / Gold):** Independently evaluates the unified trial record, flags rhetorical fallacies, and delivers a balanced 100% split simulated responsibility verdict with a voluntary restorative action plan.

---

## 🏛️ System Architecture

AI COURTROOM strictly enforces separate agent execution boundaries using an **immutable Pydantic v2 session state** graph. Agents do not share a single prompt or collapse into an average consensus; each agent executes independently in sequence.

```
+---------------------------------------------------------------------------------+
|                               AI COURTROOM PIPELINE                             |
+---------------------------------------------------------------------------------+

                      [ User Intake: Case Grievance & Exhibits ]
                                         |
                                         v
                      [ Pydantic Session State: CASE_SUBMITTED ]
                                         |
                                         v
                      [ Safety Screening & Input Sanitization ]
                                         |
                                         v
   +---------------------------------------------------------------------------+
   | AGENT 01: PLAINTIFF ADVOCATE (Crimson • gpt-4o)                           |
   | Reads: Grievance, Defendant response, Evidence                            |
   | Produces: PlaintiffBrief (case_summary, key_arguments, closing_argument)  |
   +---------------------------------------------------------------------------+
                                         |
                                         v
   +---------------------------------------------------------------------------+
   | AGENT 02: DEFENDANT ADVOCATE (Muted Blue • claude-3-5-sonnet)              |
   | Reads: Original record AND full Agent 01 PlaintiffBrief                   |
   | Produces: DefendantBrief (defense_summary, counter_arguments, closing)    |
   +---------------------------------------------------------------------------+
                                         |
                                         v
   +---------------------------------------------------------------------------+
   | AGENT 03: PRESIDING JUDGE (Brass/Gold • gemini-1.5-pro)                   |
   | Reads: Complete Unified Trial Record (Brief 01 + Brief 02 + Exhibits)     |
   | Deliberates: Proportionality, factual consistency, fallacy detection      |
   | Validates: Exact 6-Field JudgeVerdict Schema (Sum of percentages = 100%)  |
   +---------------------------------------------------------------------------+
                                         |
                                         v
   +---------------------------------------------------------------------------+
   | ASYNC DATABASE PERSISTENCE & REAL-TIME SSE BROADCAST                      |
   | • Streamed to Next.js Courtroom Canvas via Server-Sent Events (SSE)       |
   | • Persisted in SQLite / PostgreSQL via Async SQLAlchemy 2.x               |
   | • Accessible via Model Context Protocol (MCP) Tools & Resources           |
   +---------------------------------------------------------------------------+
```

---

## 🚀 Key Features

1. **Three Independent Model Configurations**
   - Independent model IDs, providers, system prompts, and temperature controls for Plaintiff Counsel, Defendant Counsel, and Presiding Judge.
   - Provider abstraction supporting **OpenAI**, **Anthropic**, **Google Gemini**, and **OpenAI-Compatible** APIs (Groq, OpenRouter, Ollama, etc.), with a deterministic high-fidelity mock provider for zero-configuration testing.
   - Administrator duplicate model detection warning.

2. **Immutable State Machine & Strict Validation**
   - Central Pydantic v2 session state with `ConfigDict(frozen=True, extra="forbid")`.
   - Mandatory sequential state graph enforcement: Defendant cannot execute before Plaintiff brief is filed; Judge cannot deliberate before both briefs exist.
   - Strict 6-field verdict schema with automated percentage sum validation ($P + D = 100\%$) and self-healing recovery.

3. **Live AI Courtroom Experience (`/trial/[trialId]/courtroom`)**
   - Three animated agent panels (Crimson / Gold / Muted Blue).
   - Real-time Server-Sent Events (SSE) streaming with genuine stage transitions (`plaintiff_started`, `defendant_completed`, `judge_started`, etc.).
   - Visual scanning lines, active typing pulses, thinking indicators, and gavel animations.

4. **The Prompt Lab (`/prompt-lab`)**
   - Two-column interactive prompt experimentation suite.
   - 7 pre-built sample scenarios (unpaid rent, damaged camera, university capstone friction, neighbor noise, freelance scope creep, etc.).
   - **Prompt Quality Analyzer:** Evaluates clarity, specificity, fact vs. opinion separation, evidence completeness, and bilateral balance.
   - **Case Description Improver:** AI rewriter transforming inflammatory or vague statements into objective, factual descriptions with visual diff rationale.
   - **What-If Counterfactual Simulator:** Tweak a single fact and simulate the shift in responsibility allocation side-by-side.

5. **Final Judicial Verdict Experience (`/trial/[trialId]/verdict`)**
   - 100% split responsibility visualization bar.
   - Formal mock judicial findings and identified rhetorical fallacies.
   - Sanitized, safe Markdown judicial opinion rendering.
   - Interactive Restorative Action Plan with voluntary completion checklist.
   - Action buttons: Download Report, Print-optimized Verdict, Copy Summary, Share Redacted Card (auto-redacting parties to `[Party A]` and `[Party B]`).

6. **Model Context Protocol (MCP) Server (`backend/mcp_server.py`)**
   - Tool: `execute_trial` (runs the three-agent trial engine).
   - Resource: `courtroom://verdicts/{trial_id}` (reads structured verdict JSON).
   - Transports: STDIO (Claude Desktop, Cursor) and Streamable HTTP.

7. **Safety Guardrails & Responsible Legal Disclaimers**
   - Pre-execution screening rejecting emergencies, violence, domestic abuse, self-harm, child safety, or serious criminal allegations.
   - Prominent mandatory simulation disclosures establishing that outputs are non-binding, educational, and not legal advice.

---

## 🛠️ Tech Stack

- **Backend:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.x Async, aiosqlite / asyncpg, Tenacity, HTTPX, sse-starlette, Official Python MCP SDK 2.x, Pytest-asyncio, uv.
- **Frontend:** Next.js 14 (App Router), React 18, Strict TypeScript, Tailwind CSS, Framer Motion, Lucide React, React Markdown, Remark GFM, Sonner.
- **Database:** SQLite async (default development zero-config) or PostgreSQL 16 (production).
- **Deployment:** Docker, Docker Compose, Multi-stage Dockerfiles.

---

## 📦 Directory Structure

```
.
├── docker-compose.yml              # Container orchestration (DB, Backend, Frontend)
├── .env.example                    # Environment configuration template
├── README.md                       # Comprehensive documentation
├── backend/
│   ├── app/
│   │   ├── agents/                 # Prompts, Plaintiff, Defendant, Judge execution
│   │   ├── api/routes/             # REST & SSE streaming routes (/trials, /history, /health, /prompt-lab)
│   │   ├── core/                   # Config, sanitized logging, custom exceptions, security screening
│   │   ├── models/                 # Schemas, immutable session state, SQLAlchemy entities, database
│   │   ├── providers/              # OpenAI, Anthropic, Gemini, Compatible, and Mock providers
│   │   ├── repositories/           # TrialRepository with private token authorization
│   │   ├── services/               # TrialOrchestrator, Prompt Lab heuristics, Case Improver
│   │   └── utils/                  # JSON recovery parser, evidence sanitization
│   ├── tests/                      # Automated test suite (14 passing tests)
│   ├── main.py                     # FastAPI application entry point
│   ├── mcp_server.py               # Official Model Context Protocol (MCP) server
│   ├── pyproject.toml              # uv Python project configuration
│   └── Dockerfile                  # Multi-stage non-root Python container
└── frontend/
    ├── app/                        # Next.js 14 App Router routes (17 pages)
    │   ├── page.tsx                # Cinematic Landing Page
    │   ├── dashboard/              # User Dashboard
    │   ├── trial/new/              # 4-stage filing wizard (plaintiff, defendant, evidence, review)
    │   ├── trial/[trialId]/        # Live courtroom, verdict, arguments battle, resolution plan
    │   ├── history/                # Private archived trials list
    │   ├── prompt-lab/             # Interactive Prompt Lab simulator
    │   ├── how-it-works/           # Architecture & lifecycle guide
    │   ├── settings/               # System status & provider diagnostics
    │   └── disclaimer, privacy, terms # Mandatory disclosures & policies
    ├── components/                 # Reusable UI components & layouts
    ├── lib/                        # API client, types, storage, demo scenarios, utils
    ├── tailwind.config.ts          # Custom design system tokens
    ├── package.json
    └── Dockerfile                  # Optimized production Next.js container
```

---

## ⚡ Quickstart Guide

### Prerequisites
- Python 3.11+ and `uv`
- Node.js 18+ and `npm`

### 1. Backend Setup
```bash
cd backend

# Install dependencies using uv
uv sync

# Run automated tests
uv run pytest -v

# Start FastAPI development server
uv run uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now accessible at `http://127.0.0.1:8000` with interactive Swagger docs at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## ⚙️ Model & Provider Configuration

Configure the three independent models via environment variables in `.env` or `backend/.env`:

```env
# Agent 01: Plaintiff Advocate (Crimson)
PLAINTIFF_PROVIDER=openai
PLAINTIFF_MODEL=gpt-4o
PLAINTIFF_API_KEY=sk-proj-...

# Agent 02: Defendant Advocate (Muted Blue)
DEFENDANT_PROVIDER=anthropic
DEFENDANT_MODEL=claude-3-5-sonnet-20241022
DEFENDANT_API_KEY=sk-ant-...

# Agent 03: Presiding Judge (Brass / Gold)
JUDGE_PROVIDER=gemini
JUDGE_MODEL=gemini-1.5-pro
JUDGE_API_KEY=AIzaSy...
```

*Note: In development mode (`DEV_MODE=true`), leaving keys empty automatically utilizes the deterministic mock provider for instant testing without API costs.*

---

## 🔌 Model Context Protocol (MCP) Setup

AI COURTROOM includes an official MCP server enabling external AI clients (Claude Desktop, Cursor) to run trials and inspect verdicts.

### 1. Claude Desktop Configuration
Add the server to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ai-courtroom": {
      "command": "uv",
      "args": [
        "--directory",
        "C:\\Users\\bibhu\\Downloads\\AI COURTROOM\\backend",
        "run",
        "python",
        "mcp_server.py",
        "stdio"
      ]
    }
  }
}
```

### 2. Streamable HTTP Transport
Run the MCP server over HTTP for remote or authenticated access:
```bash
cd backend
uv run python mcp_server.py http
# Listens on http://0.0.0.0:8001
```

---

## 🐳 Docker Deployment

To spin up the entire production stack (PostgreSQL 16, FastAPI backend, Next.js frontend):

```bash
# Start all services
docker compose up -d --build

# Inspect running containers
docker compose ps
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8000`
- **Swagger Docs:** `http://localhost:8000/docs`
- **PostgreSQL Database:** `localhost:5432`

---

## 🧪 Test Suite Results

The backend contains automated tests verifying input validation, schema constraints, percentage summation, session immutability, sequential orchestration, REST APIs, and MCP integration:

```bash
cd backend
uv run pytest -v
```

```
============================= test session starts =============================
tests/test_api.py::test_health_and_system_status PASSED                  [  7%]
tests/test_api.py::test_sync_trial_execution_endpoint PASSED             [ 14%]
tests/test_api.py::test_prompt_lab_analyzer_endpoint PASSED              [ 21%]
tests/test_immutability.py::test_session_state_is_frozen PASSED          [ 28%]
tests/test_immutability.py::test_valid_state_transitions PASSED          [ 35%]
tests/test_immutability.py::test_defendant_cannot_start_before_plaintiff_brief PASSED [ 42%]
tests/test_mcp.py::test_mcp_execute_trial_tool PASSED                    [ 50%]
tests/test_orchestration.py::test_full_trial_orchestration_and_events PASSED [ 57%]
tests/test_orchestration.py::test_safety_screening_blocks_violence PASSED [ 64%]
tests/test_schemas.py::test_plaintiff_brief_valid PASSED                 [ 71%]
tests/test_schemas.py::test_plaintiff_brief_extra_field_forbidden PASSED [ 78%]
tests/test_schemas.py::test_judge_verdict_percentages_must_sum_to_100 PASSED [ 85%]
tests/test_schemas.py::test_repair_verdict_percentages PASSED            [ 92%]
tests/test_schemas.py::test_extract_json_from_llm_text PASSED            [100%]
============================= 14 passed in 5.30s ==============================
```

Frontend production build verification:
```bash
cd frontend
npm run build
# ✓ Generating static pages (17/17)
# ✓ Zero compilation errors
```

---

## ⚖️ Legal Disclaimer

**IMPORTANT DISCLAIMER — AI COURTROOM**

AI COURTROOM is an artificial intelligence-powered educational and entertainment simulation designed to explore different perspectives in interpersonal disagreements. It is not a real court, judicial institution, legal service, law firm, or professional mediation service.

All arguments, opinions, findings, responsibility percentages, mock charges, and restorative recommendations are automatically generated by artificial intelligence. They are hypothetical, non-binding, and may be inaccurate, incomplete, biased, or misleading. No output constitutes legal advice, a legal judgment, an official finding of fact, a determination of criminal or civil liability, or an enforceable order. No person should be considered legally guilty or liable based on an AI COURTROOM result.

Do not use this platform to resolve emergencies, criminal allegations, threats, abuse, harassment, child-safety concerns, or serious legal disputes. Contact emergency services (911/112/999) or qualified legal professionals immediately.

