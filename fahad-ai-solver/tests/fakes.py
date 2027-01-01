"""Scripted stand-ins for Claude. They test the pipeline's logic, not the model's answers."""
from __future__ import annotations


def question(stem="ما ناتج 6×7؟", qtype="multiple_choice", options=("40", "42", "44"), **extra):
    return {"number": "1", "type": qtype, "subject": "رياضيات", "stem": stem, "options": list(options),
            "context": "", "needs_image": False, "option_refs": [], "input_ref": "", **extra}


def solution(selected=(2,), answer="42", **extra):
    base = {"method": "ضرب مباشر", "steps": ["6×7=42"], "answer": answer, "selected_options": list(selected),
            "numeric_answer": 42, "checks": [{"expression": "6*7", "expected": 42}], "citations": [],
            "explanation": "لأن 6×7=42", "confidence": 0.95, "answerable": True, "missing_info": ""}
    return {**base, **extra}


class FakeLLM:
    def __init__(self, **replies):
        self.replies = replies
        self.calls: list[tuple[str, list]] = []

    async def json(self, purpose, system, content, schema):
        self.calls.append((purpose, content))
        reply = self.replies[purpose]
        reply = reply(content) if callable(reply) else reply
        if isinstance(reply, Exception):
            raise reply
        return reply

    def purposes(self):
        return [p for p, _ in self.calls]
