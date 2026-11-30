"""Custom domain and infrastructure exceptions."""


class AICourtroomException(Exception):
    """Base exception for AI Courtroom."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class SafetyViolationException(AICourtroomException):
    """Raised when case involves emergency, violence, abuse, or self-harm."""

    def __init__(self, message: str, safety_category: str):
        super().__init__(message, status_code=422)
        self.safety_category = safety_category


class ProviderError(AICourtroomException):
    """Raised when an AI provider fails or times out."""

    def __init__(self, provider: str, details: str):
        super().__init__(f"Provider '{provider}' failed: {details}", status_code=502)
        self.provider = provider
        self.details = details


class VerdictValidationError(AICourtroomException):
    """Raised when a verdict fails Pydantic schema validation after retries."""

    def __init__(self, message: str):
        super().__init__(f"Verdict validation error: {message}", status_code=500)


class TrialNotFoundError(AICourtroomException):
    """Raised when trial record does not exist or unauthorized."""

    def __init__(self, trial_id: str):
        super().__init__(f"Trial '{trial_id}' not found or access denied.", status_code=404)

