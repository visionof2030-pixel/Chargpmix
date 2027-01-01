import pytest

from app.db import Database
from app.solver.mathcheck import close, evaluate
from app.textnorm import normalize, tokens


def test_arabic_normalisation():
    assert normalize("الإِسْلامُ") == "الاسلام"
    assert normalize("مدرسة ١٢٣") == "مدرسه 123"
    assert tokens("والمدرسة بالقلم") == ["مدرسه", "قلم"]


def test_evaluate():
    assert evaluate("2+3*4") == 14
    assert close(evaluate("sqrt(16) + 2^3"), 12)
    assert evaluate("(5×6)÷3") == 10


@pytest.mark.parametrize("bad", ["__import__('os')", "a+1", "9**9**9", "factorial(100000)", "(1).real", "1/0"])
def test_evaluate_rejects(bad):
    with pytest.raises((ValueError, ZeroDivisionError, SyntaxError, OverflowError)):
        evaluate(bad)


def test_database(tmp_path):
    db = Database(tmp_path / "x.db")
    db.save_solution("text", "س", {"answer": "ج"})
    db.record_usage("solve", "claude-opus-5-6", 10, 5, 0.001)
    assert db.history()[0]["result"]["answer"] == "ج"
    assert db.usage_summary()["calls"] == 1
