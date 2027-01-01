"""Real server process + real SDK (pointed at the local stub) + a browser clicking the built UI."""
from __future__ import annotations

import os
import socket
import subprocess
import sys
import time
import urllib.request

import pytest
from playwright.sync_api import expect, sync_playwright

from app.config import ROOT
from conftest import CHROMIUM
from fakes import question, solution
from stub_api import StubAPI


def respond(body):
    schema = body["output_config"]["format"]["schema"]["properties"]
    if "questions" not in schema:
        return solution(), "end_turn"
    listing = body["messages"][0]["content"][-1]["text"]
    refs = {line.split("«")[1].split("»")[0]: line[1:].split("]")[0]
            for line in listing.splitlines() if line.startswith("[e") and "name=q1" in line}
    extra = {"option_refs": [refs["40"], refs["42"], refs["44"]]} if refs else {}
    return {"questions": [question(**extra)]}, "end_turn"


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.mark.skipif(not (ROOT / "frontend/dist/index.html").is_file(), reason="run: npm run build in frontend/")
def test_ui_end_to_end(tmp_path):
    stub, port = StubAPI(respond), free_port()
    env = {**os.environ, "ANTHROPIC_BASE_URL": stub.url, "ANTHROPIC_API_KEY": "test-key",
           "FAHAD_DATA_DIR": str(tmp_path), "FAHAD_PORT": str(port), "NO_PROXY": "127.0.0.1,localhost",
           "no_proxy": "127.0.0.1,localhost"}
    server = subprocess.Popen([sys.executable, "-m", "app"], cwd=ROOT / "backend", env=env)
    base = f"http://127.0.0.1:{port}"
    try:
        for _ in range(100):
            try:
                urllib.request.urlopen(base + "/practice/quiz.html", timeout=1)
                break
            except OSError:
                time.sleep(0.1)
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROMIUM)
            page = browser.new_page(viewport={"width": 1200, "height": 900})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base)
            assert page.get_attribute("html", "dir") == "rtl"

            page.get_by_label("نص السؤال").fill("ما ناتج 6×7؟")
            page.get_by_role("button", name="حل", exact=True).click()
            expect(page.get_by_text("متحقَّق منها").first).to_be_visible(timeout=20_000)

            page.get_by_role("button", name="ملفات المقرر").click()
            note = tmp_path / "درس.txt"
            note.write_text("حاصل ضرب ستة في سبعة يساوي اثنين وأربعين", encoding="utf-8")
            page.get_by_label("ملفات المقرر", exact=True).set_input_files(note)
            expect(page.get_by_role("cell", name="درس.txt")).to_be_visible()

            page.get_by_role("button", name="المتصفح").click()
            page.get_by_role("button", name="فتح", exact=True).click()
            expect(page.get_by_role("heading", name="اختبار تدريبي")).to_be_visible(timeout=30_000)
            page.get_by_role("button", name="حل أسئلة الصفحة").click()
            expect(page.get_by_role("button", name="تعبئة الإجابات (تدريب)")).to_be_enabled(timeout=30_000)
            page.get_by_role("button", name="تعبئة الإجابات (تدريب)").click()
            expect(page.get_by_text("عُبّئ: 42")).to_be_visible(timeout=30_000)
            expect(page.get_by_text("الكتابة محجوبة")).to_be_visible()
            if shot := os.getenv("FAHAD_SCREENSHOT"):
                page.screenshot(path=shot)

            page.get_by_role("button", name="السجل والتكلفة").click()
            expect(page.get_by_text("التكلفة التقديرية")).to_be_visible()
            assert errors == []
            browser.close()
        assert len(stub.requests) >= 6  # analyse/solve/verify, twice
    finally:
        server.terminate()
        server.wait(timeout=10)
        stub.close()
