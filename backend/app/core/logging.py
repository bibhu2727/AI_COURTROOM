"""Secure logging utilities that strip sensitive keys and internal tokens."""

import logging
import re
import sys

_SENSITIVE_PATTERNS = [
    re.compile(r"(sk-[a-zA-Z0-9_-]{20,})"),
    re.compile(r"(Bearer\s+[a-zA-Z0-9_\-\.]{20,})", re.IGNORECASE),
    re.compile(r"('api_key':\s*')([^']+)(')", re.IGNORECASE),
    re.compile(r'("api_key":\s*")([^"]+)(")', re.IGNORECASE),
]


class SanitizedFormatter(logging.Formatter):
    """Logging formatter that redacts API keys and auth headers."""

    def format(self, record: logging.LogRecord) -> str:
        msg = super().format(record)
        for pattern in _SENSITIVE_PATTERNS:
            msg = pattern.sub(r"[REDACTED_CREDENTIAL]", msg)
        return msg


def setup_logger(name: str = "ai_courtroom") -> logging.Logger:
    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = SanitizedFormatter(
            fmt="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
    return logger


logger = setup_logger()

