"""Main FastAPI application entry point for AI COURTROOM."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.logging import logger
from app.models.database import init_db
from app.api.routes import trials, history, health, prompt_lab
from app.models.schemas import TrialInput, TrialExecuteResponse
from app.api.routes.trials import execute_trial_sync


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: initialize database tables on startup."""
    logger.info("Initializing AI COURTROOM backend and database schema...")
    await init_db()
    logger.info(f"AI COURTROOM started. Public status: {settings.get_public_system_status()}")
    yield
    logger.info("Shutting down AI COURTROOM backend.")


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Multi-Agent AI Dispute Resolution Platform API",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https://ai-courtroom.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API v1 Routers
api_v1_prefix = "/api/v1"
app.include_router(health.router, prefix=api_v1_prefix)
app.include_router(trials.router, prefix=api_v1_prefix)
app.include_router(history.router, prefix=api_v1_prefix)
app.include_router(prompt_lab.router, prefix=api_v1_prefix)

# Direct endpoint alias: POST /api/v1/trial/execute (singular) for exact specification match
@app.post(f"{api_v1_prefix}/trial/execute", response_model=TrialExecuteResponse, tags=["Trials"])
async def execute_trial_singular_alias(trial_input: TrialInput, request: Request):
    """Exact path match alias for POST /api/v1/trial/execute."""
    token = request.headers.get("x-trial-owner-token")
    from app.models.database import async_session_factory
    async with async_session_factory() as session:
        return await execute_trial_sync(trial_input=trial_input, x_owner_token=token, db=session)


@app.get("/")
async def root():
    return {
        "product": settings.APP_NAME,
        "tagline": "Three AI Minds. Two Sides. One Verdict.",
        "version": "1.0.0",
        "docs": "/docs",
        "system_status": "/api/v1/system/status",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
