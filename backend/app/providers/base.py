"""Abstract base class for all AI model providers."""

from abc import ABC, abstractmethod
from typing import Optional


class BaseAIProvider(ABC):
    """Common interface for independent model providers."""

    def __init__(
        self,
        model_name: str,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        timeout_seconds: float = 45.0,
    ):
        self.model_name = model_name
        self.api_key = api_key or ""
        self.base_url = base_url
        self.timeout_seconds = timeout_seconds

    @abstractmethod
    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.4,
    ) -> str:
        """
        Generate raw completion text from model.
        Returns the text response which will be parsed into structured schemas.
        """
        pass

