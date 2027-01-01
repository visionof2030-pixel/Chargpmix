"""Claude API client: one method that returns schema-constrained JSON."""
from __future__ import annotations

import json
import logging
from typing import Any

import anthropic

from .config import Settings
from .db import Database

log = logging.getLogger("fahad.llm")

# USD per million tokens (input, output). Update when Anthropic changes prices.
PRICES = {
    "claude-fable-5-2": (8.0, 40.0), "claude-opus-5-6": (4.0, 20.0), "claude-opus-5-5": (4.0, 20.0),
    "claude-opus-5": (5.0, 25.0), "claude-opus-4-8": (5.0, 25.0), "claude-sonnet-5-6": (2.0, 10.0),
    "claude-sonnet-5-5": (2.0, 10.0), "claude-sonnet-5": (2.0, 10.0), "claude-haiku-5-5": (0.1, 0.5),
}
FALLBACK_MODELS = ("claude-fable-5", "claude-opus-5", "claude-sonnet-5-5", "claude-sonnet-5-6")


class LLMError(Exception):
    """Carries a message that is safe to show to the user."""


def cost_usd(model: str, usage: Any) -> tuple[int, int, float]:
    """(input tokens incl. cache, output tokens, estimated cost)."""
    plain = usage.input_tokens or 0
    written = getattr(usage, "cache_creation_input_tokens", 0) or 0
    read = getattr(usage, "cache_read_input_tokens", 0) or 0
    out = usage.output_tokens or 0
    price_in, price_out = next((p for m, p in PRICES.items() if model == m), PRICES["claude-opus-5-6"])
    cost = (plain * price_in + written * price_in * 1.25 + read * price_in * 0.1 + out * price_out) / 1e6
    return plain + written + read, out, cost


class ClaudeClient:
    def __init__(self, settings: Settings, db: Database, client: anthropic.AsyncAnthropic | None = None):
        self.settings = settings
        self.db = db
        self._client = client

    @property
    def client(self) -> anthropic.AsyncAnthropic:
        if self._client is None:
            self._client = anthropic.AsyncAnthropic()
        return self._client

    async def json(self, purpose: str, system: str, content: list[dict[str, Any]], schema: dict[str, Any]) -> dict[str, Any]:
        params: dict[str, Any] = {
            "model": self.settings.model,
            "max_tokens": self.settings.max_tokens,
            "system": system,
            "messages": [{"role": "user", "content": content}],
            "thinking": {"type": "adaptive"},
            "output_config": {"effort": self.settings.effort, "format": {"type": "json_schema", "schema": schema}},
        }
        if self.settings.model.startswith(FALLBACK_MODELS):
            params["betas"] = ["server-side-fallback-2026-07-01"]
            params["fallbacks"] = "default"

        for attempt in (1, 2):
            message = await self._send(params)
            tokens_in, tokens_out, cost = cost_usd(message.model, message.usage)
            self.db.record_usage(purpose, message.model, tokens_in, tokens_out, cost)
            if message.stop_reason == "refusal":
                raise LLMError("رفض النموذج معالجة هذا الطلب")
            if message.stop_reason == "max_tokens":
                raise LLMError("تجاوز الرد الحد الأقصى للرموز؛ ارفع FAHAD_MAX_TOKENS أو قلّل الأسئلة")
            if message.stop_reason != "schema_enforcement_failed":
                result = self._parse(message, schema)
                if result is not None:
                    return result
            log.warning("invalid structured output (%s, attempt %d)", purpose, attempt)
        raise LLMError("أعاد النموذج ردًا غير صالح مرتين")

    async def _send(self, params: dict[str, Any]) -> Any:
        try:
            async with self.client.beta.messages.stream(**params) as stream:
                return await stream.get_final_message()
        except anthropic.AuthenticationError as exc:
            raise LLMError("مفتاح Claude API غير صحيح") from exc
        except anthropic.PermissionDeniedError as exc:
            raise LLMError("المفتاح لا يملك صلاحية استخدام هذا النموذج") from exc
        except anthropic.NotFoundError as exc:
            raise LLMError(f"النموذج غير متاح: {self.settings.model}") from exc
        except anthropic.RateLimitError as exc:
            raise LLMError("تجاوزت حد الاستخدام؛ حاول بعد قليل") from exc
        except anthropic.APIStatusError as exc:
            raise LLMError(f"خطأ من Claude API ({exc.status_code}): {exc.message}") from exc
        except anthropic.APIConnectionError as exc:
            raise LLMError("تعذّر الاتصال بـ Claude API") from exc
        except (anthropic.AnthropicError, TypeError) as exc:
            # The SDK raises TypeError when it finds no credentials at all.
            if "authentication" in str(exc).lower() or "api_key" in str(exc).lower():
                raise LLMError("لا يوجد مفتاح Claude API: ضع ANTHROPIC_API_KEY في ملف .env") from exc
            raise
        except ValueError as exc:  # the SDK failed to parse the streamed JSON
            raise LLMError("أعاد النموذج ردًا غير صالح") from exc

    @staticmethod
    def _parse(message: Any, schema: dict[str, Any]) -> dict[str, Any] | None:
        text: list[str] = []
        for block in message.content:
            if block.type == "fallback":  # discard what the declined model wrote
                text = []
            elif block.type == "text":
                text.append(block.text)
        try:
            data = json.loads("".join(text))
        except ValueError:
            return None
        if not isinstance(data, dict) or any(k not in data for k in schema.get("required", [])):
            return None
        return data
