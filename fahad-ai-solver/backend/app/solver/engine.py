"""Analyse -> retrieve -> solve -> independent verification -> adjudication -> deterministic checks."""
from __future__ import annotations

import asyncio
import json
import logging
from typing import Any, Protocol

from ..config import Settings
from ..db import Database
from ..knowledge.store import KnowledgeStore
from ..llm import LLMError
from ..textnorm import normalize
from . import mathcheck, prompts

log = logging.getLogger("fahad.solver")


class LLM(Protocol):
    async def json(self, purpose: str, system: str, content: list[dict[str, Any]], schema: dict[str, Any]) -> dict[str, Any]: ...


def text_block(text: str) -> dict[str, Any]:
    return {"type": "text", "text": text}


def image_block(b64: str, media_type: str = "image/png") -> dict[str, Any]:
    return {"type": "image", "source": {"type": "base64", "media_type": media_type, "data": b64}}


def question_text(q: dict[str, Any], refs: list[dict[str, Any]]) -> str:
    lines = [f"النوع: {q['type']}", f"المادة: {q['subject']}", f"السؤال: {q['stem']}"]
    if q["context"]:
        lines.append(f"السياق:\n{q['context']}")
    lines += [f"{i}) {option}" for i, option in enumerate(q["options"], 1)]
    if refs:
        lines.append("\nمراجع من ملفات المقرر:")
        lines += [f"[R{i}] ({r['document']} ص{r['page']})\n{r['text']}" for i, r in enumerate(refs, 1)]
    return "\n".join(lines)


def check_calculations(solution: dict[str, Any]) -> list[dict[str, Any]]:
    out = []
    for item in solution.get("checks", [])[:20]:
        try:
            value = mathcheck.evaluate(item["expression"])
            expected = float(item["expected"])
            # Allow for the model rounding the expected value to a few digits.
            passed = mathcheck.close(value, expected) or abs(value - expected) <= 1e-3 * max(1.0, abs(expected))
            out.append({**item, "value": value, "passed": passed})
        except Exception as exc:  # unparsable expression: neither pass nor fail
            out.append({**item, "value": None, "passed": None, "error": str(exc)})
    return out


def check_citations(solution: dict[str, Any], refs: list[dict[str, Any]]) -> tuple[list[dict[str, Any]], int]:
    """Keep only quotes that really occur in the cited chunk."""
    by_id = {f"R{i}": r for i, r in enumerate(refs, 1)}
    verified, rejected = [], 0
    for cite in solution.get("citations", []):
        ref = by_id.get(cite["ref"].strip().strip("[]"))
        quote = normalize(cite["quote"]).strip(' "«».')
        if ref and len(quote) >= 8 and quote in normalize(ref["text"]):
            verified.append({"document": ref["document"], "page": ref["page"], "quote": cite["quote"]})
        else:
            rejected += 1
    return verified, rejected


def valid_options(q: dict[str, Any], solution: dict[str, Any]) -> bool:
    picked = solution["selected_options"]
    if not q["options"]:
        return True
    if not picked or len(set(picked)) != len(picked) or any(p < 1 or p > len(q["options"]) for p in picked):
        return False
    return len(picked) == 1 or q["type"] not in prompts.SINGLE_CHOICE


