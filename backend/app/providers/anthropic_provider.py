"""Anthropic Claude provider implementation."""

import httpx
from app.providers.base import BaseAIProvider
from app.core.exceptions import ProviderError
from app.core.logging import logger


class AnthropicProvider(BaseAIProvider):
    def __init__(
        self,
        model_name: str = "claude-3-5-sonnet-20241022",
        api_key: str = "",
        base_url: str = None,
        timeout_seconds: float = 45.0,
    ):
        super().__init__(
            model_name=model_name,
            api_key=api_key,
            base_url=base_url or "https://api.anthropic.com/v1",
            timeout_seconds=timeout_seconds,
        )

    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.3,
    ) -> str:
        if not self.api_key:
            raise ProviderError("anthropic", "Missing Anthropic API key.")

        url = f"{self.base_url.rstrip('/')}/messages"
        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "max_tokens": 4096,
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": user_content},
            ],
            "temperature": temperature,
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                resp = await client.post(url, headers=headers, json=payload)
                if resp.status_code != 200:
                    logger.error(f"Anthropic error {resp.status_code}: {resp.text}")
                    raise ProviderError("anthropic", f"HTTP {resp.status_code}: {resp.text}")
                data = resp.json()
                content_blocks = data.get("content", [])
                text_parts = [b.get("text", "") for b in content_blocks if b.get("type") == "text"]
                return "".join(text_parts)
        except httpx.RequestError as exc:
            logger.error(f"Anthropic network error: {exc}")
            raise ProviderError("anthropic", f"Network or timeout error: {str(exc)}")

