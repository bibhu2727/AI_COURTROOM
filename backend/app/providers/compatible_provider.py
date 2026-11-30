"""OpenAI-compatible generic provider for Groq, OpenRouter, Ollama, etc."""

import httpx
from app.providers.base import BaseAIProvider
from app.core.exceptions import ProviderError
from app.core.logging import logger


class OpenAICompatibleProvider(BaseAIProvider):
    def __init__(
        self,
        model_name: str,
        api_key: str = "",
        base_url: str = "https://api.groq.com/openai/v1",
        timeout_seconds: float = 45.0,
    ):
        super().__init__(
            model_name=model_name,
            api_key=api_key,
            base_url=base_url or "https://api.groq.com/openai/v1",
            timeout_seconds=timeout_seconds,
        )

    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.3,
    ) -> str:
        url = f"{self.base_url.rstrip('/')}/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AI Courtroom",
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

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
                    logger.error(f"Compatible provider error {resp.status_code}: {resp.text}")
                    raise ProviderError("compatible", f"HTTP {resp.status_code}: {resp.text}")
                data = resp.json()
                return data["choices"][0]["message"]["content"]
        except httpx.RequestError as exc:
            logger.error(f"Compatible provider network error: {exc}")
            raise ProviderError("compatible", f"Network or timeout error: {str(exc)}")

