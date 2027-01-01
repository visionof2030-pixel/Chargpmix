"""Page-by-page text extraction with an OCR fallback for scanned pages."""
from __future__ import annotations

import io
from dataclasses import dataclass, field

import pypdfium2 as pdfium

from . import ocr

MAX_PAGES = 1000
MIN_TEXT_CHARS = 30


@dataclass
class Extraction:
    pages: list[str]
    ocr_pages: int = 0
    warnings: list[str] = field(default_factory=list)


def _looks_broken(text: str) -> bool:
    """Fonts without a Unicode map yield replacement/private-use characters."""
    bad = sum(1 for c in text if c == "\ufffd" or "\ue000" <= c <= "\uf8ff" or (c < " " and c not in "\r\n\t"))
    return bad > max(3, len(text) * 0.05)


def extract(data: bytes, ocr_langs: str = "ara+eng", force_ocr: bool = False) -> Extraction:
    try:
        doc = pdfium.PdfDocument(io.BytesIO(data))
    except Exception as exc:
        raise ValueError("تعذّر فتح ملف PDF (قد يكون تالفًا أو محميًا بكلمة مرور)") from exc
    try:
        if len(doc) > MAX_PAGES:
            raise ValueError(f"الملف يتجاوز {MAX_PAGES} صفحة")
        can_ocr = ocr.available(ocr_langs)
        result = Extraction(pages=[])
        missing: list[int] = []
        for number in range(len(doc)):
            page = doc[number]
            textpage = page.get_textpage()
            text = textpage.get_text_bounded().strip()
            textpage.close()
            if force_ocr or len(text) < MIN_TEXT_CHARS or _looks_broken(text):
                if can_ocr:
                    image = page.render(scale=250 / 72).to_pil()
                    scanned = ocr.image_to_text(image, ocr_langs).strip()
                    if scanned:
                        text = scanned
                        result.ocr_pages += 1
                else:
                    missing.append(number + 1)
            page.close()
            result.pages.append(text.replace("\r", ""))
        if missing:
            result.warnings.append(f"OCR غير متاح؛ صفحات بلا نص كافٍ: {missing[:20]}")
        return result
    finally:
        doc.close()
