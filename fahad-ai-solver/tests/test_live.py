"""Real Claude API. Costs money. Run: ANTHROPIC_API_KEY=... pytest -m live"""
import asyncio
import os

import pytest

from app.knowledge.store import KnowledgeStore
from app.llm import ClaudeClient
from app.solver.engine import SolverEngine

pytestmark = [pytest.mark.live,
              pytest.mark.skipif(not os.getenv("ANTHROPIC_API_KEY"), reason="no ANTHROPIC_API_KEY")]

CASES = [
    ("ما ناتج 15% من 240؟\nأ) 24  ب) 36  ج) 42  د) 48", [2]),
    ("صح أم خطأ: الشمس تدور حول الأرض.", [2]),
    ("ما إعراب كلمة «العلمُ» في جملة: العلمُ نورٌ؟\nأ) خبر  ب) مبتدأ  ج) فاعل  د) مفعول به", [2]),
    ("Choose the correct form: She ___ to school every day.\nA) go  B) goes  C) going  D) gone", [2]),
    ("قطار يقطع 180 كم في ساعتين. كم يقطع بالسرعة نفسها في 5 ساعات؟\nأ) 360  ب) 400  ج) 450  د) 540", [3]),
]


@pytest.mark.parametrize("text,expected", CASES)
def test_live_answers(settings, db, text, expected):
    engine = SolverEngine(settings, ClaudeClient(settings, db), KnowledgeStore(db), db)
    result = asyncio.run(engine.solve(text))["results"][0]
    assert result["status"] != "error", result
    assert result["selected_options"] == expected, result
