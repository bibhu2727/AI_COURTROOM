"""OpenAI provider implementation."""

import httpx
from app.providers.base import BaseAIProvider
from app.core.exceptions import ProviderError
from app.core.logging import logger


class OpenAIProvider(BaseAIProvider):
    def __init__(
        self,
        model_name: str = "gpt-4o",
        api_key: str = "",
        base_url: str = None,
        timeout_seconds: float = 45.0,
    ):
        super().__init__(
            model_name=model_name,
            api_key=api_key,
            base_url=base_url or "https://api.openai.com/v1",
            timeout_seconds=timeout_seconds,
        )

    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.3,
    ) -> str:
        if not self.api_key:
            raise ProviderError("openai", "Missing OpenAI API key.")

        url = f"{self.base_url.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            "temperature": temperature,
            "response_format": {"type": "json_object"},
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                resp = await client.post(url, headers=headers, json=payload)
                if resp.status_code != 200:
                    logger.error(f"OpenAI error {resp.status_code}: {resp.text}")
                    raise ProviderError("openai", f"HTTP {resp.status_code}: {resp.text}")
                data = resp.json()
                return data["choices"][0]["message"]["content"]
        except httpx.RequestError as exc:
            logger.error(f"OpenAI network error: {exc}")
            raise ProviderError("openai", f"Network or timeout error: {str(exc)}")