class SolverEngine:
    def __init__(self, settings: Settings, llm: LLM, knowledge: KnowledgeStore, db: Database):
        self.settings = settings
        self.llm = llm
        self.knowledge = knowledge
        self.db = db

    async def analyze(self, text: str, images: list[dict[str, Any]]) -> list[dict[str, Any]]:
        content = list(images)
        content.append(text_block(text or "استخرج الأسئلة من الصور المرفقة."))
        data = await self.llm.json("analyze", prompts.ANALYZE, content, prompts.ANALYSIS_SCHEMA)
        questions = data["questions"]
        for q in questions:
            if q["type"] == "true_false" and not q["options"]:
                arabic = any("\u0600" <= c <= "\u06ff" for c in q["stem"])
                q["options"] = ["صح", "خطأ"] if arabic else ["True", "False"]
        return questions

    async def _same_answer(self, q: dict, a: dict, b: dict) -> bool:
        if not (a["answerable"] and b["answerable"]):
            return a["answerable"] == b["answerable"]
        if q["options"]:
            return set(a["selected_options"]) == set(b["selected_options"])
        if a["numeric_answer"] is not None and b["numeric_answer"] is not None:
            # Units can differ (1 km vs 1000 m), so a numeric mismatch still goes to the judge.
            if mathcheck.close(a["numeric_answer"], b["numeric_answer"]) and normalize(a["answer"]) == normalize(b["answer"]):
                return True
        if normalize(a["answer"]) == normalize(b["answer"]):
            return True
        payload = f"{question_text(q, [])}\n\nالإجابة 1: {a['answer']}\nالإجابة 2: {b['answer']}"
        verdict = await self.llm.json("judge", prompts.JUDGE, [text_block(payload)], prompts.JUDGE_SCHEMA)
        return verdict["equivalent"]

    async def solve_question(self, q: dict[str, Any], images: list[dict[str, Any]], course: str = "",
                             verify: bool = True) -> dict[str, Any]:
        refs = self.knowledge.search(" ".join([q["stem"], *q["options"]]), course=course)
        content = [*(images if q.get("needs_image") else []), text_block(question_text(q, refs))]
        reasons: list[str] = []

        first_call = self.llm.json("solve", prompts.SOLVE, content, prompts.SOLUTION_SCHEMA)
        if verify:
            first, second = await asyncio.gather(
                first_call, self.llm.json("verify", prompts.VERIFY, content, prompts.SOLUTION_SCHEMA))
        else:
            first, second = await first_call, None

        final, status = first, "unverified"
        if second is None:
            reasons.append("لم يُجرَ تحقق مستقل")
        else:
            agree = await self._same_answer(q, first, second)
            calc_ok = all(c["passed"] is not False for c in check_calculations(first))
            if agree and calc_ok and valid_options(q, first):
                status = "verified"
                reasons.append("اتفق حلّان مستقلان على الإجابة")
            else:
                reasons.append("اختلف الحلّان" if not agree else "فشل فحص حسابي أو صيغة الخيارات في الحل الأول")
                both = json.dumps({"solution_1": first, "solution_2": second}, ensure_ascii=False)
                final = await self.llm.json("adjudicate", prompts.ADJUDICATE,
                                            [*content, text_block(both)], prompts.SOLUTION_SCHEMA)
                matches = await self._same_answer(q, final, first) or await self._same_answer(q, final, second)
                status = "adjudicated" if matches else "disputed"
                reasons.append("حسم التحكيم لصالح أحد الحلّين" if matches else "خالف التحكيم الحلّين معًا")

        calcs = check_calculations(final)
        citations, rejected = check_citations(final, refs)
        if not valid_options(q, final):
            status = "disputed"
            reasons.append("رقم الخيار المختار غير صالح لهذا السؤال")
        if any(c["passed"] is False for c in calcs):
            status = "disputed"
            reasons.append("إعادة الحساب برمجيًا لا تطابق الناتج")
        elif any(c["passed"] for c in calcs):
            reasons.append("طابقت إعادة الحساب برمجيًا (تفحص الحساب، لا صحة صياغة المسألة)")
        if citations:
            reasons.append("اقتباس موثق من ملفات المقرر")
        if rejected:
            reasons.append(f"استُبعد {rejected} استشهاد لأن نصه غير موجود في المرجع")
        if not final["answerable"]:
            status = "insufficient"
            reasons.append("المعطيات ناقصة: " + final["missing_info"])

        confidence = self._confidence(status, calcs, citations, rejected, [first, second, final])
        return {
            "question": q, "status": status, "answer": final["answer"],
            "selected_options": [p for p in final["selected_options"] if 1 <= p <= len(q["options"])],
            "method": final["method"], "steps": final["steps"], "explanation": final["explanation"],
            "checks": calcs, "citations": citations, "confidence": confidence,
            "confidence_level": "high" if confidence >= 0.8 else "medium" if confidence >= 0.55 else "low",
            "reasons": reasons,
        }

    @staticmethod
    def _confidence(status: str, calcs: list, citations: list, rejected: int, solutions: list) -> float:
        score = {"verified": 0.85, "adjudicated": 0.65, "unverified": 0.55, "disputed": 0.3, "insufficient": 0.15}[status]
        if any(c["passed"] is False for c in calcs):
            score -= 0.15
        elif any(c["passed"] for c in calcs):
            score += 0.08
        if citations:
            score += 0.07
        if rejected:
            score -= 0.1
        stated = min(max(0.0, min(1.0, s["confidence"])) for s in solutions if s)
        return round(max(0.0, min(0.99, score, stated + 0.1)), 2)

    async def solve(self, text: str, images: list[dict[str, Any]] | None = None, course: str = "",
                    verify: bool = True, source: str = "text") -> dict[str, Any]:
        images = images or []
        questions = await self.analyze(text, images)
        warnings = []
        if not questions:
            warnings.append("لم يُعثر على أسئلة في المدخلات")
        if len(questions) > self.settings.max_questions:
            warnings.append(f"حُلّ أول {self.settings.max_questions} سؤالًا من {len(questions)}")
            questions = questions[: self.settings.max_questions]
        gate = asyncio.Semaphore(self.settings.concurrency)

        async def one(q: dict) -> dict:
            async with gate:
                try:
                    result = await self.solve_question(q, images, course, verify)
                except LLMError as exc:
                    return {"question": q, "status": "error", "error": str(exc)}
                except Exception:
                    log.exception("failed to solve question")
                    return {"question": q, "status": "error", "error": "خطأ غير متوقع أثناء الحل"}
            self.db.save_solution(source, q["stem"], result)
            return result

        return {"results": await asyncio.gather(*(one(q) for q in questions)), "warnings": warnings}
