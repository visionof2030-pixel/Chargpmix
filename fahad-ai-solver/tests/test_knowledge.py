import io

import pytest
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas

from app.knowledge import ocr
from app.knowledge.store import KnowledgeStore, chunk
from app.textnorm import normalize
from conftest import CHROMIUM

ARABIC = "عملية البناء الضوئي تحدث في البلاستيدات الخضراء داخل خلايا النبات وتنتج غاز الأكسجين."


def text_pdf(*pages: str) -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf)
    for text in pages:
        c.drawString(50, 750, text)
        c.showPage()
    c.save()
    return buf.getvalue()


def chromium_pdf(html: str) -> bytes:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROMIUM)
        page = browser.new_page()
        page.set_content(html)
        data = page.pdf()
        browser.close()
    return data


def test_chunk_overlaps_and_terminates():
    parts = chunk("كلمة " * 1000, size=300, overlap=50)
    assert len(parts) > 3 and all(len(p) <= 300 for p in parts)


def test_english_pdf_search_with_pages_and_course(db):
    store = KnowledgeStore(db)
    data = text_pdf("The mitochondria is the powerhouse of the cell.",
                    "Newton second law states force equals mass times acceleration.")
    info = store.add("bio.pdf", data, course="science")
    assert info["pages"] == 2 and info["ocr_pages"] == 0
    hit = store.search("What does Newton second law state?", course="science")[0]
    assert hit["page"] == 2 and hit["document"] == "bio.pdf"
    assert store.search("Newton", course="other") == []
    assert store.add("bio.pdf", data, course="science")["duplicate"] is True
    assert store.delete(info["id"]) and store.search("Newton") == []


def test_arabic_text_pdf(db):
    store = KnowledgeStore(db)
    html = f"<html dir=rtl lang=ar><meta charset=utf-8><body style='font-size:18px'><p>{ARABIC}</p></body></html>"
    store.add("ahya.pdf", chromium_pdf(html))
    hits = store.search("أين تحدث عملية البناء الضوئي؟")
    assert hits, "Arabic text layer not searchable"
    assert normalize("البلاستيدات") in normalize(hits[0]["text"])


@pytest.mark.skipif(not ocr.available(), reason="tesseract ara+eng not installed")
def test_scanned_pdf_uses_ocr(db):
    image = Image.new("RGB", (1600, 400), "white")
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 56)
    ImageDraw.Draw(image).text((60, 150), "Water boils at 100 degrees Celsius", font=font, fill="black")
    buf = io.BytesIO()
    image.save(buf, "PDF", resolution=150)
    store = KnowledgeStore(db)
    info = store.add("scan.pdf", buf.getvalue())
    assert info["ocr_pages"] == 1
    assert "boils" in store.search("when does water boil? boils")[0]["text"]


def test_rejects_unsupported_and_corrupt(db):
    store = KnowledgeStore(db)
    with pytest.raises(ValueError):
        store.add("a.docx", b"PK\x03\x04")
    with pytest.raises(ValueError):
        store.add("a.pdf", b"%PDF-1.4 broken")
