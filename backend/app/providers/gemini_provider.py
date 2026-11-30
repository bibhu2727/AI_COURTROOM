"""Google Gemini provider implementation."""

import httpx
from app.providers.base import BaseAIProvider
from app.core.exceptions import ProviderError
from app.core.logging import logger


class GeminiProvider(BaseAIProvider):
    def __init__(
        self,
        model_name: str = "gemini-1.5-pro",
        api_key: str = "",
        base_url: str = None,
        timeout_seconds: float = 45.0,
    ):
        super().__init__(
            model_name=model_name,
            api_key=api_key,
            base_url=base_url or "https://generativelanguage.googleapis.com/v1beta",
            timeout_seconds=timeout_seconds,
        )

    async def generate(
        self,
        system_prompt: str,
        user_content: str,
        temperature: float = 0.3,
    ) -> str:
        if not self.api_key:
            raise ProviderError("gemini", "Missing Google Gemini API key.")

        url = f"{self.base_url.rstrip('/')}/models/{self.model_name}:generateContent?key={self.api_key}"
        payload = {
            "system_instruction": {
                "parts": [{"text": system_prompt}]
            },
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": user_content}]
                }
            ],
            "generationConfig": {
                "temperature": temperature,
                "responseMimeType": "application/json",
            },
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                resp = await client.post(url, json=payload)
                if resp.status_code != 200:
                    logger.error(f"Gemini error {resp.status_code}: {resp.text}")
                    raise ProviderError("gemini", f"HTTP {resp.status_code}: {resp.text}")
                data = resp.json()
                candidates = data.get("candidates", [])
                if not candidates:
                    raise ProviderError("gemini", "No candidates returned by Gemini.")
                parts = candidates[0].get("content", {}).get("parts", [])
                return "".join(p.get("text", "") for p in parts)
        except httpx.RequestError as exc:
            logger.error(f"Gemini network error: {exc}")
            raise ProviderError("gemini", f"Network or timeout error: {str(exc)}")

