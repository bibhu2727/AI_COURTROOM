"""Factory for instantiating independent AI model providers per agent role."""

from typing import Literal
from app.core.config import settings
from app.providers.base import BaseAIProvider
from app.providers.openai_provider import OpenAIProvider
from app.providers.anthropic_provider import AnthropicProvider
from app.providers.gemini_provider import GeminiProvider
from app.providers.compatible_provider import OpenAICompatibleProvider
from app.providers.mock_provider import MockProvider

AgentRole = Literal["plaintiff", "defendant", "judge"]


def get_provider_for_agent(role: AgentRole, is_demo: bool = False) -> BaseAIProvider:
    """
    Instantiate the independently configured provider for the given agent role.
    If demo mode is requested, or in development mode when credentials are not configured,
    falls back cleanly to MockProvider.
    """
    if is_demo:
        return MockProvider(model_name=f"demo-{role}-model")

    if role == "plaintiff":
        provider_type = settings.PLAINTIFF_PROVIDER.lower()
        model_name = settings.PLAINTIFF_MODEL
        api_key = settings.PLAINTIFF_API_KEY
        base_url = settings.PLAINTIFF_BASE_URL
    elif role == "defendant":
        provider_type = settings.DEFENDANT_PROVIDER.lower()
        model_name = settings.DEFENDANT_MODEL
        api_key = settings.DEFENDANT_API_KEY
        base_url = settings.DEFENDANT_BASE_URL
    elif role == "judge":
        provider_type = settings.JUDGE_PROVIDER.lower()
        model_name = settings.JUDGE_MODEL
        api_key = settings.JUDGE_API_KEY
        base_url = settings.JUDGE_BASE_URL
    else:
        raise ValueError(f"Unknown agent role: {role}")

    # Fallback to MockProvider in dev mode if API key is missing
    if not api_key and provider_type != "mock":
        if settings.DEV_MODE:
            return MockProvider(model_name=f"{model_name} (mock-dev)")

    if provider_type == "openai":
        return OpenAIProvider(model_name=model_name, api_key=api_key, base_url=base_url)
    elif provider_type == "anthropic":
        return AnthropicProvider(model_name=model_name, api_key=api_key, base_url=base_url)
    elif provider_type == "gemini":
        return GeminiProvider(model_name=model_name, api_key=api_key, base_url=base_url)
    elif provider_type in ("compatible", "groq", "openrouter", "ollama"):
        return OpenAICompatibleProvider(model_name=model_name, api_key=api_key, base_url=base_url)
    elif provider_type == "mock":
        return MockProvider(model_name=model_name)
    else:
        raise ValueError(f"Unsupported provider type '{provider_type}' for role '{role}'")

