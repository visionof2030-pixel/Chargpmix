import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from fakes import FakeLLM, question, solution

H = {"X-Fahad-Client": "test"}


def page_questions(content):
    """Build analysis output from the refs the agent really put in the page listing."""
    listing = content[-1]["text"]
    refs = {}
    for line in listing.splitlines():
        if line.startswith("[e"):
            ref, rest = line[1:].split("]", 1)
            refs.setdefault(rest.split("«")[1].split("»")[0], ref)
    return {"questions": [question(option_refs=[refs["40"], refs["42"], refs["44"]])]}


@pytest.fixture
def client(settings):
    llm = FakeLLM(analyze={"questions": [question()]}, solve=solution(), verify=solution())
    with TestClient(create_app(settings, llm), base_url="http://127.0.0.1") as c:
        c.llm = llm
        yield c


def test_guards(client):
    assert client.get("/api/health").status_code == 403
    assert client.get("/api/health", headers={**H, "host": "evil.example"}).status_code == 400
    assert client.get("/api/health", headers=H).json()["ok"]


def test_solve_history_and_validation(client):
    out = client.post("/api/solve", json={"text": "ما ناتج 6×7؟"}, headers=H).json()
    assert out["results"][0]["status"] == "verified"
    assert client.get("/api/history", headers=H).json()[0]["question"] == "ما ناتج 6×7؟"
    assert client.post("/api/solve", json={}, headers=H).status_code == 422
    bad = {"images": [{"media_type": "image/png", "data": "!!!"}]}
    assert client.post("/api/solve", json=bad, headers=H).status_code == 422


def test_documents(client):
    files = {"file": ("درس.txt", "الخلية وحدة بناء الكائن الحي".encode(), "text/plain")}
    doc = client.post("/api/documents", files=files, data={"course": "أحياء"}, headers=H).json()
    assert doc["chunks"] == 1
    assert client.get("/api/search", params={"q": "ما وحدة البناء في الخلية"}, headers=H).json()
    assert client.post("/api/documents", files={"file": ("a.exe", b"MZ")}, headers=H).status_code == 400
    assert client.delete(f"/api/documents/{doc['id']}", headers=H).status_code == 204
    assert client.delete(f"/api/documents/{doc['id']}", headers=H).status_code == 404


def test_browser_errors(client):
    assert client.get("/api/browser/snapshot", headers=H).status_code == 400
    assert client.post("/api/browser/apply", headers=H).status_code == 400
    assert client.post("/api/browser/open", json={"url": "file:///etc/passwd"}, headers=H).status_code == 400


def test_page_solve_and_apply(settings):
    from local_site import Site

    site = Site()
    llm = FakeLLM(analyze=page_questions, solve=solution(), verify=solution())
    try:
        with TestClient(create_app(settings, llm), base_url="http://127.0.0.1") as c:
            url = site.url + "/practice/quiz.html"
            assert c.post("/api/browser/open", json={"url": url}, headers=H).status_code == 200
            solved = c.post("/api/browser/solve", json={}, headers=H).json()
            assert solved["results"][0]["status"] == "verified"
            applied = c.post("/api/browser/apply", headers=H).json()
            assert applied["report"][0]["applied"] == ["42"], applied["report"]
            checked = [e["label"] for e in applied["snapshot"]["elements"] if e["checked"]]
            assert checked == ["42"] and site.writes == []
            assert c.post("/api/browser/reset", headers=H).json()["ok"]
    finally:
        site.close()
