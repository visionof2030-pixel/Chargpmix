import asyncio

import anthropic
import pytest

from app.knowledge.store import KnowledgeStore
from app.llm import ClaudeClient, LLMError
from app.solver import prompts
from app.solver.engine import SolverEngine
from fakes import FakeLLM, question, solution
from stub_api import StubAPI


def make(settings, db, **replies):
    llm = FakeLLM(**replies)
    return SolverEngine(settings, llm, KnowledgeStore(db), db), llm


def run(engine, q, **kw):
    return asyncio.run(engine.solve_question(q, [], **kw))


def test_agreement_is_verified(settings, db):
    engine, llm = make(settings, db, solve=solution(), verify=solution())
    result = run(engine, question())
    assert (result["status"], result["selected_options"], result["confidence_level"]) == ("verified", [2], "high")
    assert llm.purposes() == ["solve", "verify"]


def test_disagreement_is_adjudicated(settings, db):
    engine, llm = make(settings, db, solve=solution((1,), "40", checks=[]), verify=solution(), adjudicate=solution())
    result = run(engine, question())
    assert result["status"] == "adjudicated" and result["selected_options"] == [2]
    assert result["confidence_level"] != "high" and "adjudicate" in llm.purposes()


def test_wrong_arithmetic_is_caught_even_when_both_agree(settings, db):
    bad = solution((1,), "40", checks=[{"expression": "6*7", "expected": 40}])
    engine, llm = make(settings, db, solve=bad, verify=bad, adjudicate=bad)
    result = run(engine, question())
    assert result["status"] == "disputed" and result["confidence_level"] == "low"


def test_out_of_range_option_is_disputed(settings, db):
    bad = solution((7,))
    engine, _ = make(settings, db, solve=bad, verify=bad, adjudicate=bad)
    result = run(engine, question())
    assert result["status"] == "disputed" and result["selected_options"] == []


def test_free_text_uses_judge(settings, db):
    a = solution((), "عاصمة المملكة هي الرياض", numeric_answer=None, checks=[])
    b = solution((), "الرياض", numeric_answer=None, checks=[])
    engine, llm = make(settings, db, solve=a, verify=b, judge={"equivalent": True, "note": ""})
    result = run(engine, question("ما عاصمة السعودية؟", "short_answer", ()))
    assert result["status"] == "verified" and "judge" in llm.purposes()


def test_citations_must_exist_in_reference(settings, db):
    KnowledgeStore(db).add("course.txt", "يغلي الماء النقي عند مئة درجة مئوية تحت الضغط الجوي المعتاد.".encode())
    cited = solution((1,), "100", checks=[], citations=[
        {"ref": "R1", "quote": "يغلي الماء النقي عند مئة درجة"},
        {"ref": "R1", "quote": "نص لم يرد في المرجع إطلاقا"}])
    engine, llm = make(settings, db, solve=cited, verify=cited)
    result = run(engine, question("ما درجة غليان الماء النقي؟", options=("100", "90")))
    assert [c["document"] for c in result["citations"]] == ["course.txt"]
    assert any("استُبعد 1" in r for r in result["reasons"])
    assert "[R1]" in llm.calls[0][1][-1]["text"]


def test_unanswerable(settings, db):
    s = solution((), "", answerable=False, missing_info="طول الضلع", checks=[], numeric_answer=None)
    engine, _ = make(settings, db, solve=s, verify=s)
    result = run(engine, question(qtype="math", options=()))
    assert result["status"] == "insufficient" and result["confidence_level"] == "low"


def test_batch_isolates_errors_and_saves_history(settings, db):
    def solve(content):
        return LLMError("boom") if "سؤال سيئ" in content[-1]["text"] else solution()

    engine, _ = make(settings, db, analyze={"questions": [question(), question("سؤال سيئ")]},
                     solve=solve, verify=solution())
    out = asyncio.run(engine.solve("…"))
    assert [r["status"] for r in out["results"]] == ["verified", "error"]
    assert len(db.history()) == 1


# ---- the real Anthropic SDK against a local stub ----

def client_for(settings, db, stub):
    sdk = anthropic.AsyncAnthropic(api_key="test-key", base_url=stub.url, max_retries=0)
    return ClaudeClient(settings, db, sdk)


def test_sdk_request_shape_and_usage(settings, db):
    stub = StubAPI(lambda body: ({"equivalent": True, "note": ""}, "end_turn"))
    try:
        llm = client_for(settings, db, stub)
        out = asyncio.run(llm.json("judge", "sys", [{"type": "text", "text": "x"}], prompts.JUDGE_SCHEMA))
    finally:
        stub.close()
    body = stub.requests[0]
    assert out["equivalent"] is True
    assert body["model"] == "claude-opus-5-6" and body["stream"] is True
    assert body["thinking"] == {"type": "adaptive"} and body["fallbacks"] == "default"
    assert body["output_config"]["format"]["type"] == "json_schema"
    assert "server-side-fallback-2026-07-01" in stub.headers[0]["anthropic-beta"]
    assert db.usage_summary()["cost_usd"] == pytest.approx((1000 * 4 + 500 * 20) / 1e6)


@pytest.mark.parametrize("reply,stop,message", [
    ("", "refusal", "رفض"), ("{", "max_tokens", "الحد الأقصى"), ("not json", "end_turn", "غير صالح")])
def test_sdk_bad_responses(settings, db, reply, stop, message):
    stub = StubAPI(lambda body: (reply, stop))
    try:
        llm = client_for(settings, db, stub)
        with pytest.raises(LLMError, match=message):
            asyncio.run(llm.json("judge", "sys", [{"type": "text", "text": "x"}], prompts.JUDGE_SCHEMA))
    finally:
        stub.close()


def test_missing_key_message(settings, db, monkeypatch, tmp_path):
    for name in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_PROFILE"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("ANTHROPIC_BASE_URL", "http://127.0.0.1:9")
    with pytest.raises(LLMError, match="مفتاح"):
        asyncio.run(ClaudeClient(settings, db).json("judge", "s", [{"type": "text", "text": "x"}], prompts.JUDGE_SCHEMA))
