"""Health check and safe system status endpoints."""

from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["System"])


@router.get("/health")
async def health_check():
    """Service health status."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "environment": settings.APP_ENV,
    }


@router.get("/system/status")
async def get_system_status():
    """
    Return safe public AI provider configuration status.
    Never exposes API credentials or secrets.
    """
    return settings.get_public_system_status()

